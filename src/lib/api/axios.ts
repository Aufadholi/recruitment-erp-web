import axios, {AxiosError} from "axios";
import type {components} from "./schema";

export type ApiSchema = components["schemas"];

export const api = axios.create({
    baseURL: "/api/proxy",
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 15000,
});

export const bffApi = axios.create({
    baseURL: "/api/proxy/api/v1",
    headers: {
        "Content-Type": "application/json"
    },
    timeout: 15000,
});

api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiSchema["ErrorModel"]>) => {
        if(error.response?.status === 401 && typeof window != "undefined"){
            if(!window.location.pathname.startsWith("/login")){
                window.location.replace("/login");
            }
        }
        return Promise.reject(error);
    }
);

export function extractApiError(
    error: unknown,
    fallback = "Terjadi kesalahan pada server, silahkan coba lagi nanti"
): string{
    if (axios.isAxiosError<ApiSchema["ErrorModel"]>(error)){
        const data = error.response?.data;
        if(data?.errors && data.errors.length > 0 && data.errors[0]?.message){
            return data.errors[0].message;
        }
        if(data?.detail){
            return data.detail;
        }
        if(error.message){
            return error.message;
        }
    }
    if(error instanceof Error){
        return error.message;
    }
    return fallback;
}