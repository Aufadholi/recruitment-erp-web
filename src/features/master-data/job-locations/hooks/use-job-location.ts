"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { jobLocationApi, type CreateJobLocationPayload, type UpdateJobLocationPayload, type ListJobLocationParams } from "../api/job-location.api";

export const jobLocationKeys = {
    all: ["master-data", "job-locations"] as const,
    list: (params?: ListJobLocationParams) => [...jobLocationKeys.all, "list", params] as const
}

export function useJobLocation(params: ListJobLocationParams){
    return useQuery({
        queryKey: jobLocationKeys.list(params),
        queryFn: () => jobLocationApi.list(params),
        placeholderData: keepPreviousData
    });
}

export function useCreateJobLocation(){
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateJobLocationPayload) =>
            jobLocationApi.create(payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({queryKey: jobLocationKeys.all});
        }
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
    },
  });
}

export function useDeleteJobLocation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => jobLocationApi.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobLocationKeys.all });
    },
  });
}