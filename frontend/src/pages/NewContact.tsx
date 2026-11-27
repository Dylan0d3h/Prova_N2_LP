import { useNavigate } from "react-router-dom";
import { contactService } from "../services/contactService";
import type { ContactInput } from "../types";
import ContactForm from "../components/ContactForm";

export default function NewContact() {
  const navigate = useNavigate();

  async function handleCreate(values: ContactInput) {
    const contact = await contactService.create(values);
    navigate("/contatos", { state: { message: `${contact.name} foi adicionado à sua agenda.` } });
  }

  return (
    <section className="narrow">
      <div className="page-head">
        <div>
          <h1>Novo contato</h1>
          <p className="muted">Preencha ao menos o nome e o telefone.</p>
        </div>
      </div>
      <ContactForm submitLabel="Salvar contato" onSubmit={handleCreate} />
    </section>
  );
}
