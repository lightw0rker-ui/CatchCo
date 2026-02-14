/**
 * CatchCo — Exotic Wildlife Ranch Supply
 * Client mock-up: cart + shop filters. Plain JS, no framework.
 */

(function () {
  'use strict';

  var CART_KEY = 'catchco_cart';

  var products = [
    { id: '1', name: 'CatchCo Shields', category: 'shields', price: 0, desc: 'Heavy-duty metal herding shields. Durable silver finish—built for moving and sorting axis, blackbuck, bison, buffalo, yaks, and other big game. Contact for pricing.', image: 'images/shields.png' },
    { id: '2', name: 'Heavy-Duty Handling Panels', category: 'shields', price: 0, desc: 'Chute and holding pen panels for herding and handling. Dark metal frame with reinforced black panels—safe for large deer, bison, buffalo, and big animals.', image: 'images/handling-panels.png' },
    { id: '3', name: 'Hay Feeder', category: 'gates', price: 0, desc: 'Green metal hay feeder with galvanized roof. Sturdy frame for pastures and feeding stations. Deer, bison, yaks, large game.', image: 'images/hay-feeder.png' },
    { id: '4', name: 'Heavy-Duty Plastic Liner', category: 'plastics', price: 0, desc: 'Heavy plastics for ponds, ground cover, and enclosure barriers. Liners and containment for pens and big-game operations.', image: 'images/liner.png' },
    { id: '5', name: 'Extension Cord — 25 ft, 2-Pack', category: 'gates', price: 0, desc: 'Indoor/outdoor, 13 Amp, 3-plug. For cameras, tools, and ranch equipment. Veteran-owned, USA.', image: 'images/extension-cord.png' },
    { id: '6', name: 'Loading Ramp / Gate', category: 'gates', price: 0, desc: 'Heavy-duty aluminum gate or ramp section. Hinge-ready for trailers and loading. Moving large deer, bison, and equipment.', image: 'images/loading-ramp.png' },
    { id: '7', name: 'Pen Panels', category: 'gates', price: 0, desc: 'Portable pen panels with optional black fabric. Stackable—for pens, shade, and enclosures. Axis, blackbuck, bison, large game.', image: 'images/enclosure-panels.png' },
    { id: '8', name: 'Shade & Feeding Structure', category: 'gates', price: 0, desc: 'Large curved structure with posts, mesh shade, and water line. Feeding and shade for deer, bison, buffalo, yaks.', image: 'images/shade-structure.png' },
    { id: '9', name: 'Drop Nets &amp; Slam Locks', category: 'capture', price: 0, desc: 'Capture equipment for trapping and securing big game. Drop nets and slam locks for transport and auction operations. Contact for options and pricing.', image: null },
    { id: '10', name: 'Camera Systems', category: 'cameras', price: 0, desc: 'Monitoring and camera systems for pens, traps, and ranch security. Keep an eye on animals and equipment. Contact for systems and pricing.', image: null }
  ];

  var categoryLabels = {
    gates: 'Gates & Pen Panels',
    shields: 'Shields & Herding',
    plastics: 'Heavy Plastics',
    capture: 'Drop Nets & Slam Locks',
    cameras: 'Camera Systems',
    equipment: 'Equipment'
  };

  function getCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (e) {}
    updateCartUI();
  }

  function addToCart(productId, qty) {
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var cart = getCart();
    var i = cart.findIndex(function (item) { return item.id === productId; });
    if (i >= 0) cart[i].qty += qty;
    else cart.push({ id: productId, qty: qty });
    saveCart(cart);
  }

  function removeFromCart(productId) {
    var cart = getCart().filter(function (item) { return item.id !== productId; });
    saveCart(cart);
  }

  function getCartCount() {
    return getCart().reduce(function (sum, item) { return sum + (item.qty || 0); }, 0);
  }

  function updateCartUI() {
    var el = document.getElementById('cartCount');
    if (el) {
      var n = getCartCount();
      el.textContent = n;
      el.setAttribute('data-count', n);
    }
    renderCartItems();
  }

  function formatPrice(num) {
    return '$' + Number(num).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
  }

  function displayPrice(p) {
    return (p.price && p.price > 0) ? formatPrice(p.price) : 'Contact for pricing';
  }

  function renderProductCard(p, showAddToCart) {
    var catLabel = categoryLabels[p.category] || p.category;
    var card = document.createElement('article');
    card.className = 'product-card';
    card.setAttribute('data-category', p.category);
    var imgHtml = p.image
      ? '<div class="product-image"><img src="' + escapeHtml(p.image) + '" alt="" loading="lazy"></div>'
      : '<div class="product-image" style="background: linear-gradient(135deg, var(--color-tan) 0%, var(--color-brown) 100%);"></div>';
    card.innerHTML =
      imgHtml +
      '<div class="product-info">' +
        '<span class="product-category">' + escapeHtml(catLabel) + '</span>' +
        '<h3>' + escapeHtml(p.name) + '</h3>' +
        '<p class="product-desc">' + escapeHtml(p.desc) + '</p>' +
        '<p class="product-price">' + displayPrice(p) + '</p>' +
        (showAddToCart
          ? '<button type="button" class="btn btn-small add-to-cart-btn" data-id="' + escapeHtml(p.id) + '">Add to cart</button>'
          : '<a href="shop.html" class="btn btn-small">View in shop</a>') +
      '</div>';
    if (showAddToCart) {
      card.querySelector('.add-to-cart-btn').addEventListener('click', function () {
        addToCart(p.id, 1);
      });
    }
    return card;
  }

  function escapeHtml(s) {
    var div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function renderShopProducts() {
    var grid = document.getElementById('productGrid');
    if (!grid) return;
    grid.innerHTML = '';
    products.forEach(function (p) {
      grid.appendChild(renderProductCard(p, true));
    });
  }

  function filterByCategory(category) {
    var cards = document.querySelectorAll('.product-card');
    cards.forEach(function (card) {
      var show = category === 'all' || card.getAttribute('data-category') === category;
      card.style.display = show ? '' : 'none';
    });
  }

  function renderCartItems() {
    var list = document.getElementById('cartItems');
    var empty = document.getElementById('cartEmpty');
    var footer = document.getElementById('cartFooter');
    var totalEl = document.getElementById('cartTotal');
    if (!list) return;

    var cart = getCart();
    if (cart.length === 0) {
      list.innerHTML = '';
      if (empty) empty.hidden = false;
      if (footer) footer.hidden = true;
      return;
    }

    var total = 0;
    list.innerHTML = cart.map(function (item) {
      var p = products.find(function (x) { return x.id === item.id; });
      if (!p) return '';
      var sub = p.price * (item.qty || 1);
      total += sub;
      var linePrice = (p.price && p.price > 0) ? formatPrice(sub) : 'Contact for pricing';
      return '<li data-id="' + escapeHtml(p.id) + '">' +
        '<span><strong>' + escapeHtml(p.name) + '</strong> × ' + (item.qty || 1) + '</span>' +
        '<span>' + linePrice + ' <button type="button" class="cart-remove" data-id="' + escapeHtml(p.id) + '" aria-label="Remove">Remove</button></span>' +
      '</li>';
    }).join('');

    if (totalEl) totalEl.textContent = total > 0 ? formatPrice(total) : 'Contact us for quote';
    if (empty) empty.hidden = true;
    if (footer) footer.hidden = false;

    list.querySelectorAll('.cart-remove').forEach(function (btn) {
      btn.addEventListener('click', function () {
        removeFromCart(btn.getAttribute('data-id'));
      });
    });
  }

  function initFilters() {
    document.querySelectorAll('.filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        filterByCategory(btn.getAttribute('data-category'));
      });
    });
  }

  function initCheckoutBtn() {
    var btn = document.getElementById('checkoutBtn');
    if (btn) {
      btn.addEventListener('click', function () {
        alert('This is a mock-up. Checkout is not implemented.');
      });
    }
  }

  // Expose for shop page inline script
  window.renderShopProducts = renderShopProducts;
  window.filterByCategory = filterByCategory;

  function renderFeaturedProducts() {
    var el = document.getElementById('featuredProducts');
    if (!el) return;
    el.innerHTML = '';
    products.slice(0, 3).forEach(function (p) {
      el.appendChild(renderProductCard(p, false));
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateCartUI();
    initFilters();
    initCheckoutBtn();
    renderFeaturedProducts();
  });
})();
