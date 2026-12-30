package com.vertyll.festival.shop.order;

import java.math.BigDecimal;
import java.net.URI;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

import org.bson.types.ObjectId;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

import com.vertyll.festival.IntegrationTest;
import com.vertyll.festival.shop.ShippingDetails;

import com.jayway.jsonpath.JsonPath;

import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import static com.vertyll.festival.TestUsers.admin;
import static com.vertyll.festival.TestUsers.customer;

@IntegrationTest
class OrderListIT {

    @Autowired
    OrderRepository orders;

    @Autowired
    MockMvc mvc;

    @BeforeEach
    void ordersOfTheLastMonths() {
        orders.deleteAll();
        insert("Anna", OrderStatus.PAID, "10.50", Duration.ofHours(1));
        insert("Jan", OrderStatus.AWAITING_PAYMENT, "20.00", Duration.ofDays(3));
        insert("Janina", OrderStatus.CANCELLED, "40.00", Duration.ofDays(4));
        insert("Ewa", OrderStatus.PAID, "80.00", Duration.ofDays(60));
    }

    @Test
    void thePanelReadsOrdersByPagesFromTheNewest() throws Exception {
        String first = mvc.perform(get("/admin/orders?limit=3").header("Prefer", "return=total-count").with(admin()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items[*].shipping.first_name").value(contains("Anna", "Jan", "Janina")))
            .andExpect(jsonPath("$.total").value(4))
            .andReturn()
            .getResponse()
            .getContentAsString();
        insert("Zofia", OrderStatus.PAID, "5.00", Duration.ZERO);
        String next = JsonPath.read(first, "$.next");

        mvc.perform(get(URI.create(next.substring("http://127.0.0.1:3001/api".length()))).with(admin()))
            .andExpect(jsonPath("$.items[*].shipping.first_name").value(contains("Ewa")))
            .andExpect(jsonPath("$.next").doesNotExist())
            .andExpect(jsonPath("$.prev").exists());
    }

    @Test
    void ordersAreNarrowedByTheBuyerAndTheStatus() throws Exception {
        mvc.perform(get("/admin/orders").with(admin()).param("q", "JAN"))
            .andExpect(jsonPath("$.items[*].shipping.first_name").value(contains("Jan", "Janina")));
        mvc.perform(get("/admin/orders").with(admin()).param("q", "nowak anna"))
            .andExpect(jsonPath("$.items[*].shipping.first_name").value(contains("Anna")));
        mvc.perform(get("/admin/orders").with(admin()).param("q", "ewa@example").param("status", "PAID"))
            .andExpect(jsonPath("$.items[*].shipping.first_name").value(contains("Ewa")));
        mvc.perform(get("/admin/orders").with(admin()).param("status", "PAID,CANCELLED"))
            .andExpect(jsonPath("$.items[*].shipping.first_name").value(contains("Anna", "Janina", "Ewa")));
        mvc.perform(get("/admin/orders").with(admin()).param("status", "LOST")).andExpect(status().isBadRequest());
    }

    @Test
    void statisticsLeaveOutCancelledOrders() throws Exception {
        mvc.perform(get("/admin/orders/statistics").with(admin()).param("days", "1,7,90"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items[*].days").value(contains(1, 7, 90)))
            .andExpect(jsonPath("$.items[*].count").value(contains(1, 2, 3)))
            .andExpect(jsonPath("$.items[0].revenue.amount").value(10.5))
            .andExpect(jsonPath("$.items[1].revenue.amount").value(30.5))
            .andExpect(jsonPath("$.items[2].revenue.amount").value(110.5));
        orders.deleteAll();
        mvc.perform(get("/admin/orders/statistics").with(admin()).param("days", "7"))
            .andExpect(jsonPath("$.items[0].count").value(0))
            .andExpect(jsonPath("$.items[0].revenue.amount").value(0));
        mvc.perform(get("/admin/orders/statistics").with(admin()).param("days", "0"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void statisticsAreForAdministrators() throws Exception {
        mvc.perform(get("/admin/orders/statistics").with(customer()).param("days", "7"))
            .andExpect(status().isForbidden());
    }

    private void insert(String name, OrderStatus status, String total, Duration ago) {
        BigDecimal price = new BigDecimal(total);
        orders.insert(
            new OrderDocument(
                new ObjectId(),
                "customer",
                status,
                List.of(),
                new ShippingDetails(name, "Nowak", name + "@example.com", "Długa 1", "80-001", "Gdańsk", "PL"),
                price,
                BigDecimal.ZERO,
                price,
                "PLN",
                Instant.now().minus(ago),
                null,
                null
            )
        );
    }
}
