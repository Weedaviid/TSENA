import { supabase } from "../lib/supabase";

const MADAGASCAR_PHONE_REGEX = /^\+261\d{9}$/;

function normalizePhone(input) {
  const cleaned = (input ?? "").replace(/[\s()-]/g, "").trim();

  if (!cleaned) {
    throw new Error("Ampidiro ny laharana finday.");
  }

  if (cleaned.startsWith("+")) {
    if (!MADAGASCAR_PHONE_REGEX.test(cleaned)) {
      throw new Error("Ampiasao ny endrika +261XXXXXXXXX.");
    }
    return cleaned;
  }

  if (/^0\d{9}$/.test(cleaned)) {
    return `+261${cleaned.slice(1)}`;
  }

  throw new Error("Laharana Malagasy tsy manan-kery.");
}

async function ensureProfile(user, phone) {
  if (!user?.id) return;

  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (existing) return;

  const fallbackSuffix = (phone || user.phone || "0000").slice(-4);

  const { error } = await supabase.from("profiles").insert({
    id: user.id,
    first_name: "Mpampiasa",
    last_name: fallbackSuffix,
    phone: phone || user.phone || null,
    is_phone_verified: true,
  });

  if (error && error.code !== "23505") {
    throw error;
  }
}

export async function sendOTP(phone) {
  const normalizedPhone = normalizePhone(phone);

  const { data, error } = await supabase.auth.signInWithOtp({
    phone: normalizedPhone,
    options: {
      channel: "sms",
      shouldCreateUser: true,
    },
  });

  if (error) {
    throw new Error(error.message || "Tsy afaka nandefa OTP.");
  }

  return { ...data, phone: normalizedPhone };
}

export async function verifyOTP(phone, token) {
  const normalizedPhone = normalizePhone(phone);
  const normalizedToken = (token ?? "").trim();

  if (!/^\d{6}$/.test(normalizedToken)) {
    throw new Error("Ampidiro ny kaody 6 isa.");
  }

  const { data, error } = await supabase.auth.verifyOtp({
    phone: normalizedPhone,
    token: normalizedToken,
    type: "sms",
  });

  if (error) {
    if (/expired/i.test(error.message)) {
      throw new Error("Tapitra ny fotoanan'ilay kaody. Mangataha kaody vaovao.");
    }
    throw new Error(error.message || "Tsy marina ny kaody OTP.");
  }

  await ensureProfile(data.user, normalizedPhone);

  return data;
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    throw new Error(error.message || "Tsy voaray ny mombamomba ny mpampiasa.");
  }

  return data.user ?? null;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message || "Tsy tafavoaka ny kaonty.");
  }
}

export { normalizePhone };