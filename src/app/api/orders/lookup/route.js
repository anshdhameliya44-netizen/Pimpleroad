import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request) {
  try {
    const body = await request.json();
    const email = (body?.email || "").trim().toLowerCase();
    const reference = (body?.reference || "").trim();

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Enter the email address you used at checkout." },
        { status: 400 }
      );
    }

    if (!reference || reference.length < 4) {
      return NextResponse.json(
        {
          error:
            "Enter your 12-digit UTR number, Order ID, or FREE-DOWNLOAD to verify ownership.",
        },
        { status: 400 }
      );
    }

    const supabaseAdmin = createAdminClient();

    const { data: orders, error } = await supabaseAdmin
      .from("orders")
      .select(
        "id, status, amount_inr, payment_method, utr_reference, created_at, products(title, slug)"
      )
      .ilike("buyer_email", email)
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      return NextResponse.json(
        { error: "Could not search orders." },
        { status: 500 }
      );
    }

    const cleanRef = reference.toLowerCase();
    const matched = (orders || []).filter((o) => {
      const idMatch = (o.id || "").toLowerCase().includes(cleanRef);
      const utrMatch = (o.utr_reference || "").toLowerCase() === cleanRef;
      return idMatch || utrMatch;
    });

    return NextResponse.json({
      orders: matched.map((o) => ({
        id: o.id,
        status: o.status,
        amountInr: o.amount_inr,
        paymentMethod: o.payment_method,
        utrReference: o.utr_reference,
        createdAt: o.created_at,
        productTitle: o.products?.title || "Digital Product",
      })),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Lookup failed." },
      { status: 500 }
    );
  }
}