import {api, type ApiSchema} from "@/lib/api/axios";
import type {paths} from "@/lib/api/schema";

export type JobLevelItem = ApiSchema["JobLevelItem"];
export type JobLevelListResponse = ApiSchema["PaginatedBodyJobLevelItem"];
export type MasterStatusFilter = "active" | "inactive" | "all";

export type CreateJobLevelPayload = paths["/api/v1/admin/job-levels"]["post"]["requestBody"]["content"]["application/json"];
export type UpdateJobLevelPayload = paths["/api/v1/admin/job-levels/{id}"]["patch"]["requestBody"]["content"]["application/json"]
export type ListJobLevelParams = paths["/api/v1/admin/job-levels"]["get"]["parameters"]["query"];

export const jobLevelApi = {
    list: async(
        params: ListJobLevelParams
    ): Promise<JobLevelListResponse> => {
        const {data} = await api.get<JobLevelListResponse>(
            "/admin/job-levels", {params}
        )
        return data;
    },

    create: async(
        payload: CreateJobLevelPayload
    ): Promise<JobLevelItem> => {
        const {data} = await api.post<JobLevelItem>(
            "/admin/job-levels",
            payload
        )
        return data;
    },

    update: async(
        id: string,
        payload: UpdateJobLevelPayload
    ): Promise<JobLevelItem> => {
        const {data} = await api.patch<JobLevelItem>(
            `/admin/job-levels/${id}`,
            payload
        )
        return data;
    },

    remove: async (id: string): Promise<void> => {
        await api.delete(`/admin/job-levels/${id}`);
    }
}
