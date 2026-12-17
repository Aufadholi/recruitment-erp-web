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
  jobLocationApi,
  type CreateJobLocationPayload,
  type ListJobLocationParams,
  type UpdateJobLocationPayload,
} from "../api/job-location.api";

export const jobLocationKeys = {
  all: ["master-data", "job-locations"] as const,
  list: (params?: ListJobLocationParams) =>
    [...jobLocationKeys.all, "list", params] as const,
};

export function useJobLocation(params: ListJobLocationParams) {
  return useQuery({
    queryKey: jobLocationKeys.list(params),
    queryFn: () => jobLocationApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateJobLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateJobLocationPayload) =>
      jobLocationApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobLocationKeys.all });
      toast.success("Lokasi kerja berhasil ditambahkan");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal menambahkan lokasi kerja"));
    },
  });
}

export function useUpdateJobLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateJobLocationPayload;
    }) => jobLocationApi.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobLocationKeys.all });
      toast.success("Lokasi kerja berhasil diperbarui");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal memperbarui lokasi kerja"));
    },
  });
}

export function useDeleteJobLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobLocationApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobLocationKeys.all });
      toast.success("Lokasi kerja berhasil dihapus");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal menghapus lokasi kerja"));
    },
  });
}
