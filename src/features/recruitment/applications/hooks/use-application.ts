"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/axios";
import {
  applicationApi,
  type ListAdminApplicationsParams,
  type UpdateApplicationStatusPayload,
} from "../api/application.api";

export const applicationKeys = {
  all: ["admin", "applications"] as const,
  list: (params: ListAdminApplicationsParams) =>
    ["admin", "applications", "list", params] as const,
  detail: (id: string) => ["admin", "applications", "detail", id] as const,
};

export function useAdminApplications(params: ListAdminApplicationsParams) {
  return useQuery({
    queryKey: applicationKeys.list(params),
    queryFn: () => applicationApi.list(params),
  });
}

export function useAdminApplicationDetail(id: string) {
  return useQuery({
    queryKey: applicationKeys.detail(id),
    enabled: Boolean(id),
    queryFn: () => applicationApi.getById(id),
  });
}

export function useUpdateApplicationStatus(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateApplicationStatusPayload) =>
      applicationApi.updateStatus(id, payload),
    onSuccess: async (updated) => {
      queryClient.setQueryData(applicationKeys.detail(id), updated);
      await queryClient.invalidateQueries({
        queryKey: applicationKeys.all,
      });
      toast.success(`Status lamaran diperbarui ke ${updated.status}`);
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal memperbarui status lamaran"));
    },
  });
}
