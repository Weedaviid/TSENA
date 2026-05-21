"use client";

export default function EmailLoginForm({ email, password, onEmailChange, onPasswordChange, onSubmit, onForgotPassword, loading, error }) {
  return (
    <form onSubmit={onSubmit} className="login-form auth-stack" noValidate>
      <div className="auth-copy">
        <h1 className="auth-title">Hiditra amin'ny mailaka</h1>
        <p className="auth-subtitle">Ampidiro ny adiresy mailakao sy ny tenimiafinao.</p>
      </div>

      <div className="field-group">
        <label className="field-label">Mailaka</label>
        <input
          className="field"
          type="email"
          autoComplete="email"
          placeholder="ianao@example.com"
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
        />
      </div>

      <div className="field-group">
        <label className="field-label">Tenimiafina</label>
        <input
          className="field"
          type="password"
          autoComplete="current-password"
          placeholder="........"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
        />
      </div>

      {error && <div className="alert alert-error"><i className="fas fa-circle-exclamation" /> {error}</div>}

      <button type="button" className="btn btn-ghost btn-sm" onClick={onForgotPassword} disabled={loading}>
        Hadino ny tenimiafina
      </button>

      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading
          ? <><i className="fas fa-spinner fa-spin" /> Miditra...</>
          : <><i className="fas fa-right-to-bracket" /> Hiditra</>}
      </button>
    </form>
  );
}
