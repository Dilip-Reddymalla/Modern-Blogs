import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * Interactive 3D flip card with front/back faces ("3D Product Flip").
 */
const FlipCard3D = ({
  front,
  back,
  flipped: controlledFlipped,
  onFlipChange,
  className = '',
  minHeight = '420px',
}) => {
  const [internalFlipped, setInternalFlipped] = useState(false);
  const isControlled = typeof controlledFlipped === 'boolean';
  const flipped = isControlled ? controlledFlipped : internalFlipped;

  const toggle = () => {
    const next = !flipped;
    if (!isControlled) setInternalFlipped(next);
    onFlipChange?.(next);
  };

  return (
    <div className={cn('relative w-full', className)} style={{ perspective: '1200px', minHeight }}>
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        className="preserve-3d relative h-full w-full"
        style={{ minHeight }}
      >
        {/* Front Face */}
        <div
          className="backface-hidden surface-card absolute inset-0 flex flex-col overflow-hidden rounded-3xl"
          style={{ pointerEvents: flipped ? 'none' : 'auto' }}
        >
          {typeof front === 'function' ? front({ toggle, flipped }) : front}
        </div>

        {/* Back Face */}
        <div
          className="backface-hidden surface-card absolute inset-0 flex flex-col overflow-hidden rounded-3xl"
          style={{
            transform: 'rotateY(180deg)',
            pointerEvents: flipped ? 'auto' : 'none',
          }}
        >
          {typeof back === 'function' ? back({ toggle, flipped }) : back}
        </div>
      </motion.div>
    </div>
  );
};

export default FlipCard3D;
