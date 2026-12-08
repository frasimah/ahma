'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    __AHMA_LENIS__?: Lenis;
    __AHMA_GSAP_INTRO__?: boolean;
    ScrollTrigger?: typeof ScrollTrigger;
    ym?: (id: number, method: string, ...args: unknown[]) => void;
  }
}

export function SmoothScrollProvider() {
  const pathname = usePathname() || '/';
  const lenisRef = useRef<Lenis | null>(null);

  // Initialize Lenis + GSAP ticker once for the client session
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.registerPlugin(ScrollTrigger);
    window.ScrollTrigger = ScrollTrigger;

    if (prefersReducedMotion) {
      return;
    }

    document.documentElement.classList.add('lenis');
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;
    window.__AHMA_LENIS__ = lenis;
    window.__AHMA_GSAP_INTRO__ = true;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const bodyObserver = new MutationObserver(() => {
      if (document.body.style.overflow === 'hidden') {
        lenis.stop();
      } else {
        lenis.start();
      }
    });
    bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['style'] });

    const handleAnchorClick = (event: MouseEvent) => {
      const targetEl = event.target as HTMLElement | null;
      const link = targetEl?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const dest = href === '#top' ? document.body : document.querySelector(href);
      if (!dest) return;

      event.preventDefault();
      lenis.start();
      lenis.scrollTo(href === '#top' ? 0 : (dest as HTMLElement), {
        offset: href === '#top' ? 0 : -88,
      });
      window.setTimeout(() => ScrollTrigger.refresh(), 60);
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      bodyObserver.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      window.__AHMA_LENIS__ = undefined;
      window.__AHMA_GSAP_INTRO__ = undefined;
      document.documentElement.classList.remove('lenis');
    };
  }, []);

  // Re-create route-scoped GSAP ScrollTrigger animations cleanly on pathname changes
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.registerPlugin(ScrollTrigger);

    // Handle hash scrolling (e.g. navigating from /bureau to /#contact) or reset scroll to top
    const hash = window.location.hash;
    const lenis = lenisRef.current;
    if (hash) {
      const target = document.querySelector(hash) as HTMLElement | null;
      if (target) {
        if (lenis) {
          lenis.scrollTo(target, { immediate: true, offset: -88 });
        } else {
          target.scrollIntoView({ block: 'start' });
        }
      }
    } else if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }

    if (prefersReducedMotion) {
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Scroll-driven Hero -> Sky Intro (Home page)
      const scrollTrack = document.getElementById('intro-scroll-track');
      const stickyStage = document.getElementById('intro-sticky');
      const heroMorph = document.getElementById('hero-morph');
      const heroMorphImg = heroMorph?.querySelector('.hero-morph__image') as
        | HTMLVideoElement
        | HTMLElement
        | null;
      const heroVignette = document.getElementById('hero-morph-vignette');
      const thumbSlot = document.getElementById('intro-thumb-slot');
      const introHeadline = document.getElementById('intro-headline');
      const scrollHint = document.getElementById('hero-scroll-hint');
      const soundBtn = document.getElementById('hero-sound-btn');
      const header = document.getElementById('site-header');

      if (scrollTrack && stickyStage && heroMorph && thumbSlot) {
        if (scrollHint) {
          const line = scrollHint.querySelector('.hero-scroll-hint__line');
          if (line) {
            gsap.to(line, {
              scaleY: 0.5,
              transformOrigin: 'top center',
              repeat: -1,
              yoyo: true,
              duration: 1.25,
              ease: 'sine.inOut',
            });
          }
        }

        const getTargetMetrics = () => {
          const stickyRect = stickyStage.getBoundingClientRect();
          const slotRect = thumbSlot.getBoundingClientRect();
          const sw = Math.max(stickyRect.width, 1);
          const sh = Math.max(stickyRect.height, 1);
          const sx = slotRect.width / sw;
          const sy = slotRect.height / sh;
          const maxS = Math.max(sx, sy);
          return {
            x: slotRect.left - stickyRect.left,
            y: slotRect.top - stickyRect.top,
            sx,
            sy,
            innerSx: (maxS / sx) * 1.08,
            innerSy: (maxS / sy) * 1.08,
          };
        };

        const introTl = gsap.timeline({
          scrollTrigger: {
            trigger: scrollTrack,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.55,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              header?.classList.toggle('is-dark-ink', p > 0.16);
              soundBtn?.classList.toggle('is-dark', p > 0.16);
              soundBtn?.classList.toggle('is-hidden', p >= 0.88);
            },
          },
        });

        introTl.fromTo(
          heroMorph,
          { x: 0, y: 0, scaleX: 1, scaleY: 1, force3D: true },
          {
            x: () => getTargetMetrics().x,
            y: () => getTargetMetrics().y,
            scaleX: () => getTargetMetrics().sx,
            scaleY: () => getTargetMetrics().sy,
            force3D: true,
            ease: 'power2.inOut',
            duration: 0.62,
          },
          0,
        );

        if (heroMorphImg) {
          introTl.fromTo(
            heroMorphImg,
            { scaleX: 1, scaleY: 1, force3D: true },
            {
              scaleX: () => getTargetMetrics().innerSx,
              scaleY: () => getTargetMetrics().innerSy,
              force3D: true,
              ease: 'power2.inOut',
              duration: 0.62,
            },
            0,
          );
        }

        if (heroVignette) {
          introTl.to(heroVignette, { opacity: 0.45, duration: 0.62, ease: 'none' }, 0);
        }

        if (scrollHint) {
          introTl.to(scrollHint, { opacity: 0, y: 12, duration: 0.14, ease: 'power1.out' }, 0);
        }

        if (introHeadline) {
          gsap.set(introHeadline, { filter: 'none' });
          introTl.fromTo(
            introHeadline,
            { opacity: 0, y: 26, force3D: true },
            { opacity: 1, y: 0, force3D: true, duration: 0.28, ease: 'power2.out' },
            0.44,
          );
        }

        introTl.to({}, { duration: 0.38 }, 0.62);

        ScrollTrigger.create({
          trigger: scrollTrack,
          start: 'bottom bottom',
          onEnter: () => {
            header?.classList.add('is-scrolled', 'is-dark-ink');
            soundBtn?.classList.add('is-hidden');
            if (heroMorphImg && 'pause' in heroMorphImg && typeof heroMorphImg.pause === 'function') {
              heroMorphImg.pause();
            }
          },
          onLeaveBack: () => {
            header?.classList.remove('is-scrolled');
            soundBtn?.classList.remove('is-hidden');
            if (heroMorphImg && 'play' in heroMorphImg && typeof heroMorphImg.play === 'function') {
              heroMorphImg.play().catch(() => {});
            }
          },
        });
      }

      // Twilight house smooth scrubbed zoom-out
      const introHouse = document.querySelector('.intro__house');
      const introHouseImg = document.querySelector('.intro__house-img');
      if (introHouse && introHouseImg) {
        gsap.fromTo(
          introHouseImg,
          { scale: 1.07, yPercent: -2, force3D: true },
          {
            scale: 1,
            yPercent: 2,
            force3D: true,
            ease: 'none',
            scrollTrigger: {
              trigger: introHouse,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          },
        );
      }

      // 2. Inner Page Entrance Animations (text only, zero image flash)
      const pageEntranceTargets = document.querySelectorAll(
        '.editorial-hero .section-eyebrow, .editorial-hero .display-xl, .editorial-hero .lead-copy, .page-title-block h1, .projects-page__filters',
      );
      if (pageEntranceTargets.length) {
        gsap.fromTo(
          pageEntranceTargets,
          { y: 18, force3D: true },
          {
            y: 0,
            duration: 0.7,
            stagger: 0.07,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'transform',
          },
        );
      }

      // 3. Zero-Flicker Subtle Scrubbed Parallax (floor plans excluded)
      const parallaxFrames = document.querySelectorAll(
        '.project-wide, .method__visual, .projects-feed__card--wide, .case-gallery__wide, .bureau-gallery__wide',
      );
      parallaxFrames.forEach((frame) => {
        if (frame.classList.contains('case-gallery__plan-item')) return;
        const img = frame.querySelector('img');
        if (!img || img.classList.contains('project-detail__sculpt-img')) return;
        gsap.fromTo(
          img,
          { scale: 1.05, yPercent: -2.5, force3D: true },
          {
            scale: 1.01,
            yPercent: 2.5,
            force3D: true,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          },
        );
      });

      // 4. Staggered Editorial Text, Lists & Principles
      const animateStaggerGroup = (
        containerSelector: string,
        childSelector: string,
        opts: { y?: number; duration?: number; stagger?: number; start?: string; noOpacity?: boolean } = {},
      ) => {
        document.querySelectorAll(containerSelector).forEach((container) => {
          const items = container.querySelectorAll(childSelector);
          if (!items.length) return;
          const fromVars: gsap.TweenVars = { y: opts.y ?? 22, force3D: true };
          const toVars: gsap.TweenVars = {
            y: 0,
            duration: opts.duration ?? 0.75,
            stagger: opts.stagger ?? 0.07,
            ease: 'power3.out',
            force3D: true,
            clearProps: opts.noOpacity ? 'transform' : 'opacity,transform',
            scrollTrigger: {
              trigger: container,
              start: opts.start ?? 'top 90%',
              once: true,
            },
          };
          if (!opts.noOpacity) {
            fromVars.opacity = 0;
            toVars.opacity = 1;
          }
          gsap.fromTo(items, fromVars, toVars);
        });
      };

      animateStaggerGroup('.founders__text', '.founders__quote, .founders__author', {
        y: 26,
        stagger: 0.12,
      });
      animateStaggerGroup('.credentials__column', '.section-eyebrow, .lined-list__item', {
        y: 18,
        stagger: 0.07,
      });
      animateStaggerGroup('.method__header', '.method__heading-col, .method__desc-col', {
        y: 24,
        stagger: 0.12,
      });
      animateStaggerGroup('.method__cards', '.method__card', { y: 24, stagger: 0.08 });
      animateStaggerGroup(
        '.contact',
        '.contact__eyebrow-col, .contact__title, .contact-form__field, .contact-form__consent, .contact-form__captcha, .contact-form__actions, .contact-links__row',
        { y: 16, duration: 0.55, stagger: 0.03, start: 'top 98%', noOpacity: true },
      );
      animateStaggerGroup('.method-principles', '.method-principle', { y: 26, stagger: 0.09 });
      animateStaggerGroup(
        '.bureau-quote__box',
        '.bureau-quote__mark, .display-md, .bureau-quote__author',
        { y: 24, stagger: 0.1 },
      );
      animateStaggerGroup(
        '.bureau-geo__info',
        '.bureau-geo__head, .bureau-geo__sub, .bureau-geo__item',
        { y: 18, stagger: 0.07 },
      );
      animateStaggerGroup('.media-news-list', '.media-news-item', {
        y: 18,
        stagger: 0.08,
        noOpacity: true,
      });
      animateStaggerGroup('.case-overview', '.display-heading, .case-specs__row, .case-concept', {
        y: 20,
        stagger: 0.07,
      });
      animateStaggerGroup('.ahmadom-section', '.ahmadom-block', {
        y: 18,
        duration: 0.6,
        stagger: 0.06,
        start: 'top 96%',
        noOpacity: true,
      });
    });

    const syncScroll = () => {
      ScrollTrigger.refresh();
      lenisRef.current?.resize();
    };

    const rafId = window.requestAnimationFrame(syncScroll);
    document.fonts?.ready.then(syncScroll);

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
