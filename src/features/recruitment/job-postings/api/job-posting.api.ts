import { api, type ApiSchema } from "@/lib/api/axios";
import type { paths } from "@/lib/api/schema";

export type AdminJobPostingItem = ApiSchema["AdminJobPostingItem"];
export type AdminJobPostingDetail = ApiSchema["AdminJobPostingDetail"];
export type AdminJobPostingListResponse =
  ApiSchema["PaginatedBodyAdminJobPostingItem"];
export type JobSkillInput = ApiSchema["JobSkillInput"];
export type JobSkillItem = ApiSchema["JobSkillItem"];

export type JobPostingStatus = "DRAFT" | "PUBLISHED" | "CLOSED" | "ARCHIVED";
export type WorkMode = "ONSITE" | "HYBRID" | "REMOTE";

export type CreateJobPostingPayload =
  paths["/api/v1/admin/job-postings"]["post"]["requestBody"]["content"]["application/json"];

export type UpdateJobPostingPayload =
  paths["/api/v1/admin/job-postings/{id}"]["patch"]["requestBody"]["content"]["application/json"];

export type ChangeJobPostingStatusPayload =
  ApiSchema["ChangeJobPostingStatusInputBody"];

export type ListJobPostingsParams =
  paths["/api/v1/admin/job-postings"]["get"]["parameters"]["query"];

export const jobPostingApi = {
  list: async (
    params: ListJobPostingsParams
  ): Promise<AdminJobPostingListResponse> => {
    const { data } = await api.get<AdminJobPostingListResponse>(
      "/admin/job-postings",
      { params }
    );
    return data;
  },

  getById: async (id: string): Promise<AdminJobPostingDetail> => {
    const { data } = await api.get<AdminJobPostingDetail>(
      `/admin/job-postings/${id}`
    );
    return data;
  },

  create: async (
    payload: CreateJobPostingPayload
  ): Promise<AdminJobPostingDetail> => {
    const { data } = await api.post<AdminJobPostingDetail>(
      "/admin/job-postings",
      payload
    );
    return data;
  },

  update: async (
    id: string,
    payload: UpdateJobPostingPayload
  ): Promise<AdminJobPostingDetail> => {
    const { data } = await api.patch<AdminJobPostingDetail>(
      `/admin/job-postings/${id}`,
      payload
    );
    return data;
  },

  changeStatus: async (
    id: string,
    payload: ChangeJobPostingStatusPayload
  ): Promise<AdminJobPostingDetail> => {
    const { data } = await api.patch<AdminJobPostingDetail>(
      `/admin/job-postings/${id}/status`,
      payload
    );
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/admin/job-postings/${id}`);
  },
};
