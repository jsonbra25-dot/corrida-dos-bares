import React, { useState } from "react";
import { Beer, Lock, Mail, Loader2, AlertCircle } from "lucide-react";
import { supabase } from "./supabaseClient";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(
        error.message === "Invalid login credentials"
          ? "E-mail ou senha incorretos."
          : error.message
      );
    }
    setLoading(false);
  }

  return (
    <div className="login-page">
      <div className="bg-dots" aria-hidden="true" />

      <div className="login-card">
        <div className="login-logo">
          <Beer size={32} strokeWidth={2.5} />
          <div className="logo-text">
            <span className="logo-line1">CORRIDA</span>
            <span className="logo-line2">DOS BARES</span>
          </div>
        </div>
        <p className="login-sub">Acesso da organização — Carolina, MA</p>

        <form onSubmit={handleSubmit} className="login-form">
          {error && (
            <div className="error-banner">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <label className="field">
            <span>E-mail</span>
            <div className="input-icon">
              <Mail size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="organizador@email.com"
                autoFocus
                required
              />
            </div>
          </label>

          <label className="field">
            <span>Senha</span>
            <div className="input-icon">
              <Lock size={18} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </label>

          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? <Loader2 size={18} className="spin" /> : "Entrar"}
          </button>
        </form>

        <p className="login-hint">
          Acesso restrito à equipe organizadora. Para criar um usuário, peça ao
          administrador do sistema.
        </p>
      </div>
    </div>
  );
}
