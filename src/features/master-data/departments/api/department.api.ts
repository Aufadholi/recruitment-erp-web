import { api, type ApiSchema } from "@/lib/api/axios";
import type { paths } from "@/lib/api/schema";

export type DepartmentItem = ApiSchema["DepartmentItem"];
export type DepartmentListResponse = ApiSchema["PaginatedBodyDepartmentItem"];
export type DepartmentStatusFilter = "active" | "inactive" | "all";

export type CreateDepartmentPayload =
  paths["/api/v1/admin/departments"]["post"]["requestBody"]["content"]["application/json"];
export type UpdateDepartmentPayload =
  paths["/api/v1/admin/departments/{id}"]["patch"]["requestBody"]["content"]["application/json"];
export type ListDepartmentsParams =
  paths["/api/v1/admin/departments"]["get"]["parameters"]["query"];

export const departmentApi = {
  list: async (
    params?: ListDepartmentsParams
  ): Promise<DepartmentListResponse> => {
    const { data } = await api.get<DepartmentListResponse>(
      "/admin/departments",
      { params }
    );
    return data;
  },

  create: async (payload: CreateDepartmentPayload): Promise<DepartmentItem> => {
    const { data } = await api.post<DepartmentItem>(
      "/admin/departments",
      payload
    );
    return data;
  },

  update: async (
    id: string,
    payload: UpdateDepartmentPayload
  ): Promise<DepartmentItem> => {
    const { data } = await api.patch<DepartmentItem>(
      `/admin/departments/${id}`,
      payload
    );
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/admin/departments/${id}`);
  },
};
