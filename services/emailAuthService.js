import { supabase } from "../lib/supabase";

function isMissingProfilesTable(error) {
  const message = (error?.message || "").toLowerCase();
  return message.includes("could not find the table") && message.includes("profiles");
}

function isProfilesAccessRestricted(error) {
  const message = (error?.message || "").toLowerCase();
  const code = error?.code || "";
  return (
    code === "42501" ||
    message.includes("row-level security") ||
    message.includes("permission denied")
  );
}

function shouldSkipProfileSync(error) {
  return isMissingProfilesTable(error) || isProfilesAccessRestricted(error);
}

function normalizeEmail(email) {
  const cleaned = (email ?? "").trim().toLowerCase();
  if (!cleaned) throw new Error("Ampidiro ny adiresy mailaka.");
  return cleaned;
}

function mapAuthError(error, fallbackMessage) {
  const raw = error?.message || "";
  const message = raw.toLowerCase();

  if (message.includes("invalid login credentials")) {
    return "Mailaka na tenimiafina diso. Raha hadino ny tenimiafina dia tsindrio \"Hadino ny tenimiafina\".";
  }
  if (message.includes("email not confirmed")) {
    return "Tsy mbola voamarina ny mailakao. Jereo ny inbox-nao dia hamafiso aloha.";
  }
  if (message.includes("user already registered")) {
    return "Efa misy kaonty amin'ity mailaka ity. Mampiasà fidirana na avereno ny tenimiafina.";
  }
  if (message.includes("rate limit")) {
    return "Betsaka loatra ny andrana. Miandrasa kely dia andramo indray.";
  }

  return raw || fallbackMessage;
}

async function ensureProfile(user) {
  if (!user?.id) return;

  const { data: existing, error: selectError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (selectError) {
    if (shouldSkipProfileSync(selectError)) {
      return;
    }
    throw selectError;
  }

  if (existing) return;

  const emailName = (user.email || "mpampiasa").split("@")[0];

  const { error } = await supabase.from("profiles").insert({
    id: user.id,
    first_name: "Mpampiasa",
    last_name: emailName.slice(0, 30),
    phone: null,
    is_phone_verified: false,
  });

  if (error && shouldSkipProfileSync(error)) {
    return;
  }

  if (error && error.code !== "23505") {
    throw error;
  }
}

export async function registerWithEmail({ email, password }) {
  const cleanEmail = normalizeEmail(email);

  if (!password || password.length < 6) {
    throw new Error("Ny tenimiafina dia tsy maintsy manana 6 litera farafahakeliny.");
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
  });

  if (error) throw new Error(mapAuthError(error, "Tsy vita ny famoronana kaonty."));

  if (data.user) {
    await ensureProfile(data.user);
  }

  return data;
}

export async function loginWithEmail({ email, password }) {
  const cleanEmail = normalizeEmail(email);

  if (!password) {
    throw new Error("Ampidiro ny tenimiafina.");
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error) throw new Error(mapAuthError(error, "Tsy tafiditra."));

  if (data.user) {
    await ensureProfile(data.user);
  }

  return data;
}

export async function getCurrentEmailUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error(error.message || "Tsy voaray ny mpampiasa.");
  return data.user ?? null;
}

export async function requestPasswordReset(email, redirectTo) {
  const cleanEmail = normalizeEmail(email);
  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo,
  });
  if (error) throw new Error(mapAuthError(error, "Tsy afaka nandefa reset mail."));
}

export async function logoutEmail() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message || "Tsy tafavoaka.");
}
