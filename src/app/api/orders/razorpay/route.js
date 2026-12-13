import crypto from "crypto";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createAdminClient } from "@/lib/supabase/admin";

function isRazorpayConfigured() {
  return Boolean(
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );
}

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

export async function GET() {
  return NextResponse.json({
    enabled: isRazorpayConfigured(),
    keyId:
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.RAZORPAY_KEY_ID ||
      null,
  });
}

export async function POST(request) {
  try {
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        { error: "Razorpay is not configured yet. Please use UPI checkout." },
        { status: 400 }
      );
    }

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
    const { data: product } = await supabaseAdmin
      .from("products")
      .select(
        "id, user_id, title, price_inr, coupon_code, coupon_discount_pct, is_active"
      )
      .eq("id", productId)
      .eq("is_active", true)
      .maybeSingle();

    if (!product || Number(product.price_inr) <= 0) {
      return NextResponse.json(
        { error: "Product unavailable for Razorpay." },
        { status: 404 }
      );
    }

    const finalAmount = computeDiscountedPrice(product, couponCode);

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const rzpOrder = await razorpay.orders.create({
      amount: finalAmount * 100,
      currency: "INR",
      receipt: `pr_${Date.now()}`,
    });

    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .insert({
        product_id: product.id,
        seller_id: product.user_id,
        buyer_name: buyerName,
        buyer_email: buyerEmail,
        amount_inr: finalAmount,
        payment_method: "razorpay",
        razorpay_order_id: rzpOrder.id,
        status: "pending",
      })
      .select("id")
      .single();

    if (error || !order) {
      return NextResponse.json(
        { error: "Failed to create checkout order." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      orderId: order.id,
      razorpayOrderId: rzpOrder.id,
      amountPaise: rzpOrder.amount,
      keyId: process.env.RAZORPAY_KEY_ID,
      productTitle: product.title,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Razorpay initialization failed." },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    if (!isRazorpayConfigured()) {
      return NextResponse.json(
        { error: "Razorpay is not configured." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body || {};

    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return NextResponse.json(
        { error: "Missing payment verification fields." },
        { status: 400 }
      );
    }

    const expectedSig = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSig !== razorpay_signature) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();
    const { error } = await supabaseAdmin
      .from("orders")
      .update({
        status: "paid",
        razorpay_payment_id,
      })
      .eq("id", orderId)
      .eq("razorpay_order_id", razorpay_order_id);

    if (error) {
      return NextResponse.json(
        { error: "Failed to unlock order." },
        { status: 500 }
      );
    }

    return NextResponse.json({ verified: true, orderId });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Payment verification error." },
      { status: 500 }
    );
  }
}