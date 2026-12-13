"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function MyOrdersPage() {
  const [email, setEmail] = useState("");
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [orders, setOrders] = useState(null);

  async function handleLookup(e) {
    e.preventDefault();
    setErrorMsg("");
    setOrders(null);
    setLoading(true);

    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          reference: reference.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not find orders.");
        return;
      }
      setOrders(data.orders || []);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-zinc-100">
      <Navbar />

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-14 space-y-6">
        <div className="space-y-2 text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Order Vault Recovery
          </span>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Find Your Purchases
          </h1>
          <p className="text-sm text-zinc-400">
            Closed your download tab? Enter your checkout email and 12-digit
            UTR (or Order ID) to reopen your vault.
          </p>
        </div>

        <form
          onSubmit={handleLookup}
          className="rounded-3xl border border-zinc-800 bg-[#121212] p-6 space-y-4"
        >
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              Email Used at Checkout
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl bg-black border border-zinc-700 text-white text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
              UTR Number or Order ID
            </label>
            <input
              type="text"
              required
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="12-digit UTR or FREE-DOWNLOAD"
              className="w-full px-4 py-3 rounded-xl bg-black border border-zinc-700 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-black text-sm transition cursor-pointer"
          >
            {loading ? "Searching..." : "Find My Order"}
          </button>
        </form>

        {orders !== null && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="p-6 rounded-2xl border border-zinc-800 bg-[#121212] text-center text-xs text-zinc-400">
                No matching order found. Double-check your email and exact UTR
                reference from your UPI app.
              </div>
            ) : (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="p-5 rounded-2xl border border-zinc-800 bg-[#121212] flex items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-sm font-bold text-white truncate">
                      {o.productTitle}
                    </div>
                    <div className="text-xs text-zinc-400">
                      ₹{o.amountInr} •{" "}
                      <span className="uppercase font-bold text-emerald-400">
                        {o.status}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/order/${o.id}`}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs shrink-0"
                  >
                    Open Vault
                  </Link>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}