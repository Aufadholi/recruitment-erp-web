"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Building2,
  Clock,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import {
  useLogoutMutation,
  usePermission,
} from "@/features/auth/hooks/use-auth";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
}

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Utama",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "Recruitment",
    items: [
      {
        label: "Job Postings",
        href: "/recruitment/job-postings",
        icon: Briefcase,
        permission: "job_postings:read",
      },
    ],
  },
  {
    title: "Master Data",
    items: [
      {
        label: "Departments",
        href: "/master-data/departments",
        icon: Building2,
        permission: "departments:read",
      },
      {
        label: "Job Locations",
        href: "/master-data/job-locations",
        icon: MapPin,
        permission: "job_locations:read",
      },
      {
        label: "Job Levels",
        href: "/master-data/job-levels",
        icon: Layers,
        permission: "job_levels:read",
      },
      {
        label: "Employment Types",
        href: "/master-data/employment-types",
        icon: Clock,
        permission: "employment_types:read",
      },
      {
        label: "Skills",
        href: "/master-data/skills",
        icon: Wrench,
        permission: "skills:read",
      },
    ],
  },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, hasPermission } = usePermission();
  const logoutMutation = useLogoutMutation();

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Building2 className="h-4 w-4" />
          </div>
          <span className="font-semibold tracking-tight text-slate-900">
            Recruitment ERP
          </span>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto p-4">
          {NAV_SECTIONS.map((section) => {
            const visibleItems = section.items.filter(
              (item) => !item.permission || hasPermission(item.permission)
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.title}>
                <p className="mb-2 px-2.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  {section.title}
                </p>
                <div className="space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(item.href + "/");

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                          isActive
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <Link
            href="/jobs"
            target="_blank"
            className="mb-2 flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
          >
            <Globe className="h-4 w-4" />
            <span>Lihat Portal Karier Publik</span>
          </Link>
          <button
            type="button"
            disabled={logoutMutation.isPending}
            onClick={() => logoutMutation.mutate()}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            <span>{logoutMutation.isPending ? "Keluar..." : "Keluar"}</span>
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div className="text-sm text-slate-500">
            {user ? (
              <>
                Selamat datang kembali,{" "}
                <span className="font-medium text-slate-900">
                  {user.full_name}
                </span>
              </>
            ) : (
              "Memuat profil..."
            )}
          </div>
          {user && (
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                {user.role_code}
              </span>
              <span className="text-xs text-slate-500">{user.email}</span>
            </div>
          )}
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}