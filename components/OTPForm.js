"use client";

export default function OTPForm({ phone, token, onTokenChange, onSubmit, onBack, onResend, loading, error, success }) {
  return (
    <form onSubmit={onSubmit} className="login-form auth-stack" noValidate>
      <div className="auth-copy">
        <h1 className="auth-title">Ampidiro ny kaody</h1>
        <p className="auth-subtitle">Nandefa kaody 6 isa tany amin'ny <strong>{phone}</strong> izahay.</p>
      </div>

      <div className="field-group">
        <label className="field-label">Kaody OTP</label>
        <input
          className="field otp-field"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="000000"
          maxLength={6}
          value={token}
          onChange={(event) => onTokenChange(event.target.value.replace(/\D/g, "").slice(0, 6))}
        />
        <span className="field-hint">Manan-kery vetivety ilay kaody. Raha tapitra dia mangataha indray.</span>
      </div>

      {error && <div className="alert alert-error"><i className="fas fa-circle-exclamation" /> {error}</div>}
      {success && <div className="alert alert-success"><i className="fas fa-check" /> {success}</div>}

      <button type="submit" className="btn btn-primary btn-block" disabled={loading || token.length !== 6}>
        {loading
          ? <><i className="fas fa-spinner fa-spin" /> Manamarina...</>
          : <><i className="fas fa-shield-check" /> Hamarino ny kaody</>}
      </button>

      <div className="auth-actions">
        <button type="button" className="btn btn-secondary" onClick={onBack} disabled={loading}>
          Hiverina
        </button>
        <button type="button" className="btn btn-secondary" onClick={onResend} disabled={loading}>
          Alefa indray
        </button>
      </div>
    </form>
  );
}