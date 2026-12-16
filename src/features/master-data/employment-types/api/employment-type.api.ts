import {api, type ApiSchema} from "@/lib/api/axios";
import type {paths} from "@/lib/api/schema";

export type EmploymentTypeItem = ApiSchema["EmploymentTypeItem"];
export type EmploymentTypeListResponse = ApiSchema["PaginatedBodyEmploymentTypeItem"];
export type MasterStatusFilter = "active" | "inactive" | "all";

export type CreateEmploymentTypePayload = paths["/api/v1/admin/employment-types"]["post"]["requestBody"]["content"]["application/json"];
export type UpdateEmploymentTypePayload = paths["/api/v1/admin/employment-types/{id}"]["patch"]["requestBody"]["content"]["application/json"]
export type ListEmploymentTypeParams = paths["/api/v1/admin/employment-types"]["get"]["parameters"]["query"];

export const employmentTypeApi = {
    list: async(
        params?: ListEmploymentTypeParams
    ): Promise<EmploymentTypeListResponse> => {
        const {data} = await api.get<EmploymentTypeListResponse>(
            "/admin/employment-types", {params});
        return data;
    },


    create:async (
        payload: CreateEmploymentTypePayload
    ): Promise<EmploymentTypeItem> => {
        const {data} =  await api.post<EmploymentTypeItem>(
            "admin/emplopyment-types",
            payload
        )
        return data;
    },

    update: async(
        id: string,
        payload: UpdateEmploymentTypePayload
    ): Promise<EmploymentTypeItem> => {
        const {data} = await api.patch<EmploymentTypeItem>(
            `/admin/employment-types/${id}`,
            payload
        )
        return data;
    },

    remove: async (id: string): Promise<void> => {
        await api.delete(`/admin/employment-types/${id}`);
    }
}