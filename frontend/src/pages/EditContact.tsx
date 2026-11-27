import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getErrorMessage } from "../services/api";
import { contactService } from "../services/contactService";
import type { Contact, ContactInput } from "../types";
import Alert from "../components/Alert";
import Avatar from "../components/Avatar";
import ContactForm from "../components/ContactForm";
import Loading from "../components/Loading";

export default function EditContact() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [contact, setContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    contactService
      .get(Number(id))
      .then(setContact)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleUpdate(values: ContactInput) {
    if (!contact) return;
    const updated = await contactService.update(contact.id, values);
    navigate("/contatos", { state: { message: `As informações de ${updated.name} foram atualizadas.` } });
  }

  if (loading) {
    return <Loading text="Carregando contato..." />;
  }

  if (error || !contact) {
    return (
      <section className="narrow empty">
        <Alert type="error">{error || "Contato não encontrado."}</Alert>
        <Link to="/contatos" className="btn btn-light">
          Voltar para a agenda
        </Link>
      </section>
    );
  }

  return (
    <section className="narrow">
      <div className="page-head">
        <div className="page-head-person">
          <Avatar name={contact.name} />
          <div>
            <h1>Editar contato</h1>
            <p className="muted">{contact.name}</p>
          </div>
        </div>
      </div>
      <ContactForm
        submitLabel="Salvar alterações"
        onSubmit={handleUpdate}
        initialValues={{
          name: contact.name,
          phone: contact.phone,
          email: contact.email ?? "",
          company: contact.company ?? "",
          notes: contact.notes ?? "",
          favorite: contact.favorite,
        }}
      />
    </section>
  );
}
