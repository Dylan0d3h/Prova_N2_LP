import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface GuestRouteProps {
  children: ReactNode;
}

export default function GuestRoute({ children }: GuestRouteProps) {
  const { token } = useAuth();

  if (token) {
    return <Navigate to="/contatos" replace />;
  }

  return <>{children}</>;
}
