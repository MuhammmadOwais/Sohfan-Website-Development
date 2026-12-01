import Link from "next/link";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export default async function NewsletterUnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  let unsubscribed = false;

  if (token && isMongoConfigured()) {
    try {
      const col = await collections.newsletter();
      const subscriber = await col.findOne({ unsubscribeToken: token.trim() });
      if (subscriber) {
        const now = new Date();
        await col.updateOne(
          { _id: subscriber._id },
          { $set: { unsubscribedAt: now, updatedAt: now } }
        );
        const usersCol = await collections.users();
        await usersCol.updateOne(
          { email: subscriber.email },
          { $set: { newsletterSubscribed: false, updatedAt: now } }
        );
        unsubscribed = true;
      }
    } catch {
      unsubscribed = false;
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-10">
        <p className="eyebrow-label">NEWSLETTER PREFERENCES</p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-[#171917]">
          {unsubscribed
            ? "You Have Been Unsubscribed"
            : "Invalid Unsubscribe Link"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#514B43]">
          {unsubscribed
            ? "Your email has been removed from future SOHFAN product announcements. You can re-subscribe anytime from your account settings."
            : "This unsubscribe token is missing or has already expired."}
        </p>
        <Link
          href="/"
          className="mt-7 inline-block bg-[#20211F] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#A67C52]"
        >
          Return to SOHFAN
        </Link>
      </div>
    </div>
  );
}
