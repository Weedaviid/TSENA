"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import ProductCard from "../../components/ProductCard";
import { CATEGORIES, formatAr, useCartState } from "../../lib/store";
import { supabase } from "../../lib/supabase";

export default function CategoryPage({ params }) {
  const router = useRouter();
  const { cartCount, addToCart } = useCartState();

  const slug = params.slug;
  const cat  = CATEGORIES.find((c) => c.slug === slug);

  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    if (!cat) { setLoading(false); return; }
    supabase
      .from("products")
      .select("*, profiles(first_name, last_name)")
      .eq("category", slug)
      .eq("is_sold", false)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setProducts(data ?? []);
        setLoading(false);
      });
  }, [slug, cat]);

  const goDetail = (product) => {
    const seller = product.profiles
      ? `${product.profiles.first_name} ${product.profiles.last_name}`
      : "Vendeur";
    const q = new URLSearchParams({
      id:    product.id,
      title: product.title,
      seller,
      price: String(product.price),
    });
    router.push(`/product-detail?${q}`);
  };

  if (!cat) {
    return (
      <>
        <Navbar cartCount={cartCount} />
        <main className="page">
          <div className="container">
            <button className="back-btn" onClick={() => router.back()}>
              <i className="fas fa-arrow-left" /> Retour
            </button>
            <div className="glass card-pad empty-state">
              <p>Catégorie introuvable.</p>
              <button className="btn btn-primary" onClick={() => router.push("/categories")}>
                Voir les catégories
              </button>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar cartCount={cartCount} />
      <main className="page">
        <div className="container">
          <button className="back-btn" onClick={() => router.back()}>
            <i className="fas fa-arrow-left" /> Retour
          </button>

          <div className="page-header">
            <h1 className="page-title">
              <i className={`fas ${cat.icon}`} style={{ marginRight: "0.5rem", color: "var(--color-primary)" }} />
              {cat.name}
            </h1>
            {!loading && <span className="muted">{products.length} article{products.length !== 1 ? "s" : ""}</span>}
          </div>

          {loading && (
            <div className="empty-state">
              <i className="fas fa-spinner fa-spin" />
              <p>Chargement…</p>
            </div>
          )}

          {!loading && products.length === 0 && (
            <div className="glass card-pad empty-state">
              <i className="fas fa-box-open" style={{ fontSize: "2.5rem", color: "var(--color-muted)", marginBottom: "1rem" }} />
              <p className="muted">Aucun article dans cette catégorie pour le moment.</p>
              <button className="btn btn-primary" onClick={() => router.push("/sell")}>
                Publier une annonce
              </button>
            </div>
          )}

          {!loading && products.length > 0 && (
            <div className="products-grid">
              {products.map((p) => {
                const seller = p.profiles
                  ? `${p.profiles.first_name} ${p.profiles.last_name}`
                  : "Vendeur";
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
        </div>
      </main>
    </>
  );
}


export default function CategoryPage({ params }) {
  const router = useRouter();
  const { cartCount, addToCart } = useCartState();

  const slug    = params.slug;
  const cat     = CATEGORIES.find((c) => c.slug === slug);
  const products = PRODUCTS_BY_CATEGORY[slug] || [];

  const goDetail = (product) => {
    const q = new URLSearchParams({
      id:     product.id,
      title:  product.title,
      seller: product.seller,
      price:  String(product.price),
      ...(product.badge ? { badge: product.badge } : {}),
    });
    router.push(`/product-detail?${q}`);
  };

  if (!cat) {
    return (
      <>
        <Navbar cartCount={cartCount} />
        <main className="page">
          <div className="container">
            <button className="back-btn" onClick={() => router.back()}>
              <i className="fas fa-arrow-left" /> Retour
            </button>
            <div className="glass card-pad empty-state">
              <p>Catégorie introuvable.</p>
              <button className="btn btn-primary" onClick={() => router.push("/categories")}>
                Voir les catégories
              </button>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar cartCount={cartCount} />
      <main className="page">
        <div className="container">
          <button className="back-btn" onClick={() => router.back()}>
            <i className="fas fa-arrow-left" /> Retour
          </button>

          <div className="page-header">
            <h1 className="page-title">
              <i className={`fas ${cat.icon}`} style={{ marginRight: "0.5rem", color: "var(--color-primary)" }} />
              {cat.name}
            </h1>
            <span className="muted">{products.length} articles</span>
          </div>

          {products.length === 0 ? (
            <div className="glass card-pad empty-state">
              <i className="fas fa-box-open" style={{ fontSize: "2.5rem", color: "var(--color-muted)", marginBottom: "1rem" }} />
              <p className="muted">Aucun article dans cette catégorie pour le moment.</p>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((p) => (
                <ProductCard
                  key={p.id}
                  product={{ ...p, priceText: formatAr(p.price) }}
                  onAddToCart={addToCart}
                  onOpen={goDetail}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
