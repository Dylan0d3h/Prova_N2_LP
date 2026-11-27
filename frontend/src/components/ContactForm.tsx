import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { ContactInput } from "../types";
import { getErrorMessage } from "../services/api";
import { formatPhone } from "../utils/format";
import Alert from "./Alert";
import Field from "./Field";

interface ContactFormProps {
  initialValues?: ContactInput;
  submitLabel: string;
  onSubmit: (values: ContactInput) => Promise<void>;
}

const EMPTY_CONTACT: ContactInput = {
  name: "",
  phone: "",
  email: "",
  company: "",
  notes: "",
  favorite: false,
};

export default function ContactForm({ initialValues = EMPTY_CONTACT, submitLabel, onSubmit }: ContactFormProps) {
  const [values, setValues] = useState<ContactInput>(initialValues);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: name === "phone" ? formatPhone(value) : value,
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <form className="panel form" onSubmit={handleSubmit} noValidate>
      {error && <Alert type="error">{error}</Alert>}

      <div className="form-grid">
        <Field label="Nome" htmlFor="name">
          <input
            id="name"
            name="name"
            value={values.name}
            onChange={handleChange}
            placeholder="Ex.: Maria Oliveira"
            maxLength={80}
            autoFocus
          />
        </Field>

        <Field label="Telefone" htmlFor="phone">
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            value={values.phone}
            onChange={handleChange}
            placeholder="(00) 00000-0000"
          />
        </Field>

        <Field label="E-mail" htmlFor="email" optional>
          <input
            id="email"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            placeholder="nome@exemplo.com"
          />
        </Field>

        <Field label="Empresa" htmlFor="company" optional>
          <input
            id="company"
            name="company"
            value={values.company}
            onChange={handleChange}
            placeholder="Onde trabalha"
            maxLength={80}
          />
        </Field>
      </div>

      <Field label="Observações" htmlFor="notes" optional hint={`${values.notes.length}/500`}>
        <textarea
          id="notes"
          name="notes"
          value={values.notes}
          onChange={handleChange}
          rows={3}
          maxLength={500}
          placeholder="Aniversário, como se conheceram, melhor horário para ligar..."
        />
      </Field>

      <label className="checkbox">
        <input
          type="checkbox"
          checked={values.favorite}
          onChange={(e) => setValues((prev) => ({ ...prev, favorite: e.target.checked }))}
        />
        Marcar como favorito
      </label>

      <div className="form-actions">
        <Link to="/contatos" className="btn btn-light">
          Cancelar
        </Link>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "Salvando..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
