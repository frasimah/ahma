(() => {
  // 1. Header scroll border & dark-ink state
  const header = document.getElementById('site-header');
  const isHeroHeader = header && !header.classList.contains('site-header--solid');

  const onScroll = () => {
    if (!header) return;
    const scrolled = window.scrollY > (isHeroHeader ? Math.max(window.innerHeight * 0.45, 220) : 20);
    header.classList.toggle('is-scrolled', scrolled);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. Left-sliding Navigation Drawer (Меню · слева)
  const menuToggle = document.getElementById('menu-toggle');
  const navDrawer = document.getElementById('nav-drawer');
  const closeDrawerTriggers = document.querySelectorAll('[data-close-drawer]');

  const setDrawerOpen = (open) => {
    if (!navDrawer || !menuToggle) return;
    navDrawer.classList.toggle('is-open', open);
    navDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  menuToggle?.addEventListener('click', () => {
    setDrawerOpen(!navDrawer?.classList.contains('is-open'));
  });
  closeDrawerTriggers.forEach((el) => el.addEventListener('click', () => setDrawerOpen(false)));

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  navDrawer?.querySelectorAll('.nav-drawer__links a').forEach((link) => {
    if (link.getAttribute('href') === currentPage) {
      link.setAttribute('aria-current', 'page');
    }
  });

  // 3. Lightbox (counter + automatic light mode on architectural plans)
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let lightboxTriggers = [];
  let activeIndex = -1;

  const formatNum = (n) => String(n).padStart(2, '0');

  const applyNoDimMode = (enabled) => {
    if (!lightbox) return;
    lightbox.classList.toggle('is-no-dim', enabled);
  };

  const showLightboxImage = (index) => {
    if (!lightboxTriggers.length || !lightboxImg || !lightboxCaption) return;
    activeIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
    const item = lightboxTriggers[activeIndex];
    lightboxImg.src = item.dataset.lightboxSrc || '';
    lightboxImg.alt = item.dataset.lightboxCaption || '';
    lightboxCaption.textContent = item.dataset.lightboxCaption || '';
    if (lightboxCounter) {
      lightboxCounter.textContent = `${formatNum(activeIndex + 1)} / ${formatNum(lightboxTriggers.length)}`;
    }
    const single = lightboxTriggers.length <= 1;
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

  const bindLightboxTriggers = () => {
    lightboxTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
    lightboxTriggers.forEach((trigger, index) => {
      trigger.onclick = () => openLightbox(index);
    });
  };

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

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (navDrawer?.classList.contains('is-open')) setDrawerOpen(false);
      if (lightbox?.classList.contains('is-open')) closeLightbox();
    } else if (lightbox?.classList.contains('is-open') && lightboxTriggers.length > 1) {
      if (event.key === 'ArrowLeft') showLightboxImage(activeIndex - 1);
      if (event.key === 'ArrowRight') showLightboxImage(activeIndex + 1);
    }
  });

  // 4. Media page interactive news preview
  const newsItems = document.querySelectorAll('.media-news-item');
  const newsPreviewImg = document.getElementById('media-preview-img');
  const newsPreviewLink = document.getElementById('media-preview-link');
  if (newsItems.length && newsPreviewImg) {
    newsItems.forEach((item) => {
      const activate = () => {
        newsItems.forEach((el) => el.classList.toggle('is-active', el === item));
        const src = item.dataset.previewSrc;
        if (src) newsPreviewImg.src = src;
        if (newsPreviewLink && item.dataset.articleHref) {
          newsPreviewLink.href = item.dataset.articleHref;
        }
      };
      item.addEventListener('mouseenter', activate);
      item.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        activate();
      });
    });
  }

  // 4b. Dynamic Media Article Renderer (article.html?id=...)
  const articleRoot = document.getElementById('article-page-root');
  if (articleRoot && Array.isArray(window.AHMA_MEDIA)) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || 'pool-villa';
    const list = window.AHMA_MEDIA;
    const idx = Math.max(list.findIndex((a) => a.id === id), 0);
    const article = list[idx];
    const nextArticle = list[(idx + 1) % list.length];

    document.title = `${article.title} — Медиа — АХМА`;

    const sectionsHtml = article.sections
      .map(
        (sec) => `
        <div class="article-section">
          <h2>${sec.heading}</h2>
          ${sec.paragraphs.map((p) => `<p>${p}</p>`).join('')}
        </div>`
      )
      .join('');

    const extraHtml = article.extraImage
      ? `
        <figure class="article-figure">
          <div class="article-figure__frame">
            <button
              type="button"
              class="project-trigger"
              data-lightbox-src="${article.extraImage}"
              data-lightbox-caption="${article.extraCaption || article.title}"
              aria-label="Увеличить изображение"
            >
              <img decoding="async" src="${article.extraImage}" alt="${article.extraCaption || article.title}" loading="lazy" />
            </button>
          </div>
          ${article.extraCaption ? `<figcaption>${article.extraCaption}</figcaption>` : ''}
        </figure>`
      : '';

    articleRoot.innerHTML = `
      <article class="container">
        <header class="article-hero">
          <div class="article-meta">
            <a href="media.html" class="article-back">←&nbsp;&nbsp;Все материалы</a>
            <span>${article.tag} · ${article.date}</span>
          </div>
          <h1 class="display-heading article-title">${article.title}</h1>
          <p class="lead-copy article-lead">${article.lead}</p>
        </header>

        <figure class="article-cover">
          <button
            type="button"
            class="project-trigger"
            data-lightbox-src="${article.cover}"
            data-lightbox-caption="${article.coverCaption || article.title}"
            ${article.coverNoDim ? 'data-lightbox-no-dim="true"' : ''}
            aria-label="Увеличить обложку"
          >
            <img decoding="async" src="${article.cover}" alt="${article.title}" />
          </button>
        </figure>

        <div class="article-body">
          ${sectionsHtml}
          ${extraHtml}
        </div>

        <nav class="case-nav" aria-label="Навигация по материалам">
          <a href="media.html">←&nbsp;&nbsp;Все материалы</a>
          <a href="article.html?id=${nextArticle.id}">${nextArticle.title}&nbsp;&nbsp;→</a>
        </nav>
      </article>
    `;
  }

  // 5. Projects Archive category filter (projects.html)
  const filterBtns = document.querySelectorAll('[data-projects-filter]');
  const feedCards = document.querySelectorAll('[data-project-cat]');
  if (filterBtns.length && feedCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.projectsFilter || 'all';
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        feedCards.forEach((card) => {
          const visible = filter === 'all' || card.dataset.projectCat === filter;
          card.classList.toggle('is-hidden', !visible);
        });
        document.querySelectorAll('.projects-feed__pair').forEach((pair) => {
          const anyVisible = Array.from(pair.children).some((c) => !c.classList.contains('is-hidden'));
          pair.classList.toggle('is-hidden', !anyVisible);
        });
        window.ScrollTrigger?.refresh();
        window.__AHMA_LENIS__?.resize();
      });
    });
  }

  // 6. Dynamic Project Case Study Renderer (project.html?id=...)
  const projectRoot = document.getElementById('project-page-root');
  if (projectRoot && Array.isArray(window.AHMA_PROJECTS)) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || 'bolshoe-ozero';
    const list = window.AHMA_PROJECTS;
    const idx = Math.max(list.findIndex((p) => p.id === id), 0);
    const project = list[idx];
    const nextProject = list[(idx + 1) % list.length];

    document.title = `${project.title} — АХМА`;

    const specsHtml = project.specs
      .map(
        (s) => `
        <div class="case-specs__row">
          <p>${s.label}</p>
          <p>${s.value}</p>
        </div>`
      )
      .join('');

    const conceptHtml = project.concept.map((p) => `<p>${p}</p>`).join('');

    const galleryHtml = project.gallery
      .map((row) => {
        if (row.type === 'pair') {
          const items = row.items
            .map(
              (img) => `
              <figure class="case-gallery__pair-item ${img.noDim ? 'case-gallery__plan-item' : ''}">
                <button
                  type="button"
                  class="project-trigger"
                  data-lightbox-src="${img.src}"
                  data-lightbox-caption="${project.title} · ${img.caption}"
                  ${img.noDim ? 'data-lightbox-no-dim="true"' : ''}
                  aria-label="Увеличить: ${img.caption}"
                >
                  <img decoding="async" src="${img.src}" alt="${img.caption}" loading="lazy" />
                </button>
              </figure>`
            )
            .join('');
          return `<div class="case-gallery__pair">${items}</div>`;
        }
        const img = row.items[0];
        return `
          <figure class="case-gallery__wide ${img.noDim ? 'case-gallery__plan-item' : ''}">
            <button
              type="button"
              class="project-trigger"
              data-lightbox-src="${img.src}"
              data-lightbox-caption="${project.title} · ${img.caption}"
              ${img.noDim ? 'data-lightbox-no-dim="true"' : ''}
              aria-label="Увеличить: ${img.caption}"
            >
              <img decoding="async" src="${img.src}" alt="${img.caption}" loading="lazy" />
            </button>
          </figure>`;
      })
      .join('');

    const videoHtml = project.video
      ? `
        <figure class="case-video">
          <video controls autoplay muted loop playsinline preload="metadata" poster="${project.hero}">
            <source src="${project.video}" type="video/mp4" />
          </video>
        </figure>`
      : '';

    projectRoot.innerHTML = `
      <section class="case-hero" aria-label="Обложка проекта">
        <button
          type="button"
          class="case-hero__btn"
          data-lightbox-src="${project.hero}"
          data-lightbox-caption="${project.title}"
          aria-label="Открыть обложку проекта: ${project.title}"
        >
          <img decoding="async" src="${project.hero}" alt="${project.title}" />
        </button>
        <div class="case-hero__vignette" aria-hidden="true"></div>
      </section>

      <section class="container">
        <div class="case-overview">
          <h1 class="display-heading">${project.title}</h1>
          <div class="case-specs">${specsHtml}</div>
          <div class="case-concept">
            <h2 class="display-sm">Концепция</h2>
            ${conceptHtml}
          </div>
        </div>

        <div class="case-gallery">${galleryHtml}${videoHtml}</div>

        <nav class="case-nav" aria-label="Навигация по проектам">
          <a href="projects.html">←&nbsp;&nbsp;Все проекты</a>
          <a href="project.html?id=${nextProject.id}">${nextProject.title}&nbsp;&nbsp;→</a>
        </nav>
      </section>
    `;
  }

  // 5b. Bureau globe city pins + interactive on-map project bubbles
  const geoGlobe = document.getElementById('bureau-geo-globe');
  const geoBubblesWrap = document.getElementById('geo-bubbles');
  const geoLinesSvg = document.getElementById('geo-bubbles-lines');
  const geoCities = document.querySelectorAll('.bureau-geo__item[data-city], .bureau-geo__pin[data-city]');

  if (geoGlobe && geoBubblesWrap && geoCities.length) {
    const GEO_PROJECTS = {
      spb: [
        {
          title: 'Резиденция у Большого Озера',
          meta: '1 753 м² · Лен. область',
          thumb: 'assets/pages/cover-bolshoe-ozero.webp',
          href: 'project.html?id=bolshoe-ozero',
          x: 68, y: 17
        },
        {
          title: 'Посёлок на оз. Нахимовское',
          meta: '8 резиденций · 1,6 га',
          thumb: 'assets/pages/cover-nahimovskoe.webp',
          href: 'project.html?id=nahimovskoe',
          x: 24, y: 21
        },
        {
          title: 'Эко-отель 4★ в Карелии',
          meta: 'Карелия · отель и виллы',
          thumb: 'assets/pages/cover-karelia.webp',
          href: 'project.html?id=karelia',
          x: 22, y: 39
        }
      ],
      msk: [
        {
          title: 'Резиденция в Красногорске',
          meta: '1 159 м² · Подмосковье',
          thumb: 'assets/pages/cover-krasnogorsk.webp',
          href: 'project.html?id=krasnogorsk',
          x: 72, y: 25
        }
      ],
      rnd: [
        {
          title: 'Дом-айсберг в Крыму',
          meta: 'Юг России · частная вилла',
          thumb: 'assets/pages/cover-crimea.webp',
          href: 'project.html?id=crimea',
          x: 24, y: 52
        }
      ],
      bali: [
        {
          title: 'Курорт в Индонезии',
          meta: 'о. Лабуан · отель и виллы',
          thumb: 'assets/pages/cover-indonesia.webp',
          href: 'project.html?id=indonesia',
          x: 54, y: 61
        }
      ]
    };

    let selectedCity = null;
    let hoveredCity = null;

    const syncHighlight = () => {
      const active = hoveredCity || selectedCity;
      geoCities.forEach((el) => {
        const isCurrent = Boolean(active) && el.dataset.city === active;
        const isSelected = Boolean(selectedCity) && el.dataset.city === selectedCity;
        el.classList.toggle('is-active', isCurrent || isSelected);
        if (el.hasAttribute('aria-expanded')) {
          el.setAttribute('aria-expanded', String(isSelected));
        }
      });
    };

    const geoMapArea = geoGlobe.querySelector('.bureau-geo__map-area') || geoGlobe;

    const drawLines = () => {
      if (!geoLinesSvg) return;
      geoLinesSvg.innerHTML = '';
      if (!selectedCity || window.innerWidth <= 1100) return;

      const pin = geoMapArea.querySelector(`.bureau-geo__pin[data-city="${selectedCity}"] .bureau-geo__pin-dot`);
      const bubbles = geoBubblesWrap.querySelectorAll('.bureau-geo__bubble');
      if (!pin || !bubbles.length) return;

      const gRect = geoMapArea.getBoundingClientRect();
      const pRect = pin.getBoundingClientRect();
      const x1 = pRect.left - gRect.left + pRect.width / 2;
      const y1 = pRect.top - gRect.top + pRect.height / 2;

      geoLinesSvg.setAttribute('viewBox', `0 0 ${gRect.width} ${gRect.height}`);

      bubbles.forEach((bubble) => {
        const bRect = bubble.getBoundingClientRect();
        const bCenterX = bRect.left - gRect.left + bRect.width / 2;
        const x2 = bCenterX < x1
          ? bRect.right - gRect.left - 8
          : bRect.left - gRect.left + 8;
        const y2 = bRect.top - gRect.top + bRect.height / 2;

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1.toFixed(1));
        line.setAttribute('y1', y1.toFixed(1));
        line.setAttribute('x2', x2.toFixed(1));
        line.setAttribute('y2', y2.toFixed(1));
        geoLinesSvg.appendChild(line);
      });
    };

    const closeBubbles = () => {
      selectedCity = null;
      geoBubblesWrap.innerHTML = '';
      if (geoLinesSvg) geoLinesSvg.innerHTML = '';
      geoGlobe.classList.remove('has-bubbles');
      syncHighlight();
    };

    const openBubbles = (city) => {
      const items = GEO_PROJECTS[city];
      if (!items) return;
      if (selectedCity === city) {
        closeBubbles();
        return;
      }
      selectedCity = city;
      geoGlobe.classList.add('has-bubbles');

      geoBubblesWrap.innerHTML = items.map((item) => `
        <a class="bureau-geo__bubble" href="${item.href}" style="left: ${item.x}%; top: ${item.y}%;">
          <img class="bureau-geo__bubble-thumb" src="${item.thumb}" alt="" width="40" height="40" decoding="async" />
          <span class="bureau-geo__bubble-body">
            <span class="bureau-geo__bubble-title">${item.title}</span>
            <span class="bureau-geo__bubble-meta">${item.meta}</span>
          </span>
          <span class="bureau-geo__bubble-arrow" aria-hidden="true">↗</span>
        </a>
      `).join('');

      const rendered = geoBubblesWrap.querySelectorAll('.bureau-geo__bubble');
      rendered.forEach((el, idx) => {
        el.style.transitionDelay = `${idx * 45}ms`;
      });

      requestAnimationFrame(() => {
        rendered.forEach((el) => el.classList.add('is-visible'));
        drawLines();
      });

      syncHighlight();
    };

    geoCities.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        hoveredCity = el.dataset.city;
        syncHighlight();
      });
      el.addEventListener('mouseleave', () => {
        hoveredCity = null;
        syncHighlight();
      });
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        openBubbles(el.dataset.city);
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openBubbles(el.dataset.city);
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (!selectedCity) return;
      if (e.target.closest('#bureau-geo-globe') || e.target.closest('.bureau-geo__list')) return;
      closeBubbles();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && selectedCity) closeBubbles();
    });

    window.addEventListener('resize', drawLines);
  }

  bindLightboxTriggers();

  // 7. Cookie Consent Banner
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
