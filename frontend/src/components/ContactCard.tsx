import { Link } from "react-router-dom";
import type { Contact } from "../types";
import Avatar from "./Avatar";

interface ContactCardProps {
  contact: Contact;
  busy: boolean;
  onToggleFavorite: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
}

export default function ContactCard({ contact, busy, onToggleFavorite, onDelete }: ContactCardProps) {
  return (
    <article className={`contact${busy ? " is-busy" : ""}`}>
      <Avatar name={contact.name} />

      <div className="contact-main">
        <div className="contact-title">
          <h3>{contact.name}</h3>
          {contact.favorite && <span className="tag">Favorito</span>}
        </div>
        {contact.company && <p className="contact-company">{contact.company}</p>}
        {contact.notes && <p className="contact-notes">{contact.notes}</p>}
      </div>

      <div className="contact-info">
        <a href={`tel:${contact.phone.replace(/\D/g, "")}`}>{contact.phone}</a>
        {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
      </div>

      <div className="contact-actions">
        <button
          type="button"
          className={`icon-btn star${contact.favorite ? " active" : ""}`}
          onClick={() => onToggleFavorite(contact)}
          disabled={busy}
          aria-label={contact.favorite ? "Remover dos favoritos" : "Marcar como favorito"}
          title={contact.favorite ? "Remover dos favoritos" : "Marcar como favorito"}
        >
          {contact.favorite ? "★" : "☆"}
        </button>
        <Link to={`/contatos/${contact.id}/editar`} className="btn btn-light btn-sm">
          Editar
        </Link>
        <button
          type="button"
          className="btn btn-danger-light btn-sm"
          onClick={() => onDelete(contact)}
          disabled={busy}
        >
          {busy ? "Aguarde..." : "Excluir"}
        </button>
      </div>
    </article>
  );
}
