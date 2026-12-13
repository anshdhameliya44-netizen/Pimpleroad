import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request) {
  try {
    const body = await request.json();
    const productId = body?.productId;
    const buyerName = (body?.buyerName || "").trim();
    const buyerEmail = (body?.buyerEmail || "").trim();

    if (!productId || !buyerName || !buyerEmail || !buyerEmail.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid name and email address." },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();

    const { data: product, error: prodError } = await supabaseAdmin
      .from("products")
      .select("id, user_id, title, price_inr, is_active")
      .eq("id", productId)
      .eq("is_active", true)
      .maybeSingle();

    if (prodError || !product) {
      return NextResponse.json(
        { error: "Product not found or unavailable." },
        { status: 404 }
      );
    }

    if (Number(product.price_inr) !== 0) {
      return NextResponse.json(
        { error: "This product is not free. Please complete payment." },
        { status: 403 }
      );
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        product_id: product.id,
        seller_id: product.user_id,
        buyer_name: buyerName,
        buyer_email: buyerEmail,
        amount_inr: 0,
        payment_method: "free",
        utr_reference: "FREE-DOWNLOAD",
        status: "paid",
      })
      .select("id")
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { error: "Could not unlock free download. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ orderId: order.id });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to unlock free product." },
      { status: 500 }
    );
  }
}