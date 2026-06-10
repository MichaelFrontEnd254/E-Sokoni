const scrollBar = document.getElementById('scroll-bar');
window.addEventListener('scroll', () => {
  const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
  scrollBar.style.width = pct + '%';
});


/* ═══════════════════════════════════════
    DATA
 ═══════════════════════════════════════ */
const COUPONS = {
  FRESH20: { type: 'percent', value: 20, desc: '20% off your order!' },
  ORGANIC10: { type: 'percent', value: 10, desc: '10% off organic items' },
  FREESHIP: { type: 'delivery', value: 0, desc: 'Free delivery on this order!' },
  GOLD100: { type: 'flat', value: 100, desc: 'KSh 100 off for Gold members' },
};

let cartItems = JSON.parse(localStorage.getItem('cartItems'));
if (!cartItems) {
  cartItems = [
    { id: 1, name: 'Organic Hass Avocados', cat: 'Produce', weight: 'Pack of 3', price: 350, oldPrice: null, qty: 2, img: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=200&q=80', tag: 'organic', stars: '★★★★★', rating: 4.9, origin: 'Murang\'a County' },
    { id: 2, name: 'Fresh Strawberries', cat: 'Produce', weight: '250g punnet', price: 280, oldPrice: 320, qty: 1, img: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=200&q=80', tag: 'sale', stars: '★★★★★', rating: 4.8, origin: 'Nanyuki' },
    { id: 7, name: 'Beef Sirloin Steak', cat: 'Meat', weight: '500g', price: 1200, oldPrice: 1500, qty: 1, img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&q=80', tag: 'sale', stars: '★★★★★', rating: 4.9, origin: 'Laikipia' },
    { id: 9, name: 'Sourdough Loaf', cat: 'Bakery', weight: '800g', price: 380, oldPrice: null, qty: 1, img: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&q=80', tag: null, stars: '★★★★★', rating: 4.9, origin: 'Westlands Bakery' },
  ];
  localStorage.setItem('cartItems', JSON.stringify(cartItems));
}

let savedItems = JSON.parse(localStorage.getItem('savedItems'));
if (!savedItems) {
  savedItems = [
    { id: 5, name: 'Free-Range Eggs', cat: 'Dairy', weight: 'Tray of 30', price: 320, img: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=200&q=80' },
    { id: 6, name: 'Greek Yogurt', cat: 'Dairy', weight: '500ml tub', price: 250, img: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=200&q=80' },
  ];
  localStorage.setItem('savedItems', JSON.stringify(savedItems));
}

const recoItems = [
  { id: 4, name: 'Full-Fat Whole Milk', price: 180, img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200&q=80' },
  { id: 3, name: 'Rainbow Carrots', price: 120, img: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=200&q=80' },
  { id: 10, name: 'Almond Butter', price: 620, img: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=200&q=80' },
  { id: 12, name: 'Dark Chocolate 85%', price: 290, img: 'https://images.unsplash.com/photo-1606312619070-d48b8c7e6888?w=200&q=80' },
];

const DELIVERY_DATES = [
  { day: 'Today', num: '16' }, { day: 'Thu', num: '17' }, { day: 'Fri', num: '18' },
  { day: 'Sat', num: '19' }, { day: 'Sun', num: '20' }, { day: 'Mon', num: '21' },
];

const STANDARD_SLOTS = [
  { time: '7:00–10:00 AM', label: 'Early Morning', avail: 'ok', fee: 0 },
  { time: '9:00–11:00 AM', label: 'Morning Rush', avail: 'no', fee: 0 },
  { time: '11:00 AM–1:00 PM', label: 'Late Morning', avail: 'ltd', fee: 0 },
  { time: '1:00–3:00 PM', label: 'Afternoon', avail: 'ok', fee: 0 },
  { time: '3:00–5:00 PM', label: 'Late Afternoon', avail: 'no', fee: 0 },
  { time: '5:00–7:00 PM', label: 'Evening', avail: 'ok', fee: 0 },
];
const EXPRESS_SLOTS = [
  { time: 'Express 60-min', label: 'On demand, any time', avail: 'exp', fee: 150 },
  { time: 'Express 2hr', label: 'Scheduled express', avail: 'ok', fee: 100 },
];
const COLLECT_SLOTS = [
  { time: 'Westlands Branch', label: 'Open 7AM–9PM', avail: 'ok', fee: -200 },
  { time: 'CBD Branch', label: 'Open 7AM–8PM', avail: 'ok', fee: -200 },
  { time: 'Kilimani Branch', label: 'Open 8AM–8PM', avail: 'ok', fee: -200 },
  { time: 'Karen Branch', label: 'Open 8AM–7PM', avail: 'ltd', fee: -200 },
];

let activeCoupon = null;
let activeSlotFee = 0;
let selectedSlotEl = null;
let currentCoStep = 1;

/* ═══════════════════════════════════════
   RENDER
═══════════════════════════════════════ */
function getSubtotal() { return cartItems.reduce((s, i) => s + i.price * i.qty, 0); }

function renderCart() {
  const container = document.getElementById('cartItems');
  const empty = document.getElementById('emptyCart');
  const loyalty = document.getElementById('loyaltyMini');
  const threshold = document.getElementById('thresholdBanner');
  if (!cartItems.length) {
    container.innerHTML = ''; empty.style.display = 'block'; loyalty.style.display = 'none'; threshold.style.display = 'none';
    document.getElementById('itemCount').textContent = '0 items';
    return;
  }
  empty.style.display = 'none'; loyalty.style.display = 'block'; threshold.style.display = 'flex';
  document.getElementById('itemCount').textContent = cartItems.length + ' item' + (cartItems.length !== 1 ? 's' : '');
  container.innerHTML = cartItems.map((item, i) => {
    const tagHTML = item.tag ? `<span class="item-tag tag-${item.tag}">${item.tag}</span>` : '';
    const oldPriceHTML = item.oldPrice ? `<div class="item-old-price">KSh ${item.oldPrice.toLocaleString()}</div>` : '';
    const saving = item.oldPrice ? `<div class="item-saving">Save KSh ${((item.oldPrice - item.price) * item.qty).toLocaleString()}</div>` : '';
    return `
      <div class="cart-item" id="item-${item.id}">
        <div class="item-img-wrap" onclick="window.location='index.html'">
          <img src="${item.img}" alt="${item.name}" loading="lazy">
          ${tagHTML}
        </div>
        <div class="item-info">
          <div class="item-cat">${item.cat}</div>
          <div class="item-name" onclick="window.location='index.html'">${item.name}</div>
          <div class="item-weight">${item.weight}</div>
          <div class="item-meta">
            <span class="item-stars">${item.stars}</span>
            <span class="item-origin">📍 ${item.origin}</span>
            ${item.tag === 'organic' ? '<span class="item-organic-badge">🌿 Organic</span>' : ''}
          </div>
          <div class="item-actions-row">
            <div class="qty-control">
              <button class="qty-btn" onclick="changeQty('${item.id}',-1)">−</button>
              <input class="qty-num" type="number" value="${item.qty}" min="1" max="99" onchange="setQty('${item.id}',this.value)">
              <button class="qty-btn" onclick="changeQty('${item.id}',1)">+</button>
            </div>
            <button class="item-save" onclick="saveForLater('${item.id}')">💾 Save</button>
            <button class="item-remove" onclick="removeItem('${item.id}')">🗑 Remove</button>
          </div>
        </div>
        <div class="item-price-col">
          ${oldPriceHTML}
          <div class="item-price">KSh ${(item.price * item.qty).toLocaleString()}</div>
          <div class="item-per">KSh ${item.price.toLocaleString()} ea</div>
          ${saving}
        </div>
      </div>`;
  }).join('');
  updateSummary();
  updateThreshold();
  updateNavBadge();
}


function renderSaved() {
  const el = document.getElementById('savedItems');
  const panel = document.getElementById('savedPanel');
  document.getElementById('savedCount').textContent = savedItems.length + ' item' + (savedItems.length !== 1 ? 's' : '');
  if (!savedItems.length) { panel.style.display = 'none'; return; }
  panel.style.display = 'block';
  el.innerHTML = savedItems.map(item => `
    <div class="saved-item" id="saved-${item.id}">
      <div class="si-img" onclick="window.location='index.html'"><img src="${item.img}" alt="${item.name}" loading="lazy"></div>
      <div class="si-info">
        <div class="si-name" onclick="window.location='index.html'">${item.name}</div>
        <div style="font-size:.73rem;color:var(--muted)">${item.weight || ''}</div>
        <div class="si-price">KSh ${item.price.toLocaleString()}</div>
      </div>
      <button class="si-action" onclick="moveToCart('${item.id}')">Move to Cart</button>
    </div>`).join('');
}

function renderRecos() {
  document.getElementById('recoGrid').innerHTML = recoItems.map(r => `
    <div class="reco-card">
      <div class="reco-img" onclick="window.location='index.html'"><img src="${r.img}" alt="${r.name}" loading="lazy"></div>
      <div class="reco-body">
        <div class="reco-name" onclick="window.location='index.html'">${r.name}</div>
        <div class="reco-price">KSh ${r.price}</div>
        <button class="reco-add" onclick="addRecoToCart('${r.id}')">+ Add</button>
      </div>
    </div>`).join('');
}

function renderDates() {
  document.getElementById('deliveryDates').innerHTML = DELIVERY_DATES.map((d, i) => `
    <div class="d-date${i === 1 ? ' active' : ''}" onclick="selectDate(this)">
      <div class="d-day">${d.day}</div>
      <div class="d-num">${d.num}</div>
    </div>`).join('');
}

function renderSlots(slots) {
  const avLabels = { ok: 'Available', no: 'Full', ltd: '2 Left', exp: 'On Demand' };
  const avClass = { ok: 'avail-ok', no: 'avail-no', ltd: 'avail-ltd', exp: 'avail-exp' };
  document.getElementById('deliverySlots').innerHTML = slots.map((s, i) => `
    <div class="d-slot${s.avail === 'no' ? ' unavail' : ''}${s.avail === 'exp' ? ' express' : ''}" onclick="selectSlot(this,${s.fee})">
      <div class="ds-time">${s.time}</div>
      <div class="ds-label">${s.label}</div>
      <span class="ds-avail ${avClass[s.avail]}">${avLabels[s.avail]}</span>
      ${s.fee > 0 ? `<div class="slot-fee">+KSh ${s.fee}</div>` : s.fee < 0 ? `<div class="slot-fee" style="color:var(--green)">Save KSh ${Math.abs(s.fee)}</div>` : '<div class="slot-fee">Free</div>'}
    </div>`).join('');
}

function updateThreshold() {
  const sub = getSubtotal();
  const threshold = 1500;
  const pct = Math.min((sub / threshold) * 100, 100);
  document.getElementById('ftBar').style.width = pct + '%';
  const remaining = threshold - sub;
  if (remaining > 0) {
    document.getElementById('ftTitle').textContent = `Add KSh ${remaining.toLocaleString()} more for FREE delivery!`;
    document.getElementById('thresholdBanner').style.background = 'linear-gradient(90deg,var(--green-dark),var(--green))';
  } else {
    document.getElementById('ftTitle').textContent = '🎉 You qualify for FREE delivery!';
    document.getElementById('thresholdBanner').style.background = 'linear-gradient(90deg,#0d4a2f,var(--green-dark))';
  }
}

function updateSummary() {
  const sub = getSubtotal();
  const deliverFree = sub >= 1500 || activeSlotFee < 0;
  let delivery = deliverFee();
  let discount = 0;
  if (activeCoupon) {
    if (activeCoupon.type === 'percent') discount = Math.round(sub * activeCoupon.value / 100);
    else if (activeCoupon.type === 'flat') discount = activeCoupon.value;
    else if (activeCoupon.type === 'delivery') delivery = 0;
  }
  const total = Math.max(0, sub + delivery - discount);
  const vat = Math.round(total * 0.16);
  const pts = Math.round(sub / 10 * 0.08);
  document.getElementById('summaryItemCount').textContent = cartItems.reduce((s, i) => s + i.qty, 0);
  document.getElementById('summarySubtotal').textContent = 'KSh ' + sub.toLocaleString();
  document.getElementById('summaryDelivery').textContent = delivery === 0 ? 'FREE' : 'KSh ' + delivery.toLocaleString();
  document.getElementById('summaryDelivery').className = 'sr-val ' + (delivery === 0 ? 'green' : '');
  document.getElementById('discountRow').style.display = discount ? 'flex' : 'none';
  document.getElementById('summaryDiscount').textContent = '−KSh ' + discount.toLocaleString();
  document.getElementById('summaryTotal').textContent = 'KSh ' + total.toLocaleString();
  document.getElementById('loyaltyPts').textContent = pts.toLocaleString() + ' pts';
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = cartItems.length;
  });
  document.getElementById('pb-vat').textContent = 'KSh ' + vat.toLocaleString();
  document.getElementById('pb-delivery').textContent = delivery ? 'KSh ' + delivery : 'FREE';
  document.getElementById('pb-items').innerHTML = `<span>${cartItems.length} product lines</span><span>KSh ${sub.toLocaleString()}</span>`;
  // totalpaid for checkout
  window._lastTotal = total;
  window._lastPts = pts;
}

function deliverFee() {
  const sub = getSubtotal();
  if (activeSlotFee < 0) return 0;
  if (activeSlotFee > 0) return activeSlotFee;
  return sub >= 1500 ? 0 : 200;
}

function updateNavBadge() {
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = cartItems.length;
  });
}

/* ═══════════════════════════════════════
   CART ACTIONS
═══════════════════════════════════════ */
function changeQty(id, delta) {
  const item = cartItems.find(i => i.id == id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  localStorage.setItem('cartItems', JSON.stringify(cartItems));

  renderCart();
  showToast(delta > 0 ? '+ Quantity increased' : '- Quantity decreased');
}
function setQty(id, val) {
  const item = cartItems.find(i => i.id == id);
  if (!item) return;
  item.qty = Math.max(1, Math.min(99, parseInt(val) || 1));
  localStorage.setItem('cartItems', JSON.stringify(cartItems));
  renderCart();
}
function removeItem(id) {
  const el = document.getElementById('item-' + id);
  if (el) { el.classList.add('removing'); setTimeout(() => { cartItems = cartItems.filter(i => i.id != id); localStorage.setItem('cartItems', JSON.stringify(cartItems)); renderCart(); }, 350); }
  renderCart(true);
  showToast('🗑 Item removed');
}
function saveForLater(id) {
  const item = cartItems.find(i => i.id == id);
  if (!item) return;
  savedItems.push({ ...item });
  localStorage.setItem('savedItems', JSON.stringify(savedItems));
  removeItem(id);
  renderSaved();
  showToast('💾 Saved for later');
}
function moveToCart(id) {
  const item = savedItems.find(i => i.id == id);
  if (!item) return;
  const existing = cartItems.find(i => i.id == id);
  if (existing) { existing.qty++; } else { cartItems.push({ ...item, qty: 1, tag: null, stars: '★★★★★', rating: 4.8, origin: 'Kenya' }); }
  savedItems = savedItems.filter(i => i.id != id);
  localStorage.setItem('savedItems', JSON.stringify(savedItems));
  localStorage.setItem('cartItems', JSON.stringify(cartItems));
  renderCart(); renderSaved();
  showToast('🛒 Moved to cart');
}
function moveAllToCart() {
  savedItems.forEach(item => { const ex = cartItems.find(i => i.id == item.id); if (ex) { ex.qty++; } else { cartItems.push({ ...item, qty: 1, tag: null, stars: '★★★★★', rating: 4.8, origin: 'Kenya' }); } });
  savedItems = [];
  localStorage.setItem('savedItems', JSON.stringify(savedItems));
  localStorage.setItem('cartItems', JSON.stringify(cartItems));
  renderCart(); renderSaved();
  showToast('🛒 All items moved to cart');
}
function clearCart() {
  const cartBadge = document.querySelector('.cart-badge');

  if (cartItems.length === 0) return;
  if (!confirm('Remove all items from your cart?')) return;

  cartItems = [];
  localStorage.setItem('cartItems', JSON.stringify(cartItems));
  renderCart();
  updateNavBadge();
  showToast('🗑 Cart cleared');
}
function addRecoToCart(id) {
  const item = recoItems.find(i => i.id == id);
  if (!item) return;
  const existing = cartItems.find(i => i.id == id);
  if (existing) { existing.qty++; }
  else { cartItems.push({ id: item.id, name: item.name, cat: 'Grocery', weight: '1 unit', price: item.price, oldPrice: null, qty: 1, img: item.img, tag: 'new', stars: '★★★★☆', rating: 4.6, origin: 'Kenya' }); }
  localStorage.setItem('cartItems', JSON.stringify(cartItems));
  renderCart();
  showToast('✅ ' + item.name + ' added to cart');
}

/* ═══════════════════════════════════════
   COUPON
═══════════════════════════════════════ */
function fillCoupon(code) { document.getElementById('couponInput').value = code; }
function applyCoupon() {
  const code = document.getElementById('couponInput').value.trim().toUpperCase();
  const msg = document.getElementById('couponMsg');
  if (!code) { msg.innerHTML = '<div class="coupon-error">⚠️ Please enter a coupon code</div>'; return; }
  const c = COUPONS[code];
  if (!c) { msg.innerHTML = '<div class="coupon-error">❌ Invalid code. Try FRESH20 or FREESHIP</div>'; activeCoupon = null; updateSummary(); return; }
  activeCoupon = { ...c, code };
  msg.innerHTML = `<div class="coupon-success">✅ <strong>${code}</strong> applied — ${c.desc}<button class="cs-remove" onclick="removeCoupon()">✕</button></div>`;
  updateSummary();
  showToast('🏷️ Coupon applied: ' + c.desc);
}
function removeCoupon() {
  activeCoupon = null;
  document.getElementById('couponMsg').innerHTML = '';
  document.getElementById('couponInput').value = '';
  updateSummary();
  showToast('Coupon removed');
}

/* ═══════════════════════════════════════
   DELIVERY
═══════════════════════════════════════ */
function setDType(btn, type) {
  document.querySelectorAll('.dt-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  if (type === 'express') renderSlots(EXPRESS_SLOTS);
  else if (type === 'collect') renderSlots(COLLECT_SLOTS);
  else renderSlots(STANDARD_SLOTS);
  activeSlotFee = 0; selectedSlotEl = null;
  updateSummary();
}
function selectDate(el) { document.querySelectorAll('.d-date').forEach(d => d.classList.remove('active')); el.classList.add('active'); }
function selectSlot(el, fee) {
  if (el.classList.contains('unavail')) return;
  document.querySelectorAll('.d-slot').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
  activeSlotFee = fee;
  selectedSlotEl = el;
  updateSummary();
  showToast('✅ Delivery slot selected');
}

/* ═══════════════════════════════════════
   SPECIAL INSTRUCTIONS
═══════════════════════════════════════ */
function toggleSI(btn) {
  const ta = document.getElementById('siTextarea');
  const counter = document.getElementById('siCounter');
  ta.classList.toggle('open');
  counter.style.display = ta.classList.contains('open') ? 'block' : 'none';
  ta.addEventListener('input', () => { counter.textContent = ta.value.length + ' / 200 characters'; });
  if (ta.classList.contains('open')) ta.focus();
}

/* ═══════════════════════════════════════
   PRICE BREAKDOWN
═══════════════════════════════════════ */
function toggleBreakdown(btn) {
  const body = document.getElementById('priceBreakdown');
  const chev = btn.querySelector('.pbt-chevron');
  body.classList.toggle('open');
  chev.classList.toggle('open');
}

/* ═══════════════════════════════════════
   CHECKOUT MODAL
═══════════════════════════════════════ */
function openCoModal() {

  if (!cartItems.length) { showToast('⚠️ Your cart is empty!'); return; }
  currentCoStep = 1; showCoStep(1);
  document.getElementById('coOverlay').classList.add('open');
  document.getElementById('coModal').classList.add('open');
  setTimeout(() => document.getElementById('coBox').classList.add('show'), 10);
  document.body.style.overflow = 'hidden';
}
function closeCoModal() {
  document.getElementById('coOverlay').classList.remove('open');
  document.getElementById('coModal').classList.remove('open');
  document.getElementById('coBox').classList.remove('show');
  document.body.style.overflow = '';
}
function showCoStep(n) {
  document.querySelectorAll('.co-step').forEach(s => s.classList.remove('active'));
  document.getElementById('coStep' + n).classList.add('active');
  [0, 1, 2, 3].forEach(i => {
    const dot = document.getElementById('cp' + i);
    dot.className = 'co-prog-dot';
    if (i + 1 < n) dot.classList.add('done');
    else if (i + 1 === n) dot.classList.add('active');
  });
}
function coNext(to) { showCoStep(to); currentCoStep = to; }
function coBack(to) { showCoStep(to); currentCoStep = to; }
function selectPay(option) {
  document.querySelectorAll('.pay-option').forEach(o => o.classList.remove('selected'));
  option.classList.add('selected');
  option.querySelector('input').checked = true;
  document.getElementById('mpesaField').style.display = option.querySelector('input[type=radio]').checked && option.querySelector('.pay-option-name').textContent.includes('M-Pesa') ? 'block' : 'none';
}
function placeOrder() {
  const btn = document.getElementById('placeBtn');
  btn.textContent = '⏳ Processing…'; btn.disabled = true;
  setTimeout(() => {
    const orderNum = '#ESK-' + Math.floor(10000 + Math.random() * 90000);
    document.getElementById('orderNum').textContent = orderNum;
    document.getElementById('totalPaid').textContent = 'KSh ' + (window._lastTotal || 0).toLocaleString();
    document.getElementById('ptsEarned').textContent = (window._lastPts || 0).toLocaleString() + ' loyalty points';
    cartItems = [];
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    renderCart();
    coNext(4);
    btn.textContent = '🔒 Place Order'; btn.disabled = false;
  }, 1800);
}

/* ═══════════════════════════════════════
   TOAST
═══════════════════════════════════════ */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2500);
}

/* ═══════════════════════════════════════
   SCROLL PROGRESS
═══════════════════════════════════════ */
window.addEventListener('scroll', () => {
  document.getElementById('scroll-bar').style.width =
    (window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100) + '%';
}, { passive: true });

/* ═══════════════════════════════════════
   INIT
═══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  renderSaved();
  renderRecos();
  renderDates();
  renderSlots(STANDARD_SLOTS);
  // Auto-select first available slot
  setTimeout(() => {
    const first = document.querySelector('.d-slot:not(.unavail)');
    if (first) selectSlot(first, 0);
  }, 100);
});

// Keyboard: close modal on Escape
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCoModal(); });

// Nav logo
document.querySelector('.nav-logo').addEventListener('mouseenter', function () { this.style.textShadow = '0 0 20px rgba(82,183,136,.5)'; });
document.querySelector('.nav-logo').addEventListener('mouseleave', function () { this.style.textShadow = ''; });

//Scroll to shop
/*const shopNowBtn = document.getElementById('shop-now-btn');
const target = document.getElementById('shop');

shopNowBtn.addEventListener('click', () => {
  target.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
    inline: 'nearest'
  })
});*/
document.addEventListener('DOMContentLoaded', () => {
  const shopNowBtn = document.getElementById('shop-now-btn');
  const target = document.getElementById('shop');

  // Only attach the listener if the element actually exists on this page
  if (shopNowBtn && target) {
    shopNowBtn.addEventListener('click', () => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
});
