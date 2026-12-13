import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { createAdminClient } from "@/lib/supabase/admin";

function computeDiscountedPrice(product, submittedCoupon) {
  const basePrice = Number(product.price_inr) || 0;
  const code = (product.coupon_code || "").trim().toUpperCase();
  const pct = Number(product.coupon_discount_pct || 0);
  const entered = (submittedCoupon || "").trim().toUpperCase();

  if (code && pct > 0 && entered === code) {
    return Math.max(1, Math.round((basePrice * (100 - pct)) / 100));
  }
  return basePrice;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const productId = body?.productId;
    const buyerName = (body?.buyerName || "").trim();
    const buyerEmail = (body?.buyerEmail || "").trim();
    const couponCode = (body?.couponCode || "").trim();

    if (!productId || !buyerName || !buyerEmail || !buyerEmail.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid name and email address." },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();

    const { data: product, error: prodError } = await supabaseAdmin
      .from("products")
      .select(
        "id, user_id, title, price_inr, coupon_code, coupon_discount_pct, is_active"
      )
      .eq("id", productId)
      .eq("is_active", true)
      .maybeSingle();

    if (prodError || !product) {
      return NextResponse.json(
        { error: "Product not found or unavailable." },
        { status: 404 }
      );
    }

    if (Number(product.price_inr) <= 0) {
      return NextResponse.json(
        { error: "This product is free. Use the Free Download option." },
        { status: 400 }
      );
    }

    const finalAmount = computeDiscountedPrice(product, couponCode);

    const { data: seller } = await supabaseAdmin
      .from("creator_profiles")
      .select("display_name, upi_id")
      .eq("id", product.user_id)
      .maybeSingle();

    const upiId = (seller?.upi_id || "").trim();
    if (!upiId || !upiId.includes("@")) {
      return NextResponse.json(
        {
          error:
            "This creator has not added a UPI ID yet. Ask the creator to set their UPI ID in Dashboard.",
        },
        { status: 400 }
      );
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        product_id: product.id,
        seller_id: product.user_id,
        buyer_name: buyerName,
        buyer_email: buyerEmail,
        amount_inr: finalAmount,
        payment_method: "upi",
        status: "pending",
      })
      .select("id, amount_inr")
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: "Could not initialize order. Please try again." },
        { status: 500 }
      );
    }

    const payeeName = encodeURIComponent(
      seller?.display_name || "PIMPLEROAD Creator"
    );
    const note = encodeURIComponent(`PIMPLEROAD ${product.title.slice(0, 25)}`);
    const upiUri = `upi://pay?pa=${encodeURIComponent(
      upiId
    )}&pn=${payeeName}&am=${finalAmount}.00&cu=INR&tn=${note}`;

    const qrDataUrl = await QRCode.toDataURL(upiUri, {
      width: 300,
      margin: 2,
      color: { dark: "#09090b", light: "#ffffff" },
    });

    return NextResponse.json({
      orderId: order.id,
      upiId,
      upiUri,
      qrDataUrl,
      amountInr: order.amount_inr,
      sellerName: seller?.display_name || "Creator",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to generate UPI checkout." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const orderId = body?.orderId;
    const utr = (body?.utr || "").trim().replace(/\s+/g, "");

    if (!orderId || utr.length < 6 || utr.length > 40) {
      return NextResponse.json(
        { error: "Please enter a valid UPI Transaction / UTR ID." },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    const { data: updated, error } = await supabaseAdmin
      .from("orders")
      .update({ utr_reference: utr })
      .eq("id", orderId)
      .eq("status", "pending")
      .select("id, status")
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: "Could not save UTR reference for this order." },
        { status: 400 }
      );
    }

    return NextResponse.json({ orderId: updated.id, status: updated.status });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to submit payment proof." },
      { status: 500 }
    );
  }
}