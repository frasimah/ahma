'use client';

import { usePathname } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { LightboxItem } from '@/types/content';

interface LightboxContextValue {
  openLightbox: (items: LightboxItem[], startIndex?: number) => void;
  closeLightbox: () => void;
}

const LightboxContext = createContext<LightboxContextValue>({
  openLightbox: () => {},
  closeLightbox: () => {},
});

export const useLightbox = () => useContext(LightboxContext);

const formatNum = (n: number) => String(n).padStart(2, '0');

export function LightboxProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [items, setItems] = useState<LightboxItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [isOpen, setIsOpen] = useState(false);

  const closeLightbox = useCallback(() => {
    setIsOpen(false);
    setActiveIndex(-1);
  }, []);

  const openLightbox = useCallback((nextItems: LightboxItem[], startIndex = 0) => {
    if (!nextItems.length) return;
    const clamped = ((startIndex % nextItems.length) + nextItems.length) % nextItems.length;
    setItems(nextItems);
    setActiveIndex(clamped);
    setIsOpen(true);
  }, []);

  const showStep = useCallback(
    (delta: number) => {
      if (!items.length) return;
      setActiveIndex((prev) => ((prev + delta) % items.length + items.length) % items.length);
    },
    [items.length],
  );

  // Close lightbox automatically on SPA navigation
  useEffect(() => {
    closeLightbox();
  }, [pathname, closeLightbox]);

  // Body overflow lock & keyboard navigation
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (items.length > 1) {
        if (event.key === 'ArrowLeft') showStep(-1);
        if (event.key === 'ArrowRight') showStep(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, items.length, closeLightbox, showStep]);

  const currentItem = isOpen && activeIndex >= 0 ? items[activeIndex] : null;
  const single = items.length <= 1;
  const lightboxClass = [
    'lightbox',
    isOpen ? 'is-open' : '',
    currentItem?.noDim ? 'is-no-dim' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <LightboxContext.Provider value={{ openLightbox, closeLightbox }}>
      {children}

      <div
        className={lightboxClass}
        id="lightbox"
        aria-hidden={!isOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Просмотр фотографии проекта"
        onClick={(event) => {
          const target = event.target as HTMLElement;
          if (
            target === event.currentTarget ||
            target.classList.contains('lightbox__stage') ||
            target.classList.contains('lightbox__figure')
          ) {
            closeLightbox();
          }
        }}
      >
        <div className="lightbox__top">
          <span className="lightbox__counter" id="lightbox-counter">
            {currentItem ? `${formatNum(activeIndex + 1)} / ${formatNum(items.length)}` : '01 / 01'}
          </span>
          <div className="lightbox__controls">
            <button
              type="button"
              className="lightbox__close"
              id="lightbox-close"
              aria-label="Закрыть просмотр"
              onClick={closeLightbox}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                <path
                  d="M3.5 3.5L14.5 14.5M14.5 3.5L3.5 14.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="lightbox__stage" id="lightbox-stage">
          <button
            type="button"
            className="lightbox__zone lightbox__zone--prev"
            id="lightbox-prev"
            aria-label="Предыдущее фото"
            hidden={single}
            onClick={() => showStep(-1)}
          >
            <span className="lightbox__arrow" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path
                  d="M14.5 9H3.5M3.5 9L8 4.5M3.5 9L8 13.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>

          <figure className="lightbox__figure">
            {currentItem ? (
              <img decoding="async" src={currentItem.src} alt={currentItem.caption} id="lightbox-img" />
            ) : (
              <img decoding="async" alt="" id="lightbox-img" />
            )}
          </figure>

          <button
            type="button"
            className="lightbox__zone lightbox__zone--next"
            id="lightbox-next"
            aria-label="Следующее фото"
            hidden={single}
            onClick={() => showStep(1)}
          >
            <span className="lightbox__arrow" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path
                  d="M3.5 9H14.5M14.5 9L10 4.5M14.5 9L10 13.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>
        </div>

        <div className="lightbox__bottom">
          <p className="lightbox__caption" id="lightbox-caption">
            {currentItem?.caption || ''}
          </p>
        </div>
      </div>
    </LightboxContext.Provider>
  );
}
