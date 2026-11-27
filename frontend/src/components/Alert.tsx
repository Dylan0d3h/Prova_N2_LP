import type { ReactNode } from "react";

interface AlertProps {
  type: "error" | "success" | "info";
  children: ReactNode;
  onClose?: () => void;
}

export default function Alert({ type, children, onClose }: AlertProps) {
  return (
    <div className={`alert alert-${type}`} role={type === "error" ? "alert" : "status"}>
      <span>{children}</span>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Fechar aviso">
          ×
        </button>
      )}
    </div>
  );
}
