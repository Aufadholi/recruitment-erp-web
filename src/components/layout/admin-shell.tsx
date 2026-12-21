"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { RouterProvider } from "react-aria-components";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Briefcase01Icon,
  Building03Icon,
  Clock01Icon,
  DashboardSquare01Icon,
  Globe02Icon,
  Layers01Icon,
  Location01Icon,
  Logout03Icon,
  Wrench01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  useLogoutMutation,
  usePermission,
} from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: IconSvgElement;
  permission?: string;
}

const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: "Utama",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: DashboardSquare01Icon },
    ],
  },
  {
    title: "Recruitment",
    items: [
      {
        label: "Job Postings",
        href: "/recruitment/job-postings",
        icon: Briefcase01Icon,
        permission: "job_postings:read",
      },
      {
        label: "Applications",
        href: "/recruitment/applications",
        icon: UserGroupIcon,
        permission: "applications:read",
      },
    ],
  },
  {
    title: "Master Data",
    items: [
      {
        label: "Departments",
        href: "/master-data/departments",
        icon: Building03Icon,
        permission: "departments:read",
      },
      {
        label: "Job Locations",
        href: "/master-data/job-locations",
        icon: Location01Icon,
        permission: "job_locations:read",
      },
      {
        label: "Job Levels",
        href: "/master-data/job-levels",
        icon: Layers01Icon,
        permission: "job_levels:read",
      },
      {
        label: "Employment Types",
        href: "/master-data/employment-types",
        icon: Clock01Icon,
        permission: "employment_types:read",
      },
      {
        label: "Skills",
        href: "/master-data/skills",
        icon: Wrench01Icon,
        permission: "skills:read",
      },
    ],
  },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, hasPermission } = usePermission();
  const logoutMutation = useLogoutMutation();

  return (
    <RouterProvider navigate={router.push}>
      <SidebarProvider>
        <Sidebar className="border-r border-sidebar-border bg-sidebar">
          <SidebarHeader className="flex h-14 flex-row items-center gap-2.5 border-b border-sidebar-border px-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <HugeiconsIcon
                icon={Building03Icon}
                strokeWidth={1.8}
                className="size-4"
              />
            </div>
            <span className="font-semibold tracking-tight text-foreground">
              Recruitment ERP
            </span>
          </SidebarHeader>

          <SidebarContent className="px-2 py-3">
            {NAV_SECTIONS.map((section) => {
              const visibleItems = section.items.filter(
                (item) => !item.permission || hasPermission(item.permission)
              );
              if (visibleItems.length === 0) return null;

              return (
                <SidebarGroup key={section.title} className="py-1.5">
                  <SidebarGroupLabel className="px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {section.title}
                  </SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {visibleItems.map((item) => {
                        const isActive =
                          pathname === item.href ||
                          pathname.startsWith(item.href + "/");

                        return (
                          <SidebarMenuItem key={item.href}>
                            <SidebarMenuButton
                              href={item.href}
                              isActive={isActive}
                              className={cn(
                                "rounded-lg border border-transparent text-sidebar-foreground transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                                isActive &&
                                  "border-[#948979]/40 bg-[#948979]/20 font-medium text-[#DFD0B8]"
                              )}
                            >
                              <HugeiconsIcon
                                icon={item.icon}
                                strokeWidth={1.8}
                                className="size-4 shrink-0"
                              />
                              <span>{item.label}</span>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              );
            })}
          </SidebarContent>

          <SidebarFooter className="border-t border-sidebar-border p-3">
            <SidebarMenu>
              <SidebarMenuItem>
                {/* <SidebarMenuButton
                  href="/jobs"
                  target="_blank"
                  className="justify-between text-xs text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground"
                >
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={Globe02Icon}
                      strokeWidth={1.8}
                      className="size-4 shrink-0"
                    />
                    <span>Lihat Portal Karier Publik</span>
                  </span>
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    strokeWidth={1.8}
                    className="size-3.5 shrink-0 text-muted-foreground"
                  />
                </SidebarMenuButton> */}
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isDisabled={logoutMutation.isPending}
                  onPress={() => logoutMutation.mutate()}
                  className="text-xs text-sidebar-foreground hover:bg-red-500/10 hover:text-red-400"
                >
                  <HugeiconsIcon
                    icon={Logout03Icon}
                    strokeWidth={1.8}
                    className="size-4 shrink-0"
                  />
                  <span>
                    {logoutMutation.isPending ? "Keluar..." : "Keluar"}
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex min-h-screen flex-1 flex-col bg-background">
          <header className="flex h-14 items-center justify-between border-b border-border bg-background px-6">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <SidebarTrigger className="md:hidden" />
              {user ? (
                <span>
                  Selamat datang kembali,{" "}
                  <span className="font-semibold text-foreground">
                    {user.full_name}
                  </span>
                </span>
              ) : (
                "Memuat profil..."
              )}
            </div>

            {user && (
              <div className="flex items-center gap-3">
                <Badge
                  variant="outline"
                  className="border-indigo-400/20 bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300"
                >
                  {user.role_code}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {user.email}
                </span>
              </div>
            )}
          </header>

          <main className="flex-1 p-6">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </RouterProvider>
  );
}
