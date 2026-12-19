import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../utils/cn';

const ORIGIN_MAP = {
  'top-right': 'top right',
  'top-left': 'top left',
  'bottom-right': 'bottom right',
  'bottom-left': 'bottom left',
};

/**
 * Origin-aware dropdown/popover menu anchored directly to its trigger corner.
 */
const OriginMenu = ({
  open,
  onClose,
  origin = 'top-right',
  children,
  className = '',
  containerRef,
}) => {
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };

    const handleClickOutside = (e) => {
      const target = e.target;
      const insideMenu = menuRef.current?.contains(target);
      const insideTrigger = containerRef?.current?.contains(target);
      if (!insideMenu && !insideTrigger) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open, onClose, containerRef]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, scale: 0.84, y: -6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.86, y: -4 }}
          transition={{ type: 'spring', stiffness: 460, damping: 30 }}
          style={{ transformOrigin: ORIGIN_MAP[origin] || 'top right' }}
          className={cn(
            'glass-surface absolute right-0 top-full z-50 mt-2.5 min-w-[220px] rounded-2xl p-2',
            className
          )}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OriginMenu;
