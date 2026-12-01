import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { canCreateProduct } from "@/lib/auth/rbac";
import {
  generateProductUploadSignature,
  isCloudinaryConfigured,
} from "@/lib/cloudinary/server";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { requireSameOrigin } from "@/lib/security/csrf";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const signRequestSchema = z.object({
  productFolderId: z.string().trim().min(1).max(64).default("draft"),
  fileName: z.string().trim().min(1).max(180),
  contentType: z.string().trim(),
  fileSize: z.number().int().positive(),
});

export async function POST(req: NextRequest) {
  const csrfError = requireSameOrigin(req);
  if (csrfError) return csrfError;
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  if (!canCreateProduct(session.user.role)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const rl = await consumeRateLimit(`cl-sign:${session.user.id}`, 40, 600);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many upload requests." },
      { status: 429 }
    );
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary credentials are not configured on the server." },
      { status: 503 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = signRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid upload metadata." },
      { status: 400 }
    );
  }

  if (!ALLOWED_MIME_TYPES.has(parsed.data.contentType)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, WebP, or AVIF images are allowed." },
      { status: 400 }
    );
  }

  const ext = parsed.data.fileName.split(".").pop()?.toLowerCase() || "";
  if (!["jpg", "jpeg", "png", "webp", "avif"].includes(ext)) {
    return NextResponse.json(
      { error: "Unsupported image file extension." },
      { status: 400 }
    );
  }

  if (parsed.data.fileSize > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Image size must not exceed 5 MB." },
      { status: 400 }
    );
  }

  const signed = generateProductUploadSignature(parsed.data.productFolderId);
  return NextResponse.json(signed);
}
