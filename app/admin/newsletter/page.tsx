import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterPage() {
  await requireRolePage(isSuperAdmin, "/admin/products/new");

  let subscribers: Array<{
    id: string;
    email: string;
    source: string;
    subscribedAt: Date;
    unsubscribedAt?: Date | null;
  }> = [];
  let recentJobs: Array<{
    id: string;
    type: string;
    to: string;
    subject: string;
    status: string;
    attempts: number;
    createdAt: Date;
  }> = [];

  if (isMongoConfigured()) {
    const [nlCol, jobsCol] = await Promise.all([
      collections.newsletter(),
      collections.emailJobs(),
    ]);
    const [subs, jobs] = await Promise.all([
      nlCol.find({}).sort({ subscribedAt: -1 }).limit(200).toArray(),
      jobsCol.find({}).sort({ createdAt: -1 }).limit(50).toArray(),
    ]);
    subscribers = subs.map((s) => ({
      id: String(s._id),
      email: s.email,
      source: s.source,
      subscribedAt: s.subscribedAt,
      unsubscribedAt: s.unsubscribedAt,
    }));
    recentJobs = jobs.map((j) => ({
      id: String(j._id),
      type: j.type,
      to: j.to,
      subject: j.subject,
      status: j.status,
      attempts: j.attempts,
      createdAt: j.createdAt,
    }));
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow-label">EMAIL MARKETING</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
          Newsletter Subscribers ({subscribers.filter((s) => !s.unsubscribedAt).length} active)
        </h1>
      </div>

      <div className="overflow-x-auto border border-[#D8CCBD] bg-[#FBF9F5]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#D8CCBD] bg-[#F4EEE5] uppercase tracking-[0.12em] text-[#82786D]">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Subscribed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8CCBD]/60">
            {subscribers.map((sub) => (
              <tr key={sub.id}>
                <td className="px-4 py-3 font-medium text-[#171917]">
                  {sub.email}
                </td>
                <td className="px-4 py-3 uppercase text-[#514B43]">
                  {sub.source}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] ${
                      sub.unsubscribedAt
                        ? "bg-[#82786D]/15 text-[#514B43]"
                        : "bg-[#2C5E3B]/10 text-[#2C5E3B]"
                    }`}
                  >
                    {sub.unsubscribedAt ? "Unsubscribed" : "Subscribed"}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#82786D]">
                  {new Date(sub.subscribedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {subscribers.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[#514B43]">
                  No newsletter subscribers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Email Job Queue */}
      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-medium text-[#171917]">
          Recent Email Dispatch Log
        </h2>
        <div className="overflow-x-auto border border-[#D8CCBD] bg-[#FBF9F5]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D8CCBD] bg-[#F4EEE5] uppercase tracking-[0.12em] text-[#82786D]">
              <tr>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8CCBD]/60">
              {recentJobs.map((job) => (
                <tr key={job.id}>
                  <td className="px-4 py-3 font-medium text-[#171917]">
                    {job.type}
                  </td>
                  <td className="px-4 py-3 text-[#514B43]">{job.to}</td>
                  <td className="px-4 py-3 text-[#514B43]">{job.subject}</td>
                  <td className="px-4 py-3">
                    <span className="border border-[#D8CCBD] bg-[#F4EEE5] px-2 py-0.5 text-[10px] uppercase">
                      {job.status} ({job.attempts})
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#82786D]">
                    {new Date(job.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {recentJobs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[#514B43]">
                    No email jobs recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
