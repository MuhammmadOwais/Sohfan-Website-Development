import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { ensureDatabaseIndexes } from "@/lib/db/indexes";
import { writeAuditLog } from "@/lib/security/audit";
import { consumeRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { requireSameOrigin } from "@/lib/security/csrf";

const bootstrapSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  secret: z.string().min(16),
});

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const ip = await getClientIp();
  const rl = await consumeRateLimit(`bootstrap:${ip}`, 5, 3600);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many bootstrap attempts." },
      { status: 429 }
    );
  }

  const configuredEmail = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const configuredSecret = process.env.INITIAL_ADMIN_SETUP_SECRET?.trim();

  if (!configuredEmail || !configuredSecret) {
    return NextResponse.json(
      { error: "Initial admin bootstrap is not enabled." },
      { status: 403 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = bootstrapSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid bootstrap request payload." },
      { status: 400 }
    );
  }

  if (
    parsed.data.email !== configuredEmail ||
    !timingSafeEquals(parsed.data.secret, configuredSecret)
  ) {
    return NextResponse.json(
      { error: "Invalid bootstrap credentials." },
      { status: 403 }
    );
  }

  await ensureDatabaseIndexes();
  const usersCol = await collections.users();

  const existingSuperAdmin = await usersCol.findOne({ role: "SUPER_ADMIN" });
  if (existingSuperAdmin) {
    return NextResponse.json(
      { error: "A Super Admin already exists." },
      { status: 409 }
    );
  }

  const targetUser = await usersCol.findOne({ email: configuredEmail });
  if (!targetUser) {
    return NextResponse.json(
      {
        error:
          "Please sign up with INITIAL_ADMIN_EMAIL first so your password is securely hashed via Better Auth, then run bootstrap.",
      },
      { status: 404 }
    );
  }

  await usersCol.updateOne(
    { email: configuredEmail },
    {
      $set: {
        role: "SUPER_ADMIN",
        status: "ACTIVE",
        emailVerified: true,
        updatedAt: new Date(),
      },
    }
  );

  await writeAuditLog({
    actorId: String(targetUser._id),
    actorRole: "SUPER_ADMIN",
    action: "SUPER_ADMIN_BOOTSTRAPPED",
    entityType: "user",
    entityId: String(targetUser._id),
    metadata: { email: configuredEmail },
  });

  return NextResponse.json({
    ok: true,
    message: "Super Admin role granted successfully.",
  });
}
