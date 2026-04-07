"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import { CATEGORIES, useCartState } from "../../lib/store";

export default function CategoriesPage() {
  const router = useRouter();
  const { cartCount } = useCartState();

  const icons = {
    electronique: "fa-microchip",
    vetements: "fa-shirt",
    maison: "fa-house",
    sports: "fa-dumbbell",
    services: "fa-briefcase",
    tendances: "fa-fire",
  };

  return (
    <>
      <Navbar cartCount={cartCount} />
      <main className="page">
        <div className="container">
          <div className="page-header">
            <button className="back-btn" onClick={() => router.back()}>
              <i className="fas fa-arrow-left" /> Retour
            </button>
            <h1 className="page-title">Catégories</h1>
          </div>

          <div className="categories-grid">
            {CATEGORIES.map((cat) => (
              <Link key={cat.slug} href={`/${cat.slug}`} className="category-card glass">
                <div className="category-icon">
                  <i className={`fas ${icons[cat.slug] || "fa-tag"}`} />
                </div>
                <span className="category-name">{cat.name}</span>
                <i className="fas fa-chevron-right category-arrow" />
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
