import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  await requireRolePage(isSuperAdmin, "/admin/products/new");

  const logs = isMongoConfigured()
    ? await (await collections.auditLogs())
        .find({})
        .sort({ createdAt: -1 })
        .limit(150)
        .toArray()
    : [];

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label">SECURITY &amp; GOVERNANCE</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
          Audit Logs
        </h1>
        <p className="mt-1 text-xs text-[#82786D]">
          Sensitive administrative operations are recorded for 365 days. Passwords
          and secrets are never logged.
        </p>
      </div>

      <div className="overflow-x-auto border border-[#D8CCBD] bg-[#FBF9F5]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#D8CCBD] bg-[#F4EEE5] uppercase tracking-[0.12em] text-[#82786D]">
            <tr>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">IP</th>
              <th className="px-4 py-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8CCBD]/60">
            {logs.map((log) => (
              <tr key={String(log._id)}>
                <td className="px-4 py-3 font-medium text-[#171917]">
                  {log.action}
                </td>
                <td className="px-4 py-3 text-[#514B43]">
                  {log.actorId} ({log.actorRole})
                </td>
                <td className="px-4 py-3 text-[#514B43]">
                  {log.entityType}: {log.entityId}
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-[#82786D]">
                  {log.ip || "—"}
                </td>
                <td className="px-4 py-3 text-[#82786D]">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#514B43]">
                  No audit events recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
