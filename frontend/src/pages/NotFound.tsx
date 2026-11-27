import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="narrow empty">
      <h1>Página não encontrada</h1>
      <p className="muted">O endereço acessado não existe.</p>
      <Link to="/" className="btn btn-light">
        Ir para o início
      </Link>
    </section>
  );
}
