import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../services/api";
import { authService } from "../services/authService";
import Alert from "../components/Alert";
import Field from "../components/Field";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await authService.register(name, email, password);
      navigate("/login", {
        state: { message: `Conta criada, ${user.name.split(" ")[0]}! Agora é só entrar.`, email: user.email },
      });
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <section className="auth">
      <div className="auth-intro">
        <h1>Crie sua conta</h1>
        <p>Organize seus contatos em um só lugar.</p>
      </div>

      <form className="panel form" onSubmit={handleSubmit} noValidate>
        {error && <Alert type="error">{error}</Alert>}

        <Field label="Nome" htmlFor="name">
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Como devemos te chamar?"
            autoComplete="name"
            maxLength={60}
          />
        </Field>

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

        <Field label="Senha" htmlFor="password" hint="Mínimo de 6 caracteres.">
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Crie uma senha"
            autoComplete="new-password"
          />
        </Field>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      <p className="auth-footer">
        Já tem conta? <Link to="/login">Entrar</Link>
      </p>
    </section>
  );
}
