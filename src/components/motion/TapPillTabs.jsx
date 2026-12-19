import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * Tabs with a spring-gliding active background pill ("Tap Pill Glide").
 */
const TapPillTabs = ({
  tabs,
  activeKey,
  onChange,
  layoutId = 'tap-pill',
  className = '',
}) => {
  return (
    <div
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-full border p-1',
        className
      )}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
      }}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.key)}
            className={cn(
              'relative cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition-colors focus:outline-none',
              isActive ? 'text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            )}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] font-mono-tech',
                    isActive ? 'bg-black/20 text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                  )}
                >
                  {tab.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default TapPillTabs;
