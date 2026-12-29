export interface Sponsor {
  id: string;
  name: string;
  link: string;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface SponsorRequest {
  name: string;
  link: string;
  images: string[];
}
