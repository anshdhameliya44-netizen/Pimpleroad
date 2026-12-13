"use client";

import ProductPageRenderer from "@/components/ProductPageRenderer";

export default function CheckoutClient({
  product,
  sellerName,
  upiConfigured,
  salesCount,
  reviews,
  relatedProducts,
}) {
  return (
    <ProductPageRenderer
      product={product}
      sellerName={sellerName}
      upiConfigured={upiConfigured}
      salesCount={salesCount}
      reviews={reviews}
      relatedProducts={relatedProducts}
      isPreview={false}
    />
  );
}