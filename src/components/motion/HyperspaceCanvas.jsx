import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Lightweight 3D star/warp-streak tunnel backdrop ("Hyperspace Tunnel").
 */
const HyperspaceCanvas = ({ boost = false, className = '' }) => {
  const canvasRef = useRef(null);
  const boostRef = useRef(boost);
  const { theme } = useTheme();

  useEffect(() => {
    boostRef.current = boost;
  }, [boost]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || 540);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || 540;
    };
    window.addEventListener('resize', handleResize);

    const STAR_COUNT = 85;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: (Math.random() - 0.5) * width,
      y: (Math.random() - 0.5) * height,
      z: Math.random() * width,
      pz: width,
    }));

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      for (const s of stars) {
        const sx = (s.x / Math.max(1, s.z)) * width * 0.45 + cx;
        const sy = (s.y / Math.max(1, s.z)) * height * 0.45 + cy;
        ctx.fillStyle = theme === 'dark' ? 'rgba(255, 77, 41, 0.35)' : 'rgba(224, 58, 25, 0.2)';
        ctx.fillRect(sx, sy, 2, 2);
      }
    };

    if (reducedMotion) {
      drawStatic();
      return () => window.removeEventListener('resize', handleResize);
    }

    let rafId = 0;
    const loop = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const speed = boostRef.current ? 16 : 2.6;

      for (const s of stars) {
        s.pz = s.z;
        s.z -= speed;
        if (s.z <= 1) {
          s.x = (Math.random() - 0.5) * width;
          s.y = (Math.random() - 0.5) * height;
          s.z = width;
          s.pz = width;
        }

        const sx = (s.x / s.z) * (width * 0.42) + cx;
        const sy = (s.y / s.z) * (height * 0.42) + cy;
        const px = (s.x / s.pz) * (width * 0.42) + cx;
        const py = (s.y / s.pz) * (height * 0.42) + cy;

        const alpha = Math.min(0.7, (1 - s.z / width) * 0.85);
        ctx.strokeStyle =
          theme === 'dark'
            ? `rgba(255, 110, 64, ${alpha})`
            : `rgba(224, 58, 25, ${alpha * 0.55})`;
        ctx.lineWidth = Math.max(0.8, (1 - s.z / width) * 2.1);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
};

export default HyperspaceCanvas;
