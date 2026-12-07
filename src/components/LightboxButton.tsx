'use client';

import type { ReactNode } from 'react';
import { useLightbox } from '@/components/LightboxProvider';
import type { LightboxItem } from '@/types/content';

interface LightboxButtonProps {
  items: LightboxItem[];
  index: number;
  className?: string;
  ariaLabel: string;
  children: ReactNode;
}

export function LightboxButton({
  items,
  index,
  className = 'project-trigger',
  ariaLabel,
  children,
}: LightboxButtonProps) {
  const { openLightbox } = useLightbox();

  return (
    <button
      type="button"
      className={className}
      aria-label={ariaLabel}
      onClick={() => openLightbox(items, index)}
    >
      {children}
    </button>
  );
}
