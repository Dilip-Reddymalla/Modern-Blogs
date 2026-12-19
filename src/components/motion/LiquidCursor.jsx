import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Spring-lagged liquid cursor halo for fine-pointer desktop devices ("Liquid Cursor Reveal").
 */
const LiquidCursor = () => {
  const [enabled, setEnabled] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const smoothX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.4 });

  useEffect(() => {
    const mediaPointer = window.matchMedia('(pointer: fine)');
    const mediaMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const check = () => setEnabled(mediaPointer.matches && !mediaMotion.matches);
    check();
    mediaPointer.addEventListener('change', check);
    mediaMotion.addEventListener('change', check);
    return () => {
      mediaPointer.removeEventListener('change', check);
      mediaMotion.removeEventListener('change', check);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setIsVisible(true);
      const target = e.target;
      const interactive = target?.closest?.('a, button, [role="button"], input, textarea, [data-cursor="magnetic"]');
      setIsHoveringInteractive(Boolean(interactive));
    };

    const handleLeave = () => setIsVisible(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled || !isVisible) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] hidden -translate-x-1/2 -translate-y-1/2 md:block"
      style={{ x: smoothX, y: smoothY }}
    >
      <motion.div
        animate={{
          width: isHoveringInteractive ? 54 : 26,
          height: isHoveringInteractive ? 54 : 26,
          borderRadius: isHoveringInteractive
            ? ['48% 52% 45% 55% / 52% 45% 55% 48%', '55% 45% 52% 48% / 45% 55% 48% 52%']
            : '50%',
          opacity: isHoveringInteractive ? 0.55 : 0.35,
        }}
        transition={{
          width: { type: 'spring', stiffness: 300, damping: 24 },
          height: { type: 'spring', stiffness: 300, damping: 24 },
          borderRadius: { duration: 2.2, repeat: Infinity, repeatType: 'reverse' },
        }}
        style={{
          background:
            'radial-gradient(circle, var(--accent-primary) 0%, var(--accent-secondary) 55%, transparent 75%)',
          filter: 'blur(4px)',
          mixBlendMode: 'screen',
        }}
      />
    </motion.div>
  );
};

export default LiquidCursor;
