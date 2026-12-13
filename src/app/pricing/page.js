import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-zinc-100">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <section className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Pricing
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Keep what you earn.
          </h1>
          <p className="text-base text-zinc-400">
            Launch storefronts for templates, courses, eBooks, planners, and
            presets with zero monthly subscription to start.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <div className="rounded-3xl border-2 border-emerald-500 bg-[#121212] p-8 shadow-[0_0_50px_rgba(16,185,129,0.12)] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/15 px-3 py-1 rounded-full">
                  Creator Free
                </span>
                <span className="text-xs font-bold text-zinc-400">Active Now</span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-white">₹0</span>
                <span className="text-sm text-zinc-400">/ month</span>
              </div>

              <p className="text-sm text-zinc-400">
                Everything you need to design customizable Gumroad-style product
                pages, host digital assets, and distribute free ₹0 samples.
              </p>

              <ul className="space-y-2.5 text-sm text-zinc-200 pt-2">
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Unlimited templates, courses, eBooks, planners &amp; presets
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Full Shopify-style Visual Page Studio &amp; coupon codes
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Private file storage (up to 48 MB per file)
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Public listing in PIMPLEROAD Discover marketplace
                </li>
              </ul>
            </div>

            <Link
              href="/dashboard"
              className="block w-full text-center py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm transition"
            >
              Start Selling Free
            </Link>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-[#121212] p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-300 bg-zinc-800 px-3 py-1 rounded-full">
                  Creator Pro
                </span>
                <span className="text-xs font-bold text-emerald-400">
                  Coming Soon
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-white">₹299</span>
                <span className="text-sm text-zinc-400">/ month</span>
              </div>

              <p className="text-sm text-zinc-400">
                For scaling educators and design studios who want custom
                domains, big video hosting, and automated email delivery.
              </p>

              <ul className="space-y-2.5 text-sm text-zinc-300 pt-2">
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-zinc-500" />
                  Automated 1-second Razorpay gateway unlocking
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-zinc-500" />
                  Automated email receipts with download links
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-zinc-500" />
                  Larger file uploads up to 500 MB
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-zinc-500" />
                  Custom storefront domain &amp; analytics
                </li>
              </ul>
            </div>

            <Link
              href="/login"
              className="block w-full text-center py-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm transition"
            >
              Join Free Now
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}