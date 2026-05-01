'use client';

import {
  forwardRef,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

const baseField =
  'block w-full h-10 px-3 rounded-lg border-[1.5px] bg-white text-[14px] text-charcoal outline-none transition-colors disabled:bg-paper disabled:cursor-not-allowed';
const fieldOk = 'border-paper-3 focus:border-ocre-deep';
const fieldErr = 'border-ocre-deep focus:border-ocre-deep';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { error?: boolean }>(
  ({ error, className = '', ...props }, ref) => (
    <input ref={ref} {...props} className={`${baseField} ${error ? fieldErr : fieldOk} ${className}`} />
  ),
);
Input.displayName = 'Input';

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }
>(({ error, className = '', rows = 4, ...props }, ref) => (
  <textarea
    ref={ref}
    rows={rows}
    {...props}
    className={`${baseField} ${error ? fieldErr : fieldOk} h-auto py-2.5 resize-y ${className}`}
  />
));
Textarea.displayName = 'Textarea';

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { error?: boolean }>(
  ({ error, className = '', ...props }, ref) => (
    <select ref={ref} {...props} className={`${baseField} ${error ? fieldErr : fieldOk} pr-8 ${className}`} />
  ),
);
Select.displayName = 'Select';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Field({ label, hint, error, required, children, className = '' }: FieldProps) {
  return (
    <div className={className}>
      <label className="flex items-baseline justify-between mb-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-steel">
          {label}
          {required && <span className="text-ocre-deep ml-1">*</span>}
        </span>
        {hint && <span className="text-[11px] text-steel/80">{hint}</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-[12px] text-ocre-deep">{error}</p>}
    </div>
  );
}

type ButtonVariant = 'primary' | 'ghost' | 'danger' | 'success';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: ButtonProps) {
  const sizes = size === 'sm' ? 'h-9 px-3.5 text-[13px]' : 'h-10 px-5 text-[14px]';
  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-ocre-deep text-white hover:bg-ocre disabled:bg-paper-3 disabled:text-steel',
    ghost:
      'bg-transparent text-charcoal border-[1.5px] border-paper-3 hover:border-ocre-deep hover:text-ocre-deep',
    danger:
      'bg-transparent text-red-700 border-[1.5px] border-red-300 hover:bg-red-50',
    success:
      'bg-whatsapp text-white hover:bg-[#1ebe5d]',
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed ${sizes} ${variants[variant]} ${className}`}
    />
  );
}

export function Switch({
  checked,
  onChange,
  label,
  hint,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
  disabled?: boolean;
}) {
  return (
    <label
      className={`flex items-center gap-3 ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          checked ? 'bg-ocre-deep' : 'bg-paper-3'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
      <span className="flex flex-col">
        <span className="text-[14px] font-semibold text-charcoal">{label}</span>
        {hint && <span className="text-[12px] text-steel">{hint}</span>}
      </span>
    </label>
  );
}
