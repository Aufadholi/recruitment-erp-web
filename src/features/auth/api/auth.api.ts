import {api, bffApi, type ApiSchema} from "@/lib/api/axios";

export type UserProfile = ApiSchema["UserProfile"];
export type LoginPayload = ApiSchema["LoginInputBody"];

export interface LoginResponse {
    user: UserProfile;
}

export const authApi = {
    login: async (payload: LoginPayload): Promise<LoginResponse> => {
        const {data} = await bffApi.post<LoginResponse>("/auth/login", payload);
        return data;
    },

    logout: async (): Promise<void> => {
        await bffApi.post("/auth/logout");
    },

    getMe: async(): Promise<UserProfile> => {
        const {data} = await bffApi.get<UserProfile>("/proxy/api/v1/admin/me");
        return data;
    },
};