/* =========================================================
   WV MÁQUINAS — script.js
   Módulos: menu mobile | modal privacidade | validação form
            máscara telefone | scroll reveal | ano dinâmico
   ========================================================= */

'use strict';

/* ---------------------------------------------------------
   1. UTILITÁRIOS
   --------------------------------------------------------- */
const $  = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

/* ---------------------------------------------------------
   2. MENU MOBILE (drawer lateral)
   --------------------------------------------------------- */
(function initMobileMenu() {
  const toggle = $('#navToggle');
  const nav    = $('#nav');
  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    document.body.style.overflow = '';
  };

  const openMenu = () => {
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Fechar menu');
    document.body.style.overflow = 'hidden';
  };

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  // Fecha ao clicar em qualquer link do menu
  $$('.nav__link', nav).forEach(link =>
    link.addEventListener('click', closeMenu)
  );

  // Fecha ao clicar fora
  document.addEventListener('click', (e) => {
    if (!nav.classList.contains('is-open')) return;
    if (nav.contains(e.target) || toggle.contains(e.target)) return;
    closeMenu();
  });

  // Fecha com ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) closeMenu();
  });

  // Fecha ao redimensionar para desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 900) closeMenu();
  });
})();

/* ---------------------------------------------------------
   3. MODAL POLÍTICA DE PRIVACIDADE
   --------------------------------------------------------- */
(function initPrivacyModal() {
  const modal       = $('#privacyModal');
  const openForm    = $('#openPrivacy');
  const openFooter  = $('#openPrivacyFooter');
  const closeBtn    = $('#closePrivacy');
  const backdrop    = $('.modal__backdrop', modal);
  if (!modal) return;

  let lastFocusedElement = null;

  const openModal = (e) => {
    if (e) e.preventDefault();
    lastFocusedElement = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn?.focus();
  };

  const closeModal = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastFocusedElement?.focus();
  };

  openForm?.addEventListener('click', openModal);
  openFooter?.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  backdrop?.addEventListener('click', closeModal);

  // Fecha com ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });

  // Focus trap simples dentro do modal
  modal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = $$(
      'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
      modal
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last  = focusables[focusables.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  });
})();

/* ---------------------------------------------------------
   4. MÁSCARA DE TELEFONE
   --------------------------------------------------------- */
(function initPhoneMask() {
  const input = $('#telefone');
  if (!input) return;

  const formatPhone = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length === 0) return '';
    if (digits.length <= 2)  return `(${digits}`;
    if (digits.length <= 6)  return `(${digits.slice(0,2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0,2)}) ${digits.slice(2,6)}-${digits.slice(6)}`;
    return `(${digits.slice(0,2)}) ${digits.slice(2,7)}-${digits.slice(7)}`;
  };

  input.addEventListener('input', (e) => {
    e.target.value = formatPhone(e.target.value);
  });
})();

/* ---------------------------------------------------------
   5. VALIDAÇÃO DO FORMULÁRIO
   --------------------------------------------------------- */
(function initContactForm() {
  const form    = $('#contactForm');
  const success = $('#formSuccess');
  if (!form) return;

  const validators = {
    nome: (v) => {
      if (!v.trim()) return 'Informe seu nome completo.';
      if (v.trim().length < 3) return 'Nome deve ter ao menos 3 caracteres.';
      return '';
    },
    email: (v) => {
      if (!v.trim()) return 'Informe seu e-mail.';
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(v)) return 'E-mail inválido.';
      return '';
    },
    telefone: (v) => {
      const digits = v.replace(/\D/g, '');
      if (!digits) return 'Informe seu telefone.';
      if (digits.length < 10) return 'Telefone incompleto.';
      return '';
    },
    privacidade: (_, el) => {
      return el.checked ? '' : 'É necessário aceitar a Política de Privacidade.';
    }
  };

  const showError = (fieldName, message) => {
    const errorEl = $(`.form-error[data-for="${fieldName}"]`, form);
    const inputEl = $(`[name="${fieldName}"]`, form);
    if (errorEl) errorEl.textContent = message;
    if (inputEl && message) inputEl.classList.add('is-invalid');
    if (inputEl && !message) inputEl.classList.remove('is-invalid');
  };

  const validateField = (name) => {
    const validator = validators[name];
    if (!validator) return true;
    const el = $(`[name="${name}"]`, form);
    if (!el) return true;
    const message = validator(el.value, el);
    showError(name, message);
    return !message;
  };

  // Validação em tempo real ao sair do campo
  Object.keys(validators).forEach((name) => {
    const el = $(`[name="${name}"]`, form);
    el?.addEventListener('blur', () => validateField(name));
    el?.addEventListener('input', () => {
      if (el.classList.contains('is-invalid')) validateField(name);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const fields = ['nome', 'email', 'telefone', 'privacidade'];
    const isValid = fields.map(validateField).every(Boolean);

    if (!isValid) {
      const firstInvalid = $('.is-invalid', form);
      firstInvalid?.focus();
      return;
    }

    // --- Envio simulado ---
    // Para envio real: substitua por fetch() para seu endpoint / Formspree / EmailJS
    const submitBtn = $('.form-submit', form);
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    setTimeout(() => {
      form.reset();
      success.classList.add('visible');
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });

      setTimeout(() => success.classList.remove('visible'), 6000);
    }, 1200);
  });
})();

/* ---------------------------------------------------------
   6. SCROLL REVEAL (IntersectionObserver)
   --------------------------------------------------------- */
(function initScrollReveal() {
  const targets = $$('.section__head, .product-card, .feature, .testimonial, .about__content, .about__card, .contact__info, .contact__form, .faq__item');

  if (!('IntersectionObserver' in window) || targets.length === 0) return;

  // Aplica estado inicial
  targets.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el) => observer.observe(el));
})();

/* ---------------------------------------------------------
   7. ANO DINÂMICO NO FOOTER
   --------------------------------------------------------- */
(function initDynamicYear() {
  const el = $('#currentYear');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ---------------------------------------------------------
   8. SCROLL SUAVE PARA ÂNCORAS INTERNAS (fallback)
   --------------------------------------------------------- */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;

      e.preventDefault();
      const headerOffset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ---------------------------------------------------------
   9. FECHAR FAQ AUTOMATICAMENTE AO ABRIR OUTRO (accordion)
   --------------------------------------------------------- */
(function initAccordion() {
  const items = $$('.faq__item');
  items.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      items.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
})();
