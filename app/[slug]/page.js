"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import ProductCard from "../../components/ProductCard";
import { CATEGORIES, formatAr, useCartState } from "../../lib/store";
import { supabase } from "../../lib/supabase";

export default function CategoryPage({ params }) {
  const router = useRouter();
  const { cartCount, addToCart } = useCartState();

  const { slug } = use(params);
  const cat = CATEGORIES.find((item) => item.slug === slug);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!cat) {
      setLoading(false);
      return;
    }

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
  }, [cat, slug]);

  const goDetail = (product) => {
    const seller = product.profiles
      ? `${product.profiles.first_name} ${product.profiles.last_name}`
      : "Mpivarotra";

    const query = new URLSearchParams({
      id: String(product.id),
      title: product.title,
      seller,
      price: String(product.price),
    });

    router.push(`/product-detail?${query.toString()}`);
  };

  if (!cat) {
    return (
      <>
        <Navbar cartCount={cartCount} />
        <main className="page">
          <div className="container">
            <button className="back-btn" onClick={() => router.back()}>
              <i className="fas fa-arrow-left" /> Hiverina
            </button>
            <div className="glass card-pad empty-state">
              <p>Tsy hita io sokajy io.</p>
              <button className="btn btn-primary" onClick={() => router.push("/categories")}>
                Jereo ny sokajy rehetra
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
            <i className="fas fa-arrow-left" /> Hiverina
          </button>

          <div className="page-header">
            <h1 className="page-title">
              <i className={`fas ${cat.icon}`} style={{ marginRight: "0.5rem", color: "var(--color-primary)" }} />
              {cat.name}
            </h1>
            {!loading && <span className="muted">{products.length} entana</span>}
          </div>

          {loading && (
            <div className="empty-state">
              <i className="fas fa-spinner fa-spin" />
              <p>Mampiditra...</p>
            </div>
          )}

          {!loading && products.length === 0 && (
            <div className="glass card-pad empty-state">
              <i className="fas fa-box-open" style={{ fontSize: "2.5rem", color: "var(--color-muted)", marginBottom: "1rem" }} />
              <p className="muted">Tsy mbola misy entana ato amin'ity sokajy ity.</p>
              <button className="btn btn-primary" onClick={() => router.push("/sell")}>
                Hamoaka entana
              </button>
            </div>
          )}

          {!loading && products.length > 0 && (
            <div className="products-grid">
              {products.map((product) => {
                const seller = product.profiles
                  ? `${product.profiles.first_name} ${product.profiles.last_name}`
                  : "Mpivarotra";

                return (
                  <ProductCard
                    key={product.id}
                    product={{ ...product, priceText: formatAr(product.price), seller }}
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
