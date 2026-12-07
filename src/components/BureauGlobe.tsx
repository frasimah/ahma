'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { GeoCity } from '@/types/content';

interface BureauGlobeProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  globeImage: string;
  globeAlt: string;
  cities: GeoCity[];
}

interface SvgLine {
  x1: string;
  y1: string;
  x2: string;
  y2: string;
}

export function BureauGlobe({
  eyebrow,
  title,
  subtitle,
  globeImage,
  globeAlt,
  cities,
}: BureauGlobeProps) {
  const [selectedCity, setSelectedCity] = useState<GeoCity['key'] | null>(null);
  const [hoveredCity, setHoveredCity] = useState<GeoCity['key'] | null>(null);
  const [bubblesVisible, setBubblesVisible] = useState(false);
  const [lines, setLines] = useState<SvgLine[]>([]);
  const [svgViewBox, setSvgViewBox] = useState('0 0 100 100');

  const globeRef = useRef<HTMLDivElement>(null);
  const mapAreaRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);

  const selectedCityObj = cities.find((c) => c.key === selectedCity) || null;
  const activeCity = hoveredCity || selectedCity;

  const drawLines = useCallback(() => {
    const mapArea = mapAreaRef.current;
    if (!mapArea || !selectedCity || window.innerWidth <= 1100) {
      setLines([]);
      return;
    }

    const pin = mapArea.querySelector(
      `.bureau-geo__pin[data-city="${selectedCity}"] .bureau-geo__pin-dot`,
    );
    const bubbles = mapArea.parentElement?.querySelectorAll('.bureau-geo__bubble');
    if (!pin || !bubbles || !bubbles.length) {
      setLines([]);
      return;
    }

    const gRect = mapArea.getBoundingClientRect();
    const pRect = pin.getBoundingClientRect();
    const x1 = pRect.left - gRect.left + pRect.width / 2;
    const y1 = pRect.top - gRect.top + pRect.height / 2;

    setSvgViewBox(`0 0 ${gRect.width} ${gRect.height}`);

    const nextLines: SvgLine[] = [];
    bubbles.forEach((bubble) => {
      const bRect = bubble.getBoundingClientRect();
      const bCenterX = bRect.left - gRect.left + bRect.width / 2;
      const x2 = bCenterX < x1 ? bRect.right - gRect.left - 8 : bRect.left - gRect.left + 8;
      const y2 = bRect.top - gRect.top + bRect.height / 2;
      nextLines.push({
        x1: x1.toFixed(1),
        y1: y1.toFixed(1),
        x2: x2.toFixed(1),
        y2: y2.toFixed(1),
      });
    });

    setLines(nextLines);
  }, [selectedCity]);

  const toggleCity = (cityKey: GeoCity['key']) => {
    if (selectedCity === cityKey) {
      setSelectedCity(null);
      setBubblesVisible(false);
      setLines([]);
      return;
    }
    setBubblesVisible(false);
    setSelectedCity(cityKey);
  };

  useEffect(() => {
    if (!selectedCity) {
      setBubblesVisible(false);
      setLines([]);
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      setBubblesVisible(true);
      drawLines();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [selectedCity, drawLines]);

  useEffect(() => {
    const onResize = () => drawLines();
    const onDocClick = (event: MouseEvent) => {
      if (!selectedCity) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('#bureau-geo-globe') || target?.closest('.bureau-geo__list')) {
        return;
      }
      setSelectedCity(null);
      setBubblesVisible(false);
      setLines([]);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && selectedCity) {
        setSelectedCity(null);
        setBubblesVisible(false);
        setLines([]);
      }
    };

    window.addEventListener('resize', onResize);
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedCity, drawLines]);

  return (
    <section className="bureau-geo container" aria-label="География">
      <div className="bureau-geo__info" ref={infoRef}>
        <div className="bureau-geo__head">
          <p className="section-eyebrow">{eyebrow}</p>
          <h2 className="display-md">{title}</h2>
        </div>
        <p className="bureau-geo__sub">{subtitle}</p>
        <ul className="bureau-geo__list">
          {cities.map((city) => {
            const isSelected = selectedCity === city.key;
            const isActive = activeCity === city.key || isSelected;
            return (
              <li
                key={city.key}
                className={isActive ? 'bureau-geo__item is-active' : 'bureau-geo__item'}
                data-city={city.key}
                role="button"
                tabIndex={0}
                aria-expanded={isSelected}
                onMouseEnter={() => setHoveredCity(city.key)}
                onMouseLeave={() => setHoveredCity(null)}
                onClick={(event) => {
                  event.stopPropagation();
                  toggleCity(city.key);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    toggleCity(city.key);
                  }
                }}
              >
                <span className="bureau-geo__city">
                  <span className="bureau-geo__dot" />
                  {city.city}
                </span>
                <span className="bureau-geo__country">{city.country}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div
        ref={globeRef}
        className={selectedCity ? 'bureau-geo__globe has-bubbles' : 'bureau-geo__globe'}
        id="bureau-geo-globe"
      >
        <div className="bureau-geo__map-area" ref={mapAreaRef}>
          <div className="bureau-geo__sphere">
            <img decoding="async" src={globeImage} alt={globeAlt} loading="lazy" />
          </div>

          <svg
            className="bureau-geo__lines"
            id="geo-bubbles-lines"
            viewBox={svgViewBox}
            aria-hidden="true"
          >
            {lines.map((line, index) => (
              <line key={index} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} />
            ))}
          </svg>

          {cities.map((city) => {
            const isSelected = selectedCity === city.key;
            const isActive = activeCity === city.key || isSelected;
            return (
              <button
                key={city.key}
                type="button"
                className={isActive ? 'bureau-geo__pin is-active' : 'bureau-geo__pin'}
                data-city={city.key}
                style={{ left: `${city.pinLeft}%`, top: `${city.pinTop}%` }}
                aria-label={city.city}
                aria-expanded={isSelected}
                onMouseEnter={() => setHoveredCity(city.key)}
                onMouseLeave={() => setHoveredCity(null)}
                onClick={(event) => {
                  event.stopPropagation();
                  toggleCity(city.key);
                }}
              >
                <span className="bureau-geo__pin-dot" />
                <span className="bureau-geo__pin-label">{city.city}</span>
              </button>
            );
          })}
        </div>

        <div className="bureau-geo__bubbles" id="geo-bubbles" aria-live="polite">
          {selectedCityObj?.projects.map((item, idx) => (
            <Link
              key={item.slug}
              className={bubblesVisible ? 'bureau-geo__bubble is-visible' : 'bureau-geo__bubble'}
              href={`/projects/${item.slug}`}
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                transitionDelay: `${idx * 45}ms`,
              }}
            >
              <img
                className="bureau-geo__bubble-thumb"
                src={item.thumb}
                alt=""
                width={40}
                height={40}
                decoding="async"
              />
              <span className="bureau-geo__bubble-body">
                <span className="bureau-geo__bubble-title">{item.title}</span>
                <span className="bureau-geo__bubble-meta">{item.meta}</span>
              </span>
              <span className="bureau-geo__bubble-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
