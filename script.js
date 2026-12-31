/* =========================================================
   Vance & Sterling Legal Counsel - script.js
   Vanilla JavaScript: navbar, drawer, reveal, counters,
   filters, modals, carousel, accordion, form validation
   ========================================================= */

'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Shared settings and state ---------- */
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const AUTO_PLAY_DELAY = 6000;

  const PRACTICE_DETAILS = {
    corporate: {
      title: 'Corporate Law',
      body: "We advise founders, boards and investors at every stage of a company's life, from the first contract to a public offering or sale.",
      items: [
        'Mergers and acquisitions',
        'Shareholder and founder agreements',
        'Corporate governance and compliance',
        'Commercial contracts and negotiations'
      ]
    },
    'real-estate': {
      title: 'Real Estate',
      body: 'Clear, careful counsel on property transactions, leases and financing for buyers, sellers, developers and landlords.',
      items: [
        'Property acquisitions and sales',
        'Commercial and residential leases',
        'Development and construction agreements',
        'Real estate financing and title review'
      ]
    },
    family: {
      title: 'Family Law',
      body: "Thoughtful representation during life's most personal transitions, with a focus on protecting your children and your future.",
      items: [
        'Divorce and legal separation',
        'Child custody and parenting plans',
        'Prenuptial and postnuptial agreements',
        'Spousal support and asset division'
      ]
    },
    litigation: {
      title: 'Civil Litigation',
      body: 'Strategic advocacy in commercial and civil disputes, prepared for resolution at every stage and for trial when necessary.',
      items: [
        'Commercial and contract disputes',
        'Shareholder and partnership litigation',
        'Injunctions and emergency relief',
        'Class actions and appeals'
      ]
    },
    estate: {
      title: 'Estate Planning',
      body: 'Plans that protect your assets, honor your wishes and provide for your family for generations.',
      items: [
        'Wills and revocable trusts',
        'Probate administration',
        'Succession planning for family businesses',
        'Powers of attorney and healthcare directives'
      ]
    },
    ip: {
      title: 'Intellectual Property',
      body: 'Protection and commercialization of your inventions, brand and creative work across key markets.',
      items: [
        'Patent prosecution and portfolio strategy',
        'Trademark registration and enforcement',
        'Copyright and licensing agreements',
        'Trade secret protection'
      ]
    }
  };

  let activeModal = null;
  let lastFocused = null;
  let slideIndex = 0;
  let autoPlayTimer = null;
  let carouselPaused = false;

  /* ---------- Small helpers ---------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /* ---------- Start everything ---------- */
  initNavbar();
  initBackToTop();
  initMobileDrawer();
  initActiveNav();
  initScrollReveal();
  initCounters();
  initPracticeFilter();
  initLearnMore();
  initResultsFilter();
  initCarousel();
  initAccordion();
  initBookingForms();
  initModals();
  initImageFallbacks();
  initPlaceholderLinks();

  /* =======================================================
     NAVBAR
     ======================================================= */
  function initNavbar() {
    const navbar = $('#navbar');

    const handleScroll = () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 24);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  function initBackToTop() {
    const button = $('#back-to-top');

    const handleScroll = () => {
      button.classList.toggle('is-visible', window.scrollY > 600);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    handleScroll();
  }

  function initActiveNav() {
    const sections = [
      ['home', ''],
      ['about', ''],
      ['practice', 'practice'],
      ['attorneys', 'attorneys'],
      ['process', 'process'],
      ['results', 'results'],
      ['estimator', 'results'],
      ['insights', 'insights'],
      ['testimonials', 'testimonials'],
      ['faq', 'faq'],
      ['contact', 'contact']
    ].map(([id, nav]) => ({ element: document.getElementById(id), nav }))
      .filter(section => section.element !== null);

    let queued = false;

    const update = () => {
      queued = false;
      const navbar = $('#navbar');
      const marker = (navbar ? navbar.offsetHeight : 80) + 80;
      let current = '';

      sections.forEach(section => {
        if (section.element.getBoundingClientRect().top <= marker) {
          current = section.nav;
        }
      });

      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom && window.scrollY > 0) {
        current = 'contact';
      }

      setActiveNav(current);
    };

    const requestUpdate = () => {
      if (!queued) {
        queued = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    window.addEventListener('load', update);
    update();
  }

  function setActiveNav(sectionId) {
    $$('.nav-link').forEach(link => {
      const active = link.getAttribute('href') === '#' + sectionId;
      link.classList.toggle('is-active', active);

      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  /* =======================================================
     MOBILE DRAWER
     ======================================================= */
  function initMobileDrawer() {
    const toggle = $('#menu-toggle');
    const overlay = $('#drawer-overlay');

    toggle.addEventListener('click', () => {
      const isOpen = $('#mobile-drawer').classList.contains('is-open');

      if (isOpen) {
        closeMobileDrawer();
      } else {
        openMobileDrawer();
      }
    });

    overlay.addEventListener('click', closeMobileDrawer);

    $$('.mobile-link').forEach(link => {
      link.addEventListener('click', closeMobileDrawer);
    });

    window.matchMedia('(min-width: 1024px)').addEventListener('change', event => {
      if (event.matches && $('#mobile-drawer').classList.contains('is-open')) {
        closeMobileDrawer();
      }
    });
  }

  function openMobileDrawer() {
    const toggle = $('#menu-toggle');

    $('#mobile-drawer').classList.add('is-open');
    $('#drawer-overlay').classList.add('is-open');
    toggle.classList.add('is-active');
    $('#navbar').classList.add('is-drawer-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('menu-open');
  }

  function closeMobileDrawer() {
    const toggle = $('#menu-toggle');

    $('#mobile-drawer').classList.remove('is-open');
    $('#drawer-overlay').classList.remove('is-open');
    toggle.classList.remove('is-active');
    $('#navbar').classList.remove('is-drawer-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
  }

  /* =======================================================
     SCROLL REVEAL (IntersectionObserver)
     ======================================================= */
  function initScrollReveal() {
    const items = $$('.reveal');

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const target = entry.target;
        target.classList.add('is-visible');

        // Remove the stagger delay after it has played,
        // so hover transitions respond instantly.
        setTimeout(() => {
          target.style.transitionDelay = '';
        }, 1400);

        obs.unobserve(target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    items.forEach(item => {
      staggerDelay(item);
      observer.observe(item);
    });
  }

  function staggerDelay(item) {
    const siblings = Array.from(item.parentElement.children)
      .filter(child => child.classList.contains('reveal'));
    const position = siblings.indexOf(item) % 4;

    item.style.transitionDelay = `${position * 110}ms`;
  }

  /* =======================================================
     ANIMATED COUNTERS
     ======================================================= */
  function initCounters() {
    const counters = $$('[data-count]');

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        animateCounter(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.4 });

    counters.forEach(counter => observer.observe(counter));
  }

  function animateCounter(element) {
    const target = parseFloat(element.dataset.count);
    const decimals = parseInt(element.dataset.decimals || '0', 10);
    const prefix = element.dataset.prefix || '';
    const suffix = element.dataset.suffix || '';
    const duration = 1800;
    const startTime = performance.now();

    const step = now => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      element.textContent = formatNumber(target * eased, decimals, prefix, suffix);

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  }

  function formatNumber(value, decimals, prefix, suffix) {
    const [whole, fraction] = value.toFixed(decimals).split('.');
    const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const body = fraction !== undefined ? `${withCommas}.${fraction}` : withCommas;

    return `${prefix}${body}${suffix}`;
  }

  /* =======================================================
     FILTERS (Practice Areas and Case Results)
     ======================================================= */
  function setActiveFilter(buttons, activeButton, isTab) {
    buttons.forEach(button => {
      const isActive = button === activeButton;

      button.classList.toggle('is-active', isActive);

      if (isTab) {
        button.setAttribute('aria-selected', String(isActive));
      } else {
        button.setAttribute('aria-pressed', String(isActive));
      }
    });
  }

  function filterCards(cards, category) {
    cards.forEach(card => {
      const show = category === 'all' || card.dataset.category === category;
      card.classList.toggle('is-hidden', !show);
    });
  }

  function initPracticeFilter() {
    const tabs = $$('.tab-btn');
    const cards = $$('.practice-card');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        setActiveFilter(tabs, tab, true);
        filterCards(cards, tab.dataset.filter);
      });
    });
  }

  function initResultsFilter() {
    const chips = $$('.chip');
    const cards = $$('.metric-card');

    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        setActiveFilter(chips, chip, false);
        filterCards(cards, chip.dataset.resultsFilter);
      });
    });
  }

  /* =======================================================
     PRACTICE DETAIL MODAL ("Learn More")
     ======================================================= */
  function initLearnMore() {
    $$('[data-learn]').forEach(button => {
      button.addEventListener('click', () => {
        openPracticeModal(button.dataset.learn);
      });
    });
  }

  function openPracticeModal(key) {
    const details = PRACTICE_DETAILS[key];

    if (!details) return;

    $('#practice-modal-title').textContent = details.title;
    $('#practice-modal-body').textContent = details.body;

    const list = $('#practice-modal-list');
    list.innerHTML = '';

    details.items.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      list.appendChild(li);
    });

    openModal($('#practice-modal'));
  }

  /* =======================================================
     TESTIMONIAL CAROUSEL
     ======================================================= */
  function initCarousel() {
    const carousel = $('#testimonial-carousel');

    $('#next-slide').addEventListener('click', () => {
      nextSlide();
      startAutoPlay();
    });

    $('#prev-slide').addEventListener('click', () => {
      prevSlide();
      startAutoPlay();
    });

    $$('.dot').forEach(dot => {
      dot.addEventListener('click', () => {
        showSlide(Number(dot.dataset.slide));
        startAutoPlay();
      });
    });

    // Pause on hover or keyboard focus, resume when the user leaves.
    carousel.addEventListener('mouseenter', () => {
      carouselPaused = true;
      stopAutoPlay();
    });

    carousel.addEventListener('mouseleave', () => {
      carouselPaused = false;
      startAutoPlay();
    });

    carousel.addEventListener('focusin', () => {
      carouselPaused = true;
      stopAutoPlay();
    });

    carousel.addEventListener('focusout', () => {
      carouselPaused = false;
      startAutoPlay();
    });

    carousel.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight') {
        nextSlide();
        startAutoPlay();
      }

      if (event.key === 'ArrowLeft') {
        prevSlide();
        startAutoPlay();
      }
    });

    showSlide(0);
    startAutoPlay();
  }

  function showSlide(index) {
    const slides = $$('.slide');
    const dots = $$('.dot');
    const total = slides.length;

    slideIndex = (index + total) % total;

    slides.forEach((slide, position) => {
      const isActive = position === slideIndex;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });

    dots.forEach((dot, position) => {
      dot.classList.toggle('is-active', position === slideIndex);
    });
  }

  function nextSlide() {
    showSlide(slideIndex + 1);
  }

  function prevSlide() {
    showSlide(slideIndex - 1);
  }

  function startAutoPlay() {
    stopAutoPlay();

    if (!carouselPaused) {
      autoPlayTimer = setInterval(nextSlide, AUTO_PLAY_DELAY);
    }
  }

  function stopAutoPlay() {
    if (autoPlayTimer !== null) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  /* =======================================================
     FAQ ACCORDION
     ======================================================= */
  function initAccordion() {
    $$('.accordion-trigger').forEach(trigger => {
      trigger.addEventListener('click', () => {
        toggleAccordionItem(trigger);
      });
    });
  }

  function toggleAccordionItem(trigger) {
    const item = trigger.closest('.accordion-item');
    const shouldOpen = !item.classList.contains('is-open');

    $$('.accordion-item').forEach(other => {
      other.classList.remove('is-open');
      other.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
    });

    if (shouldOpen) {
      item.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    }
  }

  /* =======================================================
     BOOKING FORMS (validation and success states)
     ======================================================= */
  function initBookingForms() {
    $$('.booking-form').forEach(form => {
      $$('input, select, textarea', form).forEach(field => {
        bindField(field);
      });

      form.addEventListener('submit', handleSubmit);
    });
  }

  function bindField(field) {
    field.addEventListener('blur', () => {
      validateField(field);
    });

    // Re-check while typing only after an error is already shown.
    const revalidate = () => {
      if (field.closest('.field').classList.contains('is-invalid')) {
        validateField(field);
      }
    };

    field.addEventListener('input', revalidate);
    field.addEventListener('change', revalidate);
  }

  function getErrorMessage(field) {
    const value = field.value.trim();

    if (field.required && value === '') {
      return 'This field is required.';
    }

    if (field.name === 'fullName' && value.length < 2) {
      return 'Please enter your full name.';
    }

    if (field.type === 'email' && !EMAIL_PATTERN.test(value)) {
      return 'Please enter a valid email address.';
    }

    if (field.type === 'tel' && value.replace(/\D/g, '').length < 7) {
      return 'Please enter a valid phone number.';
    }

    if (field.name === 'caseSummary' && value.length < 15) {
      return 'Please add a short case summary (at least 15 characters).';
    }

    return '';
  }

  function showFieldError(field, message) {
    const wrapper = field.closest('.field');
    const errorElement = document.getElementById(`${field.id}-error`);

    wrapper.classList.toggle('is-invalid', message !== '');
    errorElement.textContent = message;
    field.setAttribute('aria-invalid', String(message !== ''));
  }

  function validateField(field) {
    const message = getErrorMessage(field);
    showFieldError(field, message);

    return message === '';
  }

  function validateForm(form) {
    const fields = $$('input, select, textarea', form);
    let firstInvalid = null;

    fields.forEach(field => {
      const isValid = validateField(field);

      if (!isValid && firstInvalid === null) {
        firstInvalid = field;
      }
    });

    if (firstInvalid !== null) {
      firstInvalid.focus();
    }

    return firstInvalid === null;
  }

  function clearFormErrors(form) {
    $$('input, select, textarea', form).forEach(field => {
      showFieldError(field, '');
    });
  }

  function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;

    if (!validateForm(form)) return;

    form.reset();
    clearFormErrors(form);

    if (form.id === 'booking-form-modal') {
      showModalSuccess();
    } else {
      showInlineSuccess();
    }
  }

  function showModalSuccess() {
    $('#modal-form-view').hidden = true;
    $('#modal-success-view').hidden = false;
  }

  function showInlineSuccess() {
    $('#booking-form-inline').hidden = true;
    $('#inline-success').hidden = false;
  }

  function resetBookingModal() {
    const form = $('#booking-form-modal');

    $('#modal-form-view').hidden = false;
    $('#modal-success-view').hidden = true;
    form.reset();
    clearFormErrors(form);
  }

  /* =======================================================
     MODALS (booking and practice details)
     ======================================================= */
  function initModals() {
    $$('[data-open-modal]').forEach(trigger => {
      trigger.addEventListener('click', event => {
        event.preventDefault();

        const target = document.getElementById(trigger.dataset.openModal);

        closeMobileDrawer();

        if (activeModal !== null) {
          closeModal(activeModal);
        }

        openModal(target);
      });
    });

    $$('[data-close-modal]').forEach(closer => {
      closer.addEventListener('click', () => {
        if (activeModal !== null) {
          closeModal(activeModal);
        }
      });
    });

    document.addEventListener('keydown', handleKeydown);
  }

  function openModal(modal) {
    lastFocused = document.activeElement;
    activeModal = modal;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-open');

    const firstField = modal.querySelector('input, select, textarea') || modal.querySelector('button');

    if (firstField) {
      firstField.focus();
    }
  }

  function closeModal(modal) {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    activeModal = null;
    document.body.classList.remove('menu-open');

    if (modal.id === 'booking-modal') {
      resetBookingModal();
    }

    if (lastFocused !== null) {
      lastFocused.focus();
    }
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      if (activeModal !== null) {
        closeModal(activeModal);
      }

      closeMobileDrawer();
      return;
    }

    if (event.key === 'Tab' && activeModal !== null) {
      trapFocus(event);
    }
  }

  function trapFocus(event) {
    const focusable = $$('button, input, select, textarea, a[href]', activeModal)
      .filter(element => element.offsetParent !== null);

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* =======================================================
     IMAGE FALLBACKS
     ======================================================= */
  function initImageFallbacks() {
    $$('img').forEach(img => {
      const applyFallback = () => {
        if (img.classList.contains('img-fallback')) return;

        img.classList.add('img-fallback');
        img.removeAttribute('srcset');
        img.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">' +
          '<rect width="800" height="1000" fill="#F3F1EC"/>' +
          '<circle cx="400" cy="400" r="120" fill="#E6E2D8"/>' +
          '<path d="M180 860c20-170 120-260 220-260s200 90 220 260z" fill="#E6E2D8"/>' +
          '</svg>'
        );
      };

      img.addEventListener('error', applyFallback);

      if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
        applyFallback();
      }
    });
  }

  /* =======================================================
     PLACEHOLDER LINKS
     ======================================================= */
  function initPlaceholderLinks() {
    $$('a[href="#"]').forEach(link => {
      link.addEventListener('click', event => {
        event.preventDefault();
      });
    });
  }

});


