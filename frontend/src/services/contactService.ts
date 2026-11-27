import { api } from "./api";
import type { Contact, ContactInput } from "../types";

export const contactService = {
  list() {
    return api<Contact[]>("/contacts");
  },

  get(id: number) {
    return api<Contact>(`/contacts/${id}`);
  },

  create(input: ContactInput) {
    return api<Contact>("/contacts", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  update(id: number, input: ContactInput) {
    return api<Contact>(`/contacts/${id}`, {
      method: "PUT",
      body: JSON.stringify(input),
    });
  },

  toggleFavorite(id: number) {
    return api<Contact>(`/contacts/${id}/favorite`, { method: "PATCH" });
  },

  remove(id: number) {
    return api<{ message: string }>(`/contacts/${id}`, { method: "DELETE" });
  },
};
