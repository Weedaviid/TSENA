"use client";

export default function EmailRegisterForm({ email, password, passwordConfirm, onEmailChange, onPasswordChange, onPasswordConfirmChange, onSubmit, loading, error, success }) {
  return (
    <form onSubmit={onSubmit} className="login-form auth-stack" noValidate>
      <div className="auth-copy">
        <h1 className="auth-title">Hamorona kaonty</h1>
        <p className="auth-subtitle">Mamorona kaonty amin'ny mailaka sy tenimiafina.</p>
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
          autoComplete="new-password"
          placeholder="........"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
        />
      </div>

      <div className="field-group">
        <label className="field-label">Avereno ny tenimiafina</label>
        <input
          className="field"
          type="password"
          autoComplete="new-password"
          placeholder="........"
          value={passwordConfirm}
          onChange={(event) => onPasswordConfirmChange(event.target.value)}
        />
      </div>

      {error && <div className="alert alert-error"><i className="fas fa-circle-exclamation" /> {error}</div>}
      {success && <div className="alert alert-success"><i className="fas fa-check" /> {success}</div>}

      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading
          ? <><i className="fas fa-spinner fa-spin" /> Mamorona...</>
          : <><i className="fas fa-user-plus" /> Hamorona kaonty</>}
      </button>
    </form>
  );
}
