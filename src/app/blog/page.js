"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const POSTS = [
  {
    id: "templates-and-spreadsheets",
    tag: "Templates & Sheets",
    readTime: "3 min read",
    title: "Why Notion Templates and Excel Trackers Are the Easiest Digital Products to Sell",
    summary:
      "People happily pay ₹199 to ₹499 for a clean budget spreadsheet, freelance CRM, or Notion tracker that saves them hours of setup.",
    body: [
      "Unlike long video courses that take weeks to record, a well-designed Google Sheet, Excel tracker, or Notion workspace can be built over one weekend and sold hundreds of times.",
      "Pick one specific problem—such as personal expense tracking, gym workout logging, or client invoice management. Add sample screenshots in your PIMPLEROAD Page Studio Gallery so buyers see the layout before purchasing.",
      "Include a ₹0 free lite version or mini-checklist to build trust, and link your full pro template right below it.",
    ],
  },
  {
    id: "courses-and-workshops",
    tag: "Courses & Workshops",
    readTime: "3 min read",
    title: "Packaging Recorded Workshops, Slide Decks, and Mini-Courses",
    summary:
      "You do not need a complicated LMS platform. Combine a Secret Link, embedded YouTube preview, and module breakdown in Page Studio.",
    body: [
      "Creators and educators often delay launching courses because complex platforms cost thousands per month before making a single sale.",
      "With PIMPLEROAD, you can turn on the Modules & Curriculum block inside Page Studio, embed a 2-minute YouTube intro clip on your product page, and deliver your private workshop playlist + resource ZIP safely behind checkout.",
    ],
  },
  {
    id: "ebooks-planners-printables",
    tag: "eBooks & Planners",
    readTime: "3 min read",
    title: "How to Sell eBooks, Guides, and Printable Planners Effectively",
    summary:
      "From iPad GoodNotes journals to step-by-step career guides—cover design, sample page previews, and FAQs double buyer confidence.",
    body: [
      "Visual proof is everything for eBooks, guides, and printable planners. Use the Preview Inside Gallery to upload 3 to 4 screenshots of your actual inside pages.",
      "Use inline images inside your Overview description and add a clear Specs table showing page count, A4/iPad printable sizes, and included formats.",
    ],
  },
  {
    id: "design-assets-presets",
    tag: "Design & Presets",
    readTime: "2 min read",
    title: "Selling Lightroom Presets, Video LUTs, and Figma UI Kits",
    summary:
      "Show before-and-after images right inside your product description and offer launch coupon codes for your followers.",
    body: [
      "Photographers, video editors, and UI designers can bundle presets, LUTs, or component kits into a clean ZIP file (up to 48 MB) or link a private asset vault.",
      "Use the + Insert Image button inside Page Studio to place crisp before-and-after edits right inside your product description, and set a limited coupon code like LAUNCH25 for your Instagram audience.",
    ],
  },
];

export default function BlogPage() {
  const [activePost, setActivePost] = useState(POSTS[0]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-zinc-100">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
        <section className="max-w-3xl space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Creator Blog
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Playbooks for digital creators.
          </h1>
          <p className="text-base text-zinc-400">
            Practical guides on launching templates, courses, eBooks,
            planners, and design presets.
          </p>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            {POSTS.map((post) => {
              const selected = activePost.id === post.id;
              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => setActivePost(post)}
                  className={`w-full text-left p-5 rounded-2xl border transition cursor-pointer ${
                    selected
                      ? "bg-[#141414] border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.12)]"
                      : "bg-[#121212] border-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider mb-2">
                    <span className="text-emerald-400">{post.tag}</span>
                    <span className="text-zinc-500">{post.readTime}</span>
                  </div>
                  <h2 className="text-base font-bold text-white mb-1.5">
                    {post.title}
                  </h2>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {post.summary}
                  </p>
                </button>
              );
            })}
          </div>

          <article className="lg:col-span-7 rounded-3xl border border-zinc-800 bg-[#121212] p-6 sm:p-9 space-y-5">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider">
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400">
                {activePost.tag}
              </span>
              <span className="text-zinc-500">{activePost.readTime}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {activePost.title}
            </h2>

            <div className="space-y-4 text-sm sm:text-base text-zinc-300 leading-relaxed border-t border-zinc-800 pt-5">
              {activePost.body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
              <span className="text-xs text-zinc-500">
                Written for PIMPLEROAD creators
              </span>
              <Link
                href="/dashboard"
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition"
              >
                Publish Your Product
              </Link>
            </div>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}