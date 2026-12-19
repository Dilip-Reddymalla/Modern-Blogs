import React, { forwardRef, useId } from 'react';
import { cn } from '../../utils/cn';

const FormInput = forwardRef(
  ({ label, error, id, helperText, type = 'text', className = '', inputClassName = '', ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const isTextarea = type === 'textarea';

    const baseFieldClasses = cn(
      'w-full rounded-2xl border bg-[var(--bg-elevated)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 transition-all focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-soft)]',
      error ? 'border-[var(--status-danger)]' : 'border-[var(--border-hairline)]',
      inputClassName
    );

    return (
      <div className={cn('mb-5 flex flex-col', className)}>
        {label && (
          <label htmlFor={inputId} className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {label}
          </label>
        )}

        {isTextarea ? (
          <textarea
            id={inputId}
            ref={ref}
            className={cn(baseFieldClasses, 'min-h-[140px] resize-y leading-relaxed')}
            {...props}
          />
        ) : (
          <input id={inputId} type={type} ref={ref} className={baseFieldClasses} {...props} />
        )}

        {(error || helperText) && (
          <p className={cn('mt-1.5 text-xs', error ? 'text-[var(--status-danger)]' : 'text-[var(--text-muted)]')}>
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

FormInput.displayName = 'FormInput';

export default FormInput;
