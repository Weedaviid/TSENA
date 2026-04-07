"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import { CATEGORIES, formatAr, useCartState } from "../lib/store";
import { supabase } from "../lib/supabase";

export default function HomePage() {
const router = useRouter();
const { cartCount, addToCart } = useCartState();

const [products, setProducts] = useState([]);
const [loading, setLoading]   = useState(true);

useEffect(() => {
supabase
.from("products")
.select("*, profiles(first_name, last_name)")
.eq("is_sold", false)
.order("created_at", { ascending: false })
.limit(12)
.then(({ data }) => {
setProducts(data ?? []);
setLoading(false);
});
}, []);

const goDetail = (product) => {
const query = new URLSearchParams({
id:     product.id,
title:  product.title,
seller: product.profiles
? `${product.profiles.first_name} ${product.profiles.last_name}`
: "Mivaro-baraka",
price: product.price.toString(),
});
router.push(`/product-detail?${query.toString()}`);
};

return (
<>
<Navbar cartCount={cartCount} />
<main className="page">
<div className="container">
<section className="hero glass">
<h1>Tonga soa tao Tsena</h1>
<p>Mividy sy mivitre mora-mora, eo amin'ny samy hafa sy ny mpiasan'dro eto Madagascar.</p>
<div className="hero-actions">
<Link className="btn btn-primary" href="/categories">
Diroso ny fipanondroana
</Link>
<Link className="btn btn-secondary" href="/sell">
Mivaro-baraka
</Link>
</div>
</section>

{/* Sokajin-zavatra */}
<div className="chips">
<Link href="/categories" className="chip active">Rehetra</Link>
{CATEGORIES.map((c) => (
<Link key={c.slug} className="chip" href={`/${c.slug}`}>
<i className={`fas ${c.icon}`} /> {c.name}
</Link>
))}
</div>

{/* Fipanondroana vao-haingana */}
<section className="section">
<div className="section-header">
<h2 className="section-title">Fipanondroana vao-haingana</h2>
<Link href="/categories" className="muted">Jereo ny rehetra</Link>
</div>

{loading && (
<div className="empty-state">
<i className="fas fa-spinner fa-spin" />
<p>Miloading…</p>
</div>
)}

{!loading && products.length === 0 && (
<div className="empty-state glass">
<i className="fas fa-store" />
<p>Tsy misy fipanondroana anio. Ianao no voalohany hivitre!</p>
<Link href="/sell" className="btn btn-primary">
Mamoaka fipanondroana
</Link>
</div>
)}

{!loading && products.length > 0 && (
<div className="products-grid">
{products.map((p) => {
const seller = p.profiles
? `${p.profiles.first_name} ${p.profiles.last_name}`
: "Mivaro-baraka";
return (
<ProductCard
key={p.id}
product={{ ...p, priceText: formatAr(p.price), seller }}
onAddToCart={addToCart}
onOpen={goDetail}
/>
);
})}
</div>
)}
</section>
</div>
</main>
</>
);
}