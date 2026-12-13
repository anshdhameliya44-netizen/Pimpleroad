import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const SKILLS = [
  {
    category: "Web Design and UI",
    items: ["Responsive Systems", "Tailwind CSS", "Dark Studio UI", "Checkout UX"],
  },
  {
    category: "Frontend Development",
    items: ["HTML5 and CSS3", "JavaScript (ES6+)", "React", "Next.js App Router"],
  },
  {
    category: "Backend and Payments",
    items: ["Supabase Auth and SQL", "Private File Vaults", "Razorpay & Gateway APIs", "Vercel Cloud"],
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-zinc-100">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
        <section className="rounded-3xl border border-zinc-800 bg-[#121212] p-7 sm:p-10 space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            About PIMPLEROAD
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            One platform for templates, courses, eBooks, planners, and presets.
          </h1>
          <p className="text-base text-zinc-400 leading-relaxed max-w-3xl">
            PIMPLEROAD removes bloated storefront setups and gives Indian
            creators a Shopify-style Visual Page Studio paired with secure
            digital delivery for spreadsheets, online workshops, guides,
            printables, and design assets.
          </p>
        </section>

        <section className="rounded-3xl border border-zinc-800 bg-[#121212] p-7 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500 text-zinc-950">
              Founder
            </span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-zinc-900 text-zinc-300 border border-zinc-700">
              Hobby &amp; Indie Project
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
            Ansh Dhameliya
          </h2>

          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-3xl">
            I am a solo web designer and full-stack builder creating practical
            internet products from scratch. PIMPLEROAD was built so creators,
            educators, and designers in India have an effortless storefront for
            every kind of digital product.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href="mailto:anshdhameliya44@gmail.com"
              className="p-4 rounded-2xl bg-[#0a0a0a] border border-zinc-800 hover:border-emerald-500 transition"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1">
                Email
              </div>
              <div className="text-sm font-semibold text-white break-all">
                anshdhameliya44@gmail.com
              </div>
            </a>

            <a
              href="https://github.com/anshdhameliya44-netizen"
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-2xl bg-[#0a0a0a] border border-zinc-800 hover:border-emerald-500 transition"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1">
                GitHub
              </div>
              <div className="text-sm font-semibold text-white break-all">
                github.com/anshdhameliya44-netizen
              </div>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {SKILLS.map((group) => (
              <div
                key={group.category}
                className="rounded-2xl border border-zinc-800 bg-[#0a0a0a] p-5"
              >
                <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3">
                  {group.category}
                </h3>
                <ul className="space-y-2">
                  {group.items.map((skill) => (
                    <li
                      key={skill}
                      className="text-sm text-zinc-300 flex items-center gap-2 font-medium"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-[#121212] to-emerald-950/30 p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">
              Start building your digital store
            </h2>
            <p className="text-sm text-zinc-400">
              Free creator studio for templates, courses, eBooks, planners, and
              presets.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition shrink-0"
          >
            Go to Dashboard
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}