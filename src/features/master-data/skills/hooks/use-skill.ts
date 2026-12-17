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
  skillApi,
  type CreateSkillPayload,
  type ListSkillsParams,
  type UpdateSkillPayload,
} from "../api/skill.api";

export const skillKeys = {
  all: ["master-data", "skills"] as const,
  list: (params: ListSkillsParams) =>
    [...skillKeys.all, "list", params] as const,
};

export function useSkills(params: ListSkillsParams) {
  return useQuery({
    queryKey: skillKeys.list(params),
    queryFn: () => skillApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateSkillPayload) => skillApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: skillKeys.all });
      toast.success("Skill berhasil ditambahkan");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal menambahkan skill"));
    },
  });
}

export function useUpdateSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateSkillPayload;
    }) => skillApi.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: skillKeys.all });
      toast.success("Skill berhasil diperbarui");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal memperbarui skill"));
    },
  });
}

export function useDeleteSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => skillApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: skillKeys.all });
      toast.success("Skill berhasil dihapus");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal menghapus skill"));
    },
  });
}
