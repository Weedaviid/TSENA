import { supabase } from "./supabase";

/**
 * Inscription : crée un compte Auth + un profil dans la table `profiles`.
 */
export async function signUp({ email, password, firstName, lastName, birthYear, phone }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { first_name: firstName, last_name: lastName },
    },
  });
  if (error) throw error;

  if (data.user) {
    const { error: profileError } = await supabase.from("profiles").insert({
      id: data.user.id,
      first_name: firstName,
      last_name: lastName,
      birth_year: birthYear ? parseInt(birthYear, 10) : null,
      phone: phone || null,
    });
    if (profileError) throw profileError;
  }

  return data;
}

/**
 * Connexion avec email + mot de passe.
 */
export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

/**
 * Déconnexion.
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Récupère le profil étendu depuis la table `profiles`.
 */
export async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data;
}
