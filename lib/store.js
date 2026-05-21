"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabase";

// ─────────────────────────────────────────────
// Catégories (constantes UI — pas de données samples)
// ─────────────────────────────────────────────

export const CATEGORIES = [
  { slug: "electronique", name: "Elektronika",       icon: "fa-microchip" },
  { slug: "vetements",    name: "Fitafiana",         icon: "fa-shirt" },
  { slug: "maison",       name: "Enti-manana an-trano", icon: "fa-house" },
  { slug: "sports",       name: "Fanatanjahantena",  icon: "fa-dumbbell" },
  { slug: "services",     name: "Serivisy",          icon: "fa-briefcase" },
  { slug: "tendances",    name: "Malaza",            icon: "fa-fire" },
];

// ─────────────────────────────────────────────
// Formatters
// ─────────────────────────────────────────────

export function formatAr(num) {
  return new Intl.NumberFormat("fr-MG").format(num) + " Ar";
}

// Texte constant malgache
export const MESSAGES = {
  loading: "Mampiditra...",
  error: "Hadisoana",
  empty: "Tsy misy",
};

// ─────────────────────────────────────────────
// localStorage helpers (safe pour SSR)
// ─────────────────────────────────────────────

function lsGet(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function lsSet(key, value) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

const KEY_CART      = "tsena_cart";
const KEY_VIEWED    = "tsena_viewed";
const KEY_PURCHASES = "tsena_purchases";

// ─────────────────────────────────────────────
// Auth hook — session Supabase réelle
// ─────────────────────────────────────────────

export function useAuth() {
  const [user, setUser]       = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) fetchProfile(u.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) fetchProfile(u.id);
      else { setProfile(null); setLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId) {
    try {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      setProfile(data ?? null);
    } finally {
      setLoading(false);
    }
  }

  return { user, profile, loading };
}

// ─────────────────────────────────────────────
// Cart hook (localStorage)
// ─────────────────────────────────────────────

export function useCartState() {
  const [cart, setCartState] = useState([]);

  useEffect(() => {
    setCartState(lsGet(KEY_CART, []));
  }, []);

  const addToCart = useCallback((product) => {
    setCartState((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      const next = existing
        ? prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i))
        : [...prev, { ...product, qty: 1 }];
      lsSet(KEY_CART, next);
      return next;
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartState((prev) => {
      const next = prev.filter((i) => i.id !== productId);
      lsSet(KEY_CART, next);
      return next;
    });
  }, []);

  const updateQty = useCallback((productId, delta) => {
    setCartState((prev) => {
      const next = prev.map((i) =>
        i.id === productId ? { ...i, qty: Math.max(1, i.qty + delta) } : i
      );
      lsSet(KEY_CART, next);
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    lsSet(KEY_CART, []);
    setCartState([]);
  }, []);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return { cart, cartCount, cartTotal, addToCart, removeFromCart, updateQty, clearCart };
}

// ─────────────────────────────────────────────
// Viewed products hook (localStorage)
// ─────────────────────────────────────────────

export function useViewedState() {
  const [viewed, setViewed] = useState([]);

  useEffect(() => {
    setViewed(lsGet(KEY_VIEWED, []));
  }, []);

  const addViewed = useCallback((product) => {
    setViewed((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      const next = [product, ...filtered].slice(0, 20);
      lsSet(KEY_VIEWED, next);
      return next;
    });
  }, []);

  return { viewed, addViewed };
}

// ─────────────────────────────────────────────
// Purchases hook (localStorage — phase 2 : DB)
// ─────────────────────────────────────────────

export function usePurchasesState() {
  const [purchases, setPurchases] = useState([]);

  useEffect(() => {
    setPurchases(lsGet(KEY_PURCHASES, []));
  }, []);

  const addPurchases = useCallback((items) => {
    setPurchases((prev) => {
      const next = [...items.map((i) => ({ ...i, boughtAt: Date.now() })), ...prev];
      lsSet(KEY_PURCHASES, next);
      return next;
    });
  }, []);

  return { purchases, addPurchases };
}
