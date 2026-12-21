import {api, type ApiSchema} from "@/lib/api/axios";
import type {paths} from "@/lib/api/schema";

export type ApplicationStatus =
    | "APPLIED"
    | "PSIKOTEST"
    | "DISC"
    | "KRAEPELIN"
    | "ACCEPTED"
    | "REJECTED"
    | "WITHDRAW";

export type AdminTargetedStatus = 
    | "PSIKOTEST"
    | "DISC"
    | "KRAEPELIN"
    | "ACCEPTED"
    | "REJECTED";


export type AdminApplicationItem = ApiSchema["AdminApplicationItem"];
export type AdminApplicationDetail =
  paths["/api/v1/admin/applications/{id}"]["get"]["responses"][200]["content"]["application/json"];
export type AdminApplicationListResponse =
  paths["/api/v1/admin/applications"]["get"]["responses"][200]["content"]["application/json"];
export type ListAdminApplicationsParams =
  paths["/api/v1/admin/applications"]["get"]["parameters"]["query"];
export type UpdateApplicationStatusPayload = NonNullable<
  paths["/api/v1/admin/applications/{id}/status"]["patch"]["requestBody"]
>["content"]["application/json"];

export const applicationApi = {
  list: async (
    params: ListAdminApplicationsParams
  ): Promise<AdminApplicationListResponse> => {
    const cleaned = Object.fromEntries(
      Object.entries(params ?? {}).filter(
        ([, v]) => v !== "" && v !== undefined
      )
    );
    const { data } = await api.get<AdminApplicationListResponse>(
      "/admin/applications",
      { params: cleaned }
    );
    return data;
  },

  getById: async (id: string): Promise<AdminApplicationDetail> => {
    const { data } = await api.get<AdminApplicationDetail>(
      `/admin/applications/${id}`
    );
    return data;
  },

  updateStatus: async (
    id: string,
    payload: UpdateApplicationStatusPayload
  ): Promise<AdminApplicationDetail> => {
    const { data } = await api.patch<AdminApplicationDetail>(
      `/admin/applications/${id}/status`,
      payload
    );
    return data;
  },
};

export function getAdminFileProxyUrl(downloadPath: string): string {
  const normalized = downloadPath.startsWith("/")
    ? downloadPath
    : `/${downloadPath}`;
  return `/api/proxy${normalized}`;
}