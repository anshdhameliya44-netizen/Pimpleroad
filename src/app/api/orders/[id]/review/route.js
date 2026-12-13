import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const rating = Number(body?.rating);
    const comment = (body?.comment || "").trim();

    if (!id || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Select a rating between 1 and 5 stars." },
        { status: 400 }
      );
    }

    if (!comment || comment.length < 3 || comment.length > 500) {
      return NextResponse.json(
        { error: "Write a short review (3 to 500 characters)." },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();

    const { data: order } = await supabaseAdmin
      .from("orders")
      .select("id, product_id, buyer_name, status")
      .eq("id", id)
      .maybeSingle();

    if (!order || order.status !== "paid") {
      return NextResponse.json(
        { error: "Only verified paid orders can leave a review." },
        { status: 403 }
      );
    }

    const { data: review, error } = await supabaseAdmin
      .from("reviews")
      .upsert(
        {
          product_id: order.product_id,
          order_id: order.id,
          buyer_name: order.buyer_name,
          rating,
          comment,
        },
        { onConflict: "order_id" }
      )
      .select("id, buyer_name, rating, comment, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: "Could not save review." },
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