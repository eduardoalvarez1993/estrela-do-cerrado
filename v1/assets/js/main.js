/* ═══════════════════════════════════════════════════════════
   Estrela do Cerrado — main.js
   Nav mobile · Scroll spy · IntersectionObserver · FAQ · Hero vídeo
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Header scroll ──────────────────────────────────────── */
  const header = document.getElementById('site-header');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 60);
    lastScroll = y;
  }, { passive: true });

  /* ── Nav mobile ─────────────────────────────────────────── */
  const navToggle = document.getElementById('nav-toggle');
  const navMobile = document.getElementById('nav-mobile');

  navToggle.addEventListener('click', () => {
    const open = navToggle.classList.toggle('open');
    navMobile.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open);
    navMobile.setAttribute('aria-hidden', !open);
  });

  // Fecha ao clicar em link do menu mobile
  navMobile.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('open');
      navMobile.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navMobile.setAttribute('aria-hidden', 'true');
    });
  });

  // Fecha ao clicar fora
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) {
      navToggle.classList.remove('open');
      navMobile.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navMobile.setAttribute('aria-hidden', 'true');
    }
  });

  /* ── Scroll spy (highlight nav link ativo) ──────────────── */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(l => {
        l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-45% 0px -45% 0px' });

  sections.forEach(s => spyObserver.observe(s));

  /* ── Smooth scroll com offset do header ─────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ── Reveal ao scroll (IntersectionObserver) ────────────── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ── Hero vídeo (carrega após window.load — estratégia LCP-safe) ── */
  window.addEventListener('load', () => {
    // Não carrega vídeo em telas pequenas (economiza banda)
    if (window.innerWidth < 768) return;

    setTimeout(() => {
      const heroBg = document.getElementById('hero-bg');
      if (!heroBg) return;

      const video = document.createElement('video');
      video.autoplay = true;
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'none';

      // Fonte do vídeo — substituir pelo arquivo local após download do Pexels
      // Sugestão: https://www.pexels.com/video/nature-landscape-brazil-cerrado/
      const source = document.createElement('source');
      source.src = 'assets/video/hero.mp4';
      source.type = 'video/mp4';
      video.appendChild(source);

      video.addEventListener('canplay', () => {
        video.classList.add('loaded');
      });

      heroBg.appendChild(video);
      video.load();
    }, 1000);
  });

  /* ── WhatsApp flutuante (aparece após 3s) ───────────────── */
  const waFloat = document.getElementById('whatsapp-float');
  if (waFloat) {
    setTimeout(() => waFloat.classList.add('visible'), 3000);
    waFloat.addEventListener('click', () => {
      window.open(
        'https://wa.me/5511992613875?text=Olá!%20Vim%20pelo%20site%20Estrela%20do%20Cerrado%20e%20gostaria%20de%20mais%20informações.',
        '_blank',
        'noopener,noreferrer'
      );
    });
  }

  /* ── FAQ accordion ──────────────────────────────────────── */
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const answerId = btn.getAttribute('aria-controls');
      const answer = document.getElementById(answerId);

      // Fecha todos os outros
      document.querySelectorAll('.faq-question').forEach(other => {
        if (other === btn) return;
        other.setAttribute('aria-expanded', 'false');
        const otherId = other.getAttribute('aria-controls');
        const otherAnswer = document.getElementById(otherId);
        if (otherAnswer) otherAnswer.hidden = true;
      });

      btn.setAttribute('aria-expanded', !expanded);
      answer.hidden = expanded;
    });
  });

  /* ── Filtro de produtos ─────────────────────────────────── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filter = btn.dataset.filter;

      productCards.forEach((card, i) => {
        const match = filter === 'todos' || card.dataset.type === filter;
        card.classList.toggle('hidden', !match);
        // Re-anima os visíveis
        if (match) {
          card.style.setProperty('--delay', i % 3);
          card.classList.remove('visible');
          setTimeout(() => card.classList.add('visible'), 30);
        }
      });
    });
  });

  /* ── Modal de produto ───────────────────────────────────── */
  const modalOverlay = document.getElementById('modal-overlay');
  const modalClose   = document.getElementById('modal-close');
  const modalImg     = document.getElementById('modal-img');
  const modalBadge   = document.getElementById('modal-badge');
  const modalTitle   = document.getElementById('modal-title');
  const modalIng     = document.getElementById('modal-ingredient');
  const modalSkin    = document.getElementById('modal-skin');
  const modalDesc    = document.getElementById('modal-description');
  const modalPrice   = document.getElementById('modal-price');
  const modalAddCart = document.getElementById('modal-add-cart');

  let currentModalCard = null;

  function openModal(card) {
    currentModalCard = card;
    modalImg.src    = card.dataset.img;
    modalImg.alt    = `Sabonete ${card.dataset.name}`;
    modalBadge.textContent  = card.querySelector('.product-type-badge').textContent;
    modalBadge.className    = card.querySelector('.product-type-badge').className;
    modalTitle.textContent  = card.dataset.name;
    modalIng.textContent    = card.dataset.ingredient;
    modalSkin.textContent   = `Para: ${card.dataset.skin}`;
    modalDesc.textContent   = card.dataset.description;

    const price = parseFloat(card.dataset.price);
    modalPrice.textContent  = `R$ ${price.toFixed(2).replace('.', ',')}`;

    modalAddCart.dataset.name  = card.dataset.name;
    modalAddCart.dataset.price = card.dataset.price;
    modalAddCart.dataset.type  = card.dataset.type;

    modalOverlay.setAttribute('aria-hidden', 'false');
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    currentModalCard = null;
  }

  document.querySelectorAll('.product-quick-view').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.closest('.product-card')));
  });
  document.querySelectorAll('.product-name').forEach(name => {
    name.addEventListener('click', () => openModal(name.closest('.product-card')));
  });

  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  /* ── Ripple effect nos botões ───────────────────────────── */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add-cart, .btn, .filter-btn');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top  - size / 2;
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });

})();
