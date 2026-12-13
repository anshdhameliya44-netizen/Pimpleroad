"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function ProductCheckoutBox({
  product,
  design: d,
  sellerName,
  isPreview,
  innerRadius,
  step,
  setStep,
}) {
  const router = useRouter();

  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    if (isPreview) return;
    async function checkRazorpay() {
      try {
        const res = await fetch("/api/orders/razorpay");
        const data = await res.json();
        setRazorpayEnabled(Boolean(data?.enabled));
      } catch {
        setRazorpayEnabled(false);
      }
    }
    checkRazorpay();
  }, [isPreview]);

  const basePrice = Number(product.price_inr) || 0;
  const isFreeProduct = basePrice === 0;
  const hasCouponConfigured =
    !isFreeProduct &&
    Boolean(product.coupon_code && Number(product.coupon_discount_pct) > 0);

  const effectivePrice = isFreeProduct
    ? 0
    : appliedCoupon
    ? Math.max(1, Math.round((basePrice * (100 - appliedCoupon.pct)) / 100))
    : basePrice;

  const strikePrice = appliedCoupon
    ? basePrice
    : product.compare_price_inr && product.compare_price_inr > basePrice
    ? product.compare_price_inr
    : null;

  const priceDisplay = isFreeProduct ? "Free" : `₹${effectivePrice}`;

  const cleanWhatsapp = (product.support_whatsapp || "").replace(/[^0-9]/g, "");
  const whatsappSupportUrl = cleanWhatsapp
    ? `https://wa.me/${
        cleanWhatsapp.length === 10 ? "91" + cleanWhatsapp : cleanWhatsapp
      }?text=${encodeURIComponent(
        `Hi ${sellerName}, I want to buy "${product.title}" (₹${effectivePrice}) on PIMPLEROAD.`
      )}`
    : null;

  function handleApplyCoupon() {
    setCouponMsg("");
    const entered = couponInput.trim().toUpperCase();
    const validCode = (product.coupon_code || "").trim().toUpperCase();
    const pct = Number(product.coupon_discount_pct || 0);

    if (!entered) {
      setAppliedCoupon(null);
      return;
    }

    if (validCode && pct > 0 && entered === validCode) {
      setAppliedCoupon({ code: validCode, pct });
      setCouponMsg(`Coupon applied: ${pct}% OFF!`);
    } else {
      setAppliedCoupon(null);
      setCouponMsg("Invalid coupon code.");
    }
  }

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    setErrorMsg("");

    if (isPreview) {
      setErrorMsg(
        "Preview mode: click Save Page Design and test live on /buy/" +
          product.slug
      );
      return;
    }

    if (!buyerName.trim() || !buyerEmail.trim().includes("@")) {
      setErrorMsg("Enter your full name and a valid email address.");
      return;
    }

    // Free products unlock immediately in 1 second
    if (isFreeProduct) {
      setLoading(true);
      try {
        const res = await fetch("/api/orders/free", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: product.id,
            buyerName: buyerName.trim(),
            buyerEmail: buyerEmail.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || "Could not unlock free download.");
          return;
        }
        router.push(`/order/${data.orderId}`);
      } catch {
        setErrorMsg("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }

    // If Razorpay gateway is not approved/enabled yet, show Coming Soon (RBI Approval) notice
    if (!razorpayEnabled) {
      setStep("coming_soon");
      return;
    }

    // Automated 1-second Razorpay Instant Checkout
    setLoading(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setErrorMsg("Could not load payment gateway. Please refresh and try again.");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/orders/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          buyerName: buyerName.trim(),
          buyerEmail: buyerEmail.trim(),
          couponCode: appliedCoupon?.code || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not start payment.");
        setLoading(false);
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.amountPaise,
        currency: "INR",
        name: d.customBrandText || "PIMPLEROAD",
        description: data.productTitle,
        order_id: data.razorpayOrderId,
        prefill: { name: buyerName.trim(), email: buyerEmail.trim() },
        handler: async function (response) {
          const verifyRes = await fetch("/api/orders/razorpay", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: data.orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          if (verifyRes.ok) {
            router.push(`/order/${data.orderId}`);
          } else {
            setErrorMsg("Payment verification failed. Contact support.");
          }
        },
        theme: { color: d.accentColor || "#10b981" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      setErrorMsg("Payment gateway error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyPageLink() {
    if (typeof window === "undefined") return;
    try {
      const targetUrl = isPreview
        ? `${window.location.origin}/buy/${product.slug}`
        : window.location.href;
      await navigator.clipboard.writeText(targetUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch {
      setShareCopied(false);
    }
  }

  function handleShareWhatsApp() {
    if (typeof window === "undefined") return;
    const targetUrl = isPreview
      ? `${window.location.origin}/buy/${product.slug}`
      : window.location.href;
    const text = `Check out "${product.title}" (${priceDisplay}) by ${sellerName}: ${targetUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="lg:sticky lg:top-20 space-y-5">
      <div
        className="flex items-center justify-between gap-3 pb-4"
        style={{ borderBottom: `1px solid ${d.borderColor}` }}
      >
        <div className="flex items-baseline gap-2.5">
          <span
            className="px-3.5 py-1.5 text-2xl sm:text-3xl font-black"
            style={{
              backgroundColor: d.accentColor,
              color: "#ffffff",
              borderRadius: innerRadius,
            }}
          >
            {priceDisplay}
          </span>
          {!isFreeProduct && strikePrice && (
            <span
              className="text-base font-bold line-through"
              style={{ color: d.mutedColor }}
            >
              ₹{strikePrice}
            </span>
          )}
        </div>
        <span className="text-xs font-semibold" style={{ color: d.mutedColor }}>
          {isFreeProduct ? "Instant Free Vault" : "Digital Vault"}
        </span>
      </div>

      {d.showUrgencyBanner && d.urgencyText && (
        <div
          className="px-3.5 py-2.5 text-xs font-bold"
          style={{
            backgroundColor: `${d.accentColor}15`,
            color: d.accentColor,
            border: `1px solid ${d.accentColor}40`,
            borderRadius: innerRadius,
          }}
        >
          {d.urgencyText}
        </div>
      )}

      {/* STATE 0: Main Buy CTA */}
      {step === "closed" && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setStep("details")}
            className="w-full py-4 font-black text-base transition active:translate-y-0.5 cursor-pointer"
            style={{
              backgroundColor: d.buttonBgColor,
              color: d.buttonTextColor,
              borderRadius: innerRadius,
              boxShadow:
                d.borderStyle === "brutalist"
                  ? `4px 4px 0px 0px ${d.borderColor}`
                  : "0 10px 24px -8px rgba(0,0,0,0.25)",
            }}
          >
            {isFreeProduct
              ? product.cta_text || "Download Free Sample"
              : product.cta_text || "I want this!"}
          </button>

          {d.showSpecs && d.customSpecs.length > 0 && (
            <div
              className="text-xs overflow-hidden"
              style={{
                backgroundColor: d.cardBgColor,
                border: `1px solid ${d.borderColor}`,
                borderRadius: innerRadius,
              }}
            >
              <div
                className="p-3.5 flex items-center justify-between"
                style={{ borderBottom: `1px solid ${d.borderColor}` }}
              >
                <span style={{ color: d.mutedColor }}>Delivery</span>
                <span className="font-bold truncate max-w-[180px]">
                  {product.delivery_type === "file"
                    ? product.file_name || "Private File"
                    : "Private Secret Link"}
                </span>
              </div>
              {d.customSpecs.map((spec, idx) => (
                <div
                  key={idx}
                  className="p-3.5 flex items-center justify-between"
                  style={{
                    borderBottom:
                      idx < d.customSpecs.length - 1
                        ? `1px solid ${d.borderColor}`
                        : "none",
                  }}
                >
                  <span style={{ color: d.mutedColor }}>{spec.label}</span>
                  <span className="font-bold">{spec.value}</span>
                </div>
              ))}
            </div>
          )}

          {d.showGuarantee && d.guaranteeTitle && (
            <div
              className="p-4 space-y-1"
              style={{
                backgroundColor: d.cardBgColor,
                border: `1px solid ${d.borderColor}`,
                borderRadius: innerRadius,
              }}
            >
              <div className="text-xs font-black" style={{ color: d.accentColor }}>
                {d.guaranteeTitle}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: d.mutedColor }}>
                {d.guaranteeText}
              </p>
            </div>
          )}
        </div>
      )}

      {/* STATE 1: Buyer Details + Coupon */}
      {step === "details" && (
        <form
          onSubmit={handleCheckoutSubmit}
          className="p-5 space-y-4"
          style={{
            backgroundColor: d.cardBgColor,
            border: `1px solid ${d.borderColor}`,
            borderRadius: innerRadius,
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: d.mutedColor }}
            >
              {isFreeProduct ? "Unlock Free Download" : "Step 1 of 2 — Details"}
            </span>
            <button
              type="button"
              onClick={() => setStep("closed")}
              className="text-xs font-semibold hover:underline cursor-pointer"
              style={{ color: d.mutedColor }}
            >
              Cancel
            </button>
          </div>

          <div>
            <label
              className="block text-[11px] font-bold uppercase tracking-wider mb-1"
              style={{ color: d.mutedColor }}
            >
              Your Name
            </label>
            <input
              type="text"
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-3.5 py-2.5 text-sm focus:outline-none"
              style={{
                backgroundColor: d.secondaryBgColor,
                border: `1px solid ${d.borderColor}`,
                borderRadius: innerRadius,
                color: d.textColor,
              }}
            />
          </div>

          <div>
            <label
              className="block text-[11px] font-bold uppercase tracking-wider mb-1"
              style={{ color: d.mutedColor }}
            >
              Email Address
            </label>
            <input
              type="email"
              required
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 text-sm focus:outline-none"
              style={{
                backgroundColor: d.secondaryBgColor,
                border: `1px solid ${d.borderColor}`,
                borderRadius: innerRadius,
                color: d.textColor,
              }}
            />
          </div>

          {hasCouponConfigured && (
            <div className="space-y-1.5">
              <label
                className="block text-[11px] font-bold uppercase tracking-wider"
                style={{ color: d.mutedColor }}
              >
                Have a Coupon Code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 px-3 py-2 text-xs font-mono uppercase focus:outline-none"
                  style={{
                    backgroundColor: d.secondaryBgColor,
                    border: `1px solid ${d.borderColor}`,
                    borderRadius: innerRadius,
                    color: d.textColor,
                  }}
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-3.5 py-2 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: d.secondaryBgColor,
                    border: `1px solid ${d.borderColor}`,
                    borderRadius: innerRadius,
                  }}
                >
                  Apply
                </button>
              </div>
              {couponMsg && (
                <div
                  className="text-[11px] font-bold"
                  style={{ color: appliedCoupon ? d.accentColor : "#ef4444" }}
                >
                  {couponMsg}
                </div>
              )}
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 font-bold text-sm transition cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: d.buttonBgColor,
              color: d.buttonTextColor,
              borderRadius: innerRadius,
            }}
          >
            {loading
              ? isFreeProduct
                ? "Unlocking..."
                : "Opening Payment..."
              : isFreeProduct
              ? "Unlock Free Download Now"
              : `Continue to Pay ₹${effectivePrice}`}
          </button>
        </form>
      )}

      {/* STATE 2: Coming Soon Notice (Shown Only at the Final Payment Step Until RBI/Gateway Approval) */}
      {step === "coming_soon" && (
        <div
          className="p-5 space-y-4"
          style={{
            backgroundColor: d.cardBgColor,
            border: `1px solid ${d.borderColor}`,
            borderRadius: innerRadius,
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: d.accentColor }}
            >
              Checkout Notice
            </span>
            <button
              type="button"
              onClick={() => setStep("details")}
              className="text-xs font-semibold underline cursor-pointer"
              style={{ color: d.mutedColor }}
            >
              Back
            </button>
          </div>

          <div
            className="p-4 space-y-2"
            style={{
              backgroundColor: d.secondaryBgColor,
              border: `1px solid ${d.borderColor}`,
              borderRadius: innerRadius,
            }}
          >
            <div className="text-sm font-black">
              You can buy soon — RBI &amp; Gateway Approval in Progress
            </div>
            <p className="text-xs leading-relaxed" style={{ color: d.mutedColor }}>
              Automated 1-second UPI, GPay, PhonePe, and Card payments for{" "}
              <strong>{product.title}</strong> (₹{effectivePrice}) are currently
              awaiting RBI payment gateway approval so every purchase unlocks
              instantly with 100% buyer protection.
            </p>
          </div>

          {whatsappSupportUrl && (
            <a
              href={whatsappSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center py-3 font-bold text-xs transition"
              style={{
                backgroundColor: d.accentColor,
                color: "#ffffff",
                borderRadius: innerRadius,
              }}
            >
              Contact {sellerName} on WhatsApp Meanwhile
            </a>
          )}

          <button
            type="button"
            onClick={() => setStep("closed")}
            className="w-full py-2.5 text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: d.secondaryBgColor,
              border: `1px solid ${d.borderColor}`,
              borderRadius: innerRadius,
            }}
          >
            Return to Product Page
          </button>
        </div>
      )}

      {(d.showShareButtons || whatsappSupportUrl) && (
        <div className="space-y-2 pt-1">
          {d.showShareButtons && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyPageLink}
                className="py-2.5 px-3 text-xs font-bold transition cursor-pointer"
                style={{
                  backgroundColor: d.cardBgColor,
                  border: `1px solid ${d.borderColor}`,
                  borderRadius: innerRadius,
                }}
              >
                {shareCopied ? "Copied Link" : "Copy Link"}
              </button>
              <button
                type="button"
                onClick={handleShareWhatsApp}
                className="py-2.5 px-3 text-xs font-bold transition cursor-pointer"
                style={{
                  backgroundColor: d.cardBgColor,
                  border: `1px solid ${d.borderColor}`,
                  borderRadius: innerRadius,
                }}
              >
                Share on WhatsApp
              </button>
            </div>
          )}

          {whatsappSupportUrl && step !== "coming_soon" && (
            <a
              href={whatsappSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center py-2.5 px-3 text-xs font-bold transition"
              style={{
                backgroundColor: d.cardBgColor,
                border: `1px solid ${d.borderColor}`,
                borderRadius: innerRadius,
              }}
            >
              {d.whatsappButtonText || "Ask Creator on WhatsApp"}
            </a>
          )}
        </div>
      )}
    </div>
  );
}