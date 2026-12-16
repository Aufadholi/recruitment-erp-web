"use client";

import {useQuery} from "@tanstack/react-query";
import {regionApi} from "@/features/master-data/regions/api/region.api";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const regionKeys = {
    provinces: ["master-data", "regions", "provinces"] as const,
    regions: (provinceCode: string) => ["regions", provinceCode] as const,
};

export function useProvinces(enabled = true) {
    return useQuery({
        queryKey: regionKeys.provinces,
        queryFn: () => regionApi.listProvinces(),
        enabled,
        staleTime: ONE_DAY_MS,
    });
}

export function useRegencies(provinceCode: string, enabled = true) {
    return useQuery({
        queryKey: regionKeys.regions(provinceCode),
        queryFn: () => regionApi.listRegencies(provinceCode),
        enabled: enabled && provinceCode.length === 2,
        staleTime: ONE_DAY_MS,
    });
}