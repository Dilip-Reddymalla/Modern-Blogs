import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * Wraps an item/card so when disintegrating={true}, an overlay <canvas> scatters
 * glowing particles outward and fades the item away ("Particle Disintegration").
 */
const ParticleDisintegrate = ({
  disintegrating = false,
  onComplete,
  children,
  className = '',
  particleColor = '#ff4d29',
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (!disintegrating || triggeredRef.current) return;
    triggeredRef.current = true;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) {
      const t = setTimeout(() => onComplete?.(), 300);
      return () => clearTimeout(t);
    }

    const rect = container.getBoundingClientRect();
    const width = Math.max(120, Math.round(rect.width));
    const height = Math.max(80, Math.round(rect.height));
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const t = setTimeout(() => onComplete?.(), 300);
      return () => clearTimeout(t);
    }

    const particles = Array.from({ length: 68 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.8) * 5,
      size: 2 + Math.random() * 4,
      alpha: 1,
      decay: 0.02 + Math.random() * 0.02,
      color: Math.random() > 0.35 ? particleColor : '#f5b971',
    }));

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.12;
        p.alpha = Math.max(0, p.alpha - p.decay);
        if (p.alpha > 0.01) {
          alive = true;
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (alive) {
        rafId = requestAnimationFrame(render);
      } else {
        onComplete?.();
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [disintegrating, onComplete, particleColor]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <motion.div
        animate={
          disintegrating
            ? { opacity: 0, scale: 0.94, filter: 'blur(6px)' }
            : { opacity: 1, scale: 1, filter: 'blur(0px)' }
        }
        transition={{ duration: 0.42, ease: 'easeOut' }}
      >
        {children}
      </motion.div>

      {disintegrating && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />
      )}
    </div>
  );
};

export default ParticleDisintegrate;
