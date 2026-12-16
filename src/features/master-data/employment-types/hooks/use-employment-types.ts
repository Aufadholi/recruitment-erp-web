"use client";

import {keepPreviousData, useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {employmentTypeApi, type CreateEmploymentTypePayload, type UpdateEmploymentTypePayload, type ListEmploymentTypeParams} from "@/features/master-data/employment-types/api/employment-type.api";

export const employmentTypeKeys = {
    all: ["master-data", "employment-types"] as const,
    list: (params?: ListEmploymentTypeParams) => 
    [...employmentTypeKeys.all, "list", params] as const
}

export function useEmploymentTypes(params: ListEmploymentTypeParams){
    return useQuery({
        queryKey: employmentTypeKeys.list(params),
        queryFn: () => employmentTypeApi.list(params),
        placeholderData: keepPreviousData
    });
}

export function useCreateEmploymentType(){
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateEmploymentTypePayload) =>
            employmentTypeApi.create(payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({queryKey: employmentTypeKeys.all});
        },
    });
}

export function useUpdateEMploymentType(){
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({id, payload}: {id: string; payload: UpdateEmploymentTypePayload;}) =>
            employmentTypeApi.update(id, payload),
        onSuccess: () => {
            void queryClient.invalidateQueries({queryKey: employmentTypeKeys.all});
        },
    });
}

export function useDeleteEmploymentType(){
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => employmentTypeApi.remove(id),
        onSuccess: () => {
            void queryClient.invalidateQueries({queryKey: employmentTypeKeys.all});
        },
    });
}