/* =========================================================
   V2 ULTRA-LUXURY INTERACTIONS
   ========================================================= */

(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Intro curtain (auto-dismiss, ~550ms fade) ---------- */
  const preloader = $('#preloader');

  if (preloader) {
    if (reduceMotion) {
      preloader.remove();
    } else {
      window.setTimeout(() => preloader.classList.add('is-done'), 650);
      window.setTimeout(() => preloader.remove(), 1300);
    }
  }

  /* ---------- Scroll progress + parallax ---------- */
  const progress = $('#scroll-progress');
  const parallaxItems = $$('[data-parallax]');
  let ticking = false;

  function updateScrollEffects() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    if (progress) {
      const ratio = max > 0 ? Math.min(scrollTop / max, 1) : 0;
      progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }

    if (!reduceMotion && window.innerWidth > 980) {
      parallaxItems.forEach(item => {
        const rect = item.getBoundingClientRect();
        const center = rect.top + rect.height / 2 - window.innerHeight / 2;
        const speed = parseFloat(item.dataset.parallax) || 0.05;
        const shift = Math.max(-40, Math.min(40, -center * speed));
        item.style.transform = 'translate3d(0, ' + shift.toFixed(2) + 'px, 0)';
      });
    } else {
      parallaxItems.forEach(item => { item.style.transform = ''; });
    }

    ticking = false;
  }

  function requestScrollUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateScrollEffects();

  /* ---------- Our Process timeline ---------- */
  const processSteps = $$('.process-step');
  const processFill = $('#process-line-fill');

  function selectProcessStep(index, focus) {
    const total = processSteps.length;

    processSteps.forEach((step, position) => {
      const active = position === index;
      step.classList.toggle('is-active', active);
      step.classList.toggle('is-done', position < index);
      step.setAttribute('aria-selected', String(active));
      step.setAttribute('tabindex', active ? '0' : '-1');

      const panel = document.getElementById(step.getAttribute('aria-controls'));
      if (panel) {
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      }
    });

    if (processFill) {
      processFill.style.transform = 'scaleX(' + (total > 1 ? index / (total - 1) : 1) + ')';
    }

    if (focus) processSteps[index].focus();
  }

  processSteps.forEach((step, index) => {
    step.addEventListener('click', () => selectProcessStep(index, false));

    step.addEventListener('keydown', event => {
      let next = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % processSteps.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + processSteps.length) % processSteps.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = processSteps.length - 1;

      if (next !== null) {
        event.preventDefault();
        selectProcessStep(next, true);
      }
    });
  });

  if (processSteps.length) selectProcessStep(0, false);

  /* ---------- Case Strategy Estimator ---------- */
  const estimatorForm = $('#estimator-form');

  const PRACTICE_LABELS = {
    corporate: 'Corporate Law',
    'real-estate': 'Real Estate',
    family: 'Family Law',
    litigation: 'Civil Litigation',
    estate: 'Estate Planning',
    ip: 'Intellectual Property'
  };

  const COMPLEXITY_LABELS = { standard: 'Standard', complex: 'Complex', 'cross-border': 'Cross-Border' };
  const URGENCY_LABELS = { standard: 'Standard', priority: 'Priority', urgent: 'Urgent' };

  function estimatorValues() {
    return {
      practice: $('#est-practice').value,
      complexity: (estimatorForm.querySelector('input[name="estComplexity"]:checked') || {}).value || 'standard',
      urgency: (estimatorForm.querySelector('input[name="estUrgency"]:checked') || {}).value || 'standard'
    };
  }

  function updateEstimator(animate) {
    const v = estimatorValues();
    const score = { standard: 0, complex: 1, 'cross-border': 2 }[v.complexity] +
      { standard: 0, priority: 1, urgent: 1 }[v.urgency];

    let tier = 'Senior Associate Counsel';
    let team = '1 Senior Associate \u00b7 1 Paralegal';

    if (score >= 3) {
      tier = 'Cross-Border Partner Team';
      team = '2 Partners \u00b7 1 Senior Associate \u00b7 Local Counsel';
    } else if (score === 2) {
      tier = 'Partner-Led Counsel';
      team = '1 Partner \u00b7 1 Senior Associate \u00b7 1 Paralegal';
    } else if (score === 1) {
      tier = 'Senior Counsel';
      team = '1 Senior Counsel \u00b7 1 Associate';
    }

    if (v.complexity === 'cross-border' && score < 3) {
      team = '1 Partner \u00b7 1 Senior Associate \u00b7 Local Counsel';
    }

    const turnaround = {
      standard: 'Within 3 business days',
      priority: 'Within 1 business day',
      urgent: 'Same day, within 4 hours'
    }[v.urgency];

    $('#est-tier').textContent = tier;
    $('#est-turnaround').textContent = turnaround;
    $('#est-team').textContent = team;
    $('#est-note').textContent = PRACTICE_LABELS[v.practice] + ' \u00b7 ' + COMPLEXITY_LABELS[v.complexity] +
      ' complexity \u00b7 ' + URGENCY_LABELS[v.urgency] + ' urgency. A partner confirms scope and fees during your consultation.';

    if (animate) {
      const result = $('.estimator-result');
      result.classList.remove('is-updating');
      void result.offsetWidth;
      result.classList.add('is-updating');
    }
  }

  function openBookingPrefilled(practice, summary) {
    document.querySelectorAll('[data-open-modal="booking-modal"]')[0].click();

    const select = $('#modal-practiceArea');
    const summaryField = $('#modal-caseSummary');
    if (select) select.value = practice;
    if (summaryField) summaryField.value = summary;
  }

  if (estimatorForm) {
    estimatorForm.addEventListener('change', () => updateEstimator(true));
    estimatorForm.addEventListener('submit', event => event.preventDefault());
    updateEstimator(false);

    $('#estimator-book').addEventListener('click', () => {
      const v = estimatorValues();
      const summary = 'Estimator request: ' + PRACTICE_LABELS[v.practice] + ' matter, ' +
        COMPLEXITY_LABELS[v.complexity].toLowerCase() + ' complexity, ' +
        URGENCY_LABELS[v.urgency].toLowerCase() + ' urgency. Recommended: ' + $('#est-tier').textContent + '.';

      openBookingPrefilled(v.practice, summary);
    });
  }

  /* ---------- Legal Insights briefing reader ---------- */
  const BRIEFINGS = {
    ma: {
      category: 'Corporate',
      read: '6 min read',
      title: 'Corporate M&A Trends',
      byline: 'By Ammad Ali Khan, Founding Partner \u00b7 Executive Briefing',
      lead: 'Deal-making is becoming more deliberate. Buyers are pricing risk more carefully, and sellers who prepare early are securing better terms.',
      sections: [
        ['What is changing', 'Longer diligence periods, more detailed regulatory conditions and a wider use of earn-outs are now common in mid-market transactions. Boards are asking counsel to model downside scenarios before signing.'],
        ['Where risk concentrates', 'Representations and warranties, purchase price adjustments and regulatory approvals remain the most frequent sources of post-signing disputes.'],
        ['Practical steps for boards', [
          'Commission legal and financial diligence before going to market.',
          'Define walk-away terms and approval thresholds in advance.',
          'Align earn-out metrics with measures both parties can verify.',
          'Plan integration and governance changes before closing.'
        ]]
      ]
    },
    estate: {
      category: 'Estate Planning',
      read: '5 min read',
      title: 'Cross-Border Estate Protection',
      byline: 'By Clara Sterling, Partner \u00b7 Executive Briefing',
      lead: 'Families with assets, residences or heirs in more than one country face overlapping rules that can conflict in unexpected ways.',
      sections: [
        ['Why one will may not be enough', 'Succession rules, forced heirship regimes and tax treaties differ between jurisdictions. A plan drafted for one country may be ineffective, or create new exposure, in another.'],
        ['Common pressure points', 'Property ownership structures, beneficiary designations, residency status and the choice of governing law frequently determine how smoothly an estate is administered.'],
        ['A coordinated approach', [
          'Map every asset, its location and how it is owned.',
          'Review existing wills and trusts against each relevant jurisdiction.',
          'Coordinate local counsel so documents work together.',
          'Revisit the plan after relocation, marriage or a major acquisition.'
        ]]
      ]
    },
    ai: {
      category: 'Intellectual Property',
      read: '7 min read',
      title: 'AI & IP Strategy',
      byline: 'By Marcus Hale, Senior Counsel \u00b7 Executive Briefing',
      lead: 'Artificial intelligence raises fundamental questions about ownership, licensing and liability. Companies that answer them early protect both innovation and enterprise value.',
      sections: [
        ['Ownership and inventorship', 'Whether AI-assisted output can be protected, and by whom, depends on the human contribution involved and the terms of the tools and data used.'],
        ['Contracts and data rights', 'Licences, vendor agreements and training-data arrangements should clearly allocate rights to inputs, models and outputs, and set limits on reuse.'],
        ['Building an AI-ready IP program', [
          'Inventory AI tools, training data and generated outputs.',
          'Update employment and contractor agreements to cover AI-assisted work.',
          'Review vendor terms for ownership and indemnity gaps.',
          'Document human contributions to support future protection.'
        ]]
      ]
    }
  };

  function openBriefing(key) {
    const data = BRIEFINGS[key];
    const modal = $('#briefing-modal');
    if (!data || !modal) return;

    $('#briefing-modal-category').textContent = data.category;
    $('#briefing-modal-read').textContent = data.read;
    $('#briefing-modal-title').textContent = data.title;
    $('#briefing-modal-byline').textContent = data.byline;

    const content = $('#briefing-modal-content');
    content.innerHTML = '';

    const lead = document.createElement('p');
    lead.className = 'briefing-lead';
    lead.textContent = data.lead;
    content.appendChild(lead);

    data.sections.forEach(([heading, body]) => {
      const h = document.createElement('h3');
      h.textContent = heading;
      content.appendChild(h);

      if (Array.isArray(body)) {
        const ul = document.createElement('ul');
        body.forEach(item => {
          const li = document.createElement('li');
          li.textContent = item;
          ul.appendChild(li);
        });
        content.appendChild(ul);
      } else {
        const p = document.createElement('p');
        p.textContent = body;
        content.appendChild(p);
      }
    });

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-open');
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeBriefing() {
    const modal = $('#briefing-modal');
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
  }

  let briefingTrigger = null;

  $$('[data-briefing]').forEach(button => {
    button.addEventListener('click', () => {
      briefingTrigger = button;
      openBriefing(button.dataset.briefing);
    });
  });

  const briefingModal = $('#briefing-modal');

  if (briefingModal) {
    $$('[data-close-modal]', briefingModal).forEach(closer => {
      closer.addEventListener('click', () => {
        closeBriefing();
        if (briefingTrigger) briefingTrigger.focus();
      });
    });

    document.addEventListener('keydown', event => {
      if (!briefingModal.classList.contains('is-open')) return;

      if (event.key === 'Escape') {
        closeBriefing();
        if (briefingTrigger) briefingTrigger.focus();
      }

      if (event.key === 'Tab') {
        const focusable = $$('button, a[href]', briefingModal).filter(el => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    // "Discuss This With Counsel" hands off to the booking modal.
    $$('[data-open-modal="booking-modal"]', briefingModal).forEach(button => {
      button.addEventListener('click', closeBriefing, true);
    });
  }

  /* ---------- Global Offices switcher ---------- */
  const OFFICES = {
    'new-york': {
      city: 'New York',
      tz: 'America/New_York',
      address: '450 Park Avenue, Suite 1800<br>New York, NY 10022',
      phone: '+1 (212) 555-0148',
      tel: '+12125550148',
      hours: 'Monday \u2013 Friday, 9:00 AM \u2013 6:00 PM (ET)',
      note: '\u201cOur New York partners lead the firm\u2019s corporate and litigation practices from the heart of Midtown.\u201d',
      partner: 'Eleanor Vance, Managing Partner'
    },
    london: {
      city: 'London',
      tz: 'Europe/London',
      address: '1 Finsbury Avenue, Level 6<br>London EC2M 2PF, United Kingdom',
      phone: '+44 20 7555 0192',
      tel: '+442075550192',
      hours: 'Monday \u2013 Friday, 9:00 AM \u2013 6:00 PM (GMT)',
      note: '\u201cFrom London we advise clients on cross-border transactions, real estate and international estate planning.\u201d',
      partner: 'Ammad Ali Khan, Founding Partner'
    },
    'los-angeles': {
      city: 'Los Angeles',
      tz: 'America/Los_Angeles',
      address: '1999 Avenue of the Stars, Suite 2800<br>Los Angeles, CA 90067',
      phone: '+1 (310) 555-0176',
      tel: '+13105550176',
      hours: 'Monday \u2013 Friday, 8:30 AM \u2013 5:30 PM (PT)',
      note: '\u201cOur Los Angeles team supports founders, creators and technology companies with IP and corporate counsel.\u201d',
      partner: 'Marcus Hale, Senior Counsel'
    }
  };

  const officeTabs = $$('.office-tab');
  let currentOffice = 'new-york';

  function updateOfficeTime() {
    const timeEl = $('#office-time');
    if (!timeEl) return;

    try {
      timeEl.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: OFFICES[currentOffice].tz,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      }).format(new Date());
    } catch (error) {
      timeEl.textContent = '--:--';
    }
  }

  function selectOffice(key, animate) {
    const office = OFFICES[key];
    if (!office) return;

    currentOffice = key;

    officeTabs.forEach(tab => {
      const active = tab.dataset.office === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
      if (active) $('#office-panel').setAttribute('aria-labelledby', tab.id);
    });

    $('#office-city').textContent = office.city;
    $('#office-address').innerHTML = office.address;
    const phone = $('#office-phone');
    phone.textContent = office.phone;
    phone.setAttribute('href', 'tel:' + office.tel);
    $('#office-hours').textContent = office.hours;
    $('#office-note').textContent = office.note;
    $('#office-partner').textContent = office.partner;
    updateOfficeTime();

    if (animate) {
      const panel = $('#office-panel');
      panel.classList.remove('is-switching');
      void panel.offsetWidth;
      panel.classList.add('is-switching');
    }
  }

  officeTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectOffice(tab.dataset.office, true));

    tab.addEventListener('keydown', event => {
      let next = null;
      if (event.key === 'ArrowRight') next = (index + 1) % officeTabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + officeTabs.length) % officeTabs.length;
      if (next !== null) {
        event.preventDefault();
        selectOffice(officeTabs[next].dataset.office, true);
        officeTabs[next].focus();
      }
    });
  });

  if (officeTabs.length) {
    selectOffice('new-york', false);
    window.setInterval(updateOfficeTime, 30000);
  }
})();
