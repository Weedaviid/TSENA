"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "../../components/Navbar";
import { formatAr, useCartState, useViewedState, useAuth } from "../../lib/store";
import { supabase } from "../../lib/supabase";

function StarRating({ value, onChange, readOnly = false }) {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;

  return (
    <div className="rating-stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`star ${n <= display ? "filled" : ""} ${readOnly ? "" : "interactive"}`}
          onMouseEnter={readOnly ? undefined : () => setHovered(n)}
          onMouseLeave={readOnly ? undefined : () => setHovered(0)}
          onClick={readOnly ? undefined : () => onChange(n)}
        >
          <i className={n <= display ? "fas fa-star" : "far fa-star"} />
        </span>
      ))}
    </div>
  );
}

function ProductDetailContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { cartCount, addToCart } = useCartState();
  const { addViewed } = useViewedState();
  const { user, profile } = useAuth();

  // Params URL (fallback si pas de fetch DB)
  const productId = params.get("id");
  const titleParam  = params.get("title")  || "Produit";
  const priceParam  = params.get("price")  || "0";
  const sellerParam = params.get("seller") || "Vendeur";

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadingProduct, setLoadingProduct] = useState(true);

  const [userRating, setUserRating] = useState(0);
  const [comment, setComment]       = useState("");
  const [added, setAdded]           = useState(false);
  const [reviewSent, setReviewSent] = useState(false);
  const [reviewError, setReviewError] = useState("");

  // ── Charger le produit ───────────────────────────────────
  useEffect(() => {
    if (!productId) { setLoadingProduct(false); return; }
    supabase
      .from("products")
      .select("*, profiles(first_name, last_name)")
      .eq("id", productId)
      .single()
      .then(({ data }) => {
        setProduct(data ?? null);
        setLoadingProduct(false);
      });
    fetchReviews();
  }, [productId]);

  async function fetchReviews() {
    if (!productId) return;
    const { data } = await supabase
      .from("reviews")
      .select("*, profiles(first_name, last_name)")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });
    setReviews(data ?? []);
  }

  // ── Données affichées (DB si disponible, URL sinon) ──────
  const title  = product?.title ?? titleParam;
  const price  = product?.price ?? parseInt(priceParam, 10) || 0;
  const seller = product?.profiles
    ? `${product.profiles.first_name} ${product.profiles.last_name}`
    : sellerParam;
  const imageUrl = product?.image_url ?? null;
  const desc     = product?.description ?? null;

  // ── Consulté → localStorage ──────────────────────────────
  useEffect(() => {
    if (!loadingProduct) {
      addViewed({ id: productId || title, title, seller, price });
    }
  }, [loadingProduct]);

  const avgRating = reviews.length
    ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10
    : 0;

  const handleAddToCart = () => {
    addToCart({ id: productId || title, title, seller, price, priceText: formatAr(price), image_url: imageUrl });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleSubmitReview = async () => {
    setReviewError("");
    if (!user) { setReviewError("Connectez-vous pour laisser un avis."); return; }
    if (!userRating) return;
    if (!productId) { setReviewError("Impossible d'ajouter un avis pour ce produit."); return; }

    const { error } = await supabase.from("reviews").insert({
      product_id:  productId,
      reviewer_id: user.id,
      rating:      userRating,
      comment:     comment.trim() || null,
    });

    if (error) {
      if (error.code === "23505") setReviewError("Vous avez déjà laissé un avis pour ce produit.");
      else setReviewError(error.message);
      return;
    }

    setUserRating(0);
    setComment("");
    setReviewSent(true);
    setTimeout(() => setReviewSent(false), 2000);
    fetchReviews();
  };

  return (
    <>
      <Navbar cartCount={cartCount} />
      <main className="page">
        <div className="container">
          <button className="back-btn" onClick={() => router.back()}>
            <i className="fas fa-arrow-left" /> Retour
          </button>

          {loadingProduct ? (
            <div className="empty-state">
              <i className="fas fa-spinner fa-spin" />
            </div>
          ) : (
            <div className="glass product-detail-card">
              {/* Image */}
              <div className="product-media-large">
                {imageUrl ? (
                  <Image src={imageUrl} alt={title} fill style={{ objectFit: "cover", borderRadius: "16px" }} />
                ) : (
                  <i className="fas fa-image" />
                )}
              </div>

              <div className="product-detail-info">
                <div className="product-detail-header">
                  <h1 className="product-detail-title">{title}</h1>
                </div>

                <div className="product-meta">
                  <i className="fas fa-store" /> {seller}
                </div>

                {reviews.length > 0 && (
                  <div className="avg-rating">
                    <StarRating value={Math.round(avgRating)} readOnly />
                    <span className="avg-rating-num">{avgRating} / 5</span>
                    <span className="muted">({reviews.length} avis)</span>
                  </div>
                )}

                {desc && <p className="product-description">{desc}</p>}

                <div className="product-detail-price">{formatAr(price)}</div>

                <button
                  className={`btn ${added ? "btn-secondary" : "btn-primary"} btn-block`}
                  onClick={handleAddToCart}
                >
                  <i className={`fas ${added ? "fa-check" : "fa-cart-plus"}`} />
                  {added ? "Ajouté !" : "Ajouter au panier"}
                </button>
              </div>
            </div>
          )}

          {/* Avis clients */}
          <section className="section">
            <h2 className="section-title">Avis clients</h2>

            <div className="glass card-pad review-form">
              <p className="field-label">Votre note</p>
              <StarRating value={userRating} onChange={setUserRating} />
              <textarea
                className="field"
                placeholder="Laissez un commentaire (optionnel)…"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              {reviewError && <p className="field-hint error">{reviewError}</p>}
              {reviewSent  && <p className="field-hint success">Avis publié !</p>}
              {!user && (
                <p className="muted" style={{ fontSize: "0.85rem" }}>
                  <a href="/login" style={{ color: "var(--primary)" }}>Connectez-vous</a> pour laisser un avis.
                </p>
              )}
              <button
                className="btn btn-primary"
                onClick={handleSubmitReview}
                disabled={!userRating}
              >
                Publier mon avis
              </button>
            </div>

            {reviews.length === 0 ? (
              <p className="muted" style={{ marginTop: "1rem" }}>
                Aucun avis pour le moment. Soyez le premier !
              </p>
            ) : (
              <div className="reviews-list">
                {reviews.map((r) => {
                  const reviewerName = r.profiles
                    ? `${r.profiles.first_name} ${r.profiles.last_name}`
                    : "Anonyme";
                  return (
                    <div key={r.id} className="glass card-pad review-item">
                      <div className="review-header">
                        <strong>{reviewerName}</strong>
                        <StarRating value={r.rating} readOnly />
                      </div>
                      {r.comment && <p className="review-comment">{r.comment}</p>}
                      <span className="muted review-date">
                        {new Date(r.created_at).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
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

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="page"><div className="container">Chargement…</div></div>}>
      <ProductDetailContent />
    </Suspense>
  );
}


function StarRating({ value, onChange, readOnly = false }) {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;

  return (
    <div className="rating-stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`star ${n <= display ? "filled" : ""} ${readOnly ? "" : "interactive"}`}
          onMouseEnter={readOnly ? undefined : () => setHovered(n)}
          onMouseLeave={readOnly ? undefined : () => setHovered(0)}
          onClick={readOnly ? undefined : () => onChange(n)}
        >
          <i className={n <= display ? "fas fa-star" : "far fa-star"} />
        </span>
      ))}
    </div>
  );
}

function ProductDetailContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { cartCount, addToCart } = useCartState();
  const { addViewed } = useViewedState();

  const title    = params.get("title")  || "Produit sans nom";
  const priceRaw = params.get("price")  || "0";
  const seller   = params.get("seller") || "Vendeur inconnu";
  const badge    = params.get("badge")  || null;
  const id       = params.get("id")     || title;

  const price = parseInt(priceRaw.replace(/\s/g, "").replace("Ar", ""), 10) || 0;
  const productKey = id;

  const { reviews, addReview, avgRating } = useReviewsState(productKey);

  const [userRating, setUserRating] = useState(0);
  const [comment, setComment]       = useState("");
  const [added, setAdded]           = useState(false);

  const product = { id, title, seller, price, priceText: formatAr(price) };

  useEffect(() => {
    addViewed(product);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productKey]);

  const handleAddToCart = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleSubmitReview = () => {
    if (!userRating) return;
    addReview(userRating, comment.trim());
    setUserRating(0);
    setComment("");
  };

  return (
    <>
      <Navbar cartCount={cartCount} />
      <main className="page">
        <div className="container">
          <button className="back-btn" onClick={() => router.back()}>
            <i className="fas fa-arrow-left" /> Retour
          </button>

          {/* Product card */}
          <div className="glass product-detail-card">
            <div className="product-media-large">
              <i className="fas fa-image" />
            </div>

            <div className="product-detail-info">
              <div className="product-detail-header">
                <h1 className="product-detail-title">{title}</h1>
                {badge && <span className="badge badge-primary">{badge}</span>}
              </div>

              <div className="product-meta">
                <i className="fas fa-store" /> {seller}
              </div>

              {reviews.length > 0 && (
                <div className="avg-rating">
                  <StarRating value={Math.round(avgRating)} readOnly />
                  <span className="avg-rating-num">{avgRating} / 5</span>
                  <span className="muted">({reviews.length} avis)</span>
                </div>
              )}

              <div className="product-detail-price">{formatAr(price)}</div>

              <button
                className={`btn ${added ? "btn-secondary" : "btn-primary"} btn-block`}
                onClick={handleAddToCart}
              >
                <i className={`fas ${added ? "fa-check" : "fa-cart-plus"}`} />
                {added ? "Ajouté !" : "Ajouter au panier"}
              </button>
            </div>
          </div>

          {/* Reviews */}
          <section className="section">
            <h2 className="section-title">Avis clients</h2>

            <div className="glass card-pad review-form">
              <p className="field-label">Votre note</p>
              <StarRating value={userRating} onChange={setUserRating} />
              <textarea
                className="field"
                placeholder="Laissez un commentaire (optionnel)…"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button
                className="btn btn-primary"
                onClick={handleSubmitReview}
                disabled={!userRating}
              >
                Publier mon avis
              </button>
            </div>

            {reviews.length === 0 ? (
              <p className="muted" style={{ marginTop: "1rem" }}>
                Aucun avis pour le moment. Soyez le premier !
              </p>
            ) : (
              <div className="reviews-list">
                {reviews.map((r, i) => (
                  <div key={i} className="glass card-pad review-item">
                    <div className="review-header">
                      <strong>{r.author}</strong>
                      <StarRating value={r.rating} readOnly />
                    </div>
                    {r.comment && <p className="review-comment">{r.comment}</p>}
                    <span className="muted review-date">
                      {new Date(r.date).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="page"><div className="container">Chargement…</div></div>}>
      <ProductDetailContent />
    </Suspense>
  );
}
