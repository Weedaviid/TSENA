"use client";

import Image from "next/image";

export default function ProductCard({ product, onAddToCart, onOpen }) {
return (
<article className="product-card" onClick={() => onOpen?.(product)}>
<div className="product-media">
{product.image_url ? (
<Image
src={product.image_url}
alt={product.title}
fill
sizes="(max-width: 600px) 100vw, 300px"
style={{ objectFit: "cover" }}
/>
) : (
<i className="fas fa-image" />
)}
</div>
{product.badge && (
<span className="product-badge">{product.badge}</span>
)}
<div className="product-content">
<h3 className="product-title">{product.title}</h3>
<p className="product-seller">
<i className="fas fa-store" style={{ marginRight: "0.3em", opacity: 0.6 }} />
{product.seller}
</p>
<div className="product-row">
<span className="product-price">{product.priceText}</span>
<button
className="btn btn-primary btn-sm"
onClick={(e) => {
e.stopPropagation();
onAddToCart?.(product);
}}
title="Iditra ao amin'ny loto"
>
<i className="fas fa-cart-plus" />
</button>
</div>
</div>
</article>
);
}