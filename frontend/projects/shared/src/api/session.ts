export interface SessionUser {
  email: string;
  name: string;
  picture: string | null;
  administrator: boolean;
}

export interface MeResponse {
  user: SessionUser | null;
}
