import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cx } from '../../lib/format';

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}

export const Field = ({ label, htmlFor, hint, error, children, className }: FieldProps) => (
  <div className={cx('field', className)}>
    <label className="label" htmlFor={htmlFor}>
      {label}
    </label>
    {children}
    {error ? <p className="field-error">{error}</p> : hint ? <p className="field-hint">{hint}</p> : null}
  </div>
);

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  ({ className, invalid, ...rest }, ref) => (
    <input ref={ref} className={cx('input', invalid && 'input-invalid', className)} {...rest} />
  ),
);

Input.displayName = 'Input';

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }
>(({ className, invalid, ...rest }, ref) => (
  <textarea ref={ref} className={cx('textarea', invalid && 'input-invalid', className)} {...rest} />
));

Textarea.displayName = 'Textarea';

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }
>(({ className, invalid, children, ...rest }, ref) => (
  <select ref={ref} className={cx('select', invalid && 'input-invalid', className)} {...rest}>
    {children}
  </select>
));

Select.displayName = 'Select';
