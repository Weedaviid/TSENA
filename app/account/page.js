"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import { formatAr, useCartState, useViewedState, usePurchasesState, useAuth } from "../../lib/store";
import { supabase } from "../../lib/supabase";
import { signOut } from "../../lib/auth";

function StatCard({ icon, label, value }) {
  return (
    <div className="glass stat-card">
      <i className={`fas ${icon} stat-icon`} />
      <div className="stat-value">{value}</div>
      <div className="stat-label muted">{label}</div>
    </div>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const { cartCount } = useCartState();
  const { viewed } = useViewedState();
  const { purchases } = usePurchasesState();
  const { user, profile, loading: authLoading } = useAuth();

  const [listings, setListings] = useState([]);

  useEffect(() => {
    if (user) {
      supabase
        .from("products")
        .select("id, title, price, is_sold")
        .eq("seller_id", user.id)
        .order("created_at", { ascending: false })
        .then(({ data }) => setListings(data ?? []));
    }
  }, [user]);

  const soldListings   = listings.filter((l) => l.is_sold);
  const activeListings = listings.filter((l) => !l.is_sold);

  const handleLogout = async () => {
    try { await signOut(); } catch {}
    router.push("/login");
  };

  const displayName = profile
    ? `${profile.first_name} ${profile.last_name}`
    : user?.email ?? "Mpampiasa";

  if (!authLoading && !user) {
    return (
      <>
        <Navbar cartCount={cartCount} />
        <main className="page page-centered">
          <div className="container container-sm">
            <div className="glass card-pad" style={{ textAlign: "center" }}>
              <i className="fas fa-user-circle" style={{ fontSize: "3rem", color: "var(--primary)", marginBottom: "1rem", display: "block" }} />
              <h2>Ny kaontiko</h2>
              <p className="muted">Hidira mba hahazoana fianakaviana ao.</p>
              <button className="btn btn-primary" onClick={() => router.push("/login")}>
                Hiditra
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

          <div className="glass card-pad account-header">
            <div className="avatar" style={{ width: "80px", height: "80px", borderRadius: "50%", backgroundColor: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "2rem" }}>
              <i className="fas fa-user" />
            </div>
            <div className="account-info">
              <h1>{displayName}</h1>
              <p className="muted">{user?.email}</p>
            </div>
            <button className="btn btn-danger" onClick={handleLogout}>
              <i className="fas fa-sign-out-alt" /> Hiala
            </button>
          </div>

          <div className="stats-grid">
            <StatCard icon="fa-shopping-bag" label="Nividy" value={purchases.length} />
            <StatCard icon="fa-history" label="Nitsikita" value={viewed.length} />
            <StatCard icon="fa-chart-line" label="Fipanondro" value={activeListings.length} />
            <StatCard icon="fa-check-circle" label="Nivaro" value={soldListings.length} />
          </div>

          <section className="section">
            <h2 className="section-title">Haingana-mariky</h2>
            <div className="quick-actions">
              <button className="quick-action" onClick={() => router.push("/sell")}>
                <i className="fas fa-tag" />
                <span>Mamoaka fipanondroana</span>
              </button>
              <button className="quick-action" onClick={() => router.push("/cart")}>
                <i className="fas fa-cart-shopping" />
                <span>Loto ({cartCount})</span>
              </button>
              <button className="quick-action" onClick={() => router.push("/categories")}>
                <i className="fas fa-th" />
                <span>Karapìsa</span>
              </button>
            </div>
          </section>

          {viewed.length > 0 && (
            <section className="section">
              <h2 className="section-title">Nitsikita ningalim</h2>
              <div className="items-list">
                {viewed.slice(0, 5).map((p) => (
                  <div key={p.id} className="glass card-pad item-row">
                    <strong>{p.title}</strong>
                    <span className="muted">{formatAr(p.price)}</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => router.push(`/product-detail?id=${p.id}`)}>
                      Jereo
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {purchases.length > 0 && (
            <section className="section">
              <h2 className="section-title">Nividy</h2>
              <div className="items-list">
                {purchases.slice(0, 5).map((p) => (
                  <div key={p.id} className="glass card-pad item-row">
                    <strong>{p.title}</strong>
                    <span className="muted">{formatAr(p.price)}</span>
                    <span className="status-badge">Vita</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </>
  );
}