import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { getAuth } from "./auth";
import { isMongoConfigured } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import type { AccountStatus, UserRole } from "@/types";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  emailVerified: boolean;
  role: UserRole;
  status: AccountStatus;
  newsletterSubscribed: boolean;
  image?: string | null;
}

export async function getServerSession(): Promise<{
  user: AuthenticatedUser;
} | null> {
  if (!isMongoConfigured()) return null;

  try {
    const auth = getAuth();
    const hdrs = await headers();
    const session = await auth.api.getSession({ headers: hdrs });
    if (!session?.user) return null;

    const usersCol = await collections.users();
    const filterOr: Array<Record<string, unknown>> = [
      { email: session.user.email.toLowerCase() },
      { _id: session.user.id },
    ];
    if (ObjectId.isValid(session.user.id)) {
      filterOr.push({ _id: new ObjectId(session.user.id) });
    }

    const dbUser = await usersCol.findOne({ $or: filterOr });
    const role = (dbUser?.role as UserRole) || "CUSTOMER";
    const status = (dbUser?.status as AccountStatus) || "ACTIVE";

    if (status === "DISABLED") {
      return null;
    }

    const nameParts = (session.user.name || "").trim().split(/\s+/);
    return {
      user: {
        id: session.user.id,
        email: session.user.email.toLowerCase(),
        name: session.user.name || "",
        firstName: dbUser?.firstName || nameParts[0] || "",
        lastName: dbUser?.lastName || nameParts.slice(1).join(" ") || "",
        emailVerified: Boolean(session.user.emailVerified),
        role,
        status,
        newsletterSubscribed: Boolean(dbUser?.newsletterSubscribed),
        image: session.user.image ?? null,
      },
    };
  } catch {
    return null;
  }
}

export async function requireAuthenticatedPage(
  redirectTo = "/auth/sign-in"
): Promise<AuthenticatedUser> {
  const session = await getServerSession();
  if (!session) {
    redirect(redirectTo);
  }
  return session.user;
}

export async function requireRolePage(
  allowed: (role: UserRole) => boolean,
  fallbackPath = "/account"
): Promise<AuthenticatedUser> {
  const user = await requireAuthenticatedPage("/auth/sign-in");
  if (!allowed(user.role)) {
    redirect(fallbackPath);
  }
  return user;
}
