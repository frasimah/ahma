(() => {
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const navDrawer = document.getElementById('nav-drawer');
  const closeDrawerTriggers = document.querySelectorAll('[data-close-drawer]');

  // =========================================================================
  // 1. Scroll-driven Intro (encore-resort.ru choreography:
  //    Phase 1: 0..0.62 full-bleed shrink & dock into sky inset + inner counter-scale
  //    Phase 2: 0.45..0.72 caption blur-fade reveal + 0.62..1.0 sticky hold
  //    Phase 3: twilight house subtle parallax zoom-out 1.08 -> 1.0 on enter)
  // =========================================================================
  const scrollTrack = document.getElementById('intro-scroll-track');
  const stickyStage = document.getElementById('intro-sticky');
  const heroMorph = document.getElementById('hero-morph');
  const heroMorphImg = heroMorph?.querySelector('.hero-morph__image');
  const heroVignette = document.getElementById('hero-morph-vignette');
  const thumbSlot = document.getElementById('intro-thumb-slot');
  const introHeadline = document.getElementById('intro-headline');
  const scrollHint = document.getElementById('hero-scroll-hint');
  const introHouse = document.querySelector('.intro__house');
  const introHouseImg = document.querySelector('.intro__house-img');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  let rafId = null;

  const updateIntroScroll = () => {
    rafId = null;
    if (window.__AHMA_GSAP_INTRO__ || typeof window.gsap !== 'undefined') return;
    if (!scrollTrack || !stickyStage || !heroMorph || !thumbSlot || prefersReducedMotion) {
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 220);
      }
      return;
    }

    const trackRect = scrollTrack.getBoundingClientRect();
    const stickyRect = stickyStage.getBoundingClientRect();
    const maxScroll = Math.max(trackRect.height - stickyRect.height, 1);
    const rawProgress = clamp(-trackRect.top / maxScroll, 0, 1);

    // Phase 1: shrink & dock (0 -> 0.62), then hold pinned (0.62 -> 1.0)
    const morphProgress = easeOutCubic(clamp(rawProgress / 0.62, 0, 1));

    const slotRect = thumbSlot.getBoundingClientRect();
    const targetLeft = slotRect.left - stickyRect.left;
    const targetTop = slotRect.top - stickyRect.top;
    const targetWidth = slotRect.width;
    const targetHeight = slotRect.height;

    const currentLeft = targetLeft * morphProgress;
    const currentTop = targetTop * morphProgress;
    const currentWidth = stickyRect.width + (targetWidth - stickyRect.width) * morphProgress;
    const currentHeight = stickyRect.height + (targetHeight - stickyRect.height) * morphProgress;

    heroMorph.style.transform = `translate3d(${currentLeft}px, ${currentTop}px, 0)`;
    heroMorph.style.width = `${currentWidth}px`;
    heroMorph.style.height = `${currentHeight}px`;

    // Counter-scale inner media slightly as container shrinks (like encore-resort --inner-scale)
    if (heroMorphImg) {
      const innerScale = 1 + 0.16 * morphProgress;
      heroMorphImg.style.transform = `scale(${innerScale.toFixed(4)})`;
    }

    if (heroVignette) {
      heroVignette.style.opacity = String(1 - morphProgress * 0.55);
    }

    // Phase 2: sky caption reveal right before dock completes
    if (introHeadline) {
      const textProgress = easeOutCubic(clamp((rawProgress - 0.44) / 0.28, 0, 1));
      introHeadline.style.opacity = String(textProgress);
      introHeadline.style.filter = 'none';
      introHeadline.style.transform = `translate3d(0, ${((1 - textProgress) * 24).toFixed(2)}px, 0)`;
    }

    if (scrollHint) {
      scrollHint.style.opacity = String(clamp(1 - rawProgress * 7, 0, 1));
    }

    // Phase 3: subtle parallax zoom-out on twilight house as it rises into viewport
    if (introHouse && introHouseImg) {
      const houseRect = introHouse.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const enterProgress = clamp((vh - houseRect.top) / (vh + houseRect.height * 0.35), 0, 1);
      const houseScale = 1.08 - 0.08 * easeOutCubic(enterProgress);
      introHouseImg.style.transform = `scale(${houseScale.toFixed(4)})`;
    }

    if (header) {
      const pastHero = rawProgress > 0.18;
      const pastIntroTrack = trackRect.bottom <= 80;
      header.classList.toggle('is-dark-ink', pastHero);
      header.classList.toggle('is-scrolled', pastIntroTrack);
    }
  };

  const requestIntroUpdate = () => {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(updateIntroScroll);
    }
  };

  window.addEventListener('scroll', requestIntroUpdate, { passive: true });
  window.addEventListener('resize', requestIntroUpdate, { passive: true });
  updateIntroScroll();

  // Showreel sound toggle button
  const soundBtn = document.getElementById('hero-sound-btn');
  const soundLabel = document.getElementById('hero-sound-label');
  const heroVideo = heroMorph?.querySelector('video');
  if (soundBtn && heroVideo) {
    soundBtn.addEventListener('click', () => {
      heroVideo.muted = !heroVideo.muted;
      if (!heroVideo.muted) {
        heroVideo.play().catch(() => {});
      }
      const unmuted = !heroVideo.muted;
      soundBtn.classList.toggle('is-unmuted', unmuted);
      soundBtn.setAttribute('aria-pressed', String(unmuted));
      soundBtn.setAttribute('aria-label', unmuted ? 'Выключить звук шоурила' : 'Включить звук шоурила');
      if (soundLabel) soundLabel.textContent = unmuted ? 'Звук вкл' : 'Звук';
    });
  }

  // =========================================================================
  // 2. Left-sliding Navigation Drawer (Меню · слева)
  // =========================================================================
  const setDrawerOpen = (open) => {
    if (!navDrawer || !menuToggle) return;
    navDrawer.classList.toggle('is-open', open);
    navDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  menuToggle?.addEventListener('click', () => {
    const isOpen = navDrawer?.classList.contains('is-open');
    setDrawerOpen(!isOpen);
  });

  closeDrawerTriggers.forEach((el) => {
    el.addEventListener('click', () => setDrawerOpen(false));
  });

  // =========================================================================
  // 3. Lightbox with counter & automatic light mode on architectural plans
  // =========================================================================
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const triggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));

  let activeIndex = -1;

  const formatNum = (n) => String(n).padStart(2, '0');

  const applyNoDimMode = (enabled) => {
    if (!lightbox) return;
    lightbox.classList.toggle('is-no-dim', enabled);
  };

  const showLightboxImage = (index) => {
    if (!triggers.length || !lightboxImg || !lightboxCaption) return;
    activeIndex = (index + triggers.length) % triggers.length;
    const item = triggers[activeIndex];
    lightboxImg.src = item.dataset.lightboxSrc || '';
    lightboxImg.alt = item.dataset.lightboxCaption || '';
    lightboxCaption.textContent = item.dataset.lightboxCaption || '';
    if (lightboxCounter) {
      lightboxCounter.textContent = `${formatNum(activeIndex + 1)} / ${formatNum(triggers.length)}`;
    }
    const single = triggers.length <= 1;
    if (lightboxPrev) lightboxPrev.hidden = single;
    if (lightboxNext) lightboxNext.hidden = single;
    applyNoDimMode(item.dataset.lightboxNoDim === 'true');
  };

  const openLightbox = (index) => {
    if (!lightbox) return;
    showLightboxImage(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg?.removeAttribute('src');
    document.body.style.overflow = '';
  };

  triggers.forEach((trigger, index) => {
    trigger.addEventListener('click', () => openLightbox(index));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => showLightboxImage(activeIndex - 1));
  lightboxNext?.addEventListener('click', () => showLightboxImage(activeIndex + 1));

  lightbox?.addEventListener('click', (event) => {
    if (
      event.target === lightbox ||
      event.target.classList.contains('lightbox__stage') ||
      event.target.classList.contains('lightbox__figure')
    ) {
      closeLightbox();
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (navDrawer?.classList.contains('is-open')) setDrawerOpen(false);
      if (lightbox?.classList.contains('is-open')) closeLightbox();
    } else if (lightbox?.classList.contains('is-open') && triggers.length > 1) {
      if (event.key === 'ArrowLeft') showLightboxImage(activeIndex - 1);
      if (event.key === 'ArrowRight') showLightboxImage(activeIndex + 1);
    }
  });

  // =========================================================================
  // 4. Contact Form validation
  // =========================================================================
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  contactForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!formStatus) return;

    const nameInput = contactForm.querySelector('input[name="name"]');
    const phoneInput = contactForm.querySelector('input[name="phone"]');
    const emailInput = contactForm.querySelector('input[name="email"]');
    const consentInput = contactForm.querySelector('input[name="consent"]');

    contactForm.querySelectorAll('.contact-form__field').forEach((field) => {
      field.classList.remove('is-invalid');
    });

    const nameVal = nameInput?.value.trim() || '';
    const phoneVal = phoneInput?.value.trim() || '';
    const emailVal = emailInput?.value.trim() || '';
    const phoneDigits = (phoneVal.match(/\d/g) || []).length;

    const missingName = !nameVal;
    const invalidPhone = !phoneVal || phoneDigits < 7;
    const invalidEmail = Boolean(emailVal) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
    const missingConsent = !consentInput?.checked;

    if (missingName) nameInput?.closest('.contact-form__field')?.classList.add('is-invalid');
    if (invalidPhone) phoneInput?.closest('.contact-form__field')?.classList.add('is-invalid');
    if (invalidEmail) emailInput?.closest('.contact-form__field')?.classList.add('is-invalid');

    if (missingName) {
      formStatus.textContent = 'Пожалуйста, укажите имя.';
      formStatus.classList.add('is-error');
      nameInput?.focus();
      return;
    }

    if (invalidPhone) {
      formStatus.textContent = 'Пожалуйста, укажите корректный номер телефона.';
      formStatus.classList.add('is-error');
      phoneInput?.focus();
      return;
    }

    if (invalidEmail) {
      formStatus.textContent = 'Пожалуйста, проверьте адрес электронной почты.';
      formStatus.classList.add('is-error');
      emailInput?.focus();
      return;
    }

    if (missingConsent) {
      formStatus.textContent = 'Необходимо подтвердить согласие на обработку персональных данных.';
      formStatus.classList.add('is-error');
      consentInput?.focus();
      return;
    }

    formStatus.classList.remove('is-error');
    formStatus.textContent = 'Спасибо! Заявка отправлена — мы свяжемся с вами в ближайшее время.';
    contactForm.reset();
  });

  contactForm?.querySelectorAll('.contact-form__consent-text a').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.stopPropagation();
    });
  });

  // =========================================================================
  // 5. Cookie Consent Banner
  // =========================================================================
  const initCookieBanner = () => {
    try {
      if (window.localStorage.getItem('ahma_cookie_consent') === 'accepted') return;
    } catch (_) {}

    const banner = document.createElement('aside');
    banner.className = 'cookie-banner';
    banner.id = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', 'Уведомление об использовании файлов cookie');
    banner.innerHTML = `
      <p class="cookie-banner__text">
        Мы используем файлы cookie, а также сервисы Яндекс.Метрика (ООО «ЯНДЕКС») и Google Analytics (Google LLC) для сбора маркетинговой статистики и стабильной работы сайта. Нажимая «Принять», вы соглашаетесь с <a href="privacy.html">Политикой обработки персональных данных</a>.
      </p>
      <div class="cookie-banner__actions">
        <button type="button" class="cookie-banner__accept" id="cookie-accept">Принять</button>
        <a href="privacy.html" class="cookie-banner__more">Подробнее</a>
      </div>
    `;
    document.body.appendChild(banner);

    window.setTimeout(() => {
      banner.classList.add('is-visible');
    }, 450);

    const acceptBtn = banner.querySelector('#cookie-accept');
    acceptBtn?.addEventListener('click', () => {
      try {
        window.localStorage.setItem('ahma_cookie_consent', 'accepted');
      } catch (_) {}
      banner.classList.remove('is-visible');
      window.setTimeout(() => banner.remove(), 350);
    });
  };

  initCookieBanner();
})();
