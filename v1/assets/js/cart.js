/* ═══════════════════════════════════════════════════════════
   Estrela do Cerrado — cart.js
   Carrinho localStorage · Drawer · WhatsApp checkout com fallback
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const WA_NUMBER  = '5511992613875';
  const STORAGE_KEY = 'estrela_cart';
  const MAX_URL_LEN = 1800;

  /* ── Estado ──────────────────────────────────────────────── */
  let cart = loadCart();

  /* ── Helpers de persistência ─────────────────────────────── */
  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch { return []; }
  }

  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch {}
  }

  /* ── Operações do carrinho ──────────────────────────────── */
  function addItem(name, price, type) {
    price = parseFloat(price);
    const existing = cart.find(i => i.name === name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name, price, type, qty: 1 });
    }
    saveCart();
    updateBadge(true);
    renderDrawer();
  }

  function removeItem(name) {
    cart = cart.filter(i => i.name !== name);
    saveCart();
    updateBadge(false);
    renderDrawer();
  }

  function changeQty(name, delta) {
    const item = cart.find(i => i.name === name);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) { removeItem(name); return; }
    saveCart();
    updateBadge(false);
    renderDrawer();
  }

  function totalItems() { return cart.reduce((s, i) => s + i.qty, 0); }
  function totalPrice() { return cart.reduce((s, i) => s + i.price * i.qty, 0); }

  /* ── Badge ──────────────────────────────────────────────── */
  const badge = document.getElementById('cart-badge');
  const cartBtn = document.getElementById('cart-toggle');

  function updateBadge(animate) {
    const n = totalItems();
    badge.textContent = n;
    badge.classList.toggle('visible', n > 0);
    if (animate && n > 0) {
      badge.classList.remove('bump');
      requestAnimationFrame(() => badge.classList.add('bump'));
      cartBtn.classList.remove('shake');
      requestAnimationFrame(() => cartBtn.classList.add('shake'));
    }
  }

  /* ── Drawer ─────────────────────────────────────────────── */
  const overlay    = document.getElementById('cart-overlay');
  const drawer     = document.getElementById('cart-drawer');
  const itemsEl    = document.getElementById('cart-items');
  const footerEl   = document.getElementById('cart-footer');
  const totalEl    = document.getElementById('cart-total-price');
  const checkoutEl = document.getElementById('cart-checkout');

  function openDrawer() {
    overlay.classList.add('open');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    overlay.classList.remove('open');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  cartBtn.addEventListener('click', openDrawer);
  document.getElementById('cart-close').addEventListener('click', closeDrawer);
  overlay.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

  function renderDrawer() {
    const empty = cart.length === 0;

    if (empty) {
      itemsEl.innerHTML = '<p class="cart-empty">Seu carrinho está vazio.<br>Explore nossa coleção! 🌿</p>';
      footerEl.hidden = true;
      return;
    }

    itemsEl.innerHTML = cart.map(item => `
      <div class="cart-item" data-name="${escHtml(item.name)}">
        <div class="cart-item-info">
          <p class="cart-item-name">${escHtml(item.name)}</p>
          <p class="cart-item-type">${item.type === 'barra' ? 'Barra 100g' : 'Líquido 500ml'}</p>
          <p class="cart-item-price">R$ ${(item.price * item.qty).toFixed(2).replace('.', ',')}</p>
        </div>
        <div class="cart-item-controls">
          <button class="cart-item-qty-btn" data-action="dec" data-name="${escHtml(item.name)}" aria-label="Diminuir quantidade de ${escHtml(item.name)}">−</button>
          <span class="cart-item-qty" aria-label="Quantidade: ${item.qty}">${item.qty}</span>
          <button class="cart-item-qty-btn" data-action="inc" data-name="${escHtml(item.name)}" aria-label="Aumentar quantidade de ${escHtml(item.name)}">+</button>
          <button class="cart-item-qty-btn" data-action="del" data-name="${escHtml(item.name)}" aria-label="Remover ${escHtml(item.name)} do carrinho">×</button>
        </div>
      </div>
    `).join('');

    totalEl.textContent = `R$ ${totalPrice().toFixed(2).replace('.', ',')}`;
    footerEl.hidden = false;

    // Delegação de eventos nos controles
    itemsEl.querySelectorAll('.cart-item-qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const name   = btn.dataset.name;
        const action = btn.dataset.action;
        if (action === 'inc') changeQty(name, 1);
        if (action === 'dec') changeQty(name, -1);
        if (action === 'del') removeItem(name);
      });
    });
  }

  /* ── Adicionar ao carrinho (delegação global) ────────────── */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add-cart');
    if (!btn) return;

    const name  = btn.dataset.name;
    const price = btn.dataset.price;
    const type  = btn.dataset.type;
    if (!name || !price) return;

    addItem(name, price, type);

    // Feedback visual no botão
    const original = btn.textContent;
    btn.textContent = '✓ Adicionado';
    btn.classList.add('added');
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove('added');
      btn.disabled = false;
    }, 1500);
  });

  /* ── Checkout WhatsApp com fallback ─────────────────────── */
  checkoutEl.addEventListener('click', () => {
    if (cart.length === 0) return;

    const total = totalPrice().toFixed(2).replace('.', ',');

    // Mensagem completa
    const fullLines = cart.map(i =>
      `• ${i.name} (${i.type === 'barra' ? 'Barra' : 'Líquido'}) x${i.qty} — R$ ${(i.price * i.qty).toFixed(2).replace('.', ',')}`
    );
    const fullMsg = [
      '🌿 *Pedido — Estrela do Cerrado*',
      '',
      ...fullLines,
      '',
      `*Total: R$ ${total}*`,
      '',
      'Gostaria de finalizar minha compra. Pode me informar o frete para meu CEP?'
    ].join('\n');

    const fullUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(fullMsg)}`;

    if (fullUrl.length <= MAX_URL_LEN) {
      window.open(fullUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    // Fallback nível 1: nomes comprimidos
    const shortLines = cart.map(i =>
      `• ${shortName(i.name)}/${i.type === 'barra' ? 'Barra' : 'Liq'} x${i.qty}`
    );
    const shortMsg = [
      '🌿 Pedido — Estrela do Cerrado',
      ...shortLines,
      `Total: R$ ${total}`,
      'Pode me informar o frete?'
    ].join('\n');

    const shortUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(shortMsg)}`;

    if (shortUrl.length <= MAX_URL_LEN) {
      window.open(shortUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    // Fallback nível 2: só o total
    const minMsg = [
      '🌿 Pedido — Estrela do Cerrado',
      `${cart.length} ${cart.length === 1 ? 'item' : 'itens'} | Total: R$ ${total}`,
      'Quero ver meu carrinho completo e finalizar a compra.'
    ].join('\n');

    const minUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(minMsg)}`;
    window.open(minUrl, '_blank', 'noopener,noreferrer');
  });

  /* ── Utilitários ─────────────────────────────────────────── */
  function shortName(name) {
    // Pega a primeira palavra do nome
    return name.split(' ')[0];
  }

  function escHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── Init ────────────────────────────────────────────────── */
  updateBadge(false);
  renderDrawer();

})();
