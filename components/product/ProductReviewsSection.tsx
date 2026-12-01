"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useShopStore } from "@/store/use-shop-store";

export interface SerializedReview {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export function ProductReviewsSection({
  productId,
  initialReviews,
  currentUserId,
  ratingAverage,
  ratingCount,
}: {
  productId: string;
  initialReviews: SerializedReview[];
  currentUserId: string | null;
  ratingAverage: number;
  ratingCount: number;
}) {
  const router = useRouter();
  const pushToast = useShopStore((s) => s.pushToast);

  const [reviews, setReviews] = useState<SerializedReview[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to post review.");
        return;
      }

      if (data.review) {
        setReviews((prev) => {
          const filtered = prev.filter((r) => r.id !== data.review.id);
          return [data.review, ...filtered];
        });
      }
      setComment("");
      pushToast({
        title: "Review Published",
        description: "Thank you for sharing your experience.",
        variant: "success",
      });
      router.refresh();
    } catch {
      setError("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(reviewId: string) {
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
        pushToast({ title: "Review removed", variant: "success" });
        router.refresh();
      }
    } catch {
      pushToast({ title: "Unable to delete review", variant: "error" });
    }
  }

  return (
    <section className="mt-10 border-t border-[#D8CCBD] pt-8 sm:mt-14 sm:pt-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Summary & Submission Form */}
        <div className="lg:col-span-5">
          <p className="eyebrow-label">CUSTOMER REVIEWS</p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-[#171917]">
            Verified Impressions
          </h2>

          <div className="mt-4 flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    "h-4 w-4",
                    star <= Math.round(ratingAverage)
                      ? "fill-[#A67C52] text-[#A67C52]"
                      : "text-[#D8CCBD]"
                  )}
                />
              ))}
            </div>
            <span className="text-sm text-[#514B43]">
              {ratingCount > 0
                ? `${ratingAverage.toFixed(1)} out of 5 (${ratingCount} ${
                    ratingCount === 1 ? "review" : "reviews"
                  })`
                : "No reviews yet"}
            </span>
          </div>

          <div className="mt-6 border border-[#D8CCBD] bg-[#FBF9F5] p-6">
            {currentUserId ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-serif text-xl font-medium text-[#171917]">
                  Share Your Review
                </h3>
                <div>
                  <span className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]">
                    Your Rating
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setRating(val)}
                        aria-label={`Rate ${val} out of 5 stars`}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={cn(
                            "h-5 w-5 transition-colors",
                            val <= rating
                              ? "fill-[#A67C52] text-[#A67C52]"
                              : "text-[#D8CCBD]"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-[0.12em] text-[#514B43]"
                  >
                    Your Comment
                  </label>
                  <textarea
                    id="review-comment"
                    rows={4}
                    required
                    minLength={5}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how this piece feels in your space..."
                    className="w-full border border-[#D8CCBD] bg-white px-3.5 py-2.5 text-sm text-[#1D211F] placeholder:text-[#82786D] focus:border-[#A67C52] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#20211F] py-3 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#A67C52] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Publishing..." : "Submit Review"}
                </button>
              </form>
            ) : (
              <div>
                <h3 className="font-serif text-xl font-medium text-[#171917]">
                  Sign In to Review
                </h3>
                <p className="mt-2 text-sm text-[#514B43]">
                  Only signed-in SOHFAN customers can leave ratings and comments.
                </p>
                <Link
                  href="/auth/sign-in"
                  className="mt-4 inline-block bg-[#20211F] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white hover:bg-[#A67C52]"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Review List */}
        <div className="lg:col-span-7">
          {reviews.length === 0 ? (
            <div className="border border-[#D8CCBD] bg-[#FBF9F5] p-8 text-center">
              <p className="text-sm text-[#514B43]">
                Be the first to share a thoughtful note on this piece.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#D8CCBD] border border-[#D8CCBD] bg-[#FBF9F5]">
              {reviews.map((rev) => (
                <article key={rev.id} className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={cn(
                              "h-3.5 w-3.5",
                              star <= rev.rating
                                ? "fill-[#A67C52] text-[#A67C52]"
                                : "text-[#D8CCBD]"
                            )}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-xs font-medium uppercase tracking-[0.12em] text-[#171917]">
                        {rev.userName}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <time className="text-xs text-[#82786D]">
                        {new Date(rev.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </time>
                      {currentUserId && rev.userId === currentUserId && (
                        <button
                          type="button"
                          onClick={() => handleDelete(rev.id)}
                          aria-label="Delete your review"
                          className="text-[#82786D] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#514B43]">
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
