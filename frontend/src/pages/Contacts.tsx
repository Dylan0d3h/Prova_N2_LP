import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import { contactService } from "../services/contactService";
import type { Contact } from "../types";
import { firstLetter, normalize } from "../utils/format";
import Alert from "../components/Alert";
import ContactCard from "../components/ContactCard";
import Loading from "../components/Loading";

type Filter = "all" | "favorites";

export default function Contacts() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(() => (location.state as { message?: string } | null)?.message ?? "");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setContacts(await contactService.list());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  useEffect(() => {
    if (location.state) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  async function handleToggleFavorite(contact: Contact) {
    setBusyId(contact.id);
    setError("");
    setSuccess("");
    try {
      const updated = await contactService.toggleFavorite(contact.id);
      setContacts((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      setSuccess(
        updated.favorite
          ? `${updated.name} foi adicionado aos favoritos.`
          : `${updated.name} saiu dos favoritos.`,
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(contact: Contact) {
    if (!confirm(`Excluir ${contact.name} da sua agenda? Essa ação não pode ser desfeita.`)) return;

    setBusyId(contact.id);
    setError("");
    setSuccess("");
    try {
      const { message } = await contactService.remove(contact.id);
      setContacts((prev) => prev.filter((c) => c.id !== contact.id));
      setSuccess(message);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  const favoritesCount = contacts.filter((c) => c.favorite).length;

  const groups = useMemo(() => {
    const term = normalize(search.trim());
    const digits = term.replace(/\D/g, "");
    const visible = contacts
      .filter((c) => filter === "all" || c.favorite)
      .filter((c) => {
        if (!term) return true;
        const haystack = normalize([c.name, c.phone, c.email ?? "", c.company ?? ""].join(" "));
        return haystack.includes(term) || (digits.length > 0 && c.phone.replace(/\D/g, "").includes(digits));
      })
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" }));

    const map = new Map<string, Contact[]>();
    for (const contact of visible) {
      const letter = firstLetter(contact.name);
      map.set(letter, [...(map.get(letter) ?? []), contact]);
    }
    return [...map.entries()];
  }, [contacts, search, filter]);

  const firstName = user?.name.split(" ")[0];

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Contatos</h1>
          <p className="muted">
            {firstName ? `${firstName}, você` : "Você"} tem {contacts.length}{" "}
            {contacts.length === 1 ? "contato salvo" : "contatos salvos"}
            {favoritesCount > 0 && ` · ${favoritesCount} ${favoritesCount === 1 ? "favorito" : "favoritos"}`}
          </p>
        </div>
        <Link to="/contatos/novo" className="btn btn-primary">
          + Novo contato
        </Link>
      </div>

      {success && (
        <Alert type="success" onClose={() => setSuccess("")}>
          {success}
        </Alert>
      )}
      {error && !loading && contacts.length > 0 && (
        <Alert type="error" onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Loading text="Carregando seus contatos..." />
      ) : error && contacts.length === 0 ? (
        <div className="empty">
          <Alert type="error">{error}</Alert>
          <button type="button" className="btn btn-light" onClick={loadContacts}>
            Tentar novamente
          </button>
        </div>
      ) : contacts.length === 0 ? (
        <div className="empty">
          <h2>Sua agenda está vazia</h2>
          <p className="muted">Comece adicionando as pessoas com quem você mais fala.</p>
          <Link to="/contatos/novo" className="btn btn-primary">
            Adicionar primeiro contato
          </Link>
        </div>
      ) : (
        <>
          <div className="toolbar">
            <input
              type="search"
              className="search"
              placeholder="Buscar por nome, telefone, e-mail ou empresa"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar contatos"
            />
            <div className="segmented" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={filter === "all"}
                className={filter === "all" ? "active" : ""}
                onClick={() => setFilter("all")}
              >
                Todos
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === "favorites"}
                className={filter === "favorites" ? "active" : ""}
                onClick={() => setFilter("favorites")}
              >
                Favoritos
              </button>
            </div>
          </div>

          {groups.length === 0 ? (
            <p className="empty-inline muted">
              {filter === "favorites" && !search
                ? "Você ainda não marcou nenhum favorito."
                : "Nenhum contato encontrado para essa busca."}
            </p>
          ) : (
            groups.map(([letter, items]) => (
              <div key={letter} className="group">
                <h2 className="group-letter">{letter}</h2>
                <div className="contact-list">
                  {items.map((contact) => (
                    <ContactCard
                      key={contact.id}
                      contact={contact}
                      busy={busyId === contact.id}
                      onToggleFavorite={handleToggleFavorite}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </>
      )}
    </section>
  );
}
