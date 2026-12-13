"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { extractYouTubeEmbed, mergePageDesign } from "@/lib/pageDesign";
import ProductCheckoutBox from "@/components/ProductCheckoutBox";

const RADIUS_MAP = {
  sharp: "0px",
  subtle: "8px",
  rounded: "20px",
  pill: "28px",
};

const WIDTH_MAP = {
  compact: "max-w-4xl",
  standard: "max-w-6xl",
  wide: "max-w-7xl",
};

const HEADLINE_SIZE_MAP = {
  md: "text-2xl sm:text-3xl",
  lg: "text-3xl sm:text-4xl",
  xl: "text-3xl sm:text-5xl",
  "2xl": "text-4xl sm:text-6xl",
};

const COVER_HEIGHT_MAP = {
  compact: "h-44 sm:h-60",
  medium: "h-56 sm:h-80 md:h-[380px]",
  tall: "h-64 sm:h-96 md:h-[460px]",
};

function StarRow({ rating, accentColor }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((num) => (
        <svg
          key={num}
          className="w-4 h-4"
          style={{
            color: num <= Math.round(rating) ? accentColor : "#d4d4d8",
          }}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

export default function ProductPageRenderer({
  product,
  sellerName = "Creator",
  upiConfigured = false,
  salesCount = 0,
  reviews = [],
  relatedProducts = [],
  isPreview = false,
}) {
  const d = mergePageDesign(product);

  const radius = RADIUS_MAP[d.radiusStyle] || "20px";
  const innerRadius = d.radiusStyle === "sharp" ? "0px" : "12px";
  const containerClass = WIDTH_MAP[d.containerWidth] || "max-w-6xl";
  const headlineClass = HEADLINE_SIZE_MAP[d.headlineSize] || "text-3xl sm:text-5xl";
  const coverHeightClass = COVER_HEIGHT_MAP[d.coverHeight] || "h-56 sm:h-80 md:h-[380px]";

  const fontFamilyStyle =
    d.fontFamily === "serif"
      ? 'Georgia, Cambria, "Times New Roman", Times, serif'
      : d.fontFamily === "mono"
      ? "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
      : '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  const borderCss =
    d.borderStyle === "brutalist"
      ? `2px solid ${d.borderColor}`
      : d.borderStyle === "soft"
      ? "1px solid transparent"
      : `1px solid ${d.borderColor}`;

  const shadowCss =
    d.cardShadow === "none"
      ? "none"
      : d.cardShadow === "hard"
      ? `6px 6px 0px 0px ${d.borderColor || "#000000"}`
      : d.cardShadow === "elevated"
      ? "0 28px 70px -18px rgba(15, 23, 42, 0.22)"
      : "0 14px 36px -14px rgba(15, 23, 42, 0.1)";

  const allGalleryImages = Array.from(
    new Set([product.cover_url, ...(d.galleryImages || [])].filter(Boolean))
  );
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [step, setStep] = useState("closed");
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const [localReviews, setLocalReviews] = useState(reviews || []);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revEmail, setRevEmail] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [submittingRev, setSubmittingRev] = useState(false);
  const [revError, setRevError] = useState("");
  const [revSuccess, setRevSuccess] = useState("");

  useEffect(() => {
    setLocalReviews(reviews || []);
  }, [reviews]);

  useEffect(() => {
    if (activeImgIdx >= allGalleryImages.length) {
      setActiveImgIdx(0);
    }
  }, [allGalleryImages.length, activeImgIdx]);

  const basePrice = Number(product.price_inr) || 0;
  const isFreeProduct = basePrice === 0;
  const hasDiscount =
    !isFreeProduct &&
    product.compare_price_inr &&
    product.compare_price_inr > basePrice;
  const discountPct = hasDiscount
    ? Math.round(((product.compare_price_inr - basePrice) / product.compare_price_inr) * 100)
    : 0;

  const avgRating =
    localReviews.length > 0
      ? (
          localReviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) /
          localReviews.length
        ).toFixed(1)
      : null;

  const happyCustomersCount = localReviews.filter(
    (r) => Number(r.rating || 0) >= 4
  ).length;

  const highlightsList = Array.isArray(product.highlights)
    ? product.highlights.filter(Boolean)
    : [];

  const youtubeEmbedUrl = extractYouTubeEmbed(d.videoUrl);
  const priceDisplay = isFreeProduct ? "Free" : `₹${basePrice}`;

  async function handleProductPageReviewSubmit(e) {
    e.preventDefault();
    setRevError("");
    setRevSuccess("");

    if (isPreview) {
      setRevError("Preview mode: verified reviews can be posted on the live page.");
      return;
    }

    setSubmittingRev(true);
    try {
      const res = await fetch(`/api/products/${product.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerEmail: revEmail.trim(),
          rating: revRating,
          comment: revComment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRevError(data.error || "Could not submit review.");
        return;
      }

      const savedRev = data.review;
      setLocalReviews((prev) => [
        savedRev,
        ...prev.filter((r) => r.id !== savedRev.id),
      ]);
      setRevComment("");
      setRevEmail("");
      setShowReviewForm(false);
      setRevSuccess("Thank you! Your verified review has been added.");
    } catch {
      setRevError("Network error while posting review.");
    } finally {
      setSubmittingRev(false);
    }
  }

  function scrollToCheckout() {
    setStep("details");
    const el = document.getElementById("checkout-box");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function renderRichDescription(rawText) {
    const lines = (rawText || "").split("\n");
    return lines.map((rawLine, idx) => {
      const line = rawLine.trim();
      if (!line) return <div key={idx} className="h-2" />;

      const imgMatch = line.match(/^\[img:(https?:\/\/[^\]]+)\]$/i);
      if (imgMatch && imgMatch[1]) {
        return (
          <div
            key={idx}
            className="my-3 overflow-hidden"
            style={{
              borderRadius: innerRadius,
              border: `1px solid ${d.borderColor}`,
              backgroundColor: d.secondaryBgColor,
            }}
          >
            <img
              src={imgMatch[1]}
              alt="Product detail preview"
              className="w-full max-h-[420px] object-contain mx-auto"
            />
          </div>
        );
      }

      if (line.startsWith("## ")) {
        return (
          <h3
            key={idx}
            className="text-lg sm:text-xl font-black tracking-tight pt-2"
            style={{ color: d.textColor }}
          >
            {line.slice(3)}
          </h3>
        );
      }

      if (line.startsWith("- ") || line.startsWith("* ")) {
        return (
          <div key={idx} className="flex items-start gap-2.5 text-sm sm:text-base">
            <span
              className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
              style={{ backgroundColor: d.accentColor }}
            />
            <span>{line.slice(2)}</span>
          </div>
        );
      }

      return (
        <p
          key={idx}
          className="text-sm sm:text-base leading-relaxed"
          style={{ color: d.textColor }}
        >
          {rawLine}
        </p>
      );
    });
  }

  const alignClass =
    d.headlineAlign === "center"
      ? "text-center items-center"
      : "text-left items-start";

  const activeGalleryImage = allGalleryImages[activeImgIdx] || null;

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-x-hidden"
      style={{
        backgroundColor: d.bgColor,
        color: d.textColor,
        fontFamily: fontFamilyStyle,
      }}
    >
      {d.bgPattern === "grid" && (
        <div
          className="pointer-events-none fixed inset-0 opacity-30"
          style={{
            backgroundImage: `linear-gradient(to right, ${d.borderColor} 1px, transparent 1px), linear-gradient(to bottom, ${d.borderColor} 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />
      )}
      {d.bgPattern === "dots" && (
        <div
          className="pointer-events-none fixed inset-0 opacity-35"
          style={{
            backgroundImage: `radial-gradient(${d.borderColor} 1.5px, transparent 1.5px)`,
            backgroundSize: "24px 24px",
          }}
        />
      )}
      {d.bgPattern === "radium-glow" && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div
            className="absolute -top-36 left-1/2 -translate-x-1/2 h-[480px] w-[760px] rounded-full opacity-25 blur-3xl"
            style={{ backgroundColor: d.accentColor }}
          />
        </div>
      )}

      {d.showAnnouncement && d.announcementText && (
        <div
          className="relative z-20 px-4 py-2 text-center text-[11px] sm:text-xs font-bold tracking-wider uppercase"
          style={{
            backgroundColor: d.announcementBgColor,
            color: d.announcementTextColor,
          }}
        >
          {d.announcementText}
        </div>
      )}

      {d.showNavbar && (
        <header
          className="relative z-20 backdrop-blur-xl"
          style={{
            borderBottom: `1px solid ${d.borderColor}`,
            backgroundColor: `${d.cardBgColor}cc`,
          }}
        >
          <div
            className={`${containerClass} mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Link href="/" className="flex items-center gap-2 shrink-0">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: d.accentColor }}
                />
                <span
                  className="text-sm sm:text-base font-black tracking-tight"
                  style={{ color: d.textColor }}
                >
                  {d.customBrandText || "PIMPLEROAD"}
                </span>
              </Link>
              <span style={{ color: d.borderColor }}>/</span>
              <span
                className="text-xs font-semibold truncate"
                style={{ color: d.mutedColor }}
              >
                {sellerName}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs font-bold">
              {d.showDiscoverLink && (
                <Link
                  href="/discover"
                  className="hover:opacity-80 transition"
                  style={{ color: d.mutedColor }}
                >
                  Discover
                </Link>
              )}
              <button
                type="button"
                onClick={scrollToCheckout}
                className="px-3.5 py-2 transition cursor-pointer"
                style={{
                  backgroundColor: d.buttonBgColor,
                  color: d.buttonTextColor,
                  borderRadius: innerRadius,
                }}
              >
                {priceDisplay}
              </button>
            </div>
          </div>
        </header>
      )}

      <main
        className={`relative z-10 flex-1 ${containerClass} w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 pb-28 sm:pb-14`}
      >
        {d.heroLayout === "split-hero" && (
          <section
            className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            style={{
              backgroundColor: d.cardBgColor,
              border: borderCss,
              borderRadius: radius,
              boxShadow: shadowCss,
            }}
          >
            <div className={`lg:col-span-7 flex flex-col space-y-4 ${alignClass}`}>
              <div className="flex flex-wrap items-center gap-2">
                {d.badgeText && (
                  <span
                    className="text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full"
                    style={{
                      backgroundColor: `${d.accentColor}20`,
                      color: d.accentColor,
                    }}
                  >
                    {d.badgeText}
                  </span>
                )}
                <span className="text-xs font-semibold" style={{ color: d.mutedColor }}>
                  {product.category}
                </span>
              </div>

              <h1 className={`${headlineClass} font-black tracking-tight leading-tight`}>
                {product.title}
              </h1>

              {d.subtitle && (
                <p className="text-base sm:text-lg leading-relaxed" style={{ color: d.mutedColor }}>
                  {d.subtitle}
                </p>
              )}
            </div>

            <div className="lg:col-span-5">
              {activeGalleryImage ? (
                <button
                  type="button"
                  onClick={() => setLightboxIdx(activeImgIdx)}
                  className="block w-full h-60 sm:h-72 overflow-hidden cursor-zoom-in"
                  style={{
                    borderRadius: innerRadius,
                    border: `1px solid ${d.borderColor}`,
                  }}
                >
                  <img
                    src={activeGalleryImage}
                    alt={product.title}
                    className={`w-full h-full ${
                      d.coverFit === "contain" ? "object-contain" : "object-cover"
                    }`}
                  />
                </button>
              ) : (
                <div
                  className="w-full h-60 sm:h-72 p-6 flex flex-col justify-between"
                  style={{
                    backgroundColor: d.secondaryBgColor,
                    borderRadius: innerRadius,
                    border: `1px solid ${d.borderColor}`,
                  }}
                >
                  <span
                    className="text-xs font-bold uppercase tracking-widest"
                    style={{ color: d.accentColor }}
                  >
                    {product.category}
                  </span>
                  <div className="text-2xl font-black">{priceDisplay}</div>
                </div>
              )}
            </div>
          </section>
        )}

        {d.heroLayout === "spotlight" && (
          <section
            className="p-8 sm:p-12 text-center space-y-5 relative overflow-hidden"
            style={{
              backgroundColor: d.buttonBgColor,
              color: d.buttonTextColor,
              borderRadius: radius,
              boxShadow: shadowCss,
            }}
          >
            {d.badgeText && (
              <span
                className="inline-block text-[11px] font-bold uppercase tracking-widest px-3.5 py-1 rounded-full"
                style={{ backgroundColor: d.accentColor, color: "#ffffff" }}
              >
                {d.badgeText}
              </span>
            )}
            <h1 className={`${headlineClass} font-black tracking-tight max-w-4xl mx-auto leading-tight`}>
              {product.title}
            </h1>
            {d.subtitle && (
              <p className="text-base sm:text-lg opacity-80 max-w-2xl mx-auto">
                {d.subtitle}
              </p>
            )}
          </section>
        )}

        <section
          className="overflow-hidden"
          style={{
            backgroundColor: d.cardBgColor,
            border: borderCss,
            borderRadius: radius,
            boxShadow: shadowCss,
          }}
        >
          {d.heroLayout === "banner-top" && (
            <div style={{ borderBottom: `1px solid ${d.borderColor}` }}>
              {activeGalleryImage ? (
                <div
                  className={`relative w-full ${coverHeightClass} overflow-hidden`}
                  style={{ backgroundColor: d.secondaryBgColor }}
                >
                  <img
                    src={activeGalleryImage}
                    alt={product.title}
                    onClick={() => setLightboxIdx(activeImgIdx)}
                    className={`w-full h-full cursor-zoom-in ${
                      d.coverFit === "contain" ? "object-contain" : "object-cover"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(activeImgIdx)}
                    className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-md cursor-pointer"
                    style={{
                      backgroundColor: "rgba(9,9,11,0.78)",
                      color: "#ffffff",
                    }}
                  >
                    Zoom Preview ({activeImgIdx + 1}/{allGalleryImages.length})
                  </button>
                </div>
              ) : (
                <div
                  className="w-full h-44 sm:h-56 p-6 sm:p-10 flex flex-col justify-between"
                  style={{ backgroundColor: d.secondaryBgColor }}
                >
                  <div className="flex items-center gap-2">
                    {d.badgeText && (
                      <span
                        className="text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full"
                        style={{
                          backgroundColor: `${d.accentColor}20`,
                          color: d.accentColor,
                        }}
                      >
                        {d.badgeText}
                      </span>
                    )}
                  </div>
                  <div className="text-2xl sm:text-4xl font-black tracking-tight max-w-3xl">
                    {product.title}
                  </div>
                </div>
              )}

              {d.showGallery && allGalleryImages.length > 1 && (
                <div
                  className="px-4 sm:px-6 py-3 flex items-center gap-2.5 overflow-x-auto"
                  style={{
                    backgroundColor: d.secondaryBgColor,
                    borderTop: `1px solid ${d.borderColor}`,
                  }}
                >
                  <span
                    className="text-[11px] font-bold uppercase tracking-wider shrink-0 mr-1"
                    style={{ color: d.mutedColor }}
                  >
                    Previews:
                  </span>
                  {allGalleryImages.map((imgUrl, idx) => (
                    <button
                      key={imgUrl + idx}
                      type="button"
                      onClick={() => setActiveImgIdx(idx)}
                      className="h-14 w-20 rounded-lg overflow-hidden shrink-0 cursor-pointer transition"
                      style={{
                        border:
                          activeImgIdx === idx
                            ? `2px solid ${d.accentColor}`
                            : `1px solid ${d.borderColor}`,
                        opacity: activeImgIdx === idx ? 1 : 0.7,
                      }}
                    >
                      <img
                        src={imgUrl}
                        alt={`Preview ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Quick Jump Bar */}
          <div
            className="px-4 sm:px-8 py-2.5 flex items-center gap-5 overflow-x-auto text-xs font-bold"
            style={{
              backgroundColor: d.secondaryBgColor,
              borderBottom: `1px solid ${d.borderColor}`,
              color: d.mutedColor,
            }}
          >
            <a href="#section-overview" className="hover:opacity-80 whitespace-nowrap">
              Overview
            </a>
            {allGalleryImages.length > 0 && (
              <button
                type="button"
                onClick={() => setLightboxIdx(activeImgIdx)}
                className="hover:opacity-80 whitespace-nowrap cursor-pointer"
                style={{ color: d.accentColor }}
              >
                Preview Inside ({allGalleryImages.length})
              </button>
            )}
            {d.showFaq && d.faqs.length > 0 && (
              <a href="#section-faq" className="hover:opacity-80 whitespace-nowrap">
                FAQ ({d.faqs.length})
              </a>
            )}
            {d.showReviews && (
              <a href="#section-reviews" className="hover:opacity-80 whitespace-nowrap">
                Reviews ({localReviews.length})
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT CONTENT COLUMN */}
            <div
              className={`lg:col-span-7 p-6 sm:p-9 space-y-8 ${
                d.checkoutPosition === "left"
                  ? "lg:order-2 lg:border-l"
                  : "lg:order-1 lg:border-r"
              }`}
              style={{ borderColor: d.borderColor }}
            >
              {d.heroLayout !== "split-hero" && (
                <div className={`flex flex-col space-y-4 ${alignClass}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full"
                      style={{
                        backgroundColor: `${d.accentColor}18`,
                        color: d.accentColor,
                        border: `1px solid ${d.accentColor}40`,
                      }}
                    >
                      {product.category}
                    </span>
                    {hasDiscount && (
                      <span
                        className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full"
                        style={{
                          backgroundColor: d.buttonBgColor,
                          color: d.buttonTextColor,
                        }}
                      >
                        {d.discountBadgeText || `Save ${discountPct}%`}
                      </span>
                    )}
                    {isFreeProduct && (
                      <span
                        className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full"
                        style={{ backgroundColor: d.accentColor, color: "#ffffff" }}
                      >
                        Free Sample
                      </span>
                    )}
                    {d.socialProofText && (
                      <span
                        className="text-xs font-semibold px-3 py-1 rounded-full"
                        style={{
                          backgroundColor: d.secondaryBgColor,
                          color: d.textColor,
                        }}
                      >
                        {d.socialProofText}
                      </span>
                    )}
                  </div>

                  {d.heroLayout !== "spotlight" && (
                    <h1 className={`${headlineClass} font-black tracking-tight leading-tight`}>
                      {product.title}
                    </h1>
                  )}

                  {d.heroLayout !== "spotlight" && d.subtitle && (
                    <p className="text-base sm:text-lg leading-relaxed" style={{ color: d.mutedColor }}>
                      {d.subtitle}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-7 w-7 rounded-full font-bold text-xs flex items-center justify-center uppercase"
                        style={{
                          backgroundColor: d.buttonBgColor,
                          color: d.buttonTextColor,
                        }}
                      >
                        {sellerName.slice(0, 2)}
                      </span>
                      <span className="font-bold">{sellerName}</span>
                    </div>

                    {avgRating && (
                      <div className="flex items-center gap-1.5">
                        <StarRow rating={Number(avgRating)} accentColor={d.accentColor} />
                        <span className="font-bold">{avgRating}</span>
                        <span style={{ color: d.mutedColor }}>
                          ({localReviews.length})
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {d.showStatsBar && (
                <div
                  className="grid grid-cols-3 divide-x text-center"
                  style={{
                    backgroundColor: d.secondaryBgColor,
                    border: `1px solid ${d.borderColor}`,
                    borderRadius: innerRadius,
                  }}
                >
                  <div className="p-3 sm:p-4" style={{ borderColor: d.borderColor }}>
                    <div className="text-lg sm:text-xl font-black">
                      {product.show_sales_count ? salesCount : "Live"}
                    </div>
                    <div className="text-[11px] font-semibold" style={{ color: d.mutedColor }}>
                      {product.show_sales_count
                        ? isFreeProduct
                          ? "Downloads"
                          : "People Bought"
                        : "Instant Access"}
                    </div>
                  </div>
                  <div className="p-3 sm:p-4" style={{ borderColor: d.borderColor }}>
                    <div className="text-lg sm:text-xl font-black" style={{ color: d.accentColor }}>
                      {happyCustomersCount}
                    </div>
                    <div className="text-[11px] font-semibold" style={{ color: d.mutedColor }}>
                      Happy Customers
                    </div>
                  </div>
                  <div className="p-3 sm:p-4" style={{ borderColor: d.borderColor }}>
                    <div className="text-lg sm:text-xl font-black">
                      {avgRating ? `${avgRating}/5` : "New"}
                    </div>
                    <div className="text-[11px] font-semibold" style={{ color: d.mutedColor }}>
                      {localReviews.length} Reviews
                    </div>
                  </div>
                </div>
              )}

              {d.heroLayout !== "banner-top" &&
                d.showGallery &&
                allGalleryImages.length > 0 && (
                  <div className="space-y-2.5">
                    <div
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{ color: d.mutedColor }}
                    >
                      Product Previews ({allGalleryImages.length})
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {allGalleryImages.map((imgUrl, idx) => (
                        <button
                          key={imgUrl + idx}
                          type="button"
                          onClick={() => setLightboxIdx(idx)}
                          className="h-28 sm:h-32 overflow-hidden cursor-zoom-in"
                          style={{
                            borderRadius: innerRadius,
                            border: `1px solid ${d.borderColor}`,
                          }}
                        >
                          <img
                            src={imgUrl}
                            alt={`Sample preview ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              {youtubeEmbedUrl && (
                <div
                  className="overflow-hidden aspect-video w-full"
                  style={{
                    borderRadius: innerRadius,
                    border: `1px solid ${d.borderColor}`,
                  }}
                >
                  <iframe
                    src={youtubeEmbedUrl}
                    title="Product Demo Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>
              )}

              <div
                id="section-overview"
                className="pt-6 space-y-2.5"
                style={{ borderTop: `1px solid ${d.borderColor}` }}
              >
                <h2
                  className="text-xs font-bold uppercase tracking-widest mb-2"
                  style={{ color: d.mutedColor }}
                >
                  Overview
                </h2>
                {renderRichDescription(product.description)}
              </div>

              {highlightsList.length > 0 && (
                <div
                  className="p-5 sm:p-6 space-y-4"
                  style={{
                    backgroundColor: d.secondaryBgColor,
                    borderRadius: innerRadius,
                    border: `1px solid ${d.borderColor}`,
                  }}
                >
                  <h2
                    className="text-xs font-bold uppercase tracking-widest"
                    style={{ color: d.mutedColor }}
                  >
                    {d.highlightsTitle || "What Is Inside"}
                  </h2>

                  {d.highlightsStyle === "cards" ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {highlightsList.map((point, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 text-xs sm:text-sm font-semibold"
                          style={{
                            backgroundColor: d.cardBgColor,
                            border: `1px solid ${d.borderColor}`,
                            borderRadius: innerRadius,
                          }}
                        >
                          {point}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="space-y-2.5">
                      {highlightsList.map((point, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-sm font-medium">
                          {d.highlightsStyle === "numbers" ? (
                            <span
                              className="text-xs font-black mt-0.5 shrink-0"
                              style={{ color: d.accentColor }}
                            >
                              0{idx + 1}.
                            </span>
                          ) : d.highlightsStyle === "dots" ? (
                            <span
                              className="mt-1.5 h-2 w-2 rounded-full shrink-0"
                              style={{ backgroundColor: d.accentColor }}
                            />
                          ) : (
                            <svg
                              className="w-4 h-4 mt-0.5 shrink-0"
                              style={{ color: d.accentColor }}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {d.showModules && d.modules.length > 0 && (
                <div
                  className="pt-6 space-y-4"
                  style={{ borderTop: `1px solid ${d.borderColor}` }}
                >
                  <h2
                    className="text-xs font-bold uppercase tracking-widest"
                    style={{ color: d.mutedColor }}
                  >
                    {d.modulesTitle || "Included Modules"}
                  </h2>
                  <div className="space-y-3">
                    {d.modules.map((mod, idx) => (
                      <div
                        key={idx}
                        className="p-4 space-y-1"
                        style={{
                          backgroundColor: d.secondaryBgColor,
                          border: `1px solid ${d.borderColor}`,
                          borderRadius: innerRadius,
                        }}
                      >
                        <div className="text-sm font-bold">{mod.title}</div>
                        {mod.detail && (
                          <div className="text-xs" style={{ color: d.mutedColor }}>
                            {mod.detail}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {d.showAudience && d.audienceItems.length > 0 && (
                <div
                  className="pt-6 space-y-3"
                  style={{ borderTop: `1px solid ${d.borderColor}` }}
                >
                  <h2
                    className="text-xs font-bold uppercase tracking-widest"
                    style={{ color: d.mutedColor }}
                  >
                    {d.audienceTitle || "Who This Is Built For"}
                  </h2>
                  <ul className="space-y-2">
                    {d.audienceItems.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2.5 text-sm">
                        <span
                          className="h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: d.accentColor }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {d.showFaq && d.faqs.length > 0 && (
                <div
                  id="section-faq"
                  className="pt-6 space-y-3"
                  style={{ borderTop: `1px solid ${d.borderColor}` }}
                >
                  <h2
                    className="text-xs font-bold uppercase tracking-widest"
                    style={{ color: d.mutedColor }}
                  >
                    {d.faqTitle || "Frequently Asked Questions"}
                  </h2>
                  <div className="space-y-2.5">
                    {d.faqs.map((faq, idx) => {
                      const isOpen = openFaqIdx === idx;
                      return (
                        <div
                          key={idx}
                          style={{
                            backgroundColor: d.secondaryBgColor,
                            border: `1px solid ${d.borderColor}`,
                            borderRadius: innerRadius,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                            className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-sm font-bold cursor-pointer"
                          >
                            <span>{faq.q}</span>
                            <span
                              className="text-xs font-black shrink-0"
                              style={{ color: d.accentColor }}
                            >
                              {isOpen ? "-" : "+"}
                            </span>
                          </button>
                          {isOpen && (
                            <div
                              className="px-4 pb-4 text-xs sm:text-sm leading-relaxed"
                              style={{ color: d.mutedColor }}
                            >
                              {faq.a}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {d.showReviews && (
                <div
                  id="section-reviews"
                  className="pt-6 space-y-4"
                  style={{ borderTop: `1px solid ${d.borderColor}` }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2
                        className="text-xs font-bold uppercase tracking-widest"
                        style={{ color: d.mutedColor }}
                      >
                        Verified Buyer Reviews ({localReviews.length})
                      </h2>
                      {avgRating && (
                        <div className="text-xs font-bold mt-1">
                          {avgRating} / 5.0 average • {happyCustomersCount} happy{" "}
                          {happyCustomersCount === 1 ? "customer" : "customers"}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowReviewForm((prev) => !prev);
                        setRevError("");
                        setRevSuccess("");
                      }}
                      className="px-4 py-2 text-xs font-bold transition cursor-pointer"
                      style={{
                        backgroundColor: d.buttonBgColor,
                        color: d.buttonTextColor,
                        borderRadius: innerRadius,
                      }}
                    >
                      {showReviewForm ? "Close Review Form" : "Write a Review"}
                    </button>
                  </div>

                  {revSuccess && (
                    <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                      {revSuccess}
                    </div>
                  )}

                  {showReviewForm && (
                    <form
                      onSubmit={handleProductPageReviewSubmit}
                      className="p-4 sm:p-5 space-y-3"
                      style={{
                        backgroundColor: d.secondaryBgColor,
                        border: `1px solid ${d.borderColor}`,
                        borderRadius: innerRadius,
                      }}
                    >
                      <div className="text-xs font-bold">
                        Post a Verified Buyer Review
                      </div>
                      <p className="text-[11px]" style={{ color: d.mutedColor }}>
                        Enter the exact email address you used when buying this
                        product.
                      </p>

                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRevRating(star)}
                            className="p-0.5 cursor-pointer"
                          >
                            <svg
                              className="w-6 h-6"
                              style={{
                                color:
                                  star <= revRating ? d.accentColor : "#52525b",
                              }}
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                            </svg>
                          </button>
                        ))}
                        <span className="text-xs font-bold ml-2">
                          {revRating} / 5
                        </span>
                      </div>

                      <input
                        type="email"
                        required
                        value={revEmail}
                        onChange={(e) => setRevEmail(e.target.value)}
                        placeholder="Email used at checkout"
                        className="w-full px-3.5 py-2.5 text-xs focus:outline-none"
                        style={{
                          backgroundColor: d.cardBgColor,
                          border: `1px solid ${d.borderColor}`,
                          borderRadius: innerRadius,
                          color: d.textColor,
                        }}
                      />

                      <textarea
                        rows={2}
                        required
                        value={revComment}
                        onChange={(e) => setRevComment(e.target.value)}
                        placeholder="Share what you liked about this product..."
                        className="w-full px-3.5 py-2.5 text-xs focus:outline-none"
                        style={{
                          backgroundColor: d.cardBgColor,
                          border: `1px solid ${d.borderColor}`,
                          borderRadius: innerRadius,
                          color: d.textColor,
                        }}
                      />

                      {revError && (
                        <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
                          {revError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submittingRev}
                        className="px-5 py-2.5 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                        style={{
                          backgroundColor: d.accentColor,
                          color: "#ffffff",
                          borderRadius: innerRadius,
                        }}
                      >
                        {submittingRev ? "Verifying & Posting..." : "Submit Verified Review"}
                      </button>
                    </form>
                  )}

                  {localReviews.length === 0 ? (
                    <p
                      className="text-xs p-4"
                      style={{
                        backgroundColor: d.secondaryBgColor,
                        color: d.mutedColor,
                        border: `1px solid ${d.borderColor}`,
                        borderRadius: innerRadius,
                      }}
                    >
                      No reviews yet. Already bought this? Click &ldquo;Write a
                      Review&rdquo; above to post the first one.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {localReviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="p-4 space-y-2"
                          style={{
                            backgroundColor: d.secondaryBgColor,
                            border: `1px solid ${d.borderColor}`,
                            borderRadius: innerRadius,
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold">
                              {rev.buyer_name}
                            </span>
                            <StarRow
                              rating={rev.rating}
                              accentColor={d.accentColor}
                            />
                          </div>
                          <p
                            className="text-xs sm:text-sm leading-relaxed"
                            style={{ color: d.mutedColor }}
                          >
                            {rev.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {d.showCreatorBio && (
                <div
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{
                    backgroundColor: d.secondaryBgColor,
                    border: `1px solid ${d.borderColor}`,
                    borderRadius: innerRadius,
                  }}
                >
                  <div className="space-y-1">
                    <div
                      className="text-xs font-bold uppercase tracking-wider"
                      style={{ color: d.accentColor }}
                    >
                      About the Creator
                    </div>
                    <div className="text-base font-black">{sellerName}</div>
                    {d.creatorBio && (
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: d.mutedColor }}
                      >
                        {d.creatorBio}
                      </p>
                    )}
                  </div>
                  {d.creatorPortfolioUrl && (
                    <a
                      href={d.creatorPortfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 text-xs font-bold shrink-0 text-center"
                      style={{
                        border: `1px solid ${d.borderColor}`,
                        backgroundColor: d.cardBgColor,
                        borderRadius: innerRadius,
                      }}
                    >
                      Visit Creator Site
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* CHECKOUT SIDEBAR */}
            <div
              id="checkout-box"
              className={`lg:col-span-5 p-6 sm:p-8 ${
                d.checkoutPosition === "left" ? "lg:order-1" : "lg:order-2"
              }`}
              style={{ backgroundColor: d.secondaryBgColor }}
            >
              <ProductCheckoutBox
                product={product}
                design={d}
                sellerName={sellerName}
                upiConfigured={upiConfigured}
                isPreview={isPreview}
                innerRadius={innerRadius}
                step={step}
                setStep={setStep}
              />
            </div>
          </div>
        </section>

        {d.showRelatedProducts && relatedProducts.length > 0 && (
          <section className="space-y-4 pt-2">
            <h2 className="text-lg sm:text-xl font-black tracking-tight">
              More from {sellerName}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/buy/${rel.slug}`}
                  className="p-4 transition hover:opacity-90 flex items-center gap-3.5"
                  style={{
                    backgroundColor: d.cardBgColor,
                    border: borderCss,
                    borderRadius: innerRadius,
                    boxShadow: shadowCss,
                  }}
                >
                  {rel.cover_url ? (
                    <img
                      src={rel.cover_url}
                      alt={rel.title}
                      className="w-16 h-16 object-cover rounded-lg shrink-0"
                    />
                  ) : (
                    <div
                      className="w-16 h-16 rounded-lg flex items-center justify-center text-xs font-black shrink-0"
                      style={{
                        backgroundColor: d.secondaryBgColor,
                        color: d.accentColor,
                      }}
                    >
                      {rel.price_inr === 0 ? "Free" : `₹${rel.price_inr}`}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">{rel.title}</div>
                    <div className="text-xs font-black mt-1" style={{ color: d.accentColor }}>
                      {rel.price_inr === 0 ? "Free" : `₹${rel.price_inr}`}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {lightboxIdx !== null && allGalleryImages[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="max-w-4xl w-full flex items-center justify-between text-white text-xs font-bold mb-3"
            onClick={(e) => e.stopPropagation()}
          >
            <span>
              Preview {lightboxIdx + 1} of {allGalleryImages.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
            >
              Close
            </button>
          </div>

          <img
            src={allGalleryImages[lightboxIdx]}
            alt="Full size preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80vh] max-w-full rounded-xl object-contain"
          />

          {allGalleryImages.length > 1 && (
            <div
              className="flex items-center gap-3 mt-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + allGalleryImages.length) %
                      allGalleryImages.length
                  )
                }
                className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % allGalleryImages.length)
                }
                className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {d.showStickyMobileBar && step === "closed" && (
        <div
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 px-4 py-3 flex items-center justify-between gap-3 backdrop-blur-xl"
          style={{
            backgroundColor: `${d.cardBgColor}eb`,
            borderTop: `1px solid ${d.borderColor}`,
          }}
        >
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">{product.title}</div>
            <div className="text-sm font-black" style={{ color: d.accentColor }}>
              {priceDisplay}
            </div>
          </div>
          <button
            type="button"
            onClick={scrollToCheckout}
            className="px-5 py-2.5 font-black text-xs shrink-0 cursor-pointer"
            style={{
              backgroundColor: d.buttonBgColor,
              color: d.buttonTextColor,
              borderRadius: innerRadius,
            }}
          >
            {isFreeProduct
              ? product.cta_text || "Download Free"
              : product.cta_text || "I want this!"}
          </button>
        </div>
      )}

      <footer
        className="relative z-10 py-6 px-4 text-center text-xs"
        style={{
          borderTop: `1px solid ${d.borderColor}`,
          color: d.mutedColor,
        }}
      >
        {d.customFooterNote && (
          <div className="mb-1.5 font-medium">{d.customFooterNote}</div>
        )}
        {d.showPoweredBy && (
          <div>
            Powered by <strong style={{ color: d.textColor }}>PIMPLEROAD</strong>{" "}
            — Built by Ansh Dhameliya
          </div>
        )}
      </footer>
    </div>
  );
}