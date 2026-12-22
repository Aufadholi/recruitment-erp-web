import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { components } from "./schema";

export type ApiSchema = components["schemas"];

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

let refreshPromise: Promise<void> | null = null;

function refreshAccessToken(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = bffApi
      .post("/auth/refresh")
      .then(() => undefined)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export const api = axios.create({
  baseURL: "/api/proxy/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

export const bffApi = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiSchema["ErrorModel"]>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        await refreshAccessToken();
        return api(originalRequest);
      } catch (refreshError) {
        if (
          typeof window !== "undefined" &&
          !window.location.pathname.startsWith("/login")
        ) {
          window.location.replace("/login");
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export function extractApiError(
  error: unknown,
  fallback = "Terjadi kesalahan pada server, silahkan coba lagi nanti"
): string {
  if (axios.isAxiosError<ApiSchema["ErrorModel"]>(error)) {
    const data = error.response?.data;
    if (data?.errors && data.errors.length > 0 && data.errors[0]?.message) {
      return data.errors[0].message;
    }
    if (data?.detail) {
      return data.detail;
    }
    if (error.message) {
      return error.message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}
