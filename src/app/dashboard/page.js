"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const CATEGORIES = [
  "Templates & Spreadsheets",
  "Courses & Workshops",
  "eBooks & Guides",
  "Planners & Printables",
  "Design Assets & Presets",
];

function slugify(text) {
  return (text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 45);
}

export default function GumroadStyleDashboard() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  const [activeTab, setActiveTab] = useState("home");
  const [darkTheme, setDarkTheme] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [everythingOpen, setEverythingOpen] = useState(false);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showGettingStarted, setShowGettingStarted] = useState(true);

  const [displayName, setDisplayName] = useState("");
  const [upiId, setUpiId] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderFilter, setOrderFilter] = useState("pending");
  const [productSearch, setProductSearch] = useState("");

  // New Product Modal
  const [showNewModal, setShowNewModal] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [priceInr, setPriceInr] = useState("149");
  const [couponCode, setCouponCode] = useState("");
  const [couponPct, setCouponPct] = useState("0");
  const [category, setCategory] = useState("Notes & PDF");
  const [description, setDescription] = useState("");
  const [coverFile, setCoverFile] = useState(null);
  const [deliveryType, setDeliveryType] = useState("file");
  const [selectedFile, setSelectedFile] = useState(null);
  const [secretLink, setSecretLink] = useState("");
  const [creatingProduct, setCreatingProduct] = useState(false);

  // Quick Edit Modal
  const [editingProd, setEditingProd] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("149");
  const [editCouponCode, setEditCouponCode] = useState("");
  const [editCouponPct, setEditCouponPct] = useState("0");
  const [editCategory, setEditCategory] = useState("Notes & PDF");
  const [editDescription, setEditDescription] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("pr_dash_theme");
      if (savedTheme === "light") setDarkTheme(false);
    } catch {
      // Ignore storage error
    }

    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      }
      if (e.key === "Escape") {
        setShowSearchModal(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadData() {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        router.replace("/login");
        return;
      }

      if (!mounted) return;
      setUser(authUser);

      const [{ data: profile }, { data: prodList }, { data: orderList }] =
        await Promise.all([
          supabase
            .from("creator_profiles")
            .select("display_name, upi_id")
            .eq("id", authUser.id)
            .maybeSingle(),
          supabase
            .from("products")
            .select("*")
            .eq("user_id", authUser.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("orders")
            .select("*, products(title, slug)")
            .eq("seller_id", authUser.id)
            .order("created_at", { ascending: false }),
        ]);

      if (!mounted) return;
      setDisplayName(
        profile?.display_name ||
          authUser.user_metadata?.full_name ||
          authUser.email?.split("@")[0] ||
          "Creator"
      );
      setUpiId(profile?.upi_id || "");
      setProducts(prodList || []);
      setOrders(orderList || []);
      setLoading(false);
    }

    loadData();
    return () => {
      mounted = false;
    };
  }, [router, supabase]);

  function toggleTheme() {
    const next = !darkTheme;
    setDarkTheme(next);
    try {
      localStorage.setItem("pr_dash_theme", next ? "dark" : "light");
    } catch {
      // Ignore
    }
  }

  function clearAlerts() {
    setErrorMsg("");
    setSuccessMsg("");
  }

  function switchTab(tab) {
    clearAlerts();
    setActiveTab(tab);
    setMobileMenuOpen(false);
  }

  async function uploadCoverImage(file) {
    if (!file) return null;
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Cover image must be under 5 MB.");
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${user.id}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage
      .from("covers")
      .upload(path, file, { upsert: false });
    if (error) throw new Error(`Cover upload failed: ${error.message}`);
    const { data } = supabase.storage.from("covers").getPublicUrl(path);
    return data?.publicUrl || null;
  }

  async function uploadProductFile(file) {
    if (!file) return { path: null, name: null };
    if (file.size > 48 * 1024 * 1024) {
      throw new Error("Product file must be under 48 MB.");
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${user.id}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage
      .from("products")
      .upload(path, file, { upsert: false });
    if (error) throw new Error(`File upload failed: ${error.message}`);
    return { path, name: file.name };
  }

  async function handleSavePayout(e) {
    e.preventDefault();
    clearAlerts();

    const cleanName = displayName.trim();
    const cleanUpi = upiId.trim();

    if (!cleanName) {
      setErrorMsg("Enter your Creator / Brand Name.");
      return;
    }
    if (!cleanUpi || !cleanUpi.includes("@")) {
      setErrorMsg("Enter a valid UPI ID (example: yourname@okaxis).");
      return;
    }

    setSavingProfile(true);
    try {
      const { error } = await supabase
        .from("creator_profiles")
        .update({ display_name: cleanName, upi_id: cleanUpi })
        .eq("id", user.id);

      if (error) setErrorMsg(error.message);
      else setSuccessMsg("Payout settings saved. Buyers can now pay via UPI.");
    } catch {
      setErrorMsg("Failed to save payout settings.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleCreateProduct(e) {
    e.preventDefault();
    clearAlerts();

    const cleanTitle = title.trim();
    const cleanSlug = slugify(slug || cleanTitle);
    const numericPrice = Number(priceInr);
    const cleanCode = couponCode.trim().toUpperCase() || null;
    const pct = Math.max(0, Math.min(95, Number(couponPct) || 0));

    if (!cleanTitle || cleanTitle.length < 3) {
      setErrorMsg("Enter a product title (at least 3 characters).");
      return;
    }
    if (!cleanSlug || cleanSlug.length < 3) {
      setErrorMsg("URL slug must be at least 3 characters.");
      return;
    }
    if (!Number.isInteger(numericPrice) || numericPrice < 0) {
      setErrorMsg("Price must be a whole number (0 for free, or ₹1+).");
      return;
    }
    if (!description.trim()) {
      setErrorMsg("Add a short description of what buyers receive.");
      return;
    }
    if (deliveryType === "file" && !selectedFile) {
      setErrorMsg("Choose a PDF, ZIP, or file to upload.");
      return;
    }
    if (deliveryType === "link" && !secretLink.trim().startsWith("http")) {
      setErrorMsg("Enter a valid secret URL starting with http:// or https://.");
      return;
    }

    setCreatingProduct(true);
    try {
      const uploadedCoverUrl = coverFile ? await uploadCoverImage(coverFile) : null;
      const fileRes =
        deliveryType === "file" && selectedFile
          ? await uploadProductFile(selectedFile)
          : { path: null, name: null };

      const { data: created, error: insertErr } = await supabase
        .from("products")
        .insert({
          user_id: user.id,
          slug: cleanSlug,
          title: cleanTitle,
          description: description.trim(),
          category,
          price_inr: numericPrice,
          coupon_code: numericPrice > 0 ? cleanCode : null,
          coupon_discount_pct: numericPrice > 0 && cleanCode ? pct : 0,
          cover_url: uploadedCoverUrl,
          delivery_type: deliveryType,
          file_path: fileRes.path,
          file_name: fileRes.name,
          secret_link: deliveryType === "link" ? secretLink.trim() : null,
          is_active: true,
        })
        .select()
        .single();

      if (insertErr) {
        if (insertErr.code === "23505") {
          setErrorMsg("That checkout URL slug is already taken.");
        } else {
          setErrorMsg(insertErr.message);
        }
        return;
      }

      setProducts((prev) => [created, ...prev]);
      setShowNewModal(false);
      setTitle("");
      setSlug("");
      setSlugTouched(false);
      setPriceInr("149");
      setCouponCode("");
      setCouponPct("0");
      setDescription("");
      setCoverFile(null);
      setSelectedFile(null);
      setSecretLink("");
      setActiveTab("products");
      setSuccessMsg(`Product "${created.title}" published at /buy/${created.slug}`);
    } catch (err) {
      setErrorMsg(err.message || "Failed to publish product.");
    } finally {
      setCreatingProduct(false);
    }
  }

  function openQuickEdit(prod) {
    clearAlerts();
    setEditingProd(prod);
    setEditTitle(prod.title || "");
    setEditPrice(String(prod.price_inr ?? 0));
    setEditCouponCode(prod.coupon_code || "");
    setEditCouponPct(String(prod.coupon_discount_pct || 0));
    setEditCategory(prod.category || "Notes & PDF");
    setEditDescription(prod.description || "");
    setEditIsActive(Boolean(prod.is_active));
  }

  async function handleSaveQuickEdit(e) {
    e.preventDefault();
    if (!editingProd) return;
    clearAlerts();

    const numericPrice = Number(editPrice);
    const cleanCode = editCouponCode.trim().toUpperCase() || null;
    const pct = Math.max(0, Math.min(95, Number(editCouponPct) || 0));

    if (!editTitle.trim() || !Number.isInteger(numericPrice) || numericPrice < 0) {
      setErrorMsg("Enter a valid title and price (0 or higher).");
      return;
    }

    setSavingEdit(true);
    try {
      const { data: updated, error } = await supabase
        .from("products")
        .update({
          title: editTitle.trim(),
          price_inr: numericPrice,
          coupon_code: numericPrice > 0 ? cleanCode : null,
          coupon_discount_pct: numericPrice > 0 && cleanCode ? pct : 0,
          category: editCategory,
          description: editDescription.trim(),
          is_active: editIsActive,
        })
        .eq("id", editingProd.id)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      setEditingProd(null);
      setSuccessMsg(`Updated "${updated.title}".`);
    } catch {
      setErrorMsg("Failed to save edit.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleToggleProduct(prod) {
    clearAlerts();
    const nextActive = !prod.is_active;
    const { error } = await supabase
      .from("products")
      .update({ is_active: nextActive })
      .eq("id", prod.id)
      .eq("user_id", user.id);

    if (error) {
      setErrorMsg("Could not update status.");
      return;
    }

    setProducts((prev) =>
      prev.map((item) =>
        item.id === prod.id ? { ...item, is_active: nextActive } : item
      )
    );
    setSuccessMsg(
      nextActive
        ? `"${prod.title}" is now Active.`
        : `"${prod.title}" is now Paused (stopped selling).`
    );
  }

  async function handleDeleteProduct(prod) {
    clearAlerts();
    if (prod.file_path) {
      await supabase.storage.from("products").remove([prod.file_path]);
    }
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", prod.id)
      .eq("user_id", user.id);

    if (error) {
      setErrorMsg("Could not delete product.");
      return;
    }

    setProducts((prev) => prev.filter((item) => item.id !== prod.id));
    setSuccessMsg("Product deleted.");
  }

  async function handleOrderDecision(orderId, nextStatus) {
    clearAlerts();
    const { error } = await supabase
      .from("orders")
      .update({ status: nextStatus })
      .eq("id", orderId)
      .eq("seller_id", user.id);

    if (error) {
      setErrorMsg("Could not update order.");
      return;
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
    );
    setSuccessMsg(
      nextStatus === "paid"
        ? "Payment approved. Download is unlocked for the buyer."
        : "Order marked as rejected."
    );
  }

  async function copyBuyLink(prodSlug) {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/buy/${prodSlug}`
        : `/buy/${prodSlug}`;
    try {
      await navigator.clipboard.writeText(url);
      setSuccessMsg(`Copied link: ${url}`);
    } catch {
      setErrorMsg("Copy failed.");
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const paidOrders = orders.filter((o) => o.status === "paid");
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const totalEarned = paidOrders.reduce((s, o) => s + (o.amount_inr || 0), 0);
  const pendingValue = pendingOrders.reduce((s, o) => s + (o.amount_inr || 0), 0);
  const hasUpi = Boolean(upiId && upiId.includes("@"));
  const hasCustomizedPage = products.some(
    (p) => p.page_design && Object.keys(p.page_design).length > 0
  );

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    return (
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const visibleOrders =
    orderFilter === "pending"
      ? pendingOrders
      : orderFilter === "paid"
      ? paidOrders
      : orders;

  const checklistCards = [
    {
      id: "account",
      title: "Welcome aboard",
      desc: "Create a PIMPLEROAD account",
      done: true,
      action: () => switchTab("home"),
    },
    {
      id: "profile",
      title: "Make an impression",
      desc: "Set your creator name & UPI ID",
      done: hasUpi && Boolean(displayName.trim()),
      action: () => switchTab("payouts"),
    },
    {
      id: "product",
      title: "Showtime",
      desc: "Publish your first digital product",
      done: products.length > 0,
      action: () => setShowNewModal(true),
    },
    {
      id: "design",
      title: "Design your storefront",
      desc: "Customize theme, FAQ & previews",
      done: hasCustomizedPage,
      action: () => {
        if (products[0]) router.push(`/dashboard/design/${products[0].id}`);
        else setShowNewModal(true);
      },
    },
    {
      id: "sale",
      title: "Cha-ching",
      desc: "Make your first verified sale",
      done: paidOrders.length > 0,
      action: () => switchTab("sales"),
    },
    {
      id: "payout",
      title: "Money inbound",
      desc: "Collect 0% fee UPI directly",
      done: hasUpi && paidOrders.length > 0,
      action: () => switchTab("payouts"),
    },
    {
      id: "discover",
      title: "Get discovered",
      desc: "Browse live marketplace listings",
      done: products.some((p) => p.is_active),
      action: () => router.push("/discover"),
    },
    {
      id: "share",
      title: "Making waves",
      desc: "Copy your /buy/ link for bio",
      done: products.length > 0,
      action: () => {
        if (products[0]) copyBuyLink(products[0].slug);
        else switchTab("products");
      },
    },
  ];

  const bgMain = darkTheme ? "bg-[#0a0a0a] text-zinc-100" : "bg-[#f6f8f7] text-zinc-900";
  const bgSidebar = darkTheme ? "bg-[#000000] border-zinc-800" : "bg-white border-zinc-200";
  const bgHeader = darkTheme ? "bg-[#0a0a0a] border-zinc-800" : "bg-white/90 border-zinc-200";
  const bgCard = darkTheme ? "bg-[#121212] border-zinc-800" : "bg-white border-zinc-200";
  const bgInput = darkTheme
    ? "bg-[#000000] border-zinc-700 text-white placeholder:text-zinc-500"
    : "bg-[#f8faf9] border-zinc-200 text-zinc-950 placeholder:text-zinc-400";
  const mutedText = darkTheme ? "text-zinc-400" : "text-zinc-500";
  const dividerBorder = darkTheme ? "border-zinc-800" : "border-zinc-200";

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center text-sm ${bgMain}`}>
        Loading PIMPLEROAD Studio...
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row ${bgMain}`}>
      <div
        className={`lg:hidden h-14 px-4 border-b flex items-center justify-between sticky top-0 z-30 ${bgHeader}`}
      >
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className={`px-3 py-1.5 rounded-lg border text-xs font-bold ${dividerBorder}`}
        >
          Menu
        </button>
        <span className="font-black tracking-tight text-base">PIMPLEROAD</span>
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="px-3 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 text-xs font-black"
        >
          New product
        </button>
      </div>

      {/* LEFT SIDEBAR */}
      <aside
        className={`${
          mobileMenuOpen ? "flex" : "hidden"
        } lg:flex flex-col justify-between w-full lg:w-64 shrink-0 border-r ${bgSidebar} lg:h-screen lg:sticky lg:top-0 z-40`}
      >
        <div className="p-4 space-y-5 overflow-y-auto">
          <div className="hidden lg:flex items-center justify-between px-2 pt-1">
            <Link href="/" className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.9)]" />
              <span className="text-xl font-black tracking-tight">PIMPLEROAD</span>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setShowSearchModal(true)}
            className={`w-full px-3 py-2 rounded-lg border text-xs flex items-center justify-between cursor-pointer transition ${
              darkTheme
                ? "bg-[#0a0a0a] border-zinc-800 text-zinc-400 hover:border-zinc-600"
                : "bg-[#f8faf9] border-zinc-200 text-zinc-500 hover:border-zinc-400"
            }`}
          >
            <span>Search</span>
            <span className="text-[10px] font-mono opacity-70">Ctrl+K</span>
          </button>

          <nav className="space-y-1 text-sm font-medium">
            {[
              { id: "home", label: "Home" },
              { id: "products", label: "Products", count: products.length },
              {
                id: "sales",
                label: "Sales",
                badge: pendingOrders.length > 0 ? pendingOrders.length : null,
              },
              { id: "payouts", label: "Payouts", warn: !hasUpi },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition cursor-pointer ${
                  activeTab === item.id
                    ? "text-emerald-500 bg-emerald-500/10 font-bold"
                    : `${mutedText} hover:text-emerald-500`
                }`}
              >
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span className="text-xs opacity-70">{item.count}</span>
                )}
                {item.badge && (
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500 text-zinc-950">
                    {item.badge}
                  </span>
                )}
                {item.warn && <span className="h-2 w-2 rounded-full bg-amber-400" />}
              </button>
            ))}

            <Link
              href="/discover"
              className={`block px-3 py-2.5 rounded-lg transition ${mutedText} hover:text-emerald-500`}
            >
              Discover
            </Link>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setEverythingOpen((prev) => !prev)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider cursor-pointer ${mutedText}`}
              >
                <span>{everythingOpen ? "v" : ">"}</span>
                Everything else
              </button>
              {everythingOpen && (
                <div className="pl-6 space-y-1 pt-1 text-xs">
                  <Link href="/" className={`block py-1.5 ${mutedText} hover:text-emerald-500`}>
                    Store Homepage
                  </Link>
                  <Link href="/features" className={`block py-1.5 ${mutedText} hover:text-emerald-500`}>
                    Features
                  </Link>
                  <Link href="/pricing" className={`block py-1.5 ${mutedText} hover:text-emerald-500`}>
                    Pricing
                  </Link>
                  <Link href="/blog" className={`block py-1.5 ${mutedText} hover:text-emerald-500`}>
                    Creator Blog
                  </Link>
                  <Link href="/about" className={`block py-1.5 ${mutedText} hover:text-emerald-500`}>
                    About
                  </Link>
                  <Link href="/my-orders" className={`block py-1.5 ${mutedText} hover:text-emerald-500`}>
                    My Orders Lookup
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>

        <div className={`p-4 border-t ${dividerBorder} space-y-2.5`}>
          <button
            type="button"
            onClick={toggleTheme}
            className={`w-full px-3 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between cursor-pointer ${dividerBorder} ${mutedText}`}
          >
            <span>Appearance</span>
            <span className="text-emerald-500 font-bold">
              {darkTheme ? "Dark" : "Light"}
            </span>
          </button>

          <div className="flex items-center justify-between gap-2 px-1 pt-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-7 w-7 rounded-full bg-emerald-500 text-zinc-950 font-black text-xs flex items-center justify-center uppercase shrink-0">
                {(displayName || "A").slice(0, 2)}
              </span>
              <span className="text-xs font-bold truncate">{displayName}</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className={`text-xs font-semibold hover:text-red-500 cursor-pointer ${mutedText}`}
            >
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`hidden lg:flex h-20 px-8 border-b items-center justify-between sticky top-0 z-20 ${bgHeader}`}
        >
          <h1 className="text-2xl font-bold tracking-tight capitalize">
            {activeTab === "home" ? "Dashboard" : activeTab}
          </h1>

          <div className="flex items-center gap-3">
            <div className="text-xs font-bold px-3.5 py-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-500">
              Total Earned: ₹{totalEarned}
            </div>
            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition cursor-pointer shadow-sm"
            >
              New product
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto space-y-7">
          {errorMsg && (
            <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/40 text-red-400 text-xs font-semibold">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="p-3.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-semibold">
              {successMsg}
            </div>
          )}

          {activeTab === "home" && (
            <div className="space-y-8">
              {!hasUpi && (
                <div className="rounded-lg border border-amber-500/60 bg-amber-500/10 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="h-5 w-5 rounded-full bg-amber-400 text-zinc-950 font-black text-xs flex items-center justify-center shrink-0">
                      !
                    </span>
                    <span>
                      You have not connected a UPI payout method yet.{" "}
                      <button
                        type="button"
                        onClick={() => switchTab("payouts")}
                        className="underline font-bold cursor-pointer"
                      >
                        Connect a UPI ID
                      </button>{" "}
                      — it only takes 10 seconds.
                    </span>
                  </div>
                </div>
              )}

              {showGettingStarted && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold">Getting started</h2>
                    <button
                      type="button"
                      onClick={() => setShowGettingStarted(false)}
                      className={`text-xs font-semibold hover:underline cursor-pointer ${mutedText}`}
                    >
                      Hide checklist
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {checklistCards.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={card.action}
                        className={`relative p-5 rounded-lg border text-center flex flex-col items-center justify-center gap-2 transition hover:border-emerald-500 cursor-pointer ${bgCard}`}
                      >
                        <span
                          className={`absolute top-3 right-3 h-4 w-4 rounded-full border flex items-center justify-center text-[10px] font-black ${
                            card.done
                              ? "bg-emerald-500 border-emerald-500 text-zinc-950"
                              : `${dividerBorder}`
                          }`}
                        >
                          {card.done ? "✓" : ""}
                        </span>

                        <div className="text-sm font-bold pt-2">{card.title}</div>
                        <div className={`text-xs ${mutedText}`}>{card.desc}</div>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className={`p-5 rounded-lg border ${bgCard}`}>
                  <div className={`text-xs font-semibold ${mutedText}`}>
                    Total Revenue
                  </div>
                  <div className="text-2xl font-black mt-1 text-emerald-500">
                    ₹{totalEarned}
                  </div>
                </div>
                <div className={`p-5 rounded-lg border ${bgCard}`}>
                  <div className={`text-xs font-semibold ${mutedText}`}>
                    Verified Sales
                  </div>
                  <div className="text-2xl font-black mt-1">
                    {paidOrders.length}
                  </div>
                </div>
                <div className={`p-5 rounded-lg border ${bgCard}`}>
                  <div className={`text-xs font-semibold ${mutedText}`}>
                    Pending UTRs
                  </div>
                  <div className="text-2xl font-black mt-1 text-amber-400">
                    {pendingOrders.length}{" "}
                    <span className="text-xs font-normal opacity-75">
                      (₹{pendingValue})
                    </span>
                  </div>
                </div>
                <div className={`p-5 rounded-lg border ${bgCard}`}>
                  <div className={`text-xs font-semibold ${mutedText}`}>
                    Live Products
                  </div>
                  <div className="text-2xl font-black mt-1">
                    {products.filter((p) => p.is_active).length}
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">Activity</h2>
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={() => switchTab("sales")}
                      className="text-xs font-bold text-emerald-500 hover:underline cursor-pointer"
                    >
                      View all sales
                    </button>
                  )}
                </div>

                {orders.length === 0 ? (
                  <div className={`p-8 rounded-lg border text-center space-y-3 ${bgCard}`}>
                    <div className="text-sm font-bold">No sales activity yet</div>
                    <p className={`text-xs max-w-md mx-auto ${mutedText}`}>
                      Create your first digital product (or a ₹0 free sample) and
                      share your /buy/ link.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowNewModal(true)}
                      className="px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-xs cursor-pointer"
                    >
                      Create Product
                    </button>
                  </div>
                ) : (
                  <div className={`rounded-lg border divide-y ${bgCard} ${dividerBorder}`}>
                    {orders.slice(0, 6).map((o) => (
                      <div
                        key={o.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-bold">{o.buyer_name}</span>{" "}
                          <span className={mutedText}>ordered</span>{" "}
                          <span className="font-bold">
                            {o.products?.title || "Product"}
                          </span>{" "}
                          <span className="font-bold text-emerald-500">
                            ({o.amount_inr === 0 ? "Free" : `₹${o.amount_inr}`})
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                              o.status === "paid"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : o.status === "rejected"
                                ? "bg-red-500/20 text-red-400"
                                : "bg-amber-500/20 text-amber-400"
                            }`}
                          >
                            {o.status}
                          </span>
                          {o.status === "pending" && (
                            <button
                              type="button"
                              onClick={() => handleOrderDecision(o.id, "paid")}
                              className="px-2.5 py-1 rounded bg-emerald-500 text-zinc-950 font-bold cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === "products" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Filter your products..."
                  className={`px-4 py-2.5 rounded-lg border text-sm sm:w-80 focus:outline-none focus:border-emerald-500 ${bgInput}`}
                />
                <button
                  type="button"
                  onClick={() => setShowNewModal(true)}
                  className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs cursor-pointer"
                >
                  + New product
                </button>
              </div>

              {filteredProducts.length === 0 ? (
                <div className={`p-10 rounded-lg border text-center space-y-3 ${bgCard}`}>
                  <div className="text-sm font-bold">No products found</div>
                  <p className={`text-xs ${mutedText}`}>
                    Click &ldquo;New product&rdquo; to upload a paid product or ₹0
                    free sample.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredProducts.map((prod) => {
                    const prodSales = paidOrders.filter(
                      (o) => o.product_id === prod.id
                    ).length;

                    return (
                      <div
                        key={prod.id}
                        className={`p-4 rounded-lg border flex flex-col md:flex-row md:items-center justify-between gap-4 ${bgCard}`}
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          {prod.cover_url ? (
                            <img
                              src={prod.cover_url}
                              alt={prod.title}
                              className="w-16 h-16 rounded-md object-cover border border-zinc-700 shrink-0"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 flex items-center justify-center text-xs font-black shrink-0">
                              {prod.price_inr === 0 ? "Free" : `₹${prod.price_inr}`}
                            </div>
                          )}

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold truncate">
                                {prod.title}
                              </h3>
                              <span className="text-xs font-black text-emerald-500">
                                {prod.price_inr === 0 ? "Free" : `₹${prod.price_inr}`}
                              </span>
                              {prod.coupon_code && prod.coupon_discount_pct > 0 && (
                                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-zinc-800 text-emerald-400">
                                  {prod.coupon_code} ({prod.coupon_discount_pct}% OFF)
                                </span>
                              )}
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                  prod.is_active
                                    ? "bg-emerald-500/15 text-emerald-400"
                                    : "bg-zinc-700 text-zinc-300"
                                }`}
                              >
                                {prod.is_active ? "Active" : "Paused"}
                              </span>
                            </div>

                            <div className={`text-xs truncate ${mutedText}`}>
                              /buy/{prod.slug} • {prod.category} • {prodSales}{" "}
                              {prodSales === 1 ? "sale" : "sales"}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
                          <Link
                            href={`/dashboard/design/${prod.id}`}
                            className="px-3 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold"
                          >
                            Page Studio
                          </Link>
                          <button
                            type="button"
                            onClick={() => openQuickEdit(prod)}
                            className={`px-3 py-1.5 rounded-md border font-semibold cursor-pointer ${dividerBorder}`}
                          >
                            Quick Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => copyBuyLink(prod.slug)}
                            className={`px-3 py-1.5 rounded-md border font-semibold cursor-pointer ${dividerBorder}`}
                          >
                            Copy Link
                          </button>
                          <Link
                            href={`/buy/${prod.slug}`}
                            target="_blank"
                            className={`px-3 py-1.5 rounded-md border font-semibold ${dividerBorder}`}
                          >
                            Open
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleToggleProduct(prod)}
                            className={`px-2.5 py-1.5 font-semibold cursor-pointer ${mutedText} hover:text-emerald-500`}
                          >
                            {prod.is_active ? "Stop" : "Resume"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(prod)}
                            className={`px-2 py-1.5 font-semibold cursor-pointer ${mutedText} hover:text-red-500`}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "sales" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className={`flex items-center gap-1 p-1 rounded-lg border ${bgCard}`}>
                  {[
                    { id: "pending", label: `Pending (${pendingOrders.length})` },
                    { id: "paid", label: `Paid (${paidOrders.length})` },
                    { id: "all", label: `All (${orders.length})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setOrderFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                        orderFilter === tab.id
                          ? "bg-emerald-500 text-zinc-950"
                          : mutedText
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="text-xs font-bold text-emerald-500">
                  Total Confirmed Revenue: ₹{totalEarned}
                </div>
              </div>

              {visibleOrders.length === 0 ? (
                <div className={`p-10 rounded-lg border text-center text-xs ${bgCard} ${mutedText}`}>
                  No orders in this filter yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleOrders.map((order) => (
                    <div
                      key={order.id}
                      className={`p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${bgCard}`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold">
                            {order.products?.title || "Product"}
                          </span>
                          <span className="text-xs font-black text-emerald-500">
                            {order.amount_inr === 0 ? "Free" : `₹${order.amount_inr}`}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                              order.status === "paid"
                                ? "bg-emerald-500/20 text-emerald-400"
                                : order.status === "rejected"
                                ? "bg-red-500/20 text-red-400"
                                : "bg-amber-500/20 text-amber-400"
                            }`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <div className={`text-xs ${mutedText}`}>
                          Buyer: <strong>{order.buyer_name}</strong> ({order.buyer_email})
                        </div>
                        <div className="text-xs font-mono">
                          UTR:{" "}
                          <strong className="text-emerald-400">
                            {order.utr_reference || "Waiting for buyer UTR"}
                          </strong>
                        </div>
                      </div>

                      {order.status === "pending" && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleOrderDecision(order.id, "paid")}
                            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold cursor-pointer"
                          >
                            Approve & Unlock
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOrderDecision(order.id, "rejected")}
                            className={`px-3 py-2 rounded-lg border text-xs font-bold text-red-400 cursor-pointer ${dividerBorder}`}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "payouts" && (
            <div className="space-y-6 max-w-2xl">
              <section className={`p-6 rounded-lg border space-y-5 ${bgCard}`}>
                <div>
                  <h2 className="text-lg font-bold">Direct UPI Payout Settings</h2>
                  <p className={`text-xs mt-1 ${mutedText}`}>
                    Money sent by buyers goes directly to your UPI ID with 0%
                    platform cut.
                  </p>
                </div>

                <form onSubmit={handleSavePayout} className="space-y-4">
                  <div>
                    <label className={`block text-xs font-bold uppercase mb-1.5 ${mutedText}`}>
                      Creator / Store Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:border-emerald-500 ${bgInput}`}
                    />
                  </div>

                  <div>
                    <label className={`block text-xs font-bold uppercase mb-1.5 ${mutedText}`}>
                      Your UPI ID (GPay / PhonePe / Paytm)
                    </label>
                    <input
                      type="text"
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                      className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:border-emerald-500 ${bgInput}`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm cursor-pointer"
                  >
                    {savingProfile ? "Saving..." : "Save Payout Details"}
                  </button>
                </form>
              </section>

              <section className={`p-6 rounded-lg border space-y-2 ${bgCard}`}>
                <div className={`text-xs font-bold uppercase ${mutedText}`}>
                  Payout Summary
                </div>
                <div className="text-3xl font-black text-emerald-500">
                  ₹{totalEarned}
                </div>
                <p className={`text-xs ${mutedText}`}>
                  Collected directly across {paidOrders.length} verified{" "}
                  {paidOrders.length === 1 ? "order" : "orders"}.
                </p>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* NEW PRODUCT MODAL */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className={`w-full max-w-lg rounded-xl border p-6 space-y-4 my-auto max-h-[90vh] overflow-y-auto ${bgCard}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black">Create New Product</h2>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className={`px-3 py-1 rounded border text-xs font-bold cursor-pointer ${dividerBorder}`}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-3.5">
              <div>
                <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!slugTouched) setSlug(slugify(e.target.value));
                  }}
                  placeholder="Complete Python & DSA Notes PDF"
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${bgInput}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>
                    URL Slug (/buy/...)
                  </label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="python-notes"
                    className={`w-full px-3 py-2 rounded-lg border text-sm ${bgInput}`}
                  />
                </div>
                <div>
                  <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>
                    Price (₹) — 0 for Free
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={priceInr}
                    onChange={(e) => setPriceInr(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg border text-sm font-bold ${bgInput}`}
                  />
                </div>
              </div>

              {Number(priceInr) > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>
                      Coupon Code (Optional)
                    </label>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. FIRST25"
                      className={`w-full px-3 py-2 rounded-lg border text-sm font-mono uppercase ${bgInput}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>
                      Discount % (0-95)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="95"
                      value={couponPct}
                      onChange={(e) => setCouponPct(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border text-sm ${bgInput}`}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${bgInput}`}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>
                  Cover Image (Optional)
                </label>
                <label className={`block cursor-pointer rounded-lg border border-dashed p-3 text-center text-xs ${dividerBorder}`}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                    className="sr-only"
                  />
                  {coverFile ? coverFile.name : "Tap to upload thumbnail (max 5 MB)"}
                </label>
              </div>

              <div>
                <label className={`block text-[11px] font-bold uppercase mb-1 ${mutedText}`}>
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what buyers receive..."
                  className={`w-full px-3 py-2 rounded-lg border text-sm ${bgInput}`}
                />
              </div>

              <div>
                <label className={`block text-[11px] font-bold uppercase mb-1.5 ${mutedText}`}>
                  Delivery Method
                </label>
                <div className={`grid grid-cols-2 gap-2 p-1 rounded-lg border mb-2 ${dividerBorder}`}>
                  <button
                    type="button"
                    onClick={() => setDeliveryType("file")}
                    className={`py-1.5 rounded text-xs font-bold cursor-pointer ${
                      deliveryType === "file"
                        ? "bg-emerald-500 text-zinc-950"
                        : mutedText
                    }`}
                  >
                    Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryType("link")}
                    className={`py-1.5 rounded text-xs font-bold cursor-pointer ${
                      deliveryType === "link"
                        ? "bg-emerald-500 text-zinc-950"
                        : mutedText
                    }`}
                  >
                    Secret Link
                  </button>
                </div>

                {deliveryType === "file" ? (
                  <label className={`block cursor-pointer rounded-lg border border-dashed p-3 text-center text-xs ${dividerBorder}`}>
                    <input
                      type="file"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="sr-only"
                    />
                    {selectedFile
                      ? selectedFile.name
                      : "Tap to upload PDF / ZIP (max 48 MB)"}
                  </label>
                ) : (
                  <input
                    type="url"
                    value={secretLink}
                    onChange={(e) => setSecretLink(e.target.value)}
                    placeholder="https://notion.so/... or Drive link"
                    className={`w-full px-3 py-2 rounded-lg border text-sm ${bgInput}`}
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={creatingProduct}
                className="w-full py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-sm cursor-pointer"
              >
                {creatingProduct ? "Publishing..." : "Publish Product"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QUICK EDIT MODAL */}
      {editingProd && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-xl border p-6 space-y-4 ${bgCard}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black">Quick Edit</h2>
              <button
                type="button"
                onClick={() => setEditingProd(null)}
                className={`px-3 py-1 rounded border text-xs font-bold cursor-pointer ${dividerBorder}`}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSaveQuickEdit} className="space-y-3.5">
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${bgInput}`}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min="0"
                  required
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-sm font-bold ${bgInput}`}
                />
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border text-xs ${bgInput}`}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              {Number(editPrice) > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={editCouponCode}
                    onChange={(e) => setEditCouponCode(e.target.value.toUpperCase())}
                    placeholder="Coupon (e.g. FIRST25)"
                    className={`w-full px-3 py-2 rounded-lg border text-xs font-mono uppercase ${bgInput}`}
                  />
                  <input
                    type="number"
                    min="0"
                    max="95"
                    value={editCouponPct}
                    onChange={(e) => setEditCouponPct(e.target.value)}
                    placeholder="Discount %"
                    className={`w-full px-3 py-2 rounded-lg border text-xs ${bgInput}`}
                  />
                </div>
              )}
              <textarea
                rows={3}
                required
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className={`w-full px-3 py-2 rounded-lg border text-sm ${bgInput}`}
              />
              <label className="flex items-center justify-between text-xs font-bold cursor-pointer">
                <span>Product Active (Live for Buyers)</span>
                <input
                  type="checkbox"
                  checked={editIsActive}
                  onChange={(e) => setEditIsActive(e.target.checked)}
                  className="h-4 w-4 accent-emerald-500"
                />
              </label>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1 py-2.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-xs cursor-pointer"
                >
                  {savingEdit ? "Saving..." : "Save"}
                </button>
                <Link
                  href={`/dashboard/design/${editingProd.id}`}
                  className={`px-4 py-2.5 rounded-lg border text-xs font-bold text-center ${dividerBorder}`}
                >
                  Full Page Studio
                </Link>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SEARCH MODAL */}
      {showSearchModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
          onClick={() => setShowSearchModal(false)}
        >
          <div
            className={`w-full max-w-md rounded-xl border p-4 space-y-3 ${bgCard}`}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jump to product, tab, or page..."
              className={`w-full px-3.5 py-2.5 rounded-lg border text-sm focus:outline-none focus:border-emerald-500 ${bgInput}`}
            />
            <div className="max-h-64 overflow-y-auto space-y-1 text-xs">
              {["home", "products", "sales", "payouts"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    switchTab(tab);
                    setShowSearchModal(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded hover:bg-emerald-500/15 hover:text-emerald-500 font-semibold capitalize cursor-pointer"
                >
                  Go to {tab}
                </button>
              ))}
              {products
                .filter((p) =>
                  p.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
                )
                .map((p) => (
                  <Link
                    key={p.id}
                    href={`/dashboard/design/${p.id}`}
                    onClick={() => setShowSearchModal(false)}
                    className="block px-3 py-2 rounded hover:bg-emerald-500/15 hover:text-emerald-500 font-semibold"
                  >
                    Open Page Studio: {p.title} ({p.price_inr === 0 ? "Free" : `₹${p.price_inr}`})
                  </Link>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}