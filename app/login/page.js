"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signUp } from "../../lib/auth";

const CURRENT_YEAR = new Date().getFullYear();

export default function LoginPage() {
  const router = useRouter();

  const [tab, setTab]   = useState("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [email, setEmail]   = useState("");
  const [password, setPass] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [regEmail, setRegEmail]   = useState("");
  const [regPass, setRegPass]     = useState("");
  const [regPass2, setRegPass2]   = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [phone, setPhone]         = useState("");

  const handleLogin = async (ev) => {
    ev.preventDefault();
    setError("");
    if (!email.trim() || !password) { setError("Ampitoa ny isan-tanana rehetra."); return; }
    if (password.length < 6) { setError("Tenimiafina: manasa 6 karakatera kely indrindra."); return; }
    setBusy(true);
    try {
      await signIn({ email: email.trim(), password });
      router.push("/account");
    } catch (err) {
      setError(err.message || "Hadisoana hiditra.");
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (ev) => {
    ev.preventDefault();
    setError("");
    setSuccess("");

    if (!firstName.trim())  { setError("Ny anarana-madinidinika dia ilaina."); return; }
    if (!lastName.trim())   { setError("Ny anarana dia ilaina."); return; }
    if (!regEmail.trim())   { setError("Ny adiresy mailaka dia ilaina."); return; }
    if (regPass.length < 6) { setError("Tenimiafina: manasa 6 karakatera kely indrindra."); return; }
    if (regPass !== regPass2) { setError("Ny tenimiafina dia tsy mifanakaiky."); return; }
    if (!birthYear) { setError("Ny taona-teraka dia ilaina."); return; }
    
    const year = parseInt(birthYear, 10);
    if (year < 1920 || year > CURRENT_YEAR - 13) {
      setError("Ny taona-teraka dia tsy mety.");
      return;
    }
    
    if (phone && !/^\+?[0-9\s\-]{7,15}$/.test(phone)) {
      setError("Ny fanisana telefaonina dia tsy mety.");
      return;
    }

    setBusy(true);
    try {
      await signUp({
        email: regEmail.trim(),
        password: regPass,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthYear: year,
        phone: phone.trim() || null,
      });
      setSuccess("Natsangana ny kaonty! Avereno ny ianao mailaka.");
    } catch (err) {
      setError(err.message || "Hadisoana nandritra ny famokarana ny kaonty.");
    } finally {
      setBusy(false);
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

        <div className="glass card-pad login-card">
          <div className="tab-switcher">
            <button className={`tab-btn ${tab === "login" ? "active" : ""}`} onClick={() => { setTab("login"); setError(""); setSuccess(""); }}>
              Hiditra
            </button>
            <button className={`tab-btn ${tab === "register" ? "active" : ""}`} onClick={() => { setTab("register"); setError(""); setSuccess(""); }}>
              Fiharoharo
            </button>
          </div>

          {error && <div className="alert alert-error"><i className="fas fa-circle-exclamation" /> {error}</div>}
          {success && <div className="alert alert-success"><i className="fas fa-check" /> {success}</div>}

          {tab === "login" && (
            <form onSubmit={handleLogin} className="login-form" noValidate>
              <div className="field-group">
                <label className="field-label">Adiresy mailaka</label>
                <input className="field" type="email" placeholder="ianao@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="field-group">
                <label className="field-label">Tenimiafina</label>
                <input className="field" type="password" placeholder="........" value={password} onChange={(e) => setPass(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                {busy ? <><i className="fas fa-spinner fa-spin" /> Hiditra...</> : <><i className="fas fa-sign-in-alt" /> Hiditra</>}
              </button>
            </form>
          )}

          {tab === "register" && (
            <form onSubmit={handleRegister} className="login-form" noValidate>
              <div className="field-row">
                <div><label className="field-label">Anarana-madinidinika</label><input className="field" type="text" placeholder="Jean" value={firstName} onChange={(e) => setFirstName(e.target.value)} /></div>
                <div><label className="field-label">Anarana</label><input className="field" type="text" placeholder="Rakoto" value={lastName} onChange={(e) => setLastName(e.target.value)} /></div>
              </div>
              <div className="field-group">
                <label className="field-label">Adiresy mailaka</label>
                <input className="field" type="email" placeholder="ianao@example.com" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
              </div>
              <div className="field-row">
                <div><label className="field-label">Tenimiafina</label><input className="field" type="password" placeholder="........" value={regPass} onChange={(e) => setRegPass(e.target.value)} /></div>
                <div><label className="field-label">Famarifarina</label><input className="field" type="password" placeholder="........" value={regPass2} onChange={(e) => setRegPass2(e.target.value)} /></div>
              </div>
              <div className="field-row">
                <div><label className="field-label">Taona-teraka</label><input className="field" type="number" placeholder="1995" min="1920" max={CURRENT_YEAR - 13} value={birthYear} onChange={(e) => setBirthYear(e.target.value)} /></div>
                <div><label className="field-label">Telefaonina</label><input className="field" type="tel" placeholder="+261 34 00 000 00" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
                {busy ? <><i className="fas fa-spinner fa-spin" /> Mifohy...</> : <><i className="fas fa-user-plus" /> Lumikitra</>}
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}