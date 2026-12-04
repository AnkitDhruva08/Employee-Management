import React from "react";

interface FieldProps {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** Label + control + hint/error, the standard form row. */
export const Field: React.FC<FieldProps> = ({ label, hint, error, required, className = "", children }) => (
  <label className={`block ${className}`}>
    {label && (
      <span className="form-label">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </span>
    )}
    {children}
    {error ? <p className="form-error">{error}</p> : hint ? <p className="form-help">{hint}</p> : null}
  </label>
);

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
};

/** Text input with the standard field chrome. */
const Input: React.FC<InputProps> = ({ label, hint, error, className = "", value, required, ...rest }) => (
  <Field label={label} hint={hint} error={error} required={required}>
    <input
      {...rest}
      required={required}
      value={value ?? ""}
      className={`form-input ${error ? "border-red-300 focus:border-red-500 focus:ring-red-500/10" : ""} ${className}`}
    />
  </Field>
);

export default Input;
