import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import { authService } from "../services/authService";
import Alert from "../components/Alert";
import Field from "../components/Field";

interface LoginState {
  from?: string;
  message?: string;
  email?: string;
}

export default function Login() {
  const location = useLocation();
  const state = (location.state ?? {}) as LoginState;

  const [email, setEmail] = useState(state.email ?? "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await authService.login(email, password);
      login(token, user);
      navigate(state.from ?? "/contatos", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <section className="auth">
      <div className="auth-intro">
        <h1>Bem-vindo de volta</h1>
        <p>Entre para acessar seus contatos.</p>
      </div>

      <form className="panel form" onSubmit={handleSubmit} noValidate>
        {state.message && !error && <Alert type="success">{state.message}</Alert>}
        {state.from && !state.message && !error && (
          <Alert type="info">Faça login para acessar essa página.</Alert>
        )}
        {error && <Alert type="error">{error}</Alert>}

        <Field label="E-mail" htmlFor="email">
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
            autoComplete="email"
          />
        </Field>

        <Field label="Senha" htmlFor="password">
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Sua senha"
            autoComplete="current-password"
          />
        </Field>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <p className="auth-footer">
        Ainda não tem conta? <Link to="/cadastro">Crie uma agora</Link>
      </p>
    </section>
  );
}
