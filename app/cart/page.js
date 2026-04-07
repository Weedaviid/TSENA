"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../../components/Navbar";
import { formatAr, useCartState, usePurchasesState } from "../../lib/store";

export default function CartPage() {
  const router = useRouter();
  const { cart, cartCount, cartTotal, addToCart, removeFromCart, updateQty, clearCart } = useCartState();
  const { addPurchases } = usePurchasesState();

  const [checkedOut, setCheckedOut] = useState(false);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    addPurchases(cart);
    clearCart();
    setCheckedOut(true);
  };

  return (
    <>
      <Navbar cartCount={cartCount} />
      <main className="page">
        <div className="container">
          <button className="back-btn" onClick={() => router.back()}>
            <i className="fas fa-arrow-left" /> Retour
          </button>

          <h1 className="page-title">Mon panier</h1>

          {checkedOut ? (
            <div className="glass card-pad checkout-success">
              <i className="fas fa-check-circle" style={{ fontSize: "2.5rem", color: "var(--color-primary)", marginBottom: "1rem" }} />
              <h2>Commande confirmée !</h2>
              <p className="muted">Merci pour votre achat. Vos articles sont en cours de préparation.</p>
              <button className="btn btn-primary" onClick={() => router.push("/")}>
                Continuer mes achats
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="glass card-pad empty-state">
              <i className="fas fa-cart-shopping" style={{ fontSize: "2.5rem", color: "var(--color-muted)", marginBottom: "1rem" }} />
              <p className="muted">Votre panier est vide.</p>
              <button className="btn btn-primary" onClick={() => router.push("/categories")}>
                Parcourir les produits
              </button>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cart.map((item) => (
                  <div key={item.id} className="glass card-pad cart-item">
                    <div className="cart-item-media">
                      <i className="fas fa-image" />
                    </div>
                    <div className="cart-item-info">
                      <div className="cart-item-title">{item.title}</div>
                      <div className="cart-item-seller muted">{item.seller}</div>
                      <div className="cart-item-price">{formatAr(item.price)}</div>
                    </div>
                    <div className="cart-item-controls">
                      <button className="qty-btn" onClick={() => updateQty(item.id, -1)} disabled={item.qty <= 1}>
                        <i className="fas fa-minus" />
                      </button>
                      <span className="qty-value">{item.qty}</span>
                      <button className="qty-btn" onClick={() => updateQty(item.id, 1)}>
                        <i className="fas fa-plus" />
                      </button>
                      <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                        <i className="fas fa-trash" />
                      </button>
                    </div>
                    <div className="cart-item-subtotal">
                      {formatAr(item.price * item.qty)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="glass card-pad cart-summary">
                <div className="cart-summary-row">
                  <span>{cartCount} article{cartCount > 1 ? "s" : ""}</span>
                  <strong>{formatAr(cartTotal)}</strong>
                </div>
                <div className="cart-summary-row muted" style={{ fontSize: "0.85rem" }}>
                  <span>Livraison</span>
                  <span>À calculer</span>
                </div>
                <hr className="divider" />
                <div className="cart-summary-row total-row">
                  <strong>Total</strong>
                  <strong className="total-price">{formatAr(cartTotal)}</strong>
                </div>
                <button className="btn btn-primary btn-block" onClick={handleCheckout}>
                  <i className="fas fa-lock" /> Valider la commande
                </button>
                <button className="btn btn-ghost btn-block" onClick={clearCart}>
                  Vider le panier
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}
