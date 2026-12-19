import React from 'react';
import { cn } from '../../utils/cn';

export const Skeleton = ({ width, height, borderRadius, className = '' }) => {
  return (
    <div
      className={cn('animate-pulse bg-[var(--bg-elevated)]', className)}
      style={{
        width: width || '100%',
        height: height || '1rem',
        borderRadius: borderRadius || '0.75rem',
      }}
    />
  );
};

export const SkeletonPostCard = () => {
  return (
    <div className="surface-card overflow-hidden rounded-3xl">
      <Skeleton height="210px" borderRadius="0" />
      <div className="p-6">
        <div className="mb-4 flex gap-3">
          <Skeleton width="90px" height="14px" />
          <Skeleton width="60px" height="14px" />
        </div>
        <Skeleton height="26px" width="90%" className="mb-2" />
        <Skeleton height="26px" width="65%" className="mb-4" />
        <Skeleton height="14px" className="mb-2" />
        <Skeleton height="14px" width="75%" />
      </div>
    </div>
  );
};
