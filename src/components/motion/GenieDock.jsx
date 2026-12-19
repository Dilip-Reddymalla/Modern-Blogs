import React, { useState } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

/**
 * Floating reading dock that warps with a genie-funnel curve as scroll progresses ("Genie Scroll").
 */
const GenieDock = ({ children }) => {
  const [expanded, setExpanded] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  // Funnel compression as user scrolls past the opening
  const scaleX = useTransform(smoothProgress, [0, 0.08, 0.92, 1], [1, 0.95, 0.95, 1]);
  const skewX = useTransform(smoothProgress, [0, 0.25, 0.5, 0.75, 1], [0, -3, 0, 3, 0]);
  const borderRadius = useTransform(smoothProgress, [0, 0.12], [20, 999]);

  return (
    <motion.div
      style={{
        scaleX: expanded ? 1 : scaleX,
        skewX: expanded ? 0 : skewX,
        borderRadius,
        transformOrigin: 'bottom center',
      }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className="glass-surface fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 px-4 py-2.5 shadow-2xl"
    >
      {children}

      <div className="h-4 w-px bg-[var(--border-strong)]" />

      <motion.button
        type="button"
        whileTap={{ scale: 0.85 }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        title="Back to top"
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-primary)] hover:text-white"
      >
        <ArrowUp size={15} />
      </motion.button>
    </motion.div>
  );
};

export default GenieDock;
