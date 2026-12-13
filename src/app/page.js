import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const FEATURES = [
  {
    step: "01",
    title: "Shopify-Style Page Studio",
    desc: "Customize theme presets, custom colors, fonts, preview galleries, inline images, FAQs, and WhatsApp support for every product.",
  },
  {
    step: "02",
    title: "Locked Digital Vault",
    desc: "Files stay inside private cloud storage. Buyers only receive expiring signed download links after verification.",
  },
  {
    step: "03",
    title: "Secret Link Delivery",
    desc: "Selling Notion templates, Google Sheets, workshop replays, or Figma kits? Lock the private link behind checkout.",
  },
  {
    step: "04",
    title: "Built for Indian Creators",
    desc: "Accept Rupees cleanly, run discount coupon codes, offer ₹0 free lead magnets, and showcase verified buyer reviews.",
  },
];

const CATEGORIES = [
  {
    tag: "Productivity & Systems",
    title: "Templates and Spreadsheets",
    price: "₹149 to ₹999",
    desc: "Sell Notion Life-OS workspaces, Excel financial trackers, Google Sheets CRM dashboards, and starter code kits.",
  },
  {
    tag: "Education & Training",
    title: "Online Courses and Workshops",
    price: "₹299 to ₹2,499",
    desc: "Deliver recorded video workshops, cohort slide decks, practice workbooks, and private community access links.",
  },
  {
    tag: "Publishing",
    title: "eBooks and Guides",
    price: "₹99 to ₹499",
    desc: "Package deep-dive playbooks, career roadmaps, and illustrated PDF manuals with sample page previews.",
  },
  {
    tag: "Organization",
    title: "Planners and Printables",
    price: "₹49 to ₹399",
    desc: "Sell daily habit planners, exam trackers, budget printables, and digital iPad GoodNotes journals.",
  },
  {
    tag: "Creative Studio",
    title: "Design Assets and Presets",
    price: "₹199 to ₹1,299",
    desc: "Monetize Lightroom presets, Premiere LUTs, Figma UI kits, social media mockups, and icon packs.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-zinc-100 relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, #27272a 1px, transparent 1px), linear-gradient(to bottom, #27272a 1px, transparent 1px)",
            backgroundSize: "54px 54px",
          }}
        />
        <div className="animate-liquid-a absolute -top-32 left-1/2 -translate-x-1/2 h-[500px] w-[760px] rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="animate-liquid-b absolute top-[45%] -right-32 h-[420px] w-[420px] rounded-full bg-teal-500/15 blur-3xl" />
      </div>

      <Navbar />

      <main className="relative z-10 flex-1">
        {/* Hero */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-14 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/90 border border-emerald-500/35 shadow-sm mb-7">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              All-In-One Digital Storefront Platform
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.06] mb-6">
            Sell templates, courses,
            <br />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 bg-clip-text text-transparent">
              eBooks, planners &amp; presets.
            </span>
          </h1>

          <p className="text-base sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            PIMPLEROAD lets creators launch customizable product pages for
            spreadsheets, online workshops, digital guides, printables, and
            design assets—all from one studio.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-base transition shadow-[0_0_35px_rgba(16,185,129,0.3)]"
            >
              Create Your Store Free
            </Link>
            <Link
              href="/discover"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-semibold text-base transition"
            >
              Browse Marketplace
            </Link>
          </div>
        </section>

        {/* Product Page Preview Mockup */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-24">
          <div className="rounded-3xl border border-zinc-800 bg-[#121212] p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-zinc-800 mb-5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </div>
              <div className="px-4 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-semibold text-zinc-400 truncate">
                pimpleroad.vercel.app/buy/creator-finance-os
              </div>
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                Custom Storefront
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              <div className="md:col-span-7 rounded-2xl bg-[#0a0a0a] border border-zinc-800 p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full">
                    Templates &amp; Spreadsheets
                  </span>
                  <h2 className="text-2xl font-black text-white">
                    Creator Finance Tracker + Tax &amp; Invoice Spreadsheet System
                  </h2>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    Automated Google Sheets &amp; Notion workspace with monthly
                    profit dashboards, client trackers, and video walkthrough.
                  </p>
                </div>
                <div className="pt-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
                  <span>Includes Preview Gallery + Video Guide</span>
                  <span className="font-bold text-zinc-200">Verified Vault</span>
                </div>
              </div>

              <div className="md:col-span-5 rounded-2xl bg-zinc-950 border border-emerald-500/30 text-white p-6 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-500/20 blur-2xl" />
                <div className="relative z-10 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Launch Offer
                  </span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-4xl font-black">₹299</span>
                    <span className="text-base text-zinc-500 line-through font-bold">
                      ₹799
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Supports coupon codes &amp; ₹0 free samples
                  </p>
                </div>

                <div className="relative z-10 space-y-2.5 mt-6">
                  <div className="px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300">
                    Customize colors, FAQs &amp; modules in Page Studio
                  </div>
                  <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 text-xs font-black text-center">
                    I want this!
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Platform Capabilities
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white mt-2">
                Built to sell every digital format
              </h2>
            </div>
            <Link
              href="/features"
              className="text-sm font-bold text-emerald-400 hover:underline"
            >
              Explore all features
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-zinc-800 bg-[#121212] p-6 hover:border-emerald-500/60 transition"
              >
                <div className="inline-block text-xs font-black text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-lg mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5 Core Digital Product Categories */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-24">
          <div className="mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              What You Can Sell
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white mt-2">
              Five high-demand digital categories
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.title}
                className="rounded-2xl border border-zinc-800 bg-[#121212] p-6 hover:border-emerald-500/50 transition"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                    {cat.tag}
                  </span>
                  <span className="text-xs font-bold text-zinc-200">
                    {cat.price}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {cat.title}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {cat.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}