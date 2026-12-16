import {api, type ApiSchema} from "@/lib/api/axios";
import type {paths} from "@/lib/api/schema";

export type JobLocationItem = ApiSchema["JobLocationItem"];
export type JobLocationListResponse = ApiSchema["PaginatedBodyJobLocationItem"];
export type MasterStatusFilter = "active" | "inactive" | "all";

export type CreateJobLocationPayload = paths["/api/v1/admin/job-locations"]["post"]["requestBody"]["content"]["application/json"];
export type UpdateJobLocationPayload = paths["/api/v1/admin/job-locations/{id}"]["patch"]["requestBody"]["content"]["application/json"];
export type ListJobLocationParams = paths["/api/v1/admin/job-locations"]["get"]["parameters"]["query"];

export const jobLocationApi = {
    list: async(
        params: ListJobLocationParams
    ): Promise<JobLocationListResponse> => {
        const {data} = await api.get<JobLocationListResponse>(
            "/admin/job-locations", {params}
        )
        return data;
    },

    create: async(
        payload: CreateJobLocationPayload
    ): Promise<JobLocationItem> => {
        const {data} = await api.post<JobLocationItem>(
            "/admin/job-locations",
            payload
        )
        return data;
    },

    update: async(
        id: string,
        payload: UpdateJobLocationPayload
    ): Promise<JobLocationItem> => {
        const {data} = await api.patch<JobLocationItem>(
            `/admin/job-locations/${id}`,
            payload
        )
        return data;
    },

    remove: async (id: string): Promise<void> => {
        await api.delete(`/admin/job-locations/${id}`);
    }
};