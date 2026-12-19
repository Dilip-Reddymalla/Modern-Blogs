import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

const VARIANT_CLASSES = {
  primary:
    'text-white border-transparent shadow-lg bg-[linear-gradient(135deg,var(--accent-primary)_0%,#ff7a3d_100%)] hover:brightness-110',
  outline:
    'bg-transparent text-[var(--text-primary)] border border-[var(--border-strong)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-elevated)]',
  ghost:
    'bg-transparent text-[var(--text-muted)] border border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]',
  danger:
    'bg-red-500/10 text-[var(--status-danger)] border border-red-500/25 hover:bg-red-500/20',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-1.5 text-xs rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-full',
  lg: 'px-7 py-3.5 text-base rounded-full',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon = null,
  className = '',
  disabled = false,
  ...props
}) => {
  return (
    <motion.button
      whileHover={!disabled && !isLoading ? { scale: 1.02 } : undefined}
      whileTap={!disabled && !isLoading ? { scale: 0.95 } : undefined}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      disabled={isLoading || disabled}
      className={cn(
        'relative inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-60',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
          <span className="opacity-80">Working…</span>
        </span>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </motion.button>
  );
};

export default Button;
