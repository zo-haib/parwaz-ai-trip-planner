import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import { storage } from "@/utils/storage";
import type { ApiErrorBody, ApiSuccess, Paginated } from "@/types/api";
import type {
  LoginPayload,
  RegisterPayload,
  TokenPair,
  User,
  UserUpdatePayload,
} from "@/types/auth";
import type {
  PlannerGeneratePayload,
  PlannerGenerateResult,
  Trip,
  TripCreatePayload,
  TripSummary,
  TripUpdatePayload,
} from "@/types/trip";
import type {
  DestinationRecommendation,
  Favorite,
  FavoriteCreatePayload,
  FavoriteType,
} from "@/types/destination";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export class ApiError extends Error {
  status: number;
  errorCode?: string;
  errors?: { field?: string; message: string }[];

  constructor(message: string, status: number, errorCode?: string, errors?: { field?: string; message: string }[]) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
    this.errors = errors;
  }
}

function friendlyMessage(status: number, body?: ApiErrorBody): string {
  if (body?.message) return body.message;
  switch (status) {
    case 400:
      return "That request couldn't be processed.";
    case 401:
      return "Please log in to continue.";
    case 403:
      return "You don't have access to that.";
    case 404:
      return "We couldn't find what you're looking for.";
    case 422:
      return "Please check the form and try again.";
    case 429:
      return "You're doing that a bit too fast — please slow down.";
    case 500:
      return "Something went wrong on our end. Please try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

const client: AxiosInstance = axios.create({ baseURL: BASE_URL, timeout: 60000 });

client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = storage.getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function performRefresh(): Promise<string | null> {
  const refreshToken = storage.getRefreshToken();
  if (!refreshToken) return null;
  try {
    const resp = await axios.post<ApiSuccess<TokenPair>>(`${BASE_URL}/auth/refresh`, { refresh_token: refreshToken });
    const tokens = resp.data.data;
    storage.setTokens(tokens.access_token, tokens.refresh_token);
    return tokens.access_token;
  } catch {
    storage.clearTokens();
    return null;
  }
}

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorBody>) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    if (error.response?.status === 401 && original && !original._retry && !original.url?.includes("/auth/")) {
      original._retry = true;
      if (!refreshPromise) {
        refreshPromise = performRefresh().finally(() => {
          refreshPromise = null;
        });
      }
      const newToken = await refreshPromise;
      if (newToken) {
        original.headers = original.headers ?? {};
        (original.headers as Record<string, string>).Authorization = `Bearer ${newToken}`;
        return client(original);
      }
      window.dispatchEvent(new CustomEvent("parwaz:unauthorized"));
    }

    const status = error.response?.status ?? 0;
    const body = error.response?.data;

    if (!error.response) {
      throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
    }

    throw new ApiError(friendlyMessage(status, body), status, body?.error_code, body?.errors);
  }
);

async function unwrap<T>(promise: Promise<{ data: ApiSuccess<T> }>): Promise<T> {
  const res = await promise;
  return res.data.data;
}

// --- Auth ---
export async function register(payload: RegisterPayload): Promise<User> {
  return unwrap(client.post("/auth/register", payload));
}

export async function login(payload: LoginPayload): Promise<{ user: User; tokens: TokenPair }> {
  return unwrap(client.post("/auth/login", payload));
}

export async function logout(): Promise<void> {
  const refreshToken = storage.getRefreshToken();
  if (!refreshToken) return;
  try {
    await client.post("/auth/logout", { refresh_token: refreshToken });
  } finally {
    storage.clearTokens();
  }
}

export async function getCurrentUser(): Promise<User> {
  return unwrap(client.get("/users/me"));
}

export async function updateProfile(payload: UserUpdatePayload): Promise<User> {
  return unwrap(client.patch("/users/me", payload));
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await client.post("/auth/change-password", { current_password: currentPassword, new_password: newPassword });
}

export async function forgotPassword(email: string): Promise<void> {
  await client.post("/auth/forgot-password", { email });
}

// --- Planner ---
export async function generateTrip(payload: PlannerGeneratePayload): Promise<PlannerGenerateResult> {
  return unwrap(client.post("/planner/generate", payload));
}

export async function askTravelAssistant(question: string, sessionId?: string): Promise<{ session_id: string; answer: string }> {
  return unwrap(client.post("/planner/chat", { question, session_id: sessionId }));
}

// --- Trips ---
export async function getTrips(page = 1, pageSize = 20): Promise<Paginated<TripSummary>> {
  return unwrap(client.get("/trips", { params: { page, page_size: pageSize } }));
}

export async function getTrip(id: string): Promise<Trip> {
  return unwrap(client.get(`/trips/${id}`));
}

export async function createTrip(payload: TripCreatePayload): Promise<Trip> {
  return unwrap(client.post("/trips", payload));
}

export async function updateTrip(id: string, payload: TripUpdatePayload): Promise<Trip> {
  return unwrap(client.patch(`/trips/${id}`, payload));
}

export async function deleteTrip(id: string): Promise<void> {
  await client.delete(`/trips/${id}`);
}

// --- Favorites ---
export async function getFavorites(favoriteType?: FavoriteType): Promise<Favorite[]> {
  return unwrap(client.get("/favorites", { params: favoriteType ? { favorite_type: favoriteType } : {} }));
}

export async function addFavorite(payload: FavoriteCreatePayload): Promise<Favorite> {
  return unwrap(client.post("/favorites", payload));
}

export async function removeFavorite(id: string): Promise<void> {
  await client.delete(`/favorites/${id}`);
}

// --- Recommendations ---
export async function getPopularDestinations(limit = 10): Promise<DestinationRecommendation[]> {
  return unwrap(client.get("/recommendations/popular", { params: { limit } }));
}

export async function getTrendingDestinations(limit = 10): Promise<DestinationRecommendation[]> {
  return unwrap(client.get("/recommendations/trending", { params: { limit } }));
}

export async function getSupportedCountries(): Promise<string[]> {
  const data = await unwrap<{ countries: string[] }>(client.get("/recommendations/supported-countries"));
  return data.countries;
}

export default client;
