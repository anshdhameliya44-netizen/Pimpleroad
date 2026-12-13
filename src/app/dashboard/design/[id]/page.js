"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import ProductPageRenderer from "@/components/ProductPageRenderer";
import {
  DEFAULT_PAGE_DESIGN,
  THEME_PRESETS,
  mergePageDesign,
} from "@/lib/pageDesign";

const TABS = [
  { id: "colors", label: "Colors" },
  { id: "layout", label: "Layout" },
  { id: "hero", label: "Hero & Gallery" },
  { id: "content", label: "Content" },
  { id: "checkout", label: "Checkout" },
  { id: "social", label: "Social & FAQ" },
];

const CATEGORIES = [
  "Notes & PDF",
  "Code Template",
  "Notion System",
  "Design Assets",
  "Guide / E-Book",
];

function ColorField({ label, value, onChange }) {
  return (
    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50 border border-zinc-200">
      <span className="text-xs font-semibold text-zinc-700">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-mono text-zinc-500 uppercase">
          {value}
        </span>
        <input
          type="color"
          value={value || "#ffffff"}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 w-9 rounded cursor-pointer border border-zinc-300 bg-transparent p-0"
        />
      </div>
    </div>
  );
}

function ToggleField({ label, hint, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-50 border border-zinc-200 cursor-pointer">
      <div>
        <div className="text-xs font-bold text-zinc-900">{label}</div>
        {hint && <div className="text-[11px] text-zinc-500">{hint}</div>}
      </div>
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-emerald-600 shrink-0"
      />
    </label>
  );
}

function VisualPageStudioInner() {
  const params = useParams();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const productId = params?.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);
  const [sellerName, setSellerName] = useState("Creator");
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Notes & PDF");
  const [priceInr, setPriceInr] = useState("149");
  const [comparePrice, setComparePrice] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponPct, setCouponPct] = useState("0");
  const [description, setDescription] = useState("");
  const [ctaText, setCtaText] = useState("I want this!");
  const [highlightsText, setHighlightsText] = useState("");
  const [supportWhatsapp, setSupportWhatsapp] = useState("");
  const [showSalesCount, setShowSalesCount] = useState(true);
  const [coverUrl, setCoverUrl] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [design, setDesign] = useState(DEFAULT_PAGE_DESIGN);

  const [activeTab, setActiveTab] = useState("colors");
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [mobileShowPreview, setMobileShowPreview] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let mounted = true;

    async function load() {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!authUser) {
        router.replace("/login");
        return;
      }
      if (!mounted) return;
      setUser(authUser);

      const [
        { data: prod, error: prodErr },
        { data: profile },
        { data: otherProds },
        { data: prodReviews },
      ] = await Promise.all([
        supabase
          .from("products")
          .select("*")
          .eq("id", productId)
          .eq("user_id", authUser.id)
          .maybeSingle(),
        supabase
          .from("creator_profiles")
          .select("display_name")
          .eq("id", authUser.id)
          .maybeSingle(),
        supabase
          .from("products")
          .select("id, slug, title, price_inr, cover_url")
          .eq("user_id", authUser.id)
          .neq("id", productId)
          .eq("is_active", true)
          .limit(3),
        supabase
          .from("reviews")
          .select("id, buyer_name, rating, comment, created_at")
          .eq("product_id", productId)
          .limit(5),
      ]);

      if (!mounted) return;

      if (prodErr || !prod) {
        setErrorMsg("Product not found or access denied.");
        setLoading(false);
        return;
      }

      setSellerName(profile?.display_name || "Creator");
      setProduct(prod);
      setRelatedProducts(otherProds || []);
      setReviews(prodReviews || []);

      setTitle(prod.title || "");
      setCategory(prod.category || "Notes & PDF");
      setPriceInr(String(prod.price_inr ?? 0));
      setComparePrice(
        prod.compare_price_inr ? String(prod.compare_price_inr) : ""
      );
      setCouponCode(prod.coupon_code || "");
      setCouponPct(String(prod.coupon_discount_pct || 0));
      setDescription(prod.description || "");
      setCtaText(prod.cta_text || "I want this!");
      setHighlightsText(
        Array.isArray(prod.highlights) ? prod.highlights.join("\n") : ""
      );
      setSupportWhatsapp(prod.support_whatsapp || "");
      setShowSalesCount(prod.show_sales_count !== false);
      setCoverUrl(prod.cover_url || "");
      setIsActive(Boolean(prod.is_active));
      setDesign(mergePageDesign(prod));
      setLoading(false);
    }

    if (productId) load();
    return () => {
      mounted = false;
    };
  }, [productId, router, supabase]);

  function updateDesign(key, value) {
    setDesign((prev) => ({ ...prev, [key]: value }));
  }

  function applyPreset(presetKey) {
    const preset = THEME_PRESETS[presetKey];
    if (!preset) return;
    setDesign((prev) => ({
      ...prev,
      preset: presetKey,
      bgColor: preset.bgColor,
      cardBgColor: preset.cardBgColor,
      secondaryBgColor: preset.secondaryBgColor,
      textColor: preset.textColor,
      mutedColor: preset.mutedColor,
      accentColor: preset.accentColor,
      buttonBgColor: preset.buttonBgColor,
      buttonTextColor: preset.buttonTextColor,
      borderColor: preset.borderColor,
      announcementBgColor: preset.announcementBgColor,
      announcementTextColor: preset.announcementTextColor,
      bgPattern: preset.bgPattern,
      cardShadow: preset.cardShadow,
      borderStyle: preset.borderStyle,
      radiusStyle: preset.radiusStyle,
    }));
  }

  async function uploadPublicImage(file) {
    if (!file || !user) return null;
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Each image must be under 5 MB.");
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${user.id}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 6)}-${safeName}`;
    const { error } = await supabase.storage
      .from("covers")
      .upload(path, file, { upsert: false });

    if (error) throw new Error(`Image upload failed: ${error.message}`);
    const { data } = supabase.storage.from("covers").getPublicUrl(path);
    return data?.publicUrl || null;
  }

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setStatusMsg("");
    setUploadingImage(true);
    try {
      const url = await uploadPublicImage(file);
      if (url) {
        setCoverUrl(url);
        setStatusMsg("Main cover updated. Click Save Page Design to keep it.");
      }
    } catch (err) {
      setErrorMsg(err.message || "Cover upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleGalleryUpload(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setErrorMsg("");
    setStatusMsg("");
    setUploadingImage(true);
    try {
      const uploadedUrls = [];
      for (const file of files.slice(0, 6)) {
        const url = await uploadPublicImage(file);
        if (url) uploadedUrls.push(url);
      }
      updateDesign("galleryImages", [
        ...(design.galleryImages || []),
        ...uploadedUrls,
      ]);
      setStatusMsg(
        `Added ${uploadedUrls.length} preview image(s). Click Save Page Design.`
      );
    } catch (err) {
      setErrorMsg(err.message || "Gallery upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleDescriptionImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setStatusMsg("");
    setUploadingImage(true);
    try {
      const url = await uploadPublicImage(file);
      if (url) {
        setDescription((prev) => `${prev.trimEnd()}\n\n[img:${url}]\n`);
        setStatusMsg("Image inserted into description. Click Save Page Design.");
      }
    } catch (err) {
      setErrorMsg(err.message || "Description image upload failed.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSaveAll() {
    if (!product || !user) return;
    setErrorMsg("");
    setStatusMsg("");

    const numericPrice = Number(priceInr);
    const numericCompare = comparePrice ? Number(comparePrice) : null;
    const cleanCode = couponCode.trim().toUpperCase() || null;
    const pct = Math.max(0, Math.min(95, Number(couponPct) || 0));

    if (!title.trim() || !Number.isInteger(numericPrice) || numericPrice < 0) {
      setErrorMsg("Enter a valid product title and price (0 or higher).");
      return;
    }

    setSaving(true);
    try {
      const cleanHighlights = highlightsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      const { data: updated, error } = await supabase
        .from("products")
        .update({
          title: title.trim(),
          category,
          price_inr: numericPrice,
          compare_price_inr:
            numericPrice > 0 && numericCompare && numericCompare > numericPrice
              ? numericCompare
              : null,
          coupon_code: numericPrice > 0 ? cleanCode : null,
          coupon_discount_pct: numericPrice > 0 && cleanCode ? pct : 0,
          description: description.trim(),
          cta_text: ctaText.trim() || "I want this!",
          highlights: cleanHighlights,
          support_whatsapp: supportWhatsapp.trim() || null,
          show_sales_count: showSalesCount,
          cover_url: coverUrl || null,
          is_active: isActive,
          page_design: design,
        })
        .eq("id", product.id)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setProduct(updated);
      setStatusMsg("Page design saved and published live.");
    } catch {
      setErrorMsg("Failed to save page design.");
    } finally {
      setSaving(false);
    }
  }

  const parsedPrice = priceInr === "" ? 0 : Math.max(0, Number(priceInr) || 0);
  const liveProduct = product
    ? {
        ...product,
        title: title || "Untitled Product",
        category,
        price_inr: parsedPrice,
        compare_price_inr: comparePrice ? Number(comparePrice) : null,
        coupon_code: couponCode.trim().toUpperCase() || null,
        coupon_discount_pct: Math.max(0, Math.min(95, Number(couponPct) || 0)),
        description,
        cta_text: ctaText || "I want this!",
        highlights: highlightsText
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        support_whatsapp: supportWhatsapp,
        show_sales_count: showSalesCount,
        cover_url: coverUrl,
        is_active: isActive,
        page_design: design,
      }
    : null;

  const previewReviews =
    reviews.length > 0
      ? reviews
      : [
          {
            id: "sample-1",
            buyer_name: "Rohan S.",
            rating: 5,
            comment:
              "Super clear notes and instant UPI unlock. Worth every rupee.",
          },
        ];

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center text-sm text-zinc-500">
        Loading Shopify-style Visual Studio...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="text-sm font-bold text-red-600">
          {errorMsg || "Product not found."}
        </div>
        <Link
          href="/dashboard"
          className="px-5 py-2.5 rounded-xl bg-zinc-950 text-white text-xs font-bold"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-100 text-zinc-900 overflow-hidden">
      <header className="h-14 shrink-0 bg-white border-b border-zinc-200 px-3 sm:px-5 flex items-center justify-between gap-3 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-800 shrink-0"
          >
            Back
          </Link>
          <div className="min-w-0 hidden sm:block">
            <div className="text-xs font-black text-zinc-950 truncate">
              Page Studio: {title}
            </div>
            <div className="text-[11px] font-mono text-zinc-400 truncate">
              /buy/{product.slug}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileShowPreview((prev) => !prev)}
            className="lg:hidden px-3 py-1.5 rounded-lg bg-zinc-100 text-xs font-bold text-zinc-800"
          >
            {mobileShowPreview ? "Show Controls" : "Live Preview"}
          </button>

          <div className="hidden lg:flex items-center bg-zinc-100 p-0.5 rounded-lg border border-zinc-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setPreviewDevice("desktop")}
              className={`px-3 py-1 rounded-md cursor-pointer ${
                previewDevice === "desktop"
                  ? "bg-white text-zinc-950 shadow-sm"
                  : "text-zinc-500"
              }`}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice("mobile")}
              className={`px-3 py-1 rounded-md cursor-pointer ${
                previewDevice === "mobile"
                  ? "bg-white text-zinc-950 shadow-sm"
                  : "text-zinc-500"
              }`}
            >
              Phone (390px)
            </button>
          </div>

          <Link
            href={`/buy/${product.slug}`}
            target="_blank"
            className="hidden sm:inline-block px-3 py-1.5 rounded-lg border border-zinc-200 bg-white hover:border-zinc-400 text-xs font-bold text-zinc-800"
          >
            Open Live
          </Link>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAll}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer shadow-sm"
          >
            {saving ? "Saving..." : "Save Page Design"}
          </button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <aside
          className={`${
            mobileShowPreview ? "hidden" : "flex"
          } lg:flex flex-col w-full lg:w-[410px] xl:w-[440px] shrink-0 bg-white border-r border-zinc-200 h-full overflow-hidden`}
        >
          <div className="flex overflow-x-auto border-b border-zinc-200 px-2 pt-2 gap-1 shrink-0 bg-zinc-50">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 text-xs font-bold rounded-t-lg whitespace-nowrap cursor-pointer border-b-2 transition ${
                  activeTab === tab.id
                    ? "border-emerald-600 text-emerald-700 bg-white"
                    : "border-transparent text-zinc-500 hover:text-zinc-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(statusMsg || errorMsg) && (
            <div className="px-4 pt-3 shrink-0">
              {errorMsg && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}
              {statusMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  {statusMsg}
                </div>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {activeTab === "colors" && (
              <div className="space-y-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-2">
                    1-Click Theme Presets
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(THEME_PRESETS).map(([key, preset]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => applyPreset(key)}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                          design.preset === key
                            ? "border-emerald-600 bg-emerald-50/50"
                            : "border-zinc-200 bg-zinc-50 hover:border-zinc-300"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/10"
                            style={{ backgroundColor: preset.accentColor }}
                          />
                          <span className="text-xs font-bold text-zinc-900">
                            {preset.name}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                    Custom Colors
                  </div>
                  <ColorField label="Page Background" value={design.bgColor} onChange={(v) => updateDesign("bgColor", v)} />
                  <ColorField label="Main Card Surface" value={design.cardBgColor} onChange={(v) => updateDesign("cardBgColor", v)} />
                  <ColorField label="Secondary Box Surface" value={design.secondaryBgColor} onChange={(v) => updateDesign("secondaryBgColor", v)} />
                  <ColorField label="Primary Text" value={design.textColor} onChange={(v) => updateDesign("textColor", v)} />
                  <ColorField label="Muted Text" value={design.mutedColor} onChange={(v) => updateDesign("mutedColor", v)} />
                  <ColorField label="Brand Accent" value={design.accentColor} onChange={(v) => updateDesign("accentColor", v)} />
                  <ColorField label="Buy Button Background" value={design.buttonBgColor} onChange={(v) => updateDesign("buttonBgColor", v)} />
                  <ColorField label="Buy Button Text" value={design.buttonTextColor} onChange={(v) => updateDesign("buttonTextColor", v)} />
                  <ColorField label="Border Color" value={design.borderColor} onChange={(v) => updateDesign("borderColor", v)} />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                    Background Texture
                  </label>
                  <select
                    value={design.bgPattern}
                    onChange={(e) => updateDesign("bgPattern", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                  >
                    <option value="radium-glow">Soft Accent Glow</option>
                    <option value="grid">Architectural Grid</option>
                    <option value="dots">Minimal Dot Matrix</option>
                    <option value="none">Solid Clean</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === "layout" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                    Typography Font
                  </label>
                  <select
                    value={design.fontFamily}
                    onChange={(e) => updateDesign("fontFamily", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                  >
                    <option value="sans">Modern Sans (Clean SaaS)</option>
                    <option value="serif">Editorial Serif (Book / Essay)</option>
                    <option value="mono">Developer Mono (Code / Tech)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                      Title Size
                    </label>
                    <select
                      value={design.headlineSize}
                      onChange={(e) => updateDesign("headlineSize", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                    >
                      <option value="md">Compact</option>
                      <option value="lg">Medium</option>
                      <option value="xl">Large</option>
                      <option value="2xl">Extra Bold</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                      Title Align
                    </label>
                    <select
                      value={design.headlineAlign}
                      onChange={(e) => updateDesign("headlineAlign", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                    >
                      <option value="left">Left Aligned</option>
                      <option value="center">Centered</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                      Corner Radius
                    </label>
                    <select
                      value={design.radiusStyle}
                      onChange={(e) => updateDesign("radiusStyle", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                    >
                      <option value="sharp">Sharp (0px)</option>
                      <option value="subtle">Subtle (8px)</option>
                      <option value="rounded">Rounded (20px)</option>
                      <option value="pill">Extra Soft (28px)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                      Card Shadow
                    </label>
                    <select
                      value={design.cardShadow}
                      onChange={(e) => updateDesign("cardShadow", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                    >
                      <option value="none">Flat (None)</option>
                      <option value="soft">Soft Studio</option>
                      <option value="elevated">Elevated</option>
                      <option value="hard">Gumroad Hard Offset</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                      Border Weight
                    </label>
                    <select
                      value={design.borderStyle}
                      onChange={(e) => updateDesign("borderStyle", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                    >
                      <option value="crisp">Crisp (1px)</option>
                      <option value="brutalist">Brutalist (2px)</option>
                      <option value="soft">Borderless</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                      Page Width
                    </label>
                    <select
                      value={design.containerWidth}
                      onChange={(e) => updateDesign("containerWidth", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                    >
                      <option value="compact">Compact</option>
                      <option value="standard">Standard</option>
                      <option value="wide">Wide Shopify</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                    Checkout Sidebar Side
                  </label>
                  <select
                    value={design.checkoutPosition}
                    onChange={(e) => updateDesign("checkoutPosition", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                  >
                    <option value="right">Right Side (Classic Gumroad)</option>
                    <option value="left">Left Side</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === "hero" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                    Hero Layout Style
                  </label>
                  <select
                    value={design.heroLayout}
                    onChange={(e) => updateDesign("heroLayout", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                  >
                    <option value="banner-top">Banner Top (Gumroad Classic)</option>
                    <option value="split-hero">Split Hero (Shopify Style)</option>
                    <option value="spotlight">Bold Spotlight Header</option>
                    <option value="minimal">Minimal (No Cover Banner)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                    Main Product Cover Image
                  </label>
                  <label className="block cursor-pointer rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-3 text-center text-xs font-semibold text-zinc-700 hover:border-emerald-500">
                    <input type="file" accept="image/*" onChange={handleCoverUpload} className="sr-only" />
                    {uploadingImage
                      ? "Uploading image..."
                      : coverUrl
                      ? "Tap to change main cover image"
                      : "Tap to upload main cover (max 5 MB)"}
                  </label>
                  {coverUrl && (
                    <button
                      type="button"
                      onClick={() => setCoverUrl("")}
                      className="mt-1.5 text-[11px] text-red-600 font-semibold hover:underline cursor-pointer"
                    >
                      Remove main cover
                    </button>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                      Preview Inside Gallery ({(design.galleryImages || []).length})
                    </span>
                    <input
                      type="checkbox"
                      checked={Boolean(design.showGallery)}
                      onChange={(e) => updateDesign("showGallery", e.target.checked)}
                      className="h-4 w-4 accent-emerald-600"
                    />
                  </div>
                  <label className="block cursor-pointer rounded-xl border border-dashed border-zinc-300 bg-white p-3 text-center text-xs font-semibold text-zinc-700 hover:border-emerald-500">
                    <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} className="sr-only" />
                    {uploadingImage ? "Uploading..." : "+ Upload Preview Images (Select Multiple)"}
                  </label>

                  {(design.galleryImages || []).length > 0 && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {design.galleryImages.map((imgUrl, idx) => (
                        <div key={imgUrl + idx} className="relative rounded-lg overflow-hidden border border-zinc-200 h-16">
                          <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              updateDesign(
                                "galleryImages",
                                design.galleryImages.filter((_, i) => i !== idx)
                              )
                            }
                            className="absolute top-1 right-1 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded cursor-pointer"
                          >
                            X
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                      Cover Height
                    </label>
                    <select
                      value={design.coverHeight}
                      onChange={(e) => updateDesign("coverHeight", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                    >
                      <option value="compact">Compact</option>
                      <option value="medium">Medium</option>
                      <option value="tall">Tall</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                      Image Fit
                    </label>
                    <select
                      value={design.coverFit}
                      onChange={(e) => updateDesign("coverFit", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                    >
                      <option value="cover">Fill / Crop (Cover)</option>
                      <option value="contain">Show Full Image (Contain)</option>
                    </select>
                  </div>
                </div>

                <input
                  type="text"
                  value={design.badgeText}
                  onChange={(e) => updateDesign("badgeText", e.target.value)}
                  placeholder="Badge text (e.g. BESTSELLER)"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <input
                  type="text"
                  value={design.subtitle}
                  onChange={(e) => updateDesign("subtitle", e.target.value)}
                  placeholder="Subtitle / hook tagline"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <input
                  type="url"
                  value={design.videoUrl}
                  onChange={(e) => updateDesign("videoUrl", e.target.value)}
                  placeholder="YouTube Demo URL (optional)"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />

                <ToggleField
                  label="Show Top Announcement Bar"
                  checked={design.showAnnouncement}
                  onChange={(v) => updateDesign("showAnnouncement", v)}
                />
                {design.showAnnouncement && (
                  <div className="space-y-2 pl-2 border-l-2 border-emerald-500">
                    <input
                      type="text"
                      value={design.announcementText}
                      onChange={(e) => updateDesign("announcementText", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                    />
                    <ColorField label="Banner Bg" value={design.announcementBgColor} onChange={(v) => updateDesign("announcementBgColor", v)} />
                    <ColorField label="Banner Text" value={design.announcementTextColor} onChange={(v) => updateDesign("announcementTextColor", v)} />
                  </div>
                )}

                <ToggleField
                  label="Show Top Store Navbar"
                  checked={design.showNavbar}
                  onChange={(v) => updateDesign("showNavbar", v)}
                />
                {design.showNavbar && (
                  <div className="space-y-2 pl-2 border-l-2 border-emerald-500">
                    <input
                      type="text"
                      value={design.customBrandText}
                      onChange={(e) => updateDesign("customBrandText", e.target.value)}
                      placeholder="Custom Brand Name"
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                    />
                    <ToggleField
                      label="Show Discover Link"
                      checked={design.showDiscoverLink}
                      onChange={(v) => updateDesign("showDiscoverLink", v)}
                    />
                  </div>
                )}
              </div>
            )}

            {activeTab === "content" && (
              <div className="space-y-4">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Product title"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-bold"
                />

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                      Rich Description
                    </label>
                    <label className="cursor-pointer px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold hover:bg-emerald-100">
                      <input type="file" accept="image/*" onChange={handleDescriptionImageUpload} className="sr-only" />
                      {uploadingImage ? "Uploading..." : "+ Insert Image"}
                    </label>
                  </div>
                  <textarea
                    rows={6}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-mono"
                  />
                  <p className="text-[11px] text-zinc-500">
                    Tips: Use <strong>## Heading</strong>, <strong>- bullet</strong>, and{" "}
                    <strong>+ Insert Image</strong>.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={design.highlightsTitle}
                    onChange={(e) => updateDesign("highlightsTitle", e.target.value)}
                    placeholder="Bullets heading"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                  />
                  <select
                    value={design.highlightsStyle}
                    onChange={(e) => updateDesign("highlightsStyle", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-semibold"
                  >
                    <option value="checks">Checkmarks</option>
                    <option value="dots">Accent Dots</option>
                    <option value="numbers">Numbered (01, 02)</option>
                    <option value="cards">2-Column Cards</option>
                  </select>
                </div>

                <textarea
                  rows={3}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  placeholder={"Bullets (one per line):\n140-page PDF\n150 solved problems"}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />

                <ToggleField
                  label="Show Chapters / Modules Block"
                  checked={design.showModules}
                  onChange={(v) => updateDesign("showModules", v)}
                />
                {design.showModules && (
                  <div className="space-y-2 pl-2 border-l-2 border-emerald-500">
                    <input
                      type="text"
                      value={design.modulesTitle}
                      onChange={(e) => updateDesign("modulesTitle", e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-bold"
                    />
                    {design.modules.map((mod, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1.5">
                        <input
                          type="text"
                          value={mod.title}
                          onChange={(e) => {
                            const next = [...design.modules];
                            next[idx] = { ...next[idx], title: e.target.value };
                            updateDesign("modules", next);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 text-xs font-bold"
                        />
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={mod.detail}
                            onChange={(e) => {
                              const next = [...design.modules];
                              next[idx] = { ...next[idx], detail: e.target.value };
                              updateDesign("modules", next);
                            }}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => updateDesign("modules", design.modules.filter((_, i) => i !== idx))}
                            className="px-2 text-xs text-red-600 font-bold cursor-pointer"
                          >
                            X
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateDesign("modules", [
                          ...design.modules,
                          { title: "New Module", detail: "What is covered here" },
                        ])
                      }
                      className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      + Add Module
                    </button>
                  </div>
                )}

                <ToggleField
                  label="Show Target Audience Block"
                  checked={design.showAudience}
                  onChange={(v) => updateDesign("showAudience", v)}
                />
                {design.showAudience && (
                  <div className="space-y-2 pl-2 border-l-2 border-emerald-500">
                    <input
                      type="text"
                      value={design.audienceTitle}
                      onChange={(e) => updateDesign("audienceTitle", e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-bold"
                    />
                    <textarea
                      rows={3}
                      value={(design.audienceItems || []).join("\n")}
                      onChange={(e) => updateDesign("audienceItems", e.target.value.split("\n"))}
                      className="w-full px-3 py-2 rounded-lg bg-zinc-50 border border-zinc-200 text-xs"
                    />
                  </div>
                )}

                <ToggleField
                  label="Show Product Specs Table"
                  checked={design.showSpecs}
                  onChange={(v) => updateDesign("showSpecs", v)}
                />
                {design.showSpecs && (
                  <div className="space-y-2 pl-2 border-l-2 border-emerald-500">
                    {design.customSpecs.map((sp, idx) => (
                      <div key={idx} className="flex gap-1.5">
                        <input
                          type="text"
                          value={sp.label}
                          onChange={(e) => {
                            const next = [...design.customSpecs];
                            next[idx] = { ...next[idx], label: e.target.value };
                            updateDesign("customSpecs", next);
                          }}
                          className="w-1/3 px-2.5 py-1.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-bold"
                        />
                        <input
                          type="text"
                          value={sp.value}
                          onChange={(e) => {
                            const next = [...design.customSpecs];
                            next[idx] = { ...next[idx], value: e.target.value };
                            updateDesign("customSpecs", next);
                          }}
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => updateDesign("customSpecs", design.customSpecs.filter((_, i) => i !== idx))}
                          className="px-2 text-xs text-red-600 font-bold cursor-pointer"
                        >
                          X
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateDesign("customSpecs", [
                          ...design.customSpecs,
                          { label: "Pages", value: "120+ Pages" },
                        ])
                      }
                      className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      + Add Spec Row
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === "checkout" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                      Price (₹) — 0 for Free
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={priceInr}
                      onChange={(e) => setPriceInr(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                      Original MRP (₹)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={comparePrice}
                      onChange={(e) => setComparePrice(e.target.value)}
                      placeholder="e.g. 499"
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                    />
                  </div>
                </div>

                {parsedPrice > 0 && (
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-1">
                        Coupon Code
                      </label>
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="e.g. FIRST25"
                        className="w-full px-2.5 py-2 rounded-lg bg-white border border-emerald-200 text-xs font-mono uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-1">
                        Discount % (0-95)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="95"
                        value={couponPct}
                        onChange={(e) => setCouponPct(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg bg-white border border-emerald-200 text-xs font-bold"
                      />
                    </div>
                  </div>
                )}

                <input
                  type="text"
                  value={design.discountBadgeText}
                  onChange={(e) => updateDesign("discountBadgeText", e.target.value)}
                  placeholder="Custom discount pill (blank = Save X%)"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />

                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  placeholder="Buy Button Text (e.g. I want this!)"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-bold"
                />

                <ToggleField
                  label="Show Urgency Notice"
                  checked={design.showUrgencyBanner}
                  onChange={(v) => updateDesign("showUrgencyBanner", v)}
                />
                {design.showUrgencyBanner && (
                  <input
                    type="text"
                    value={design.urgencyText}
                    onChange={(e) => updateDesign("urgencyText", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                  />
                )}

                <ToggleField
                  label="Show Guarantee / Vault Seal Box"
                  checked={design.showGuarantee}
                  onChange={(v) => updateDesign("showGuarantee", v)}
                />
                {design.showGuarantee && (
                  <div className="space-y-2 pl-2 border-l-2 border-emerald-500">
                    <input
                      type="text"
                      value={design.guaranteeTitle}
                      onChange={(e) => updateDesign("guaranteeTitle", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-bold"
                    />
                    <textarea
                      rows={2}
                      value={design.guaranteeText}
                      onChange={(e) => updateDesign("guaranteeText", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                    />
                  </div>
                )}

                <ToggleField
                  label="Sticky Mobile Bottom Buy Bar"
                  checked={design.showStickyMobileBar}
                  onChange={(v) => updateDesign("showStickyMobileBar", v)}
                />
                <ToggleField
                  label="Show Copy & WhatsApp Share Buttons"
                  checked={design.showShareButtons}
                  onChange={(v) => updateDesign("showShareButtons", v)}
                />
                <ToggleField
                  label="Product Active (Live for Buyers)"
                  checked={isActive}
                  onChange={(v) => setIsActive(v)}
                />
              </div>
            )}

            {activeTab === "social" && (
              <div className="space-y-4">
                <ToggleField
                  label="Show People Bought & Happy Customers Bar"
                  checked={design.showStatsBar}
                  onChange={(v) => updateDesign("showStatsBar", v)}
                />
                <ToggleField
                  label="Show Sales Count Number"
                  checked={showSalesCount}
                  onChange={(v) => setShowSalesCount(v)}
                />
                <input
                  type="text"
                  value={design.socialProofText}
                  onChange={(e) => updateDesign("socialProofText", e.target.value)}
                  placeholder="Social proof pill (e.g. Trusted by 400+ students)"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <ToggleField
                  label="Show Verified Reviews + Write a Review Button"
                  checked={design.showReviews}
                  onChange={(v) => updateDesign("showReviews", v)}
                />

                <ToggleField
                  label="Show FAQ Accordion"
                  checked={design.showFaq}
                  onChange={(v) => updateDesign("showFaq", v)}
                />
                {design.showFaq && (
                  <div className="space-y-2 pl-2 border-l-2 border-emerald-500">
                    <input
                      type="text"
                      value={design.faqTitle}
                      onChange={(e) => updateDesign("faqTitle", e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-50 border border-zinc-200 text-xs font-bold"
                    />
                    {design.faqs.map((faq, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 space-y-1.5">
                        <input
                          type="text"
                          value={faq.q}
                          onChange={(e) => {
                            const next = [...design.faqs];
                            next[idx] = { ...next[idx], q: e.target.value };
                            updateDesign("faqs", next);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 text-xs font-bold"
                        />
                        <div className="flex gap-1.5">
                          <textarea
                            rows={2}
                            value={faq.a}
                            onChange={(e) => {
                              const next = [...design.faqs];
                              next[idx] = { ...next[idx], a: e.target.value };
                              updateDesign("faqs", next);
                            }}
                            className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-zinc-200 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => updateDesign("faqs", design.faqs.filter((_, i) => i !== idx))}
                            className="px-2 text-xs text-red-600 font-bold cursor-pointer"
                          >
                            X
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        updateDesign("faqs", [
                          ...design.faqs,
                          { q: "New question?", a: "Your clear answer here." },
                        ])
                      }
                      className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
                    >
                      + Add FAQ Item
                    </button>
                  </div>
                )}

                <ToggleField
                  label="Show Creator Bio Card"
                  checked={design.showCreatorBio}
                  onChange={(v) => updateDesign("showCreatorBio", v)}
                />
                {design.showCreatorBio && (
                  <div className="space-y-2 pl-2 border-l-2 border-emerald-500">
                    <textarea
                      rows={2}
                      value={design.creatorBio}
                      onChange={(e) => updateDesign("creatorBio", e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                    />
                    <input
                      type="url"
                      value={design.creatorPortfolioUrl}
                      onChange={(e) => updateDesign("creatorPortfolioUrl", e.target.value)}
                      placeholder="https://instagram.com/... or website"
                      className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={supportWhatsapp}
                    onChange={(e) => setSupportWhatsapp(e.target.value)}
                    placeholder="WhatsApp (10-digit)"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                  />
                  <input
                    type="text"
                    value={design.whatsappButtonText}
                    onChange={(e) => updateDesign("whatsappButtonText", e.target.value)}
                    placeholder="WhatsApp Button Label"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                  />
                </div>

                <ToggleField
                  label="Show Related Products"
                  checked={design.showRelatedProducts}
                  onChange={(v) => updateDesign("showRelatedProducts", v)}
                />
                <input
                  type="text"
                  value={design.customFooterNote}
                  onChange={(e) => updateDesign("customFooterNote", e.target.value)}
                  placeholder="Custom footer note (optional)"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200 text-xs"
                />
                <ToggleField
                  label="Show Powered by PIMPLEROAD"
                  checked={design.showPoweredBy}
                  onChange={(v) => updateDesign("showPoweredBy", v)}
                />
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT LIVE INTERACTIVE PREVIEW */}
        <section
          className={`${
            mobileShowPreview ? "flex" : "hidden"
          } lg:flex flex-1 bg-zinc-200/80 p-2 sm:p-5 overflow-y-auto justify-center items-start`}
        >
          <div
            className={`transition-all duration-300 bg-white rounded-2xl overflow-hidden shadow-2xl border border-zinc-300 ${
              previewDevice === "mobile"
                ? "w-[390px] max-w-full"
                : "w-full"
            }`}
          >
            <ProductPageRenderer
              product={liveProduct}
              sellerName={sellerName}
              upiConfigured={true}
              salesCount={18}
              reviews={previewReviews}
              relatedProducts={relatedProducts}
              isPreview={true}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

export default function VisualPageStudio() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center text-sm text-zinc-500">
          Loading Shopify-style Visual Studio...
        </div>
      }
    >
      <VisualPageStudioInner />
    </Suspense>
  );
}