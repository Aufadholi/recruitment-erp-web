import { api, type ApiSchema } from "@/lib/api/axios";
import type { paths } from "@/lib/api/schema";

export type SkillItem = ApiSchema["SkillItem"];
export type SkillListResponse = ApiSchema["PaginatedBodySkillItem"];
export type MasterStatusFilter = "active" | "inactive" | "all";

export type CreateSkillPayload =
  paths["/api/v1/admin/skills"]["post"]["requestBody"]["content"]["application/json"];
export type UpdateSkillPayload =
  paths["/api/v1/admin/skills/{id}"]["patch"]["requestBody"]["content"]["application/json"];
export type ListSkillsParams =
  paths["/api/v1/admin/skills"]["get"]["parameters"]["query"];

export const skillApi = {
  list: async (params: ListSkillsParams): Promise<SkillListResponse> => {
    const { data } = await api.get<SkillListResponse>("/admin/skills", {
      params,
    });
    return data;
  },

  create: async (payload: CreateSkillPayload): Promise<SkillItem> => {
    const { data } = await api.post<SkillItem>("/admin/skills", payload);
    return data;
  },

  update: async (
    id: string,
    payload: UpdateSkillPayload
  ): Promise<SkillItem> => {
    const { data } = await api.patch<SkillItem>(`/admin/skills/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/admin/skills/${id}`);
  },
};
