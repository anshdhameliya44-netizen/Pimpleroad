"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { createClient } from "@/lib/supabase/client";

const CATEGORIES = [
  "All",
  "Templates & Spreadsheets",
  "Courses & Workshops",
  "eBooks & Guides",
  "Planners & Printables",
  "Design Assets & Presets",
];

export default function DiscoverPage() {
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [creatorMap, setCreatorMap] = useState({});
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    let mounted = true;

    async function loadMarketplace() {
      const [{ data: prodList }, { data: creators }] = await Promise.all([
        supabase
          .from("products")
          .select(
            "id, user_id, slug, title, description, category, price_inr, delivery_type, cover_url, created_at"
          )
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
        supabase.from("creator_profiles").select("id, display_name"),
      ]);

      if (!mounted) return;

      const map = {};
      (creators || []).forEach((c) => {
        map[c.id] = c.display_name || "Creator";
      });

      setCreatorMap(map);
      setProducts(prodList || []);
      setLoading(false);
    }

    loadMarketplace();
    return () => {
      mounted = false;
    };
  }, [supabase]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCat =
        selectedCategory === "All" || p.category === selectedCategory;
      const creatorName = (creatorMap[p.user_id] || "").toLowerCase();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        creatorName.includes(q);
      return matchesCat && matchesSearch;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price_inr - b.price_inr);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price_inr - a.price_inr);
    }
    return list;
  }, [products, creatorMap, search, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0a0a0a] text-zinc-100 relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-36 left-1/2 -translate-x-1/2 h-[440px] w-[720px] rounded-full bg-emerald-500/15 blur-3xl" />
      </div>

      <Navbar />

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <section className="space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            Marketplace
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Discover Digital Products
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 max-w-2xl">
            Browse templates and spreadsheets, online courses and workshops,
            eBooks and guides, planners and printables, and design presets.
          </p>
        </section>

        <section className="bg-[#121212] border border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates, courses, eBooks, planners, presets..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#000000] border border-zinc-700 text-white text-sm placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[#000000] border border-zinc-700 text-sm font-semibold text-zinc-200 focus:outline-none focus:border-emerald-500"
            >
              <option value="newest">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-emerald-500 text-zinc-950 border-emerald-500"
                    : "bg-[#000000] text-zinc-400 border-zinc-800 hover:border-emerald-500 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {loading ? (
          <div className="py-16 text-center text-sm text-zinc-500">
            Loading marketplace products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-zinc-800 bg-[#121212] p-12 text-center space-y-3">
            <h2 className="text-lg font-bold text-white">
              No matching products found
            </h2>
            <p className="text-sm text-zinc-400">
              Try clearing your search filter, or publish a template, course,
              eBook, planner, or preset in the Dashboard.
            </p>
            <Link
              href="/dashboard"
              className="inline-block px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 text-xs font-bold"
            >
              Sell a Product
            </Link>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((prod) => (
              <Link
                key={prod.id}
                href={`/buy/${prod.slug}`}
                className="group rounded-3xl border border-zinc-800 bg-[#121212] overflow-hidden hover:border-emerald-500/70 transition flex flex-col justify-between"
              >
                <div>
                  {prod.cover_url ? (
                    <div className="h-44 w-full bg-zinc-900 overflow-hidden border-b border-zinc-800">
                      <img
                        src={prod.cover_url}
                        alt={prod.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                  ) : (
                    <div className="h-44 w-full bg-gradient-to-br from-zinc-950 via-zinc-900 to-emerald-950/60 border-b border-zinc-800 p-5 flex flex-col justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                        {prod.category}
                      </span>
                      <div className="text-lg font-black text-white line-clamp-2">
                        {prod.title}
                      </div>
                    </div>
                  )}

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                        {prod.category}
                      </span>
                      <span className="text-base font-black text-white">
                        {prod.price_inr === 0 ? "Free" : `₹${prod.price_inr}`}
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-white group-hover:text-emerald-400 transition line-clamp-1">
                      {prod.title}
                    </h2>

                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {prod.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-zinc-800 bg-[#0a0a0a] flex items-center justify-between text-xs">
                  <span className="text-zinc-500 truncate">
                    By <strong className="text-zinc-200">{creatorMap[prod.user_id] || "Creator"}</strong>
                  </span>
                  <span className="font-bold text-emerald-400 group-hover:underline">
                    {prod.price_inr === 0 ? "Get Free" : "View & Buy"}
                  </span>
                </div>
              </Link>
            ))}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}