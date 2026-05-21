"use client";

export default function LoginForm({ phone, onPhoneChange, onSubmit, loading, error }) {
  return (
    <form onSubmit={onSubmit} className="login-form auth-stack" noValidate>
      <div className="auth-copy">
        <h1 className="auth-title">Hiditra amin'ny OTP</h1>
        <p className="auth-subtitle">Ampidiro ny laharana findainao Malagasy. Handefa kaody SMS 6 isa izahay.</p>
      </div>

      <div className="field-group">
        <label className="field-label">Laharana finday</label>
        <input
          className="field"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="034 12 345 67 na +261341234567"
          value={phone}
          onChange={(event) => onPhoneChange(event.target.value)}
        />
        <span className="field-hint">Endrika ekena: 03X XX XXX XX na +261XXXXXXXXX</span>
      </div>

      {error && <div className="alert alert-error"><i className="fas fa-circle-exclamation" /> {error}</div>}

      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading
          ? <><i className="fas fa-spinner fa-spin" /> Mandefa kaody...</>
          : <><i className="fas fa-paper-plane" /> Alefa ny OTP</>}
      </button>
    </form>
  );
}