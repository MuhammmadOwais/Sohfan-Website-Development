import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "@/lib/auth/session";
import { canManageSettings } from "@/lib/auth/rbac";
import { getSiteSettings, updateSiteSettings } from "@/lib/db/settings";
import { siteSettingsSchema } from "@/lib/validation/schemas";
import { writeAuditLog } from "@/lib/security/audit";
import { requireSameOrigin } from "@/lib/security/csrf";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canManageSettings(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const settings = await getSiteSettings();
  return NextResponse.json(settings);
}

export async function PATCH(req: NextRequest) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canManageSettings(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const json = await req.json().catch(() => null);
  const parsed = siteSettingsSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings." },
      { status: 400 }
    );
  }

  if (parsed.data.estimatedDeliveryDaysMax < parsed.data.estimatedDeliveryDaysMin) {
    return NextResponse.json(
      { error: "Max delivery days must be >= min delivery days." },
      { status: 400 }
    );
  }

  const updated = await updateSiteSettings(parsed.data);

  await writeAuditLog({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "SETTINGS_CHANGED",
    entityType: "site_settings",
    entityId: "global",
    metadata: {
      deliveryFee: updated.deliveryFee,
      freeShippingThreshold: updated.freeShippingThreshold,
    },
  });

  revalidatePath("/");
  revalidatePath("/privacy");
  revalidatePath("/terms");
  revalidatePath("/shipping");
  revalidatePath("/returns");

  return NextResponse.json({ ok: true, settings: updated });
}
