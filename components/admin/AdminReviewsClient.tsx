"use client";

import { useState } from "react";
import { Star, Trash2 } from "lucide-react";
import type { ReviewStatus } from "@/types";

export interface AdminReviewRow {
  id: string;
  userName: string;
  productId: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt: string;
}

export function AdminReviewsClient({
  initialReviews,
}: {
  initialReviews: AdminReviewRow[];
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function moderate(id: string, status: ReviewStatus) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setReviews((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status } : r))
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== id));
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="divide-y divide-[#D8CCBD] border border-[#D8CCBD] bg-[#FBF9F5]">
      {reviews.map((rev) => (
        <div
          key={rev.id}
          className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-3.5 w-3.5 ${
                      s <= rev.rating
                        ? "fill-[#A67C52] text-[#A67C52]"
                        : "text-[#D8CCBD]"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-[#171917]">
                {rev.userName}
              </span>
              <span className="border border-[#D8CCBD] bg-[#F4EEE5] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em]">
                {rev.status}
              </span>
            </div>
            <p className="text-sm text-[#514B43]">{rev.comment}</p>
            <p className="text-[11px] text-[#82786D]">
              Product ID: {rev.productId} &middot;{" "}
              {new Date(rev.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={busyId === rev.id}
              onClick={() =>
                moderate(
                  rev.id,
                  rev.status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED"
                )
              }
              className="border border-[#D8CCBD] px-3 py-1.5 text-[11px] font-medium text-[#1D211F] hover:border-[#A67C52] cursor-pointer"
            >
              {rev.status === "PUBLISHED" ? "Hide" : "Publish"}
            </button>
            <button
              type="button"
              disabled={busyId === rev.id}
              onClick={() => remove(rev.id)}
              aria-label="Delete review"
              className="border border-[#D8CCBD] p-1.5 text-[#82786D] hover:border-red-700 hover:text-red-700 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
      {reviews.length === 0 && (
        <p className="p-10 text-center text-sm text-[#514B43]">
          No customer reviews submitted yet.
        </p>
      )}
    </div>
  );
}
