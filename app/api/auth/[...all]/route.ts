import { NextRequest, NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth/auth";
import { isMongoConfigured } from "@/lib/db/client";

export async function GET(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }
  const handler = toNextJsHandler(getAuth());
  return handler.GET(req);
}

export async function POST(req: NextRequest) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }
  const handler = toNextJsHandler(getAuth());
  return handler.POST(req);
}
