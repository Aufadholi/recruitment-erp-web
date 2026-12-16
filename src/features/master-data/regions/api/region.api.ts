import {api, type ApiSchema} from "@/lib/api/axios";

export type RegionItem = ApiSchema["RegionItem"];
export type RegionListResponse = ApiSchema["RegionListBody"];

export const regionApi = {
    listProvinces: async(): Promise<RegionItem[]> => {
        const {data} = await api.get<RegionListResponse>("/regions/provinces");
        return data.data ?? [];
    },

    listRegencies: async(provinceCode: string): Promise<RegionItem[]> => {
        const {data} = await api.get<RegionListResponse>(`/regions/provinces/${provinceCode}/regencies`);
        return data.data ?? [];
    },
};
