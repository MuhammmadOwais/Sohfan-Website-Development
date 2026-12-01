import { getServerSession } from "@/lib/auth/session";
import { getSiteSettings } from "@/lib/db/settings";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, settings] = await Promise.all([
    getServerSession(),
    getSiteSettings(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        user={session?.user ?? null}
        freeShippingThreshold={settings.freeShippingThreshold}
        currency={settings.currency}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
