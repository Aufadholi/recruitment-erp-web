"use client";

import Link from "next/link";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Briefcase01Icon,
  Building03Icon,
  Location01Icon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import { PageHeader } from "@/components/ui/page-header";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";

const QUICK_LINKS: {
  title: string;
  desc: string;
  href: string;
  icon: IconSvgElement;
}[] = [
  {
    title: "Job Postings",
    desc: "Kelola draf lowongan, status publikasi, dan kualifikasi skill",
    href: "/recruitment/job-postings",
    icon: Briefcase01Icon,
  },
  {
    title: "Departments",
    desc: "Atur struktur divisi dan departemen perusahaan",
    href: "/master-data/departments",
    icon: Building03Icon,
  },
  {
    title: "Job Locations",
    desc: "Kelola kantor cabang, kota, dan area penempatan",
    href: "/master-data/job-locations",
    icon: Location01Icon,
  },
  {
    title: "Skills",
    desc: "Kelola daftar kompetensi teknis dan non-teknis",
    href: "/master-data/skills",
    icon: Wrench01Icon,
  },
];

export default function DashboardPage() {
  const { data: user } = useCurrentUser();

  return (
    <div className="space-y-6">
      <PageHeader
        sectionLabel="Utama"
        currentLabel="Dashboard"
        title="Dashboard Recruitment ERP"
        description={`Login sebagai ${user?.email ?? "..."} (${user?.permissions?.length ?? 0} hak akses aktif)`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_LINKS.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-xl border border-border bg-card p-5 transition hover:border-[#948979]/50 hover:bg-secondary/40"
          >
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#948979]/15 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
              <HugeiconsIcon
                icon={card.icon}
                strokeWidth={1.8}
                className="size-4"
              />
            </div>
            <h2 className="font-semibold text-foreground">{card.title}</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {card.desc}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
