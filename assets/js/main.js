/* ==========================================================================
   Culture Art Academy & Hope 4 Art Foundation — Interactive UI Engine
   ========================================================================== */

(() => {
  'use strict';

  // --- Footer Year ---
  document.querySelectorAll('[data-current-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // --- Toast Notification ---
  let toastTimeout;
  function showToast(message) {
    let toast = document.getElementById('siteToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'siteToast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f3c158" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
      <span>${message}</span>
    `;
    toast.classList.add('is-visible');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3000);
  }

  // --- Copy Helper ---
  async function copyText(text, successMsg, triggerBtn) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const tmp = document.createElement('textarea');
      tmp.value = text;
      tmp.style.position = 'fixed';
      tmp.style.opacity = '0';
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      document.body.removeChild(tmp);
    }
    showToast(successMsg || 'Copied to clipboard');
    if (triggerBtn) {
      const original = triggerBtn.dataset.originalLabel || triggerBtn.textContent.trim();
      triggerBtn.dataset.originalLabel = original;
      triggerBtn.textContent = 'Copied!';
      setTimeout(() => {
        triggerBtn.textContent = original;
      }, 2000);
    }
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-copy');
      const msg = btn.getAttribute('data-copy-msg') || 'Copied to clipboard';
      copyText(val, msg, btn);
    });
  });

  // --- Scroll-Aware Header ---
  const header = document.getElementById('siteHeader');
  function updateHeader() {
    if (!header) return;
    if (window.scrollY > 32) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // --- Mobile Navigation Drawer ---
  const mobileDrawer = document.getElementById('mobileDrawer');
  const openMenuBtn = document.getElementById('openMobileMenu');
  const closeMenuBtn = document.getElementById('closeMobileMenu');

  function setDrawerOpen(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (openMenuBtn) openMenuBtn.setAttribute('aria-expanded', String(open));
  }

  if (openMenuBtn) openMenuBtn.addEventListener('click', () => setDrawerOpen(true));
  if (closeMenuBtn) closeMenuBtn.addEventListener('click', () => setDrawerOpen(false));
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll('a, button[data-close-drawer]').forEach((el) => {
      el.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  // --- Hero Ambient Crossfade Slideshow ---
  const heroSlides = Array.from(document.querySelectorAll('[data-hero-slide]'));
  const heroDots = Array.from(document.querySelectorAll('[data-hero-dot]'));
  const heroCaptionEl = document.getElementById('heroSlideCaption');
  if (heroSlides.length > 1) {
    let activeSlide = 0;
    let slideTimer;

    function activateSlide(index) {
      activeSlide = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === activeSlide);
      });
      heroDots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === activeSlide);
        dot.setAttribute('aria-pressed', String(i === activeSlide));
      });
      if (heroCaptionEl) {
        const cap = heroSlides[activeSlide].getAttribute('data-caption');
        if (cap) heroCaptionEl.textContent = cap;
      }
    }

    function restartTimer() {
      clearInterval(slideTimer);
      slideTimer = setInterval(() => activateSlide(activeSlide + 1), 6500);
    }

    heroDots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        activateSlide(idx);
        restartTimer();
      });
    });

    activateSlide(0);
    restartTimer();
  }

  // --- Scroll Reveal Choreography ---
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute('data-reveal-delay');
            if (delay) entry.target.style.transitionDelay = `${delay}ms`;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // --- Animated Stat Counters ---
  const counterEls = document.querySelectorAll('[data-count-to]');
  if (counterEls.length > 0 && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count-to'), 10);
          const suffix = el.getAttribute('data-count-suffix') || '';
          const prefix = el.getAttribute('data-count-prefix') || '';
          const duration = 1200;
          const start = performance.now();

          function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);
            el.textContent = `${prefix}${current}${suffix}`;
            if (progress < 1) {
              requestAnimationFrame(tick);
            } else {
              el.textContent = `${prefix}${target}${suffix}`;
            }
          }
          requestAnimationFrame(tick);
          observer.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  }

  // --- Accessible Modals (Donate & Connect/Inquire) ---
  let activeModal = null;

  function openModal(modalId, contextTopic) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    if (activeModal && activeModal !== modal) closeModal(activeModal);

    if (contextTopic && modalId === 'inquireModal') {
      const topicSelect = modal.querySelector('#inquiryTopic');
      if (topicSelect) {
        const option = Array.from(topicSelect.options).find(
          (o) => o.value.toLowerCase() === contextTopic.toLowerCase()
        );
        if (option) topicSelect.value = option.value;
      }
    }

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    activeModal = modal;

    const focusTarget = modal.querySelector('button, input, select, [tabindex="0"]');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 60);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (activeModal === modal) activeModal = null;
    if (!document.getElementById('museumLightbox')?.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-open-modal');
      const topic = btn.getAttribute('data-modal-topic');
      setDrawerOpen(false);
      openModal(id, topic);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-backdrop');
      closeModal(modal);
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  // Inquiry Form Handler (builds pre-filled email + offers clipboard copy fallback)
  const inquiryForm = document.getElementById('inquiryForm');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = inquiryForm.querySelector('#inquiryName')?.value.trim() || 'A Friend of Art';
      const topic = inquiryForm.querySelector('#inquiryTopic')?.value || 'General Inquiry';
      const note = inquiryForm.querySelector('#inquiryNote')?.value.trim() || '';

      const subject = `[${topic}] — Message from ${name}`;
      const body = `Hello Culture Art Academy Team,\n\nMy name is ${name}.\nI am reaching out regarding: ${topic}.\n\n${note}\n\nWarm regards,\n${name}`;
      const mailto = `mailto:culturearta@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      window.location.href = mailto;
      showToast('Opening your email app with a pre-filled message');
      closeModal(document.getElementById('inquireModal'));
    });
  }

  // --- Museum Lightbox Engine ---
  const lightbox = document.getElementById('museumLightbox');
  const lbImg = document.getElementById('lightboxImage');
  const lbTitle = document.getElementById('lightboxTitle');
  const lbCollection = document.getElementById('lightboxCollection');
  const lbCounter = document.getElementById('lightboxCounter');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');
  const lbClose = document.getElementById('lightboxClose');

  let currentItems = [];
  let currentIndex = 0;

  function renderLightboxItem() {
    if (!currentItems.length || !lbImg) return;
    const item = currentItems[currentIndex];
    lbImg.style.opacity = '0.25';
    lbImg.style.transform = 'scale(0.985)';

    const nextSrc = item.src;
    const preloader = new Image();
    preloader.onload = () => {
      lbImg.src = nextSrc;
      lbImg.alt = item.title;
      lbImg.style.opacity = '1';
      lbImg.style.transform = 'scale(1)';
    };
    preloader.onerror = () => {
      lbImg.src = nextSrc;
      lbImg.style.opacity = '1';
      lbImg.style.transform = 'scale(1)';
    };
    preloader.src = nextSrc;

    if (lbTitle) lbTitle.textContent = item.title;
    if (lbCollection) lbCollection.textContent = item.collection;
    if (lbCounter) {
      const idxStr = String(currentIndex + 1).padStart(2, '0');
      const totalStr = String(currentItems.length).padStart(2, '0');
      lbCounter.textContent = `${idxStr} / ${totalStr}`;
    }
  }

  function openLightbox(triggerEl) {
    if (!lightbox) return;
    const group = triggerEl.getAttribute('data-lightbox-group');
    const selector = group
      ? `[data-lightbox-src][data-lightbox-group="${CSS.escape(group)}"]`
      : '[data-lightbox-src]';

    const nodes = Array.from(document.querySelectorAll(selector)).filter((n) => {
      const sec = n.closest('[data-event-section]');
      return !sec || !sec.classList.contains('hidden');
    });

    const seen = new Set();
    currentItems = [];
    nodes.forEach((n) => {
      const src = n.getAttribute('data-lightbox-src');
      if (!src || seen.has(src)) return;
      seen.add(src);
      currentItems.push({
        src,
        title: n.getAttribute('data-lightbox-title') || n.querySelector('img')?.alt || 'Gallery Work',
        collection: n.getAttribute('data-lightbox-collection') || 'Culture Art Academy Archive',
      });
    });

    const targetSrc = triggerEl.getAttribute('data-lightbox-src');
    currentIndex = Math.max(0, currentItems.findIndex((i) => i.src === targetSrc));

    renderLightboxItem();
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lbClose) setTimeout(() => lbClose.focus(), 50);
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    if (!activeModal) document.body.style.overflow = '';
  }

  function stepLightbox(delta) {
    if (!currentItems.length) return;
    currentIndex = (currentIndex + delta + currentItems.length) % currentItems.length;
    renderLightboxItem();
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((item) => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1));
  if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1));
  if (lbClose) lbClose.addEventListener('click', closeLightbox);

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-stage')) {
        closeLightbox();
      }
    });

    // Touch Swipe Support
    let touchStartX = 0;
    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    lightbox.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 48) {
        stepLightbox(diff < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  // Global Keyboard Shortcuts
  document.addEventListener('keydown', (e) => {
    if (lightbox && lightbox.classList.contains('is-open')) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      return;
    }
    if (activeModal && e.key === 'Escape') {
      closeModal(activeModal);
      return;
    }
    if (mobileDrawer && mobileDrawer.classList.contains('is-open') && e.key === 'Escape') {
      setDrawerOpen(false);
    }
  });

  // --- Events Page Category Filter ---
  const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
  const eventSections = Array.from(document.querySelectorAll('[data-event-section]'));
  const visibleCountEl = document.getElementById('visibleCollectionCount');

  if (filterBtns.length && eventSections.length) {
    function applyFilter(category) {
      let visibleCount = 0;
      eventSections.forEach((sec) => {
        const secCat = sec.getAttribute('data-category') || '';
        const match = category === 'all' || secCat === category;
        sec.classList.toggle('hidden', !match);
        if (match) visibleCount += 1;
      });

      filterBtns.forEach((btn) => {
        const isActive = btn.getAttribute('data-filter') === category;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      if (visibleCountEl) {
        visibleCountEl.textContent = `${visibleCount} ${visibleCount === 1 ? 'Collection' : 'Collections'}`;
      }
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-filter');
        applyFilter(cat);
      });
    });
  }

  // --- Living Art Vector Animation (Gliding Paintbrush & Calligraphic Ribbons) ---
  function initArtVectorAnimation() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const stage = document.createElement('div');
    stage.className = 'art-vector-stage';
    stage.setAttribute('aria-hidden', 'true');

    stage.innerHTML = `
      <svg class="art-vector-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" xmlns="${SVG_NS}">
        <!-- Invisible trajectory guide path -->
        <path id="artPathMain" fill="none" stroke="none" />

        <!-- Subtle Vector Artist Riding a Flying Paintbrush (anchored at bristle tip 0,0; flying toward +X) -->
        <g id="artBrushGroup" opacity="0">
          <g class="art-rider-bob">
            <!-- Natural sable bristles with a subtle dab of ochre paint at the tip -->
            <g class="art-bristle-sway">
              <path d="M 0,0 C 9,-7.5 21,-7.5 30,-4.8 L 30,4.8 C 21,7.5 9,7.5 0,0 Z" fill="#5a3b26" />
              <path d="M 0,0 C 5,-3.2 10,-3 14,-1.5 L 14,1.5 C 10,3 5,3.2 0,0 Z" fill="#e29e1d" />
              <line x1="15" y1="-2.2" x2="28" y2="-2.8" stroke="#3c2617" stroke-width="0.9" stroke-linecap="round" />
              <line x1="15" y1="2.2" x2="28" y2="2.8" stroke="#3c2617" stroke-width="0.9" stroke-linecap="round" />
            </g>

            <!-- Metallic brass ferrule -->
            <rect x="29" y="-4.8" width="15" height="9.6" rx="1.6" fill="#d4a238" stroke="#181614" stroke-width="1" />
            <line x1="34" y1="-4.8" x2="34" y2="4.8" stroke="#8a5f12" stroke-width="1" />
            <line x1="39.5" y1="-4.8" x2="39.5" y2="4.8" stroke="#8a5f12" stroke-width="1" />

            <!-- Sculpted wooden paintbrush handle -->
            <path d="M 44,-4.2 C 67,-5.4 100,-4.2 130,-1.6 C 134,-1.1 134,1.1 130,1.6 C 100,4.2 67,5.4 44,4.2 Z" fill="#2c221b" stroke="#f3c158" stroke-width="0.9" />
            <path d="M 48,-1.5 C 70,-2.3 98,-1.8 124,-0.5" fill="none" stroke="rgba(255,255,255,0.32)" stroke-width="1" stroke-linecap="round" />

            <!-- Flowing artist scarf fluttering behind -->
            <g class="art-cape-flutter">
              <path d="M 86,-22 C 66,-28 48,-24 26,-29 C 38,-20 46,-14 30,-12 C 50,-11 66,-13 83,-14 Z" fill="#a83b19" opacity="0.88" />
              <path d="M 84,-20 C 68,-24 53,-21 37,-24 C 47,-19 56,-15 79,-16 Z" fill="#f3c158" opacity="0.78" />
            </g>

            <!-- Back leg & boot tucked under handle -->
            <path d="M 73,-5 L 66,8 L 57,10" fill="none" stroke="#1b2a41" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M 59,10 L 53,12" stroke="#e29e1d" stroke-width="4.2" stroke-linecap="round" />

            <!-- Artist torso (leaning forward in emerald smock) -->
            <path d="M 71,-6 C 72,-18 79,-26 89,-27 C 96,-27 101,-22 98,-13 L 92,-4 Z" fill="#196b4b" stroke="#11100e" stroke-width="1" />
            <path d="M 81,-25 L 87,-6" stroke="#faf7f2" stroke-width="1.8" stroke-linecap="round" opacity="0.85" />

            <!-- Front leg straddling handle -->
            <path d="M 79,-4 L 74,10 L 64,13" fill="none" stroke="#243b5e" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M 66,13 L 59,15" stroke="#f3c158" stroke-width="4.5" stroke-linecap="round" />

            <!-- Raised back arm holding wooden painter's palette -->
            <path d="M 81,-21 L 67,-34" fill="none" stroke="#196b4b" stroke-width="4.4" stroke-linecap="round" />
            <circle cx="65" cy="-35.5" r="2.6" fill="#7c4727" />
            <g transform="translate(55, -42) rotate(-18)">
              <path d="M -11,0 C -11,-7 0,-11 9,-7 C 14,-4 14,4 7,7 C 2,9 -3,6 -3,3 C -3,1 -7,4 -10,3 C -11,2 -11,1 -11,0 Z" fill="#d9a86c" stroke="#4a2e16" stroke-width="1" />
              <circle cx="-4" cy="-4.5" r="1.8" fill="#c84b24" />
              <circle cx="2" cy="-5.2" r="1.8" fill="#f3c158" />
              <circle cx="7.2" cy="-2.2" r="1.8" fill="#196b4b" />
              <circle cx="6.2" cy="3" r="1.8" fill="#2563eb" />
              <circle cx="-5.5" cy="1.2" r="1.5" fill="#181614" />
            </g>

            <!-- Forward arm steering the flying brush handle -->
            <path d="M 92,-20 L 106,-10 L 111,-3" fill="none" stroke="#196b4b" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="111.5" cy="-2.5" r="3" fill="#7c4727" stroke="#181614" stroke-width="0.7" />

            <!-- Artist Head -->
            <circle cx="96" cy="-34" r="8" fill="#7c4727" stroke="#181614" stroke-width="0.9" />
            <circle cx="99.8" cy="-34.8" r="1.1" fill="#181614" />
            <path d="M 98.5,-30.8 Q 101.2,-30.2 102.5,-31.8" fill="none" stroke="#faf7f2" stroke-width="1.1" stroke-linecap="round" />

            <!-- Iconic Tilted Artist's Beret -->
            <path d="M 85,-38 C 86,-46 98,-48 105,-42 C 107,-40 104,-37 98,-37.5 C 92,-38 86,-36.5 85,-38 Z" fill="#11100e" stroke="#f3c158" stroke-width="0.9" />
            <path d="M 94,-45 L 92,-48.5" stroke="#f3c158" stroke-width="1.5" stroke-linecap="round" />
          </g>
        </g>
      </svg>
    `;

    document.body.appendChild(stage);

    const pathMain = stage.querySelector('#artPathMain');
    const brushGroup = stage.querySelector('#artBrushGroup');

    // Calm, sweeping flight trajectories across the 1440x900 canvas
    const trajectories = [
      {
        main: 'M -120,260 C 260,180 540,380 920,250 C 1180,160 1320,280 1560,210',
        duration: 13500,
      },
      {
        main: 'M 1560,660 C 1180,740 940,520 620,610 C 320,695 160,540 -120,620',
        duration: 14200,
      },
      {
        main: 'M -120,640 C 240,560 520,280 900,360 C 1180,420 1320,260 1560,320',
        duration: 13800,
      },
    ];

    const riderScale = 0.52;
    let trajIndex = 0;
    let totalLen = 0;
    let startTime = 0;
    const pauseGap = 3200;

    function loadTrajectory(idx) {
      const t = trajectories[idx % trajectories.length];
      pathMain.setAttribute('d', t.main);
      totalLen = pathMain.getTotalLength();
      startTime = performance.now();
    }

    loadTrajectory(0);

    function animate(now) {
      const overlayOpen = Boolean(
        activeModal ||
        (lightbox && lightbox.classList.contains('is-open')) ||
        (mobileDrawer && mobileDrawer.classList.contains('is-open'))
      );
      stage.classList.toggle('is-paused', overlayOpen);

      if (!document.hidden && !overlayOpen) {
        const t = trajectories[trajIndex % trajectories.length];
        const elapsed = now - startTime;
        const fullCycle = t.duration + pauseGap;

        if (elapsed >= fullCycle) {
          trajIndex = (trajIndex + 1) % trajectories.length;
          loadTrajectory(trajIndex);
        } else if (elapsed <= t.duration) {
          const headFrac = elapsed / t.duration;
          const dist = headFrac * totalLen;
          const pt = pathMain.getPointAtLength(dist);
          const ahead = pathMain.getPointAtLength(Math.min(totalLen, dist + 6));
          const angle = Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * (180 / Math.PI);
          // Keep the artist 100% upright whether flying left-to-right or right-to-left
          const flipY = Math.abs(angle) > 90 ? -1 : 1;

          // Fade smoothly in/out at screen edges
          const edgeFade = Math.min(headFrac * 10, (1 - headFrac) * 10, 1);
          brushGroup.setAttribute('opacity', Math.max(0, edgeFade * 0.92).toFixed(2));
          brushGroup.setAttribute(
            'transform',
            `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${riderScale}, ${(riderScale * flipY).toFixed(2)})`
          );
        } else {
          brushGroup.setAttribute('opacity', '0');
        }
      }

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  initArtVectorAnimation();
})();
