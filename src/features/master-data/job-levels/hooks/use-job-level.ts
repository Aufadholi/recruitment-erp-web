"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { extractApiError } from "@/lib/api/axios";
import {
  jobLevelApi,
  type CreateJobLevelPayload,
  type ListJobLevelParams,
  type UpdateJobLevelPayload,
} from "../api/job-level.api";

export const jobLevelKeys = {
  all: ["master-data", "job-levels"] as const,
  list: (params?: ListJobLevelParams) =>
    [...jobLevelKeys.all, "list", params] as const,
};

export function useJobLevelType(params: ListJobLevelParams) {
  return useQuery({
    queryKey: jobLevelKeys.list(params),
    queryFn: () => jobLevelApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateJobLevel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateJobLevelPayload) => jobLevelApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobLevelKeys.all });
      toast.success("Job level berhasil ditambahkan");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal menambahkan job level"));
    },
  });
}

export function useUpdateJobLevel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateJobLevelPayload;
    }) => jobLevelApi.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobLevelKeys.all });
      toast.success("Job level berhasil diperbarui");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal memperbarui job level"));
    },
  });
}

export function useDeleteJobLevel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobLevelApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobLevelKeys.all });
      toast.success("Job level berhasil dihapus");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal menghapus job level"));
    },
  });
}
