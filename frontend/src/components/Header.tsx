import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";

export default function Header() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link to={token ? "/contatos" : "/login"} className="brand">
          <span className="brand-mark" aria-hidden="true" />
          Agenda
        </Link>

        <nav className="nav">
          {token ? (
            <>
              <NavLink to="/contatos" end className="nav-link">
                Contatos
              </NavLink>
              <NavLink to="/contatos/novo" className="nav-link">
                Novo
              </NavLink>
              <div className="user-chip" title={user?.email}>
                <Avatar name={user?.name ?? "?"} size="sm" />
                <span className="user-name">{user?.name ?? "Usuário"}</span>
              </div>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                Sair
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-link">
                Entrar
              </NavLink>
              <NavLink to="/cadastro" className="nav-link">
                Criar conta
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
