"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import EmailLoginForm from "../../components/EmailLoginForm";
import EmailRegisterForm from "../../components/EmailRegisterForm";
import { useAuthSession } from "../../hooks/useAuthSession";
import { loginWithEmail, registerWithEmail, requestPasswordReset } from "../../services/emailAuthService";

function LoginPageContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { isAuthenticated, loading: authLoading } = useAuthSession();

  const redirectTo = params.get("redirect") || "/account";

  const [tab, setTab] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [authLoading, isAuthenticated, redirectTo, router]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await loginWithEmail({ email, password });
      router.replace(redirectTo);
    } catch (err) {
      setError(err.message || "Tsy tafiditra amin'ny mailaka.");
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();

    if (password !== passwordConfirm) {
      setError("Tsy mitovy ny tenimiafina roa.");
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      const authData = await registerWithEmail({ email, password });
      if (authData?.session) {
        setSuccess("Kaonty voaforona. Afaka miditra ianao izao.");
      } else {
        setSuccess("Kaonty voaforona. Jereo ny mailakao hanamarinana kaonty alohan'ny hidirana.");
      }
      setTab("login");
    } catch (err) {
      setError(err.message || "Tsy vita ny famoronana kaonty.");
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setSuccess("");

    try {
      const redirectUrl = typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;
      await requestPasswordReset(email, redirectUrl);
      setSuccess("Rohy fanavaozana tenimiafina nalefa. Jereo ny mailakao.");
    } catch (err) {
      setError(err.message || "Tsy afaka nandefa reset mail.");
    }
  };


  return (
    <main className="page page-centered">
      <div className="container container-sm">
        <div className="brand-logo">
          <Link href="/">
            <Image src="/logo.svg" alt="Tsena" width={140} height={38} priority />
          </Link>
        </div>

        <div className="glass card-pad login-card auth-card">
          <div className="tab-switcher">
            <button className={`tab-btn ${tab === "login" ? "active" : ""}`} onClick={() => { setTab("login"); setError(""); setSuccess(""); }}>
              Hiditra
            </button>
            <button className={`tab-btn ${tab === "register" ? "active" : ""}`} onClick={() => { setTab("register"); setError(""); setSuccess(""); }}>
              Hisoratra anarana
            </button>
          </div>

          {tab === "login" ? (
            <EmailLoginForm
              email={email}
              password={password}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onSubmit={handleLogin}
              onForgotPassword={handleForgotPassword}
              loading={busy}
              error={error}
            />
          ) : (
            <EmailRegisterForm
              email={email}
              password={password}
              passwordConfirm={passwordConfirm}
              onEmailChange={setEmail}
              onPasswordChange={setPassword}
              onPasswordConfirmChange={setPasswordConfirm}
              onSubmit={handleRegister}
              loading={busy}
              error={error}
              success={success}
            />
          )}

        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="page page-centered"><div className="container container-sm"><div className="glass card-pad empty-state"><i className="fas fa-spinner fa-spin" /><p>Mampiditra...</p></div></div></main>}>
      <LoginPageContent />
    </Suspense>
  );
}