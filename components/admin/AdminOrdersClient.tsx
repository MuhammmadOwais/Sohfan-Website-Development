"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import {
  getAllowedNextStatuses,
  ORDER_STATUS_LABELS,
} from "@/lib/orders/status";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/types";

export interface SerializedAdminOrder {
  id: string;
  orderNumber: string;
  trackingNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  total: number;
  currency: string;
  status: OrderStatus;
  itemCount: number;
  createdAt: string;
}

export function AdminOrdersClient({
  initialOrders,
}: {
  initialOrders: SerializedAdminOrder[];
}) {
  const router = useRouter();
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filtered = orders.filter((o) => {
    const matchStatus =
      statusFilter === "ALL" || o.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.trackingNumber.includes(q) ||
      o.customerEmail.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setError("");
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update order status.");
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );
      router.refresh();
    } catch {
      setError("Network error while updating order.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center border border-[#D8CCBD] bg-[#FBF9F5] px-3">
          <Search className="h-4 w-4 text-[#82786D]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, 12-digit tracking #, customer email..."
            className="w-full bg-transparent px-3 py-2.5 text-xs text-[#1D211F] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-[#D8CCBD] bg-[#FBF9F5] px-3 py-2.5 text-xs text-[#1D211F] focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((st) => (
            <option key={st} value={st}>
              {ORDER_STATUS_LABELS[st]}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      <div className="overflow-x-auto border border-[#D8CCBD] bg-[#FBF9F5]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#D8CCBD] bg-[#F4EEE5] uppercase tracking-[0.12em] text-[#82786D]">
            <tr>
              <th className="px-4 py-3">Order &amp; Tracking</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items / Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Transition</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D8CCBD]/60">
            {filtered.map((ord) => {
              const allowedNext = getAllowedNextStatuses(ord.status);
              return (
                <tr key={ord.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#171917]">
                      {ord.orderNumber}
                    </p>
                    <p className="font-mono text-[11px] text-[#82786D]">
                      {ord.trackingNumber}
                    </p>
                    <p className="text-[11px] text-[#82786D]">
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#171917]">
                      {ord.customerName}
                    </p>
                    <p className="text-[11px] text-[#514B43]">
                      {ord.customerEmail} &middot; {ord.customerPhone}
                    </p>
                    <p className="max-w-xs truncate text-[11px] text-[#82786D]">
                      {ord.address}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#171917]">
                      {formatCurrency(ord.total, ord.currency)}
                    </p>
                    <p className="text-[11px] text-[#82786D]">
                      {ord.itemCount} items (COD)
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="border border-[#A67C52]/50 bg-[#F4EEE5] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-[#795A3B]">
                      {ORDER_STATUS_LABELS[ord.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {allowedNext.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {allowedNext.map((nextSt) => (
                          <button
                            key={nextSt}
                            type="button"
                            disabled={updatingId === ord.id}
                            onClick={() => handleStatusChange(ord.id, nextSt)}
                            className="bg-[#20211F] px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#A67C52] disabled:opacity-50 cursor-pointer"
                          >
                            &rarr; {ORDER_STATUS_LABELS[nextSt]}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[11px] text-[#82786D]">
                        Terminal State
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-[#514B43]"
                >
                  No orders match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
