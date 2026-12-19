import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * Elastic toggle switch whose thumb squashes and stretches as it slides.
 */
const ToggleSquash = ({
  checked,
  onChange,
  leftIcon = null,
  rightIcon = null,
  label = 'Toggle',
  className = '',
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-9 w-16 shrink-0 cursor-pointer items-center rounded-full border p-1 transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]',
        className
      )}
      style={{
        backgroundColor: checked ? 'var(--bg-elevated)' : 'var(--bg-surface)',
        borderColor: 'var(--border-strong)',
      }}
    >
      <span className="pointer-events-none flex w-full items-center justify-between px-1.5 text-[var(--text-muted)]">
        <span className={cn('transition-opacity duration-200', !checked ? 'opacity-100 text-[var(--accent-primary)]' : 'opacity-45')}>
          {leftIcon}
        </span>
        <span className={cn('transition-opacity duration-200', checked ? 'opacity-100 text-[var(--accent-secondary)]' : 'opacity-45')}>
          {rightIcon}
        </span>
      </span>

      <motion.span
        layout
        initial={false}
        animate={{
          x: checked ? 28 : 0,
          scaleX: [1, 1.32, 0.92, 1],
          scaleY: [1, 0.76, 1.08, 1],
        }}
        transition={{
          x: { type: 'spring', stiffness: 520, damping: 28 },
          scaleX: { duration: 0.36, times: [0, 0.35, 0.7, 1] },
          scaleY: { duration: 0.36, times: [0, 0.35, 0.7, 1] },
        }}
        className="pointer-events-none absolute left-1 top-1 flex h-6.5 w-6.5 items-center justify-center rounded-full shadow-md"
        style={{
          backgroundColor: 'var(--accent-primary)',
          color: '#ffffff',
        }}
      >
        {checked ? rightIcon : leftIcon}
      </motion.span>
    </button>
  );
};

export default ToggleSquash;
