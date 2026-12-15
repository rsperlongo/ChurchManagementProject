import type { ReactNode } from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  error,
  required = false,
  className = '',
  children,
}: FormFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="required-mark"> *</span>}
      </label>
      {children}
      {error && (
        <span id={errorId} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
