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
  departmentApi,
  type CreateDepartmentPayload,
  type ListDepartmentsParams,
  type UpdateDepartmentPayload,
} from "../api/department.api";

export const departmentKeys = {
  all: ["master-data", "departments"] as const,
  list: (params: ListDepartmentsParams) =>
    [...departmentKeys.all, "list", params] as const,
};

export function useDepartments(params: ListDepartmentsParams) {
  return useQuery({
    queryKey: departmentKeys.list(params),
    queryFn: () => departmentApi.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateDepartmentPayload) =>
      departmentApi.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: departmentKeys.all });
      toast.success("Departemen berhasil ditambahkan");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal menambahkan departemen"));
    },
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateDepartmentPayload;
    }) => departmentApi.update(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: departmentKeys.all });
      toast.success("Departemen berhasil diperbarui");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal memperbarui departemen"));
    },
  });
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => departmentApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: departmentKeys.all });
      toast.success("Departemen berhasil dihapus");
    },
    onError: (err) => {
      toast.error(extractApiError(err, "Gagal menghapus departemen"));
    },
  });
}
