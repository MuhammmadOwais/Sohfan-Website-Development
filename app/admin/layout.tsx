import type { Metadata } from "next";
import { requireRolePage } from "@/lib/auth/session";
import { canAccessAdminArea } from "@/lib/auth/rbac";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Studio",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRolePage(canAccessAdminArea, "/account");

  return (
    <div className="flex min-h-screen flex-col bg-[#F4EEE5] lg:flex-row">
      <AdminSidebar role={user.role} userEmail={user.email} />
      <div className="min-w-0 flex-1">
        <header className="border-b border-[#D8CCBD] bg-[#FBF9F5] px-6 py-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#82786D]">
              SOHFAN Studio Workspace
            </span>
            <span className="border border-[#D8CCBD] bg-[#F4EEE5] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#1D211F]">
              {user.role.replace("_", " ")}
            </span>
          </div>
        </header>
        <main className="p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
