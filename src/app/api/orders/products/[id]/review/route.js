import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request, { params }) {
  try {
    const { id: productId } = await params;
    const body = await request.json();

    const buyerEmail = (body?.buyerEmail || "").trim().toLowerCase();
    const rating = Number(body?.rating);
    const comment = (body?.comment || "").trim();

    if (!productId || !buyerEmail || !buyerEmail.includes("@")) {
      return NextResponse.json(
        { error: "Enter the email address you used when buying this product." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Select a rating between 1 and 5 stars." },
        { status: 400 }
      );
    }

    if (!comment || comment.length < 3 || comment.length > 500) {
      return NextResponse.json(
        { error: "Write a review between 3 and 500 characters." },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();

    // Verify this email actually has a paid order for this product
    const { data: paidOrder } = await supabaseAdmin
      .from("orders")
      .select("id, buyer_name, buyer_email, status")
      .eq("product_id", productId)
      .ilike("buyer_email", buyerEmail)
      .eq("status", "paid")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!paidOrder) {
      return NextResponse.json(
        {
          error:
            "No verified paid purchase found for this email on this product. Enter the exact email used at checkout.",
        },
        { status: 403 }
      );
    }

    const { data: review, error } = await supabaseAdmin
      .from("reviews")
      .upsert(
        {
          product_id: productId,
          order_id: paidOrder.id,
          buyer_name: paidOrder.buyer_name || "Verified Buyer",
          rating,
          comment,
        },
        { onConflict: "order_id" }
      )
      .select("id, buyer_name, rating, comment, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Could not save your review." },
        { status: 500 }
      );
    }

    return NextResponse.json({ review });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Review submission failed." },
      { status: 500 }
    );
  }
}