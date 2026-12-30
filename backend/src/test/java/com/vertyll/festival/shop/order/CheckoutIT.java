package com.vertyll.festival.shop.order;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;

import org.bson.Document;
import org.bson.types.Decimal128;
import org.bson.types.ObjectId;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

import com.vertyll.festival.IntegrationTest;
import com.vertyll.festival.catalog.product.InsufficientStockException;
import com.vertyll.festival.common.ApiException;
import com.vertyll.festival.common.ErrorCode;
import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.ObjectReference;
import com.vertyll.festival.shop.ShippingDetailsRequest;

import com.jayway.jsonpath.JsonPath;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import static com.vertyll.festival.TestUsers.customer;

@IntegrationTest
class CheckoutIT {

    private static final ShippingDetailsRequest SHIPPING =
            new ShippingDetailsRequest("Jan", "Kowalski", "jan@example.com", "Długa 1", "80-001", "Gdańsk", "PL");

    @Autowired
    OrderService orders;

    @Autowired
    OrderRepository orderRepository;

    @Autowired
    MongoTemplate mongo;

    @Autowired
    MockMvc mvc;

    @Test
    void concurrentOrdersNeverOversell() throws InterruptedException, ExecutionException {
        ObjectId mug = insertProduct("Kubek", "19.99", List.of(), List.of(variant(List.of(), 5)));
        CountDownLatch start = new CountDownLatch(1);
        List<Callable<Boolean>> attempts = new ArrayList<>();
        for (int i = 0; i < 20; i++) {
            attempts.add(attemptToOrder(start, "klient-" + i, mug));
        }

        List<Boolean> results = new ArrayList<>();
        try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<Boolean>> futures = attempts.stream().map(executor::submit).toList();
            start.countDown();
            for (Future<Boolean> future : futures) {
                results.add(future.get());
            }
        }

        assertThat(results).filteredOn(Boolean::booleanValue).hasSize(5);
        assertThat(stockOf(mug)).containsExactly(0);
    }

    @Test
    void stockIsTakenFromTheSelectedVariantAndPricesComeFromTheDatabase() {
        ObjectId tShirt = insertProduct(
            "Koszulka",
            "49.99",
            List.of(
                new Document("code", "size").append("name", localized("Rozmiar"))
                    .append("values", List.of(optionValue("s", "S"), optionValue("m", "M")))
            ),
            List.of(variant(List.of("s"), 1), variant(List.of("m"), 2))
        );

        OrderResponse order = orders.place("klient", orderOf(tShirt, Map.of("size", "m"), 2), null, Language.EN);

        assertThat(stockOf(tShirt)).containsExactly(1, 0);
        OrderResponse.Line line = order.lines().getFirst();
        assertThat(line.product().name()).isEqualTo("Koszulka (en)");
        assertThat(line.selection())
            .containsExactly(new OrderResponse.SelectedOption("Rozmiar (en)", "M (en)", Language.EN));
        assertThat(line.unitPrice().amount()).isEqualByComparingTo("49.99");
        assertThat(line.lineTotal().amount()).isEqualByComparingTo("99.98");
        assertThat(order.total().amount())
            .isEqualByComparingTo(order.itemsTotal().amount().add(order.shippingPrice().amount()));
        assertThat(order.status()).isEqualTo(OrderStatus.AWAITING_PAYMENT);
    }

    @Test
    void placedOrderIsAnsweredInTheShapeTheFrontEndsRead() {
        ObjectId tShirt = insertProduct(
            "Koszulka",
            "49.99",
            List.of(
                new Document("code", "size").append("name", localized("Rozmiar"))
                    .append("values", List.of(optionValue("s", "S"), optionValue("m", "M")))
            ),
            List.of(variant(List.of("s"), 1), variant(List.of("m"), 2))
        );

        MvcTestResult result = MockMvcTester.create(mvc)
            .perform(post("/orders").with(customer()).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("""
                    {
                      "shipping": {
                        "first_name": " Jan ", "last_name": "Kowalski", "email": "jan@example.com", "street": "Długa 1",
                        "zip": "80-001", "city": "Gdańsk", "country_code": "PL"
                      },
                      "items": [{"product": {"id": "%s"}, "selected_options": {"size": "m"}, "quantity": 2}]
                    }
                    """.formatted(tShirt)));

        assertThat(result).hasStatus(HttpStatus.CREATED);
        String body = new String(result.getResponse().getContentAsByteArray(), StandardCharsets.UTF_8);
        String id = JsonPath.read(body, "$.id");
        String createdAt = JsonPath.read(body, "$.created_at");
        assertThat(result).bodyJson().isStrictlyEqualTo("""
                {
                  "id": "%s",
                  "status": "AWAITING_PAYMENT",
                  "lines": [{
                    "product": {"id": "%s", "name": "Koszulka", "language": "pl"},
                    "value_codes": ["m"],
                    "selection": [{
                      "option": "Rozmiar",
                      "value": "M",
                      "language": "pl"
                    }],
                    "unit_price": {"amount": 49.99, "currency": "PLN"},
                    "quantity": 2,
                    "line_total": {"amount": 99.98, "currency": "PLN"}
                  }],
                  "shipping": {
                    "first_name": "Jan", "last_name": "Kowalski", "email": "jan@example.com", "street": "Długa 1",
                    "zip": "80-001", "city": "Gdańsk", "country_code": "PL"
                  },
                  "items_total": {"amount": 99.98, "currency": "PLN"},
                  "shipping_price": {"amount": 15.00, "currency": "PLN"},
                  "total": {"amount": 114.98, "currency": "PLN"},
                  "created_at": "%s"
                }
                """.formatted(id, tShirt, createdAt));
    }

    @Test
    void aRefusalNamesTheProductInTheLanguageOfTheReader() throws Exception {
        ObjectId soldOut = insertProduct("Plakat", "5.00", List.of(), List.of(variant(List.of(), 0)));

        mvc.perform(
            post("/orders").with(customer())
                .with(csrf())
                .header(HttpHeaders.ACCEPT_LANGUAGE, "en")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                            {
                              "shipping": {
                                "first_name": "Jan", "last_name": "Kowalski", "email": "jan@example.com", "street": "Długa 1",
                                "zip": "80-001", "city": "Gdańsk", "country_code": "PL"
                              },
                              "items": [{"product": {"id": "%s"}, "selected_options": {}, "quantity": 1}]
                            }
                            """
                        .formatted(soldOut)
                )
        ).andExpect(status().isConflict()).andExpect(jsonPath("$.args.product").value("Plakat (en)"));
    }

    @Test
    void failedOrderReleasesEarlierReservations() {
        ObjectId available = insertProduct("Smycz", "5.00", List.of(), List.of(variant(List.of(), 3)));
        ObjectId soldOut = insertProduct("Czapka", "5.00", List.of(), List.of(variant(List.of(), 0)));
        long ordersBefore = orderRepository.count();

        PlaceOrderRequest request = new PlaceOrderRequest(
            SHIPPING,
            List.of(
                new PlaceOrderRequest.Item(new ObjectReference(available), Map.of(), 2),
                new PlaceOrderRequest.Item(new ObjectReference(soldOut), Map.of(), 1)
            )
        );

        assertThatThrownBy(() -> orders.place("klient", request, null, Language.PL))
            .isInstanceOf(InsufficientStockException.class);
        assertThat(stockOf(available)).containsExactly(3);
        assertThat(orderRepository.count()).isEqualTo(ordersBefore);
    }

    @Test
    void sameVariantInSeveralCartLinesIsReservedAsOneQuantity() {
        ObjectId badge = insertProduct("Przypinka", "3.00", List.of(), List.of(variant(List.of(), 3)));
        PlaceOrderRequest request = new PlaceOrderRequest(
            SHIPPING,
            List.of(
                new PlaceOrderRequest.Item(new ObjectReference(badge), Map.of(), 2),
                new PlaceOrderRequest.Item(new ObjectReference(badge), Map.of(), 2)
            )
        );

        assertThatThrownBy(() -> orders.place("klient", request, null, Language.PL))
            .isInstanceOf(InsufficientStockException.class);
        assertThat(stockOf(badge)).containsExactly(3);
    }

    @Test
    void anOrderSentAgainUnderItsKeyIsPlacedOnce() {
        ObjectId mug = insertProduct("Kubek", "19.99", List.of(), List.of(variant(List.of(), 1)));
        UUID key = UUID.randomUUID();

        OrderResponse first = orders.place("klient", orderOf(mug, Map.of(), 1), key, Language.PL);
        OrderResponse second = orders.place("klient", orderOf(mug, Map.of(), 1), key, Language.PL);

        assertThat(second).isEqualTo(first);
        assertThat(stockOf(mug)).containsExactly(0);
    }

    @Test
    void anOrderSentManyTimesAtOnceIsPlacedOnce() throws InterruptedException, ExecutionException {
        ObjectId mug = insertProduct("Kubek", "19.99", List.of(), List.of(variant(List.of(), 50)));
        UUID key = UUID.randomUUID();
        CountDownLatch start = new CountDownLatch(1);

        Set<ObjectId> ids = new HashSet<>();
        try (ExecutorService executor = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<OrderResponse>> answers = IntStream.range(0, 10).mapToObj(_ -> executor.submit(() -> {
                start.await();
                return orders.place("klient", orderOf(mug, Map.of(), 2), key, Language.PL);
            })).toList();
            start.countDown();
            for (Future<OrderResponse> answer : answers) {
                ids.add(answer.get().id());
            }
        }

        assertThat(ids).hasSize(1);
        assertThat(stockOf(mug)).containsExactly(48);
    }

    @Test
    void aKeyIsRefusedForAnotherOrderAndIsEachCustomersOwn() {
        ObjectId mug = insertProduct("Kubek", "19.99", List.of(), List.of(variant(List.of(), 9)));
        UUID key = UUID.randomUUID();
        orders.place("klient", orderOf(mug, Map.of(), 1), key, Language.PL);
        PlaceOrderRequest other = orderOf(mug, Map.of(), 2);

        assertThatThrownBy(() -> orders.place("klient", other, key, Language.PL)).isInstanceOf(ApiException.class)
            .hasMessage(ErrorCode.IDEMPOTENCY_KEY_REUSED.key());
        orders.place("inny klient", other, key, Language.PL);

        assertThat(stockOf(mug)).containsExactly(6);
    }

    @Test
    void theKeyIsReadFromItsHeader() {
        ObjectId mug = insertProduct("Kubek", "19.99", List.of(), List.of(variant(List.of(), 5)));
        String key = UUID.randomUUID().toString();

        assertThat(send(mug, 1, key)).hasStatus(HttpStatus.CREATED);
        assertThat(send(mug, 1, key)).hasStatus(HttpStatus.CREATED);
        assertThat(send(mug, 2, key)).hasStatus(HttpStatus.BAD_REQUEST)
            .bodyJson()
            .extractingPath("$.code")
            .isEqualTo("errors.order.idempotencyKeyReused");
        assertThat(send(mug, 1, "not a UUID")).hasStatus(HttpStatus.BAD_REQUEST);
        assertThat(stockOf(mug)).containsExactly(4);
    }

    private MvcTestResult send(ObjectId productId, int quantity, String key) {
        return MockMvcTester.create(mvc)
            .perform(
                post("/orders").with(customer())
                    .with(csrf())
                    .header("Idempotency-Key", key)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("""
                            {
                              "shipping": {
                                "first_name": "Jan", "last_name": "Kowalski", "email": "jan@example.com",
                                "street": "Długa 1", "zip": "80-001", "city": "Gdańsk", "country_code": "PL"
                              },
                              "items": [{"product": {"id": "%s"}, "selected_options": {}, "quantity": %d}]
                            }
                            """.formatted(productId, quantity))
            );
    }

    private Callable<Boolean> attemptToOrder(CountDownLatch start, String customerId, ObjectId productId) {
        return () -> {
            start.await();
            try {
                orders.place(customerId, orderOf(productId, Map.of(), 1), null, Language.PL);
                return true;
            } catch (InsufficientStockException _) {
                return false;
            }
        };
    }

    private ObjectId insertProduct(String name, String price, List<Document> options, List<Document> variants) {
        ObjectId id = new ObjectId();
        mongo.getCollection("product")
            .insertOne(
                new Document("_id", id).append("name", localized(name))
                    .append("description", null)
                    .append("price", new Decimal128(new BigDecimal(price)))
                    .append("categoryId", null)
                    .append("images", List.of())
                    .append("options", options)
                    .append("variants", variants)
                    .append("createdAt", Instant.now())
                    .append("updatedAt", Instant.now())
            );
        return id;
    }

    private List<Integer> stockOf(ObjectId productId) {
        Document product = mongo.findOne(query(where("_id").is(productId)), Document.class, "product");
        assertThat(product).isNotNull();
        return product.getList("variants", Document.class)
            .stream()
            .map(variant -> variant.getInteger("stock"))
            .toList();
    }

    private static Document variant(List<String> valueCodes, int stock) {
        return new Document("valueCodes", valueCodes).append("stock", stock);
    }

    private static Document optionValue(String code, String label) {
        return new Document("code", code).append("label", localized(label));
    }

    private static Document localized(String polish) {
        return new Document("pl", polish).append("en", polish + " (en)");
    }

    private static PlaceOrderRequest orderOf(ObjectId productId, Map<String, String> selection, int quantity) {
        return new PlaceOrderRequest(
            SHIPPING,
            List.of(new PlaceOrderRequest.Item(new ObjectReference(productId), selection, quantity))
        );
    }
}
