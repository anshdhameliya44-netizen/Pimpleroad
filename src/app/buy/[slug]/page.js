import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import CheckoutClient from "./CheckoutClient";

async function ProductCheckoutLoader({ paramsPromise }) {
  const { slug } = await paramsPromise;
  const supabaseAdmin = createAdminClient();

  const { data: product } = await supabaseAdmin
    .from("products")
    .select(
      "id, user_id, slug, title, description, category, price_inr, compare_price_inr, coupon_code, coupon_discount_pct, cta_text, theme_color, highlights, support_whatsapp, show_sales_count, cover_url, delivery_type, file_name, is_active, page_design"
    )
    .eq("slug", decodeURIComponent(slug).toLowerCase())
    .eq("is_active", true)
    .maybeSingle();

  if (!product) {
    notFound();
  }

  const [
    { data: creator },
    { count: salesCount },
    { data: reviews },
    { data: relatedProducts },
  ] = await Promise.all([
    supabaseAdmin
      .from("creator_profiles")
      .select("display_name, upi_id")
      .eq("id", product.user_id)
      .maybeSingle(),
    supabaseAdmin
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("product_id", product.id)
      .eq("status", "paid"),
    supabaseAdmin
      .from("reviews")
      .select("id, buyer_name, rating, comment, created_at")
      .eq("product_id", product.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabaseAdmin
      .from("products")
      .select("id, slug, title, price_inr, cover_url")
      .eq("user_id", product.user_id)
      .eq("is_active", true)
      .neq("id", product.id)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  return (
    <CheckoutClient
      product={product}
      sellerName={creator?.display_name || "Creator"}
      upiConfigured={Boolean(creator?.upi_id && creator.upi_id.includes("@"))}
      salesCount={salesCount || 0}
      reviews={reviews || []}
      relatedProducts={relatedProducts || []}
    />
  );
}

export default function BuyProductPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0a0a0a] text-zinc-400 flex items-center justify-center text-sm">
          Loading product page...
        </div>
      }
    >
      <ProductCheckoutLoader paramsPromise={params} />
    </Suspense>
  );
}