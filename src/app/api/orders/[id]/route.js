import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: "Missing order ID." }, { status: 400 });
    }

    const supabaseAdmin = createAdminClient();

    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select(
        `
        id,
        seller_id,
        status,
        amount_inr,
        buyer_name,
        buyer_email,
        payment_method,
        utr_reference,
        created_at,
        products (
          id,
          slug,
          title,
          category,
          support_whatsapp,
          delivery_type,
          file_path,
          file_name,
          secret_link
        )
      `
      )
      .eq("id", id)
      .maybeSingle();

    if (error || !order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const { data: seller } = await supabaseAdmin
      .from("creator_profiles")
      .select("display_name")
      .eq("id", order.seller_id)
      .maybeSingle();

    const product = order.products;
    const basePayload = {
      orderId: order.id,
      status: order.status,
      amountInr: order.amount_inr,
      buyerName: order.buyer_name,
      paymentMethod: order.payment_method,
      utrReference: order.utr_reference,
      createdAt: order.created_at,
      productTitle: product?.title || "Digital Product",
      productSlug: product?.slug || "",
      category: product?.category || "Digital",
      deliveryType: product?.delivery_type || "file",
      sellerName: seller?.display_name || "Creator",
      sellerWhatsapp: product?.support_whatsapp || "",
    };

    if (order.status !== "paid") {
      return NextResponse.json(basePayload);
    }

    if (product?.delivery_type === "file" && product?.file_path) {
      const { data: signedData, error: signErr } = await supabaseAdmin.storage
        .from("products")
        .createSignedUrl(product.file_path, 300, {
          download: product.file_name || true,
        });

      if (signErr || !signedData?.signedUrl) {
        return NextResponse.json(
          { error: "Could not generate download link. Contact the creator." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        ...basePayload,
        downloadUrl: signedData.signedUrl,
        fileName: product.file_name || "download",
      });
    }

    return NextResponse.json({
      ...basePayload,
      secretLink: product?.secret_link || "",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to load order." },
      { status: 500 }
    );
  }
}