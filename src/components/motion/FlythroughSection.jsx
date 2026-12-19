import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Scroll-driven Z-depth flythrough container ("3D Page Flythrough").
 */
const FlythroughSection = ({ children, className = '' }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const opacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.95, 0.55]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -14]);

  return (
    <div ref={ref} style={{ perspective: '1200px' }} className={className}>
      <motion.div style={{ scale, opacity, y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
};

export default FlythroughSection;
