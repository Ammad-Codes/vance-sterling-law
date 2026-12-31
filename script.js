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
    const sectionIds = ['home', 'practice', 'attorneys', 'results', 'testimonials', 'faq', 'contact'];
    const sections = sectionIds
      .map(id => document.getElementById(id))
      .filter(section => section !== null);

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(section => observer.observe(section));
  }

  function setActiveNav(sectionId) {
    $$('.nav-link').forEach(link => {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + sectionId);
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
  }

  function openMobileDrawer() {
    const toggle = $('#menu-toggle');

    $('#mobile-drawer').classList.add('is-open');
    $('#drawer-overlay').classList.add('is-open');
    toggle.classList.add('is-active');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('menu-open');
  }

  function closeMobileDrawer() {
    const toggle = $('#menu-toggle');

    $('#mobile-drawer').classList.remove('is-open');
    $('#drawer-overlay').classList.remove('is-open');
    toggle.classList.remove('is-active');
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
