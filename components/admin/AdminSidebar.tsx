"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingCart,
  Users,
  MessageSquare,
  Mail,
  BarChart3,
  ShieldCheck,
  FileText,
  Settings,
  ArrowLeft,
  LogOut,
} from "lucide-react";
import { SOHFAN_MEDIA } from "@/lib/constants/media";
import { authClient } from "@/lib/auth/client";
import type { UserRole } from "@/types";
import { cn } from "@/lib/utils";

const SUPER_ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/products/new", label: "Add Product", icon: PlusCircle },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/admins", label: "Admins", icon: ShieldCheck },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const PRODUCT_ADMIN_NAV = [
  { href: "/admin/products/new", label: "Add Product", icon: PlusCircle },
];

export function AdminSidebar({
  role,
  userEmail,
}: {
  role: UserRole;
  userEmail: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const links =
    role === "SUPER_ADMIN" ? SUPER_ADMIN_NAV : PRODUCT_ADMIN_NAV;

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="flex w-full flex-col justify-between border-b border-[#34332E] bg-[#20211F] text-[#F4EEE5] lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div>
        <div className="flex items-center justify-between border-b border-[#34332E] px-5 py-5">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src={SOHFAN_MEDIA.mainLogo}
              alt="SOHFAN"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            <div>
              <div className="font-serif text-lg font-semibold tracking-[0.2em] text-white">
                SOHFAN
              </div>
              <div className="text-[9px] uppercase tracking-[0.2em] text-[#D7C1A5]">
                {role === "SUPER_ADMIN" ? "SUPER ADMIN" : "PRODUCT ADMIN"}
              </div>
            </div>
          </Link>
        </div>

        <nav
          aria-label="Admin navigation"
          className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:overflow-visible"
        >
          {links.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href ||
                  (item.href !== "/admin/products/new" &&
                    pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex shrink-0 items-center gap-3 px-3.5 py-2.5 text-xs font-medium tracking-wide transition-colors",
                  active
                    ? "bg-[#A67C52] text-white"
                    : "text-[#D7C1A5] hover:bg-[#2B2B27] hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="hidden border-t border-[#34332E] p-4 lg:block">
        <p className="truncate text-[11px] text-[#A9A196]">{userEmail}</p>
        <div className="mt-3 flex flex-col gap-2">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs text-[#F4EEE5] hover:text-[#A67C52]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 text-left text-xs text-[#C9C1B5] hover:text-red-300 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
