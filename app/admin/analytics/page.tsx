import { ObjectId } from "mongodb";
import { requireRolePage } from "@/lib/auth/session";
import { isSuperAdmin } from "@/lib/auth/rbac";
import { collections } from "@/lib/db/collections";
import { isMongoConfigured } from "@/lib/db/client";
import { writeAuditLog } from "@/lib/security/audit";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const admin = await requireRolePage(isSuperAdmin, "/admin/products/new");

  let pageViews = 0;
  let productViews = 0;
  let mostViewed: Array<{ productId: string; name: string; views: number }> = [];
  let recentActivity: Array<{
    id: string;
    userLabel: string;
    eventType: string;
    targetLabel: string;
    path: string;
    timestamp: Date;
  }> = [];

  if (isMongoConfigured()) {
    await writeAuditLog({
      actorId: admin.id,
      actorRole: admin.role,
      action: "ANALYTICS_VIEWED",
      entityType: "analytics",
      entityId: "dashboard",
    });

    const [analyticsCol, productsCol, usersCol] = await Promise.all([
      collections.analytics(),
      collections.products(),
      collections.users(),
    ]);

    const [pv, prodV, topAgg, latestEvents] = await Promise.all([
      analyticsCol.countDocuments({ eventType: "PAGE_VIEW" }),
      analyticsCol.countDocuments({ eventType: "PRODUCT_VIEW" }),
      analyticsCol
        .aggregate<{ _id: string; views: number }>([
          { $match: { eventType: "PRODUCT_VIEW", productId: { $ne: null } } },
          { $group: { _id: "$productId", views: { $sum: 1 } } },
          { $sort: { views: -1 } },
          { $limit: 10 },
        ])
        .toArray(),
      analyticsCol.find({}).sort({ timestamp: -1 }).limit(40).toArray(),
    ]);

    pageViews = pv;
    productViews = prodV;

    const productIds = Array.from(
      new Set([
        ...topAgg.map((t) => t._id),
        ...latestEvents
          .map((e) => e.productId)
          .filter((id): id is string => Boolean(id)),
      ])
    );

    const objProductIds = productIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    const userIds = Array.from(
      new Set(
        latestEvents
          .map((e) => e.userId)
          .filter((id): id is string => Boolean(id))
      )
    );
    const objUserIds = userIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    const [productDocs, userDocs] = await Promise.all([
      productIds.length > 0
        ? productsCol
            .find({
              $or: [
                { _id: { $in: productIds } },
                ...(objProductIds.length > 0
                  ? [{ _id: { $in: objProductIds as unknown as string[] } }]
                  : []),
              ],
            })
            .project<{ _id: unknown; name: string }>({ name: 1 })
            .toArray()
        : [],
      userIds.length > 0
        ? usersCol
            .find({
              $or: [
                { _id: { $in: userIds } },
                ...(objUserIds.length > 0
                  ? [{ _id: { $in: objUserIds as unknown as string[] } }]
                  : []),
              ],
            })
            .project<{ _id: unknown; email: string }>({ email: 1 })
            .toArray()
        : [],
    ]);

    const productNameMap = new Map(
      productDocs.map((p) => [String(p._id), p.name])
    );
    const userEmailMap = new Map(
      userDocs.map((u) => [String(u._id), u.email])
    );

    mostViewed = topAgg.map((t) => ({
      productId: t._id,
      name: productNameMap.get(t._id) || t._id,
      views: t.views,
    }));

    recentActivity = latestEvents.map((e) => ({
      id: String(e._id),
      userLabel: e.userId
        ? userEmailMap.get(e.userId) || e.userId
        : "Guest Visitor",
      eventType: e.eventType,
      targetLabel: e.productId
        ? productNameMap.get(e.productId) || e.productId
        : e.path,
      path: e.path,
      timestamp: e.timestamp,
    }));
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow-label">INSIGHTS &amp; TELEMETRY</p>
        <h1 className="mt-1 font-serif text-3xl font-medium text-[#171917]">
          Analytics &amp; User Activity
        </h1>
        <p className="mt-1 text-xs text-[#82786D]">
          Analytics events obey a 180-day automated TTL retention schedule.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
          <p className="text-xs uppercase tracking-[0.14em] text-[#82786D]">
            Total Page Views
          </p>
          <p className="mt-2 font-serif text-4xl font-medium text-[#171917]">
            {pageViews}
          </p>
        </div>
        <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
          <p className="text-xs uppercase tracking-[0.14em] text-[#82786D]">
            Total Product Views
          </p>
          <p className="mt-2 font-serif text-4xl font-medium text-[#171917]">
            {productViews}
          </p>
        </div>
      </div>

      {/* Most Viewed Products */}
      <section className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
        <h2 className="font-serif text-2xl font-medium text-[#171917]">
          Most Viewed Products
        </h2>
        {mostViewed.length === 0 ? (
          <p className="mt-3 text-sm text-[#514B43]">
            No product views recorded yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[#D8CCBD]">
            {mostViewed.map((item) => (
              <li
                key={item.productId}
                className="flex items-center justify-between py-3 text-sm"
              >
                <span className="font-medium text-[#171917]">{item.name}</span>
                <span className="text-xs text-[#514B43]">
                  {item.views} views
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Live User Activity */}
      <section className="border border-[#D8CCBD] bg-[#FBF9F5] p-6">
        <h2 className="font-serif text-2xl font-medium text-[#171917]">
          Recent User Activity
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D8CCBD] uppercase tracking-[0.12em] text-[#82786D]">
              <tr>
                <th className="py-2.5 pr-4">User</th>
                <th className="py-2.5 pr-4">Event</th>
                <th className="py-2.5 pr-4">Viewed / Target</th>
                <th className="py-2.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8CCBD]/60">
              {recentActivity.map((ev) => (
                <tr key={ev.id}>
                  <td className="py-2.5 pr-4 font-medium text-[#171917]">
                    {ev.userLabel}
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className="border border-[#D8CCBD] bg-[#F4EEE5] px-2 py-0.5 text-[10px] uppercase">
                      {ev.eventType}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-[#514B43]">
                    {ev.targetLabel}
                  </td>
                  <td className="py-2.5 text-[#82786D]">
                    {new Date(ev.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
              {recentActivity.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-[#514B43]">
                    No user activity events yet.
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
