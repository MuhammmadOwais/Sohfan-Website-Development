import { Collection, Document } from "mongodb";
import { getDb } from "./client";
import type {
  AdminInvitationDoc,
  AnalyticsEventDoc,
  AuditLogDoc,
  CartDoc,
  ContactMessageDoc,
  EmailJobDoc,
  FavouriteDoc,
  NewsletterSubscriberDoc,
  OrderDoc,
  ProductDoc,
  PushTokenDoc,
  ReviewDoc,
  SiteSettingsDoc,
  UserProfileDoc,
} from "@/types";

export interface RateLimitDoc {
  _id: string;
  count: number;
  resetAt: Date;
}

export async function getCollection<T extends Document>(
  name: string
): Promise<Collection<T>> {
  const db = await getDb();
  return db.collection<T>(name);
}

export const collections = {
  users: () => getCollection<UserProfileDoc>("user"),
  products: () => getCollection<ProductDoc>("products"),
  favourites: () => getCollection<FavouriteDoc>("favourites"),
  carts: () => getCollection<CartDoc>("carts"),
  orders: () => getCollection<OrderDoc>("orders"),
  reviews: () => getCollection<ReviewDoc>("reviews"),
  newsletter: () =>
    getCollection<NewsletterSubscriberDoc>("newsletter_subscribers"),
  pushTokens: () => getCollection<PushTokenDoc>("push_tokens"),
  analytics: () => getCollection<AnalyticsEventDoc>("analytics_events"),
  auditLogs: () => getCollection<AuditLogDoc>("audit_logs"),
  settings: () => getCollection<SiteSettingsDoc>("site_settings"),
  adminInvitations: () =>
    getCollection<AdminInvitationDoc>("admin_invitations"),
  contactMessages: () => getCollection<ContactMessageDoc>("contact_messages"),
  emailJobs: () => getCollection<EmailJobDoc>("email_jobs"),
  rateLimits: () => getCollection<RateLimitDoc>("rate_limits"),
};
