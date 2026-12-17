"use client";

import Link from "next/link";
import { Briefcase, Building2, MapPin, Wrench } from "lucide-react";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";

const QUICK_LINKS = [
  {
    title: "Job Postings",
    desc: "Kelola draf lowongan, status publikasi, dan kualifikasi skill",
    href: "/recruitment/job-postings",
    icon: Briefcase,
  },
  {
    title: "Departments",
    desc: "Atur struktur divisi dan departemen perusahaan",
    href: "/master-data/departments",
    icon: Building2,
  },
  {
    title: "Job Locations",
    desc: "Kelola kantor cabang, kota, dan area penempatan",
    href: "/master-data/job-locations",
    icon: MapPin,
  },
  {
    title: "Skills",
    desc: "Kelola daftar kompetensi teknis dan non-teknis",
    href: "/master-data/skills",
    icon: Wrench,
  },
];

export default function DashboardPage() {
  const { data: user } = useCurrentUser();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          Dashboard Recruitment ERP
        </h1>
        <p className="text-sm text-slate-500">
          Login sebagai {user?.email ?? "..."} ({user?.permissions?.length ?? 0}{" "}
          hak akses aktif)
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_LINKS.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-sm"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white">
                <Icon className="h-4 w-4" />
              </div>
              <h2 className="font-semibold text-slate-900">{card.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {card.desc}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
