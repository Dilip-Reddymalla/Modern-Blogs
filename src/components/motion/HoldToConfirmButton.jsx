import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * Press-and-hold confirmation button for destructive or high-stakes actions.
 * Cancels smoothly if released before durationMs elapses.
 */
const HoldToConfirmButton = ({
  onConfirm,
  children,
  holdLabel = 'Keep holding…',
  durationMs = 1000,
  disabled = false,
  className = '',
  variant = 'danger', // 'danger' | 'primary'
  title,
}) => {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef(null);
  const startTimeRef = useRef(0);
  const completedRef = useRef(false);

  const stopHold = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setHolding(false);
    if (!completedRef.current) {
      setProgress(0);
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startHold = (e) => {
    if (disabled) return;
    if (e.button !== undefined && e.button !== 0) return;
    completedRef.current = false;
    setHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(1, elapsed / durationMs);
      setProgress(pct);
      if (pct >= 1) {
        completedRef.current = true;
        setHolding(false);
        setProgress(0);
        onConfirm?.();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const accentColor =
    variant === 'primary' ? 'var(--accent-primary)' : 'var(--status-danger)';
  const softBorder =
    variant === 'primary'
      ? 'rgba(255, 77, 41, 0.35)'
      : 'rgba(239, 68, 68, 0.35)';

  return (
    <motion.button
      type="button"
      title={title}
      disabled={disabled}
      onPointerDown={startHold}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          startHold(e);
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          stopHold();
        }
      }}
      animate={{ scale: holding ? 0.97 : 1 }}
      transition={{ type: 'spring', stiffness: 450, damping: 28 }}
      className={cn(
        'relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      style={{
        borderColor: softBorder,
        color: holding ? '#ffffff' : accentColor,
        backgroundColor: 'transparent',
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 transition-none"
        style={{
          width: `${Math.round(progress * 100)}%`,
          backgroundColor: accentColor,
          opacity: holding ? 0.92 : 0,
        }}
      />
      <span className="relative z-10 flex items-center gap-1.5">
        {holding ? holdLabel : children}
      </span>
    </motion.button>
  );
};

export default HoldToConfirmButton;
