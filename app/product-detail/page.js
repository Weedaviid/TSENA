"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "../../components/Navbar";
import { formatAr, useCartState, useViewedState } from "../../lib/store";
import { supabase } from "../../lib/supabase";
import { useAuthSession } from "../../hooks/useAuthSession";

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
  const { user } = useAuthSession();

  const productId = params.get("id");
  const titleParam = params.get("title") || "Entana";
  const priceParam = params.get("price") || "0";
  const sellerParam = params.get("seller") || "Mpivarotra";

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [userRating, setUserRating] = useState(0);
  const [comment, setComment] = useState("");
  const [added, setAdded] = useState(false);
  const [reviewSent, setReviewSent] = useState(false);
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    if (!productId) {
      setLoadingProduct(false);
      return;
    }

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

  const title = product?.title ?? titleParam;
  const price = product?.price ?? (parseInt(priceParam, 10) || 0);
  const seller = product?.profiles
    ? `${product.profiles.first_name} ${product.profiles.last_name}`
    : sellerParam;
  const imageUrl = product?.image_url ?? null;
  const description = product?.description ?? null;

  useEffect(() => {
    if (!loadingProduct) {
      addViewed({ id: productId || title, title, seller, price });
    }
  }, [addViewed, loadingProduct, price, productId, seller, title]);

  const avgRating = reviews.length
    ? Math.round((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length) * 10) / 10
    : 0;

  const handleAddToCart = () => {
    addToCart({
      id: productId || title,
      title,
      seller,
      price,
      priceText: formatAr(price),
      image_url: imageUrl,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleSubmitReview = async () => {
    setReviewError("");

    if (!user) {
      setReviewError("Mila miditra vao afaka mamela hevitra.");
      return;
    }

    if (!userRating) return;

    if (!productId) {
      setReviewError("Tsy afaka mandefa hevitra ho an'ity entana ity.");
      return;
    }

    const { error } = await supabase.from("reviews").insert({
      product_id: productId,
      reviewer_id: user.id,
      rating: userRating,
      comment: comment.trim() || null,
    });

    if (error) {
      if (error.code === "23505") setReviewError("Efa nandefa hevitra momba ity entana ity ianao.");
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
            <i className="fas fa-arrow-left" /> Hiverina
          </button>

          {loadingProduct ? (
            <div className="empty-state">
              <i className="fas fa-spinner fa-spin" />
            </div>
          ) : (
            <div className="glass product-detail-card">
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
                    <span className="muted">({reviews.length} hevitra)</span>
                  </div>
                )}

                {description && <p className="product-description">{description}</p>}

                <div className="product-detail-price">{formatAr(price)}</div>

                <button className={`btn ${added ? "btn-secondary" : "btn-primary"} btn-block`} onClick={handleAddToCart}>
                  <i className={`fas ${added ? "fa-check" : "fa-cart-plus"}`} />
                  {added ? "Tafiditra!" : "Ampidiro anaty harona"}
                </button>
              </div>
            </div>
          )}

          <section className="section">
            <h2 className="section-title">Hevitry ny mpividy</h2>

            <div className="glass card-pad review-form">
              <p className="field-label">Naoty omenao</p>
              <StarRating value={userRating} onChange={setUserRating} />
              <textarea
                className="field"
                placeholder="Mametraha hevitra raha tianao..."
                rows={3}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
              />
              {reviewError && <p className="field-hint error">{reviewError}</p>}
              {reviewSent && <p className="field-hint success">Voaray ny hevitrao!</p>}
              {!user && (
                <p className="muted" style={{ fontSize: "0.85rem" }}>
                  <a href="/login" style={{ color: "var(--primary)" }}>Midira</a> vao afaka mamela hevitra.
                </p>
              )}
              <button className="btn btn-primary" onClick={handleSubmitReview} disabled={!userRating}>
                Alefa ny hevitra
              </button>
            </div>

            {reviews.length === 0 ? (
              <p className="muted" style={{ marginTop: "1rem" }}>
                Tsy mbola misy hevitra. Ianao no afaka manomboka.
              </p>
            ) : (
              <div className="reviews-list">
                {reviews.map((review) => {
                  const reviewerName = review.profiles
                    ? `${review.profiles.first_name} ${review.profiles.last_name}`
                    : "Tsy fantatra";

                  return (
                    <div key={review.id} className="glass card-pad review-item">
                      <div className="review-header">
                        <strong>{reviewerName}</strong>
                        <StarRating value={review.rating} readOnly />
                      </div>
                      {review.comment && <p className="review-comment">{review.comment}</p>}
                      <span className="muted review-date">
                        {new Date(review.created_at).toLocaleDateString("fr-FR")}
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
    <Suspense fallback={<div className="page"><div className="container">Mampiditra...</div></div>}>
      <ProductDetailContent />
    </Suspense>
  );
}
