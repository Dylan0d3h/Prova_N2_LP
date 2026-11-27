export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Contact {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  company: string | null;
  notes: string | null;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  ownerId: number;
}

export interface ContactInput {
  name: string;
  phone: string;
  email: string;
  company: string;
  notes: string;
  favorite: boolean;
}

export interface LoginResponse {
  token: string;
  user: User;
}
