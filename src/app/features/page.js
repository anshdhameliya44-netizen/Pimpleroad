import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const FEATURE_BLOCKS = [
  {
    tag: "Page Studio",
    title: "Shopify-Style Visual Product Page Builder",
    desc: "Design custom pages for templates, courses, eBooks, planners, and presets—complete with theme presets, fonts, cover galleries, inline images, and FAQs.",
  },
  {
    tag: "Security",
    title: "Private Cloud Vault With Expiring Links",
    desc: "Uploaded spreadsheets, ZIP archives, printable PDFs, and preset packs stay locked inside a private bucket until verified access.",
  },
  {
    tag: "Courses & Templates",
    title: "Deliver Either Uploaded Files or Secret Links",
    desc: "Upload files up to 48 MB directly, or paste private Notion workspaces, Google Sheets copies, workshop replays, or Figma links.",
  },
  {
    tag: "Growth",
    title: "Free ₹0 Samples & Discount Coupon Codes",
    desc: "Offer free sample templates or chapters with instant 1-second unlock, and boost paid conversions with custom coupon discount codes.",
  },
  {
    tag: "Discovery",
    title: "Built-In Public Marketplace (/discover)",
    desc: "Every active listing automatically appears in the searchable PIMPLEROAD catalog across Templates, Courses, eBooks, Planners, and Presets.",
  },
  {
    tag: "Social Proof",
    title: "Buyer Counts & Verified Product Reviews",
    desc: "Showcase people bought counters, happy customer totals, and verified star reviews posted right from the product or order page.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-zinc-100">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <section className="max-w-3xl space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Features
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Built for every kind of digital creator.
          </h1>
          <p className="text-base text-zinc-400 leading-relaxed">
            Whether you sell spreadsheets, online workshops, eBooks, printable
            planners, or design presets, PIMPLEROAD gives you full design
            control and secure file delivery.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURE_BLOCKS.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-zinc-800 bg-[#121212] p-6 space-y-3 hover:border-emerald-500/50 transition"
            >
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                {item.tag}
              </span>
              <h2 className="text-xl font-bold text-white">{item.title}</h2>
              <p className="text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </section>

        <section className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-[#121212] to-emerald-950/30 p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-black text-white mb-1">
              Ready to launch your first product?
            </h2>
            <p className="text-sm text-zinc-400">
              Create an account and design your product page in minutes.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition shrink-0"
          >
            Open Creator Dashboard
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}