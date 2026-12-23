"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authApi, type UserProfile } from "@/features/auth/api/auth.api";

export const AUTH_QUERY_KEY = ["auth", "me"] as const;

export function useCurrentUser(enabled = true) {
  return useQuery<UserProfile>({
    queryKey: AUTH_QUERY_KEY,
    queryFn: authApi.getMe,
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function usePermission() {
  const { data: user } = useCurrentUser();

  const hasPermission = useCallback(
    (permission: string) => {
      if (!user) return false;
      if (user.role_code === "SUPER_ADMIN") return true;
      return user.permissions?.includes(permission) ?? false;
    },
    [user]
  );
  return { user, hasPermission };
}

export function useLoginMutation() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, data.user);
      toast.success(`Selamat datang, ${data.user.full_name}`);
      router.replace("/dashboard");
      router.refresh();
    },
  });
}

export function useLogoutMutation() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.clear();
      toast.success("Berhasil keluar");
      router.replace("/");
      router.refresh();
    },
  });
}
