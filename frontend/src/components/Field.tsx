import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  htmlFor: string;
  hint?: string;
  optional?: boolean;
  children: ReactNode;
}

export default function Field({ label, htmlFor, hint, optional, children }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={htmlFor}>
        {label}
        {optional && <span className="field-optional">opcional</span>}
      </label>
      {children}
      {hint && <small className="field-hint">{hint}</small>}
    </div>
  );
}
