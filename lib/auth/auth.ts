import crypto from "node:crypto";
import { betterAuth, APIError } from "better-auth";
import { createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { getSyncDbClientForBetterAuth, isMongoConfigured } from "@/lib/db/client";
import { collections } from "@/lib/db/collections";
import { ensureDatabaseIndexes } from "@/lib/db/indexes";
import { passwordSchema } from "@/lib/validation/schemas";
import {
  sendResetPasswordEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
} from "@/lib/email/service";
import { logger } from "@/lib/security/logger";

function buildAuthInstance() {
  const mongoConn = isMongoConfigured() ? getSyncDbClientForBetterAuth() : null;
  if (!mongoConn) {
    throw new Error(
      "MONGODB_URI is required to initialize authentication."
    );
  }

  const baseUrl =
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";

  const secret =
    process.env.BETTER_AUTH_SECRET ||
    (process.env.NODE_ENV !== "production"
      ? "sohfan-dev-only-secret-change-in-production-32chars"
      : undefined);

  if (!secret) {
    throw new Error("BETTER_AUTH_SECRET must be set in production.");
  }

  const googleConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return betterAuth({
    appName: "SOHFAN",
    baseURL: baseUrl,
    secret,
    database: mongodbAdapter(mongoConn.db, {
      transaction: false,
    }),
    plugins: [nextCookies()],
    rateLimit: {
      enabled: true,
      window: 60,
      max: 25,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh daily
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
    advanced: {
      useSecureCookies: process.env.NODE_ENV === "production",
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
      },
    },
    user: {
      additionalFields: {
        firstName: {
          type: "string",
          required: false,
          defaultValue: "",
        },
        lastName: {
          type: "string",
          required: false,
          defaultValue: "",
        },
        role: {
          type: "string",
          required: false,
          defaultValue: "CUSTOMER",
          input: false,
        },
        status: {
          type: "string",
          required: false,
          defaultValue: "ACTIVE",
          input: false,
        },
        newsletterSubscribed: {
          type: "boolean",
          required: false,
          defaultValue: false,
        },
        newsletterSubscribedAt: {
          type: "date",
          required: false,
          input: false,
        },
        lastLoginAt: {
          type: "date",
          required: false,
          input: false,
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      autoSignIn: true,
      requireEmailVerification: false,
      async sendResetPassword({ user, url }) {
        const firstName =
          (user as { firstName?: string }).firstName ||
          user.name?.split(" ")[0] ||
          "Customer";
        await sendResetPasswordEmail(user.email, firstName, url);
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      async sendVerificationEmail({ user, url }) {
        const firstName =
          (user as { firstName?: string }).firstName ||
          user.name?.split(" ")[0] ||
          "Customer";
        await sendVerificationEmail(user.email, firstName, url);
      },
    },
    socialProviders: googleConfigured
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            mapProfileToUser: (profile) => {
              const parts = (profile.name || "").trim().split(/\s+/);
              return {
                firstName: profile.given_name || parts[0] || "",
                lastName:
                  profile.family_name || parts.slice(1).join(" ") || "",
              };
            },
          },
        }
      : undefined,
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (
          ctx.path === "/sign-up/email" ||
          ctx.path === "/reset-password" ||
          ctx.path === "/change-password"
        ) {
          const body = ctx.body as { password?: string; newPassword?: string } | undefined;
          const pwd = body?.newPassword ?? body?.password;
          if (typeof pwd === "string") {
            const parsed = passwordSchema.safeParse(pwd);
            if (!parsed.success) {
              throw new APIError("BAD_REQUEST", {
                message:
                  parsed.error.issues[0]?.message ||
                  "Password does not meet security requirements.",
              });
            }
          }
        }
      }),
    },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            try {
              await ensureDatabaseIndexes();
              const u = user as unknown as {
                id: string;
                email: string;
                name?: string;
                firstName?: string;
                lastName?: string;
                newsletterSubscribed?: boolean;
              };
              const firstName =
                u.firstName || u.name?.split(" ")[0] || "Friend";

              if (u.newsletterSubscribed) {
                const nlCol = await collections.newsletter();
                await nlCol.updateOne(
                  { email: u.email.toLowerCase() },
                  {
                    $set: {
                      userId: u.id,
                      subscribedAt: new Date(),
                      unsubscribedAt: null,
                      updatedAt: new Date(),
                    },
                    $setOnInsert: {
                      email: u.email.toLowerCase(),
                      source: "signup",
                      unsubscribeToken: crypto.randomBytes(24).toString("hex"),
                      createdAt: new Date(),
                    },
                  },
                  { upsert: true }
                );
                const usersCol = await collections.users();
                await usersCol.updateOne(
                  { email: u.email.toLowerCase() },
                  { $set: { newsletterSubscribedAt: new Date() } }
                );
              }

              const analyticsCol = await collections.analytics();
              await analyticsCol.insertOne({
                userId: u.id,
                sessionId: "auth",
                eventType: "SIGNUP",
                path: "/auth/sign-up",
                productId: null,
                timestamp: new Date(),
              });

              await sendWelcomeEmail(u.email, firstName);
            } catch (err) {
              logger.error("user_create_hook_error", err);
            }
          },
        },
      },
      session: {
        create: {
          after: async (session) => {
            try {
              const usersCol = await collections.users();
              const existing = await usersCol.findOne({
                email: { $exists: true },
                $or: [
                  { _id: session.userId },
                  { id: session.userId } as Record<string, unknown>,
                ],
              });

              if (existing && existing.status === "DISABLED") {
                throw new APIError("FORBIDDEN", {
                  message: "This account has been disabled.",
                });
              }

              await usersCol.updateOne(
                {
                  $or: [
                    { _id: session.userId },
                    { id: session.userId } as Record<string, unknown>,
                  ],
                },
                { $set: { lastLoginAt: new Date(), updatedAt: new Date() } }
              );

              const analyticsCol = await collections.analytics();
              await analyticsCol.insertOne({
                userId: session.userId,
                sessionId: session.id,
                eventType: "LOGIN",
                path: "/auth/sign-in",
                productId: null,
                timestamp: new Date(),
              });
            } catch (err) {
              if (err instanceof APIError) throw err;
              logger.error("session_create_hook_error", err);
            }
          },
        },
      },
    },
  });
}

type AuthInstance = ReturnType<typeof buildAuthInstance>;

declare global {
  var __sohfanBetterAuth: AuthInstance | undefined;
}

export function getAuth(): AuthInstance {
  if (!globalThis.__sohfanBetterAuth) {
    globalThis.__sohfanBetterAuth = buildAuthInstance();
  }
  return globalThis.__sohfanBetterAuth;
}
