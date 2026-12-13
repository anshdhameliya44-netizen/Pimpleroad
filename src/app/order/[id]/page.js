"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

function OrderDeliveryInner() {
  const params = useParams();
  const orderId = params?.id;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [vaultCopied, setVaultCopied] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  const fetchOrder = useCallback(async () => {
    if (!orderId) return;
    try {
      const res = await fetch(`/api/orders/${orderId}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Order not found.");
      } else {
        setOrder(data);
        setErrorMsg("");
      }
    } catch {
      setErrorMsg("Could not refresh order status.");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  useEffect(() => {
    if (!order || order.status !== "pending") return;
    const timer = setInterval(() => {
      fetchOrder();
    }, 5000);
    return () => clearInterval(timer);
  }, [order, fetchOrder]);

  async function copyLink(url) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function copyVaultUrl() {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setVaultCopied(true);
      setTimeout(() => setVaultCopied(false), 2000);
    } catch {
      setVaultCopied(false);
    }
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    setReviewError("");
    setReviewSuccess("");

    if (!comment.trim() || comment.trim().length < 3) {
      setReviewError("Please write a short review (at least 3 characters).");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating,
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewError(data.error || "Could not submit review.");
        return;
      }
      setReviewSuccess("Your verified review is now live on the product page.");
      setComment("");
    } catch {
      setReviewError("Network error while submitting review.");
    } finally {
      setSubmittingReview(false);
    }
  }

  const cleanWa = (order?.sellerWhatsapp || "").replace(/[^0-9]/g, "");
  const waPingUrl =
    order && cleanWa
      ? `https://wa.me/${
          cleanWa.length === 10 ? "91" + cleanWa : cleanWa
        }?text=${encodeURIComponent(
          `Hi ${order.sellerName || "there"}, I just paid ₹${
            order.amountInr
          } for "${order.productTitle}". Order ID: ${order.orderId} | UTR: ${
            order.utrReference || "submitted"
          }. Please verify and unlock!`
        )}`
      : null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 flex flex-col relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-liquid-a absolute -top-28 left-1/2 -translate-x-1/2 h-[440px] w-[540px] rounded-full bg-emerald-500/20 blur-3xl" />
      </div>

      <header className="relative z-10 border-b border-zinc-800 bg-[#000000]/80 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.9)]" />
            <span className="text-base font-black tracking-tight text-white">
              PIMPLEROAD
            </span>
          </Link>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/my-orders" className="text-zinc-400 hover:text-white">
              Find Orders
            </Link>
            <span className="text-zinc-500 hidden sm:inline">Order Vault</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-2xl w-full mx-auto px-4 py-12 flex items-center">
        <div className="w-full rounded-3xl border border-zinc-800 bg-[#121212] p-6 sm:p-9 shadow-2xl space-y-6">
          {loading ? (
            <div className="py-10 text-center text-sm text-zinc-400">
              Loading your order...
            </div>
          ) : errorMsg ? (
            <div className="space-y-4 text-center">
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-semibold">
                {errorMsg}
              </div>
              <Link
                href="/"
                className="inline-block px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 text-xs font-bold"
              >
                Back to Home
              </Link>
            </div>
          ) : order ? (
            <>
              <div className="space-y-2 border-b border-zinc-800 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    {order.category}
                  </span>
                  <span
                    className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
                      order.status === "paid"
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : order.status === "rejected"
                        ? "bg-red-500/15 text-red-400"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {order.status === "paid"
                      ? "Payment Verified"
                      : order.status === "rejected"
                      ? "Payment Rejected"
                      : "Pending Verification"}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  {order.productTitle}
                </h1>

                <div className="text-xs text-zinc-400 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Buyer: {order.buyerName}</span>
                  <span>
                    Amount:{" "}
                    {order.amountInr === 0 ? "Free" : `₹${order.amountInr}`}
                  </span>
                  {order.utrReference && (
                    <span className="font-mono">UTR: {order.utrReference}</span>
                  )}
                </div>
              </div>

              {order.status === "pending" && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-5 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
                      Waiting for {order.sellerName || "creator"} to confirm UPI
                    </div>
                    <p className="text-xs text-amber-200/80 leading-relaxed">
                      Usually verified within 5 to 15 minutes. Keep this page
                      open (it auto-checks every 5 seconds), or bookmark this
                      vault link and reopen it anytime from My Orders.
                    </p>
                  </div>

                  {waPingUrl && (
                    <a
                      href={waPingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full text-center py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition"
                    >
                      Ping Creator on WhatsApp to Unlock Fast
                    </a>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={fetchOrder}
                      className="py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-bold text-xs transition cursor-pointer"
                    >
                      Check Status Now
                    </button>
                    <button
                      type="button"
                      onClick={copyVaultUrl}
                      className="py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-bold text-xs transition cursor-pointer"
                    >
                      {vaultCopied ? "Copied Vault Link" : "Copy Vault Link"}
                    </button>
                  </div>
                </div>
              )}

              {order.status === "paid" && (
                <div className="space-y-6">
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-5 space-y-3">
                    <div className="text-sm font-bold text-emerald-300">
                      Your digital product is unlocked and ready.
                    </div>

                    {order.deliveryType === "file" && order.downloadUrl ? (
                      <div className="space-y-2.5">
                        <a
                          href={order.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block w-full text-center py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition shadow-sm"
                        >
                          Download {order.fileName || "File"}
                        </a>
                        <p className="text-[11px] text-emerald-300/80">
                          Private download links stay valid for 5 minutes.
                          Bookmark this page or use My Orders anytime to
                          generate a fresh link.
                        </p>
                      </div>
                    ) : order.secretLink ? (
                      <div className="space-y-2.5">
                        <a
                          href={order.secretLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block w-full text-center py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition shadow-sm"
                        >
                          Open Private Access Link
                        </a>
                        <button
                          type="button"
                          onClick={() => copyLink(order.secretLink)}
                          className="w-full py-2.5 rounded-xl bg-zinc-900 border border-emerald-500/40 text-emerald-300 font-bold text-xs cursor-pointer"
                        >
                          {copied ? "Copied Link" : "Copy Resource Link"}
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-red-400">
                        File link unavailable. Please contact the creator.
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={copyVaultUrl}
                      className="w-full py-2 rounded-xl bg-black/40 border border-zinc-800 text-zinc-300 text-xs font-semibold cursor-pointer"
                    >
                      {vaultCopied
                        ? "Saved Order Vault Link to Clipboard"
                        : "Copy This Order Vault Link for Later"}
                    </button>
                  </div>

                  {/* Verified Review Box */}
                  <div className="rounded-2xl bg-[#0a0a0a] border border-zinc-800 p-5 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                      Leave a Verified Review
                    </div>

                    <form onSubmit={handleSubmitReview} className="space-y-3">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            aria-label={`Rate ${star} stars`}
                            className="p-1 cursor-pointer"
                          >
                            <svg
                              className={`w-6 h-6 transition ${
                                star <= rating
                                  ? "text-emerald-400"
                                  : "text-zinc-700"
                              }`}
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                            </svg>
                          </button>
                        ))}
                        <span className="text-xs font-bold text-zinc-300 ml-2">
                          {rating} / 5
                        </span>
                      </div>

                      <textarea
                        rows={2}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="How was this product? Your review helps other buyers."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
                      />

                      {reviewError && (
                        <div className="text-xs font-semibold text-red-400">
                          {reviewError}
                        </div>
                      )}
                      {reviewSuccess && (
                        <div className="text-xs font-semibold text-emerald-400">
                          {reviewSuccess}{" "}
                          {order.productSlug && (
                            <Link
                              href={`/buy/${order.productSlug}`}
                              className="underline font-bold"
                            >
                              View Product Page
                            </Link>
                          )}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submittingReview}
                        className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 text-xs font-bold transition cursor-pointer"
                      >
                        {submittingReview ? "Submitting..." : "Submit Review"}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {order.status === "rejected" && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-5 space-y-2">
                    <div className="text-sm font-bold text-red-400">
                      Payment could not be verified
                    </div>
                    <p className="text-xs text-red-300/80 leading-relaxed">
                      The creator could not match your UTR reference. Double-check
                      your UPI app transaction ID and try again, or contact the
                      creator directly.
                    </p>
                  </div>

                  {order.productSlug && (
                    <Link
                      href={`/buy/${order.productSlug}`}
                      className="block w-full text-center py-3 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-sm"
                    >
                      Back to Product Page
                    </Link>
                  )}
                </div>
              )}
            </>
          ) : null}
        </div>
      </main>

      <footer className="relative z-10 border-t border-zinc-800 bg-[#000000] py-5 px-4 text-center text-xs text-zinc-500">
        PIMPLEROAD — Built by Ansh Dhameliya
      </footer>
    </div>
  );
}

export default function OrderDeliveryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0a0a0a] text-zinc-400 flex items-center justify-center text-sm">
          Loading order vault...
        </div>
      }
    >
      <OrderDeliveryInner />
    </Suspense>
  );
}