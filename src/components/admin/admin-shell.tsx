"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  Factory,
  FolderTree,
  HelpCircle,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquareQuote,
  MessageSquareText,
  Package,
  ScrollText,
  Settings,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { toast } from "sonner";
import type { AdminUserPublic } from "@/types";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Match function — by default, exact match for /admin, startsWith for the rest. */
  match?: (pathname: string) => boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    match: (p) => p === "/admin",
  },
  { label: "Produk", href: "/admin/products", icon: Package },
  { label: "Layanan", href: "/admin/services", icon: Wrench },
  { label: "Kategori", href: "/admin/categories", icon: FolderTree },
  { label: "Inquiry", href: "/admin/inquiries", icon: MessageSquareText },
  { label: "Testimoni", href: "/admin/testimonials", icon: MessageSquareQuote },
  { label: "FAQ", href: "/admin/faqs", icon: HelpCircle },
  { label: "Industri", href: "/admin/industries", icon: Factory },
  {
    label: "Profil Perusahaan",
    href: "/admin/profile",
    icon: Building2,
  },
  { label: "Hero Section", href: "/admin/hero", icon: ImageIcon },
  {
    label: "Pengaturan Situs",
    href: "/admin/settings",
    icon: Settings,
  },
  { label: "Ubah Password", href: "/admin/settings/password", icon: KeyRound },
  { label: "Log Aktivitas", href: "/admin/activity-logs", icon: ScrollText },
];

function isActive(item: NavItem, pathname: string): boolean {
  if (item.match) return item.match(pathname);
  return pathname === item.href || pathname.startsWith(item.href + "/");
}

function getCrumb(pathname: string): { label: string; href?: string }[] {
  const crumbs: { label: string; href?: string }[] = [
    { label: "Admin", href: "/admin" },
  ];
  if (pathname === "/admin") return crumbs;

  const segments = pathname.replace(/^\/admin\/?/, "").split("/").filter(Boolean);
  if (segments.length === 0) return crumbs;

  const labelMap: Record<string, string> = {
    products: "Produk",
    services: "Layanan",
    categories: "Kategori",
    inquiries: "Inquiry",
    testimonials: "Testimoni",
    faqs: "FAQ",
    industries: "Industri",
    profile: "Profil Perusahaan",
    hero: "Hero Section",
    settings: "Pengaturan Situs",
    password: "Ubah Password",
    "activity-logs": "Log Aktivitas",
    new: "Tambah",
  };

  let acc = "/admin";
  for (const seg of segments) {
    acc = `${acc}/${seg}`;
    const isId = seg.length > 8 && !labelMap[seg] && seg !== "new";
    crumbs.push({
      label: labelMap[seg] || (isId ? "Detail" : seg),
      href: acc,
    });
  }
  return crumbs;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminUserPublic;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const crumbs = useMemo(() => getCrumb(pathname), [pathname]);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      toast.success("Berhasil keluar");
      router.replace("/admin/login");
      router.refresh();
    } catch {
      toast.error("Gagal keluar. Coba lagi.");
    }
  }

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <Sidebar collapsible="icon" className="border-r">
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 py-2">
            <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="size-4" />
            </div>
            <div className="flex flex-col leading-none group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-semibold tracking-tight">
                DUTA ENGINEERING
              </span>
              <span className="text-[11px] text-muted-foreground">
                Admin Panel
              </span>
            </div>
          </div>
        </SidebarHeader>
        <Separator />
        <SidebarContent>
          <SidebarMenu>
            {NAV_ITEMS.map((item) => {
              const active = isActive(item, pathname);
              const Icon = item.icon;
              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={active}
                    tooltip={item.label}
                  >
                    <Link href={item.href}>
                      <Icon className="size-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-2 rounded-md border bg-muted/40 p-2 group-data-[collapsible=icon]:hidden">
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-[11px]">
                {initials(admin.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col leading-tight">
              <span className="truncate text-xs font-medium">{admin.name}</span>
              <span className="truncate text-[11px] text-muted-foreground">
                {admin.email}
              </span>
            </div>
          </div>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Logout"
                disabled={pending}
                onClick={() => startTransition(handleLogout)}
              >
                {pending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <LogOut className="size-4" />
                )}
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 h-5" />
          <Breadcrumb>
            <BreadcrumbList>
              {crumbs.map((c, i) => {
                const last = i === crumbs.length - 1;
                return (
                  <span key={i} className="flex items-center gap-2">
                    {i > 0 && <BreadcrumbSeparator />}
                    <BreadcrumbItem>
                      {last || !c.href ? (
                        <BreadcrumbPage>{c.label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink asChild>
                          <Link href={c.href}>{c.label}</Link>
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                  </span>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {admin.email}
            </span>
            <Avatar className="size-7">
              <AvatarFallback className="bg-primary text-primary-foreground text-[10px]">
                {initials(admin.name)}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-muted/20 p-4 md:p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
