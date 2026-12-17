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
  jobPostingApi,
  type ChangeJobPostingStatusPayload,
  type CreateJobPostingPayload,
  type ListJobPostingsParams,
  type UpdateJobPostingPayload,
} from "../api/job-posting.api";

export const jobPostingKeys = {
  all: ["recruitment", "job-postings"] as const,
  lists: () => [...jobPostingKeys.all, "list"] as const,
  list: (params: ListJobPostingsParams) =>
    [...jobPostingKeys.lists(), params] as const,
  details: () => [...jobPostingKeys.all, "detail"] as const,
  detail: (id: string) => [...jobPostingKeys.details(), id] as const,
};

export function useJobPostings(params: ListJobPostingsParams) {
  return useQuery({
    queryKey: jobPostingKeys.list(params),
    queryFn: () => jobPostingApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useJobPostingDetail(id: string) {
  return useQuery({
    queryKey: jobPostingKeys.detail(id),
    queryFn: () => jobPostingApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useCreateJobPosting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateJobPostingPayload) =>
      jobPostingApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobPostingKeys.lists() });
      toast.success("Lowongan pekerjaan berhasil dibuat");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal membuat lowongan pekerjaan"));
    },
  });
}

export function useUpdateJobPosting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateJobPostingPayload;
    }) => jobPostingApi.update(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(jobPostingKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: jobPostingKeys.lists() });
      toast.success("Lowongan pekerjaan berhasil diperbarui");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal memperbarui lowongan pekerjaan"));
    },
  });
}

export function useChangeJobPostingStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ChangeJobPostingStatusPayload;
    }) => jobPostingApi.changeStatus(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(jobPostingKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: jobPostingKeys.lists() });
      toast.success(`Status lowongan diubah menjadi ${updated.status}`);
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal mengubah status lowongan"));
    },
  });
}

export function useDeleteJobPosting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobPostingApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobPostingKeys.all });
      toast.success("Lowongan pekerjaan berhasil dihapus");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal menghapus lowongan pekerjaan"));
    },
  });
}
