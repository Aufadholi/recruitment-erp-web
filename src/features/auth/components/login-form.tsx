"use client";

import { useState, type FormEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Building03Icon,
  Loading03Icon,
  LockPasswordIcon,
  Mail01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/ui/error-banner";
import { Input } from "@/components/ui/input";
import { extractApiError } from "@/lib/api/axios";
import { useLoginMutation } from "../hooks/use-auth";

export function LoginForm() {
  const loginMutation = useLoginMutation();
  const [email, setEmail] = useState("admin@erp.local");
  const [password, setPassword] = useState("Admin123!");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  }

  const errorMessage = loginMutation.isError
    ? extractApiError(loginMutation.error, "Email atau Password tidak valid")
    : null;

  return (
    <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-2xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <HugeiconsIcon
            icon={Building03Icon}
            strokeWidth={1.8}
            className="size-5"
          />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-foreground">
            Recruitment ERP
          </h1>
          <p className="text-xs text-muted-foreground">
            Masuk ke Backoffice HR & Rekrutmen
          </p>
        </div>
      </div>

      <ErrorBanner message={errorMessage} size="sm" className="mb-4" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Email Perusahaan
          </label>
          <div className="relative">
            <HugeiconsIcon
              icon={Mail01Icon}
              strokeWidth={1.8}
              className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
            />
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@erp.local"
              className="pl-9"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Password
          </label>
          <div className="relative">
            <HugeiconsIcon
              icon={LockPasswordIcon}
              strokeWidth={1.8}
              className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground"
            />
            <Input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="pl-9"
            />
          </div>
        </div>

        <Button
          type="submit"
          isDisabled={loginMutation.isPending}
          className="h-10 w-full"
        >
          {loginMutation.isPending && (
            <HugeiconsIcon
              icon={Loading03Icon}
              strokeWidth={1.8}
              className="size-4 animate-spin"
            />
          )}
          {loginMutation.isPending ? "Memproses..." : "Masuk"}
        </Button>
      </form>
    </div>
  );
}
