"use client";

import { useState, useMemo, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { extractApiError } from "@/lib/api/axios";
import {
  useProvinces,
  useRegencies,
} from "@/features/master-data/regions/hooks/use-region";
import type { JobLocationItem } from "../api/job-location.api";
import {
  useCreateJobLocation,
  useUpdateJobLocation,
} from "../hooks/use-job-location";

interface JobLocationFormModalProps {
  isOpen: boolean;
  initialData: JobLocationItem | null;
  onClose: () => void;
}

export function JobLocationFormModal({
  isOpen,
  initialData,
  onClose,
}: JobLocationFormModalProps) {
  const isEdit = Boolean(initialData);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Job Location" : "Tambah Job Location"}
      description={
        isEdit
          ? "Perbarui detail kantor cabang, kota, provinsi, atau status aktif."
          : "Tambahkan lokasi penempatan kerja baru."
      }
      size="md"
    >
      {isOpen && (
        <JobLocationFormContent
          key={initialData?.id ?? "create"}
          initialData={initialData}
          onClose={onClose}
        />
      )}
    </Modal>
  );
}

function JobLocationFormContent({
  initialData,
  onClose,
}: {
  initialData: JobLocationItem | null;
  onClose: () => void;
}) {
  const isEdit = Boolean(initialData);
  const createMutation = useCreateJobLocation();
  const updateMutation = useUpdateJobLocation();

  const [code, setCode] = useState(initialData?.code ?? "");
  const [name, setName] = useState(initialData?.name ?? "");
  const [city, setCity] = useState(initialData?.city ?? "");
  const [province, setProvince] = useState(initialData?.province ?? "");
  const [country, setCountry] = useState(initialData?.country ?? "Indonesia");
  const [manualProvinceCode, setManualProvinceCode] = useState<string | null>(
    null
  );
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);
  const isIndonesia = country.trim().toLowerCase() === "indonesia";

  const provincesQuery = useProvinces(isIndonesia);
  const provinces = useMemo(
    () => provincesQuery.data ?? [],
    [provincesQuery.data]
  );

  // Saat mode Edit, cocokkan otomatis nama provinsi tersimpan ke kode provinsi tanpa useEffect
  const matchedProvinceCode = useMemo(() => {
    if (!province.trim()) return "";
    const target = province.trim().toLowerCase();
    return provinces.find((p) => p.name.toLowerCase() === target)?.code ?? "";
  }, [provinces, province]);

  const activeProvinceCode = manualProvinceCode ?? matchedProvinceCode;

  const regenciesQuery = useRegencies(activeProvinceCode, isIndonesia);
  const regencies = useMemo(
    () => regenciesQuery.data ?? [],
    [regenciesQuery.data]
  );

  const hasLegacyCity =
    Boolean(city) &&
    regencies.length > 0 &&
    !regencies.some((r) => r.name === city);
  const activeMutation = isEdit ? updateMutation : createMutation;
  const errorMessage = activeMutation.isError
    ? extractApiError(activeMutation.error, "Gagal menyimpan lokasi kerja")
    : null;

  function handleCountryChange(nextCountry: string) {
    setCountry(nextCountry);
    const nextIsIndonesia = nextCountry.trim().toLowerCase() === "indonesia";
    if (nextIsIndonesia !== isIndonesia) {
      setManualProvinceCode(null);
      setProvince("");
      setCity("");
    }
  }

  function handleProvinceSelect(nextCode: string) {
    setManualProvinceCode(nextCode);
    const selected = provinces.find((p) => p.code === nextCode);
    setProvince(selected?.name ?? "");
    setCity("");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedCode = code.trim().toUpperCase();
    const trimmedName = name.trim();
    const trimmedCity = city.trim();
    const trimmedProvince = province.trim();
    const trimmedCountry = country.trim() || "Indonesia";

    if (isEdit && initialData) {
      updateMutation.mutate(
        {
          id: initialData.id,
          payload: {
            code: trimmedCode,
            name: trimmedName,
            city: trimmedCity,
            province: trimmedProvince,
            country: trimmedCountry,
            is_active: isActive,
          },
        },
        { onSuccess: onClose }
      );
      return;
    }

    createMutation.mutate(
      {
        code: trimmedCode,
        name: trimmedName,
        city: trimmedCity,
        province: trimmedProvince || undefined,
        country: trimmedCountry,
      },
      { onSuccess: onClose }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="loc-code"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Kode Lokasi
          </label>
          <input
            id="loc-code"
            type="text"
            required
            minLength={2}
            maxLength={32}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Contoh: SMG-HQ"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="loc-name"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Nama Lokasi / Kantor
          </label>
          <input
            id="loc-name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Semarang Head Office"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="loc-country"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Negara
        </label>
        <input
          id="loc-country"
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={country}
          onChange={(e) => handleCountryChange(e.target.value)}
          placeholder="Indonesia"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
        />
      </div>

      {isIndonesia ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="loc-province"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Provinsi
            </label>
            <select
              id="loc-province"
              required
              value={activeProvinceCode}
              disabled={provincesQuery.isLoading}
              onChange={(e) => handleProvinceSelect(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="">
                {provincesQuery.isLoading
                  ? "Memuat provinsi..."
                  : "-- Pilih Provinsi --"}
              </option>
              {provinces.map((prov) => (
                <option key={prov.code} value={prov.code}>
                  {prov.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="loc-city"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Kota / Kabupaten
            </label>
            <select
              id="loc-city"
              required
              value={city}
              disabled={!activeProvinceCode || regenciesQuery.isLoading}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
            >
              <option value="">
                {!activeProvinceCode
                  ? "Pilih provinsi dulu"
                  : regenciesQuery.isLoading
                    ? "Memuat kota/kabupaten..."
                    : "-- Pilih Kota / Kabupaten --"}
              </option>
              {hasLegacyCity && <option value={city}>{city}</option>}
              {regencies.map((reg) => (
                <option key={reg.code} value={reg.name}>
                  {reg.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="loc-province-text"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Provinsi / State{" "}
              <span className="text-slate-400">(opsional)</span>
            </label>
            <input
              id="loc-province-text"
              type="text"
              maxLength={100}
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="Masukkan provinsi / state"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="loc-city-text"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Kota
            </label>
            <input
              id="loc-city-text"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Masukkan nama kota"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            />
          </div>
        </div>
      )}

      {isEdit && (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
          />
          <span className="text-sm text-slate-700">Status lokasi aktif</span>
        </label>
      )}

      <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={activeMutation.isPending}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={activeMutation.isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {activeMutation.isPending && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}
          {isEdit ? "Simpan Perubahan" : "Tambah Lokasi"}
        </button>
      </div>
    </form>
  );
}
