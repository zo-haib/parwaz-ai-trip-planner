export interface User {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  profile_picture?: string | null;
  country?: string | null;
  preferred_currency: string;
  language: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface RegisterPayload {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  password: string;
  country?: string;
  preferred_currency?: string;
  language?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UserUpdatePayload {
  first_name?: string;
  last_name?: string;
  profile_picture?: string;
  country?: string;
  preferred_currency?: string;
  language?: string;
}
