import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const control =
  "w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 " +
  "focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 disabled:bg-slate-100";

function borderFor(error?: string) {
  return error ? "border-red-400" : "border-slate-300";
}

type WrapperProps = {
  label?: string;
  error?: string;
  hint?: string;
  id?: string;
  children: React.ReactNode;
};

function FieldWrapper({ label, error, hint, id, children }: WrapperProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
        >
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  hint?: string;
};

export function Input({ label, error, hint, id, name, className = "", ...rest }: InputProps) {
  const inputId = id ?? name;
  return (
    <FieldWrapper label={label} error={error} hint={hint} id={inputId}>
      <input
        id={inputId}
        name={name}
        className={`${control} ${borderFor(error)} ${className}`}
        {...rest}
      />
    </FieldWrapper>
  );
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
  hint?: string;
};

export function Textarea({ label, error, hint, id, name, className = "", ...rest }: TextareaProps) {
  const inputId = id ?? name;
  return (
    <FieldWrapper label={label} error={error} hint={hint} id={inputId}>
      <textarea
        id={inputId}
        name={name}
        rows={3}
        className={`${control} ${borderFor(error)} ${className}`}
        {...rest}
      />
    </FieldWrapper>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
};

export function Select({
  label,
  error,
  options,
  placeholder,
  id,
  name,
  className = "",
  ...rest
}: SelectProps) {
  const inputId = id ?? name;
  return (
    <FieldWrapper label={label} error={error} id={inputId}>
      <select
        id={inputId}
        name={name}
        className={`${control} ${borderFor(error)} ${className}`}
        {...rest}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  );
}
