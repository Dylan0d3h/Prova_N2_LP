import { api } from "./api";
import type { LoginResponse, User } from "../types";

export const authService = {
  register(name: string, email: string, password: string) {
    return api<User>("/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  },

  login(email: string, password: string) {
    return api<LoginResponse>("/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  me() {
    return api<User>("/me");
  },
};
