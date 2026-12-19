import React from 'react';
import { motion } from 'framer-motion';

const CLIP_VARIANTS = {
  up: {
    hidden: { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4, y: 18 },
    visible: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, y: 0 },
  },
  down: {
    hidden: { clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.4, y: -18 },
    visible: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, y: 0 },
  },
  left: {
    hidden: { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.5 },
    visible: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 },
  },
  diagonal: {
    hidden: { clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)', opacity: 0.4 },
    visible: { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', opacity: 1 },
  },
};

/**
 * Directional CSS clip-path unveil ("Clip-Path Reveal").
 */
const ClipReveal = ({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.72,
  immediate = false,
  className = '',
}) => {
  const variant = CLIP_VARIANTS[direction] || CLIP_VARIANTS.up;

  if (immediate) {
    return (
      <motion.div
        initial={variant.hidden}
        animate={variant.visible}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={variant.hidden}
      whileInView={variant.visible}
      viewport={{ once: true, amount: 0.02 }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default ClipReveal;
