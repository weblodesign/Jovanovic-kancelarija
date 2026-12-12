/**
 * Jovanović & Partneri — Demo Portfolio JavaScript
 * Vanilla JS interaktivnost (bez eksternih biblioteka)
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     0. DEMO BANNER (sessionStorage)
     ======================================================================== */
  const demoBanner = document.getElementById('demo-banner');
  const closeBannerBtn = document.getElementById('close-demo-banner');
  const header = document.getElementById('main-header');

  if (sessionStorage.getItem('jp_demo_banner_closed') === 'true' && demoBanner) {
    demoBanner.classList.add('is-hidden');
  }

  const updateHeaderOffset = () => {
    if (!header) return;
    if (demoBanner && !demoBanner.classList.contains('is-hidden')) {
      header.style.top = `${demoBanner.offsetHeight}px`;
    } else {
      header.style.top = '0px';
    }
  };

  updateHeaderOffset();
  window.addEventListener('resize', updateHeaderOffset);

  if (closeBannerBtn && demoBanner) {
    closeBannerBtn.addEventListener('click', () => {
      demoBanner.classList.add('is-hidden');
      sessionStorage.setItem('jp_demo_banner_closed', 'true');
      updateHeaderOffset();
    });
  }

  /* ========================================================================
     1. STICKY HEADER & BACK TO TOP
     ======================================================================== */
  const backToTopBtn = document.getElementById('back-to-top');
  const heroImg = document.getElementById('hero-parallax-img');

  const handleScroll = () => {
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 40);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('is-visible', scrollY > 500);
    }

    // Suptilan parallax na hero slici
    if (heroImg && window.innerWidth >= 1024 && scrollY < 800) {
      heroImg.style.transform = `translateY(${scrollY * 0.08}px) scale(1.04)`;
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ========================================================================
     2. MOBILNI HAMBURGER MENI
     ======================================================================== */
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const primaryNav = document.getElementById('primary-nav');

  const toggleMobileMenu = (forceClose = false) => {
    if (!hamburgerBtn || !primaryNav) return;
    const isOpen = forceClose ? false : !primaryNav.classList.contains('is-open');
    primaryNav.classList.toggle('is-open', isOpen);
    hamburgerBtn.classList.toggle('is-active', isOpen);
    hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', () => toggleMobileMenu());
  }

  document.querySelectorAll('.nav__link').forEach((link) => {
    link.addEventListener('click', () => toggleMobileMenu(true));
  });

  /* ========================================================================
     3. SCROLL REVEAL & COUNT-UP STATISTIKA (IntersectionObserver)
     ======================================================================== */
  const revealElements = document.querySelectorAll('.reveal');
  const counters = document.querySelectorAll('.counter');
  let countersStarted = false;

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1600;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    };

    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((el) => observer.observe(el));

    const trustSection = document.querySelector('.trust-bar');
    if (trustSection) {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && !countersStarted) {
            countersStarted = true;
            counters.forEach(animateCounter);
          }
        },
        { threshold: 0.3 }
      );
      counterObserver.observe(trustSection);
    }
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    counters.forEach((el) => (el.textContent = el.dataset.target));
  }

  /* ========================================================================
     4. TESTIMONIAL SLIDER (Auto + Manual)
     ======================================================================== */
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.slider__dot');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  let currentSlide = 0;
  let sliderInterval;

  const showSlide = (index) => {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === currentSlide));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === currentSlide));
  };

  const startAutoSlide = () => {
    sliderInterval = setInterval(() => showSlide(currentSlide + 1), 6500);
  };

  const resetAutoSlide = () => {
    clearInterval(sliderInterval);
    startAutoSlide();
  };

  if (prevBtn && nextBtn && slides.length) {
    prevBtn.addEventListener('click', () => {
      showSlide(currentSlide - 1);
      resetAutoSlide();
    });

    nextBtn.addEventListener('click', () => {
      showSlide(currentSlide + 1);
      resetAutoSlide();
    });

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        showSlide(parseInt(dot.dataset.slide, 10));
        resetAutoSlide();
      });
    });

    startAutoSlide();
  }

  /* ========================================================================
     5. FAQ ACCORDION
     ======================================================================== */
  const accordionTriggers = document.querySelectorAll('.accordion__trigger');

  accordionTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panel = trigger.nextElementSibling;

      // Zatvori ostale stavke za čist pregled
      accordionTriggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          if (other.nextElementSibling) other.nextElementSibling.hidden = true;
        }
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) panel.hidden = isExpanded;
    });
  });

  /* ========================================================================
     6. MODAL ZA KONSULTACIJE
     ======================================================================== */
  const modal = document.getElementById('consultation-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const openModalBtns = document.querySelectorAll('.open-modal-btn');

  const openModal = (e) => {
    if (e) e.preventDefault();
    toggleMobileMenu(true);
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const firstInput = modal.querySelector('input');
    if (firstInput) firstInput.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  openModalBtns.forEach((btn) => btn.addEventListener('click', openModal));
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && !modal.hidden) closeModal();
      if (primaryNav && primaryNav.classList.contains('is-open')) toggleMobileMenu(true);
    }
  });

  /* ========================================================================
     7. VALIDACIJA FORMI (Kontakt & Modal)
     ======================================================================== */
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const setupFormValidation = (formId, fields, successId) => {
    const form = document.getElementById(formId);
    const successBox = document.getElementById(successId);
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;
      if (successBox) successBox.hidden = true;

      fields.forEach(({ id, errId, type, msg }) => {
        const input = document.getElementById(id);
        const errEl = document.getElementById(errId);
        if (!input || !errEl) return;

        const val = input.value.trim();
        let fieldValid = Boolean(val);

        if (fieldValid && type === 'email') {
          fieldValid = isValidEmail(val);
        }

        if (!fieldValid) {
          isValid = false;
          input.classList.add('is-invalid');
          errEl.textContent = msg;
        } else {
          input.classList.remove('is-invalid');
          errEl.textContent = '';
        }
      });

      if (isValid) {
        form.reset();
        if (successBox) successBox.hidden = false;
      }
    });
  };

  setupFormValidation(
    'contact-form',
    [
      { id: 'c-name', errId: 'err-c-name', msg: 'Molimo unesite ime i prezime ili naziv kompanije.' },
      { id: 'c-email', errId: 'err-c-email', type: 'email', msg: 'Molimo unesite ispravnu email adresu.' },
      { id: 'c-phone', errId: 'err-c-phone', msg: 'Molimo unesite kontakt telefon.' },
      { id: 'c-area', errId: 'err-c-area', msg: 'Molimo izaberite oblast prava.' },
      { id: 'c-message', errId: 'err-c-message', msg: 'Molimo unesite kratak opis upita.' }
    ],
    'contact-success'
  );

  setupFormValidation(
    'modal-form',
    [
      { id: 'm-name', errId: 'err-m-name', msg: 'Molimo unesite ime i prezime.' },
      { id: 'm-email', errId: 'err-m-email', type: 'email', msg: 'Molimo unesite ispravnu email adresu.' },
      { id: 'm-date', errId: 'err-m-date', msg: 'Molimo izaberite željeni datum.' },
      { id: 'm-area', errId: 'err-m-area', msg: 'Molimo izaberite oblast prava.' }
    ],
    'modal-success'
  );
});
