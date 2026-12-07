'use client';

import { useRef, useState } from 'react';
import type { HomePageData } from '@/types/content';

interface HeroIntroStageProps {
  data: HomePageData;
}

export function HeroIntroStage({ data }: HeroIntroStageProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [unmuted, setUnmuted] = useState(false);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    if (!video.muted) {
      video.play().catch(() => {});
    }
    setUnmuted(!video.muted);
  };

  return (
    <section className="intro-stage" id="intro-stage" aria-label="Главный экран и интро">
      <div className="intro-scroll-track" id="intro-scroll-track">
        <div className="intro-sticky" id="intro-sticky">
          <div className="intro-sticky__sky" aria-hidden="true" />

          <div className="intro__content">
            <div className="intro__editorial">
              <div className="intro__thumb-slot" id="intro-thumb-slot" aria-hidden="true" />
              <h1 className="intro__headline" id="intro-headline">
                <span className="intro__headline-lead">{data.heroHeadlineLead}</span>{' '}
                {data.heroHeadlineBody}
              </h1>
            </div>
          </div>

          <div className="hero-morph" id="hero-morph">
            <video
              ref={videoRef}
              className="hero-morph__image"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster={data.heroPosterUrl}
              aria-label="Видео-интро архитектурного бюро АХМА"
            >
              <source src={data.heroVideoUrl} type="video/mp4" />
            </video>
            <div className="hero-morph__vignette" id="hero-morph-vignette" aria-hidden="true" />
          </div>

          <div className="hero-scroll-hint" id="hero-scroll-hint" aria-hidden="true">
            <span>Скролл</span>
            <span className="hero-scroll-hint__line" />
          </div>

          <button
            type="button"
            className={unmuted ? 'hero-sound-btn is-unmuted' : 'hero-sound-btn'}
            id="hero-sound-btn"
            aria-label={unmuted ? 'Выключить звук шоурила' : 'Включить звук шоурила'}
            aria-pressed={unmuted}
            onClick={toggleSound}
          >
            <span className="hero-sound-btn__dot" aria-hidden="true" />
            <span id="hero-sound-label">{unmuted ? 'Звук вкл' : 'Звук'}</span>
          </button>
        </div>
      </div>

      <div className="intro__house">
        <img
          decoding="async"
          src={data.introHouseImage}
          alt={data.introHouseAlt}
          className="intro__house-img"
        />
      </div>
    </section>
  );
}
