import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';

/**
 * Action button that morphs into a compact animated progress indicator while loading
 * and briefly flashes a checkmark on success ("Button to Progress").
 */
const ProgressMorphButton = ({
  children,
  isLoading = false,
  isSuccess = false,
  loadingText = 'Processing…',
  className = '',
  disabled = false,
  type = 'submit',
  onClick,
  ...props
}) => {
  return (
    <motion.button
      layout
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      whileHover={!isLoading ? { scale: 1.015 } : undefined}
      whileTap={!isLoading ? { scale: 0.975 } : undefined}
      transition={{ layout: { type: 'spring', stiffness: 400, damping: 30 } }}
      className={cn(
        'relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg transition-opacity disabled:cursor-not-allowed disabled:opacity-75',
        className
      )}
      style={{
        background: isSuccess
          ? 'var(--status-success)'
          : 'linear-gradient(135deg, var(--accent-primary) 0%, #ff7a3d 100%)',
        boxShadow: '0 14px 30px -10px rgba(255, 77, 41, 0.45)',
      }}
      {...props}
    >
      {isLoading && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 bg-white/20"
          initial={{ width: '10%' }}
          animate={{ width: ['10%', '85%', '95%'] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <AnimatePresence mode="wait" initial={false}>
        {isSuccess ? (
          <motion.span
            key="success"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            className="relative z-10 flex items-center gap-2"
          >
            <Check size={17} /> Done
          </motion.span>
        ) : isLoading ? (
          <motion.span
            key="loading"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="relative z-10 flex items-center gap-2.5"
          >
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
            <span>{loadingText}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="relative z-10 flex items-center gap-2"
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

export default ProgressMorphButton;
