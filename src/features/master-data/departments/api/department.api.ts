import { api, type ApiSchema } from "@/lib/api/axios";

export type DepartmentItem = ApiSchema["DepartmentItem"];
export type DepartmentListResponse = ApiSchema["PaginatedBodyDepartmentItem"];
export type DepartmentStatusFilter = "active" | "inactive" | "all";

export interface ListDepartmentsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: DepartmentStatusFilter;
}

export interface CreateDepartmentPayload {
  code: string;
  name: string;
}

export interface UpdateDepartmentPayload {
  code?: string;
  name?: string;
  is_active?: boolean;
}

export const departmentApi = {
  list: async (params: ListDepartmentsParams): Promise<DepartmentListResponse> => {
    const { data } = await api.get<DepartmentListResponse>("/admin/departments", {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 10,
        status: params.status ?? "active",
        search: params.search?.trim() || undefined,
      },
    });
    return data;
  },

  create: async (payload: CreateDepartmentPayload): Promise<DepartmentItem> => {
    const { data } = await api.post<DepartmentItem>("/admin/departments", payload);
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