"use client";

import { useMemo, useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Loading03Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useProvinces,
  useRegencies,
} from "@/features/master-data/regions/hooks/use-region";
import { extractApiError } from "@/lib/api/axios";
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
  const [validationError, setValidationError] = useState<string | null>(null);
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
  const serverError = activeMutation.isError
    ? extractApiError(activeMutation.error, "Gagal menyimpan lokasi kerja")
    : null;
  const displayedError = validationError ?? serverError;

  function handleCountryChange(nextCountry: string) {
    setCountry(nextCountry);
    setValidationError(null);
    const nextIsIndonesia = nextCountry.trim().toLowerCase() === "indonesia";
    if (nextIsIndonesia !== isIndonesia) {
      setManualProvinceCode(null);
      setProvince("");
      setCity("");
    }
  }

  function handleProvinceSelect(nextCode: string) {
    setManualProvinceCode(nextCode);
    setValidationError(null);
    const selected = provinces.find((p) => p.code === nextCode);
    setProvince(selected?.name ?? "");
    setCity("");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setValidationError(null);

    if (isIndonesia && (!activeProvinceCode || !city.trim())) {
      setValidationError(
        "Provinsi dan Kota / Kabupaten wajib dipilih untuk lokasi di Indonesia."
      );
      return;
    }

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
      <ErrorBanner message={displayedError} size="sm" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="loc-code"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Kode Lokasi
          </label>
          <Input
            id="loc-code"
            type="text"
            required
            minLength={2}
            maxLength={32}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Contoh: SMG-HQ"
            className="uppercase"
          />
        </div>

        <div>
          <label
            htmlFor="loc-name"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Nama Lokasi / Kantor
          </label>
          <Input
            id="loc-name"
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Semarang Head Office"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="loc-country"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Negara
        </label>
        <Input
          id="loc-country"
          type="text"
          required
          minLength={2}
          maxLength={100}
          value={country}
          onChange={(e) => handleCountryChange(e.target.value)}
          placeholder="Indonesia"
        />
      </div>

      {isIndonesia ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="loc-province"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Provinsi
            </label>
            <Select
              aria-label="Provinsi"
              selectedKey={activeProvinceCode || null}
              isDisabled={provincesQuery.isLoading}
              onSelectionChange={(key) => {
                if (key) handleProvinceSelect(String(key));
              }}
              className="w-full"
            >
              <SelectTrigger id="loc-province" className="w-full">
                <SelectValue>
                  {provincesQuery.isLoading
                    ? "Memuat provinsi..."
                    : province || "-- Pilih Provinsi --"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {provinces.map((prov) => (
                  <SelectItem key={prov.code} id={prov.code}>
                    {prov.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="loc-city"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Kota / Kabupaten
            </label>
            <Select
              aria-label="Kota / Kabupaten"
              selectedKey={city || null}
              isDisabled={!activeProvinceCode || regenciesQuery.isLoading}
              onSelectionChange={(key) => {
                if (key) {
                  setCity(String(key));
                  setValidationError(null);
                }
              }}
              className="w-full"
            >
              <SelectTrigger id="loc-city" className="w-full">
                <SelectValue>
                  {!activeProvinceCode
                    ? "Pilih provinsi dulu"
                    : regenciesQuery.isLoading
                      ? "Memuat kota/kabupaten..."
                      : city || "-- Pilih Kota / Kabupaten --"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {hasLegacyCity && (
                  <SelectItem key={city} id={city}>
                    {city}
                  </SelectItem>
                )}
                {regencies.map((reg) => (
                  <SelectItem key={reg.code} id={reg.name}>
                    {reg.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="loc-province-text"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Provinsi / State{" "}
              <span className="text-muted-foreground">(opsional)</span>
            </label>
            <Input
              id="loc-province-text"
              type="text"
              maxLength={100}
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="Masukkan provinsi / state"
            />
          </div>

          <div>
            <label
              htmlFor="loc-city-text"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Kota
            </label>
            <Input
              id="loc-city-text"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Masukkan nama kota"
            />
          </div>
        </div>
      )}

      {isEdit && (
        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-background px-3 py-2.5">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          <span className="text-sm text-foreground">Status lokasi aktif</span>
        </label>
      )}

      <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
        <Button
          type="button"
          variant="outline"
          onPress={onClose}
          isDisabled={activeMutation.isPending}
        >
          Batal
        </Button>
        <Button type="submit" isDisabled={activeMutation.isPending}>
          {activeMutation.isPending && (
            <HugeiconsIcon
              icon={Loading03Icon}
              strokeWidth={1.8}
              className="size-4 animate-spin"
            />
          )}
          {isEdit ? "Simpan Perubahan" : "Tambah Lokasi"}
        </Button>
      </div>
    </form>
  );
}
