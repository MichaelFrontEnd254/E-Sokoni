/* ——— Check if the user has an account ——— */


const scrollBar = document.getElementById('scroll-bar');
window.addEventListener('scroll', () => {
  const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
  scrollBar.style.width = pct + '%';
});

/* ── Mobile nav drawer ── */
const hamburger = document.getElementById('nav-hamburger');
const navDrawer = document.getElementById('mobile-nav-drawer');
const navOverlay = document.getElementById('mobile-nav-overlay');
const navClose = document.getElementById('mobile-nav-close');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

function openDrawer() {
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  navOverlay.style.display = 'block';
  navDrawer.setAttribute('aria-hidden', 'false');
  // trigger transition on next frame
  requestAnimationFrame(() => {
    navOverlay.classList.add('open');
    navDrawer.classList.add('open');
  });
  document.body.style.overflow = 'hidden'; // prevent background scroll
}

function closeDrawer() {
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  navOverlay.classList.remove('open');
  navDrawer.classList.remove('open');
  navDrawer.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  // hide overlay after transition
  setTimeout(() => { navOverlay.style.display = ''; }, 380);
}

if (hamburger) hamburger.addEventListener('click', openDrawer);
if (navClose) navClose.addEventListener('click', closeDrawer);
if (navOverlay) navOverlay.addEventListener('click', closeDrawer);

// Close drawer when any mobile link is tapped
mobileNavLinks.forEach(link => link.addEventListener('click', closeDrawer));

/* ── Intersection Observer for reveals ── */
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger-children');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => observer.observe(el));

/* ── Counter animation for hero stats ── */
function animateCounter(el, target, suffix, duration = 1500) {
  const start = performance.now();
  const update = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target).toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}
setTimeout(() => {
  const stats = [
    { el: document.querySelectorAll('.hero-stat .num')[0], target: 4600, suffix: '+' },
    { el: document.querySelectorAll('.hero-stat .num')[1], target: 60, suffix: 'min' },
    { el: document.querySelectorAll('.hero-stat .num')[2], target: 98, suffix: '%' },
  ];
  stats.forEach(s => { if (s.el) animateCounter(s.el, s.target, s.suffix); });
}, 1000);

/* ── Category tab toggle & filters ── */
const categoryTabs = document.querySelectorAll('.cat-tab');
const productCards = Array.from(document.querySelectorAll('.product-card'));
const showingTextValue = document.querySelector('.showing-text strong');
const noProductsMessage = document.querySelector('.no-products-message');
const priceRangeInput = document.getElementById('price-range-input');
const priceRangeValue = document.getElementById('price-range-value');
const dietaryInputs = document.querySelectorAll('input[name="dietary"]');
const brandInputs = document.querySelectorAll('input[name="brand"]');
const ratingInputs = document.querySelectorAll('input[name="rating"]');
const sortSelect = document.querySelector('.sort-select');
const productGrid = document.querySelector('.products-grid');

let selectedCategory = 'all';

const categoryMap = {
  all: null,
  produce: ['produce'],
  dairy: ['dairy'],
  meat: ['meat', 'fish'],
  bakery: ['bakery'],
  pantry: ['pantry'],
  drinks: ['drinks'],
  snacks: ['snacks'],
};

function parseCardMeta(card) {
  const category = String(card.dataset.category || '').toLowerCase();
  const brand = String(card.dataset.brand || '').toLowerCase();
  const tags = String(card.dataset.tags || '').toLowerCase().split(',').map(tag => tag.trim()).filter(Boolean);
  const ratingRaw = String(card.dataset.rating || card.querySelector('.product-stars .st')?.textContent || '0');
  const rating = Number(ratingRaw.replace(/☆/g, '').replace(/★/g, '').replace(/[^\d.]/g, '')) || 0;
  const priceRaw = String(card.dataset.price || card.querySelector('.product-price')?.textContent || '0');
  const price = Number(priceRaw.replace(/,/g, '').match(/\d+/g)?.slice(-1)?.join('') || 0);
  return { category, brand, tags, rating, price };
}

function cardMatchesFilters(card, categoryFilter = null) {
  const { category, brand, tags, rating, price } = parseCardMeta(card);
  const dietaryFilters = getSelectedValues(dietaryInputs);
  const brandFilters = getSelectedValues(brandInputs);
  const ratingThreshold = getSelectedRating();
  const maxPrice = priceRangeInput ? Number(priceRangeInput.value) : 5000;
  const effectiveCategory = categoryFilter || selectedCategory;
  const matchesCategory = effectiveCategory === 'all' || !effectiveCategory || categoryMap[effectiveCategory]?.includes(category);
  const matchesDietary = dietaryFilters.length === 0 || dietaryFilters.every(filter => tags.includes(filter));
  const matchesBrand = brandFilters.length === 0 || brandFilters.includes(brand);
  const matchesRating = ratingThreshold === 0 || rating >= ratingThreshold;
  const matchesPrice = price <= maxPrice;
  return matchesCategory && matchesDietary && matchesBrand && matchesRating && matchesPrice;
}

function countProducts(filter) {
  return productCards.reduce((count, card) => count + (cardMatchesFilters(card, filter) ? 1 : 0), 0);
}

function updateCategoryCounts() {
  categoryTabs.forEach(tab => {
    const count = countProducts(tab.dataset.filter || 'all');
    const countEl = tab.querySelector('.cat-count');
    if (countEl) {
      countEl.textContent = `${count} item${count === 1 ? '' : 's'}`;
    }
  });
}

function getSelectedValues(inputs) {
  return Array.from(inputs).filter(input => input.checked).map(input => input.value.toLowerCase());
}

function getSelectedRating() {
  const checked = Array.from(ratingInputs).find(input => input.checked);
  return checked ? Number(checked.value) : 0;
}

function updateShowingText(count) {
  if (showingTextValue) {
    showingTextValue.textContent = `${count} item${count === 1 ? '' : 's'}`;
  }
}

function updatePriceDisplay() {
  if (priceRangeInput && priceRangeValue) {
    priceRangeValue.textContent = `KSh ${Number(priceRangeInput.value).toLocaleString()}`;
  }
}

function sortProducts(cards) {
  if (!productGrid || !sortSelect) return;

  const sorted = [...cards];
  if (sortSelect.value === 'low-high') {
    sorted.sort((a, b) => parseCardMeta(a).price - parseCardMeta(b).price);
  } else if (sortSelect.value === 'high-low') {
    sorted.sort((a, b) => parseCardMeta(b).price - parseCardMeta(a).price);
  } else if (sortSelect.value === 'newest') {
    sorted.sort((a, b) => parseCardMeta(b).rating - parseCardMeta(a).rating);
  }

  sorted.forEach(card => productGrid.appendChild(card));
}

function applyFilters() {
  const dietaryFilters = getSelectedValues(dietaryInputs);
  const brandFilters = getSelectedValues(brandInputs);
  const ratingThreshold = getSelectedRating();
  const maxPrice = priceRangeInput ? Number(priceRangeInput.value) : 5000;

  let visibleCount = 0;

  productCards.forEach(card => {
    const { category, brand, tags, rating, price } = parseCardMeta(card);
    const matchesCategory = selectedCategory === 'all' || categoryMap[selectedCategory]?.includes(category);
    const matchesDietary = dietaryFilters.length === 0 || dietaryFilters.every(filter => tags.includes(filter));
    const matchesBrand = brandFilters.length === 0 || brandFilters.includes(brand);
    const matchesRating = ratingThreshold === 0 || rating >= ratingThreshold;
    const matchesPrice = price <= maxPrice;
    const shouldShow = matchesCategory && matchesDietary && matchesBrand && matchesRating && matchesPrice;

    card.classList.toggle('hidden', !shouldShow);
    if (shouldShow) visibleCount += 1;
  });

  updateShowingText(visibleCount);
  if (noProductsMessage) {
    noProductsMessage.hidden = visibleCount > 0;
  }
  updateCategoryCounts();
  updatePriceDisplay();
  sortProducts(productCards.filter(card => !card.classList.contains('hidden')));
}

categoryTabs.forEach(tab => {
  tab.addEventListener('click', event => {
    event.preventDefault();
    categoryTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    selectedCategory = tab.dataset.filter || 'all';
    applyFilters();
  });
});

const viewAllLink = document.querySelector('.view-all');
if (viewAllLink) {
  viewAllLink.addEventListener('click', event => {
    event.preventDefault();
    const allTab = document.querySelector('.cat-tab[data-filter="all"]');
    if (allTab) allTab.click();
  });
}

if (sortSelect) {
  sortSelect.addEventListener('change', applyFilters);
}
if (priceRangeInput) {
  priceRangeInput.addEventListener('input', applyFilters);
}
[
  ...Array.from(dietaryInputs),
  ...Array.from(brandInputs),
  ...Array.from(ratingInputs),
].forEach(input => input.addEventListener('change', applyFilters));

updatePriceDisplay();
applyFilters();

/* ── Slot date toggle ── */
document.querySelectorAll('.slot-date').forEach(d => {
  d.addEventListener('click', () => {
    document.querySelectorAll('.slot-date').forEach(x => x.classList.remove('active'));
    d.classList.add('active');
  });
});

/* Slot time toggle */
const TimeSlots = document.querySelectorAll('.slot-time');
const disabledSlots = document.querySelectorAll('.slot-time unavailable');

TimeSlots.forEach(slot => {
  slot.addEventListener('click', function () {
    TimeSlots.forEach(s => s.classList.remove('active'));

    slot.classList.add('active');
  });
});

/* ── View toggle ── */
document.querySelectorAll('.view-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

/* ── Flying item to cart animation ── */
function flyToCart(startEl) {
  const cartBtn = document.querySelector('.btn-cart');
  const startRect = startEl.getBoundingClientRect();
  const endRect = cartBtn.getBoundingClientRect();

  const fly = document.createElement('div');
  fly.className = 'fly-item';
  fly.textContent = '🛒';
  fly.style.cssText = `left:${startRect.left + startRect.width / 2 - 18}px; top:${startRect.top + startRect.height / 2 - 18}px;`;
  document.body.appendChild(fly);

  const dx = (endRect.left + endRect.width / 2) - (startRect.left + startRect.width / 2);
  const dy = (endRect.top + endRect.height / 2) - (startRect.top + startRect.height / 2);

  fly.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx / 2}px, ${dy / 2 - 60}px) scale(1.2)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0 }
  ], { duration: 650, easing: 'cubic-bezier(0.4,0,0.2,1)', fill: 'forwards' })
    .finished.then(() => fly.remove());
}

/* ── Add to cart buttons ── */
document.querySelectorAll('.btn-add').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    flyToCart(btn);

    const card = btn.closest('.product-card');
    if (card) {
      const name = card.querySelector('.product-name').textContent;
      const priceText = card.querySelector('.product-price').textContent;
      const priceStr = priceText.split('KSh').pop().replace(/,/g, '').trim();
      const price = parseInt(priceStr);

      const oldPriceEl = card.querySelector('.product-price .old');
      let oldPrice = null;
      if (oldPriceEl) {
        oldPrice = parseInt(oldPriceEl.textContent.replace('KSh ', '').replace(/,/g, '').trim());
      }

      const img = card.querySelector('.product-img-wrap img').src;
      const tagEl = card.querySelector('.product-tag');
      const tag = tagEl ? tagEl.textContent.toLowerCase() : null;
      const catEl = card.querySelector('.product-cat');
      const cat = catEl ? catEl.textContent : 'Grocery';
      const weightEl = card.querySelector('.product-weight');
      const weight = weightEl ? weightEl.textContent : '1 unit';
      const starsEl = card.querySelector('.product-stars .st');
      const stars = starsEl ? starsEl.textContent : '★★★★★';

      const product = {
        id: name.toLowerCase().replace(/\s+/g, '-'),
        name,
        cat,
        weight,
        price,
        oldPrice,
        qty: 1,
        img,
        tag,
        stars,
        rating: 4.5,
        origin: 'Kenya'
      };

      let cartItems = JSON.parse(localStorage.getItem('cartItems'));
      if (!cartItems) {
        cartItems = [];
      }
      const existing = cartItems.find(i => i.id === product.id || i.name === product.name);
      if (existing) {
        existing.qty++;
      } else {
        cartItems.push(product);
      }
      localStorage.setItem('cartItems', JSON.stringify(cartItems));

      updateCartBadge();
    }

    btn.textContent = '✓';
    btn.style.background = '#40916c';
    btn.style.transform = 'scale(0.85) rotate(-5deg)';
    setTimeout(() => {
      btn.textContent = '+';
      btn.style.background = '';
      btn.style.transform = '';
    }, 1400);
  });
});


function updateCartBadge() {
  const badge = document.querySelector('.cart-badge');
  if (badge) {
    let cartItems = JSON.parse(localStorage.getItem('cartItems'));
    if (!cartItems) cartItems = [];
    const totalQty = cartItems.length;
    badge.textContent = totalQty;
    badge.classList.remove('pop');
    void badge.offsetWidth;
    badge.classList.add('pop');
    setTimeout(() => badge.classList.remove('pop'), 400);
  }
}

function updateBadge(params) {
  const badge = document.getElementById('cart-badge');
  if (badge) {
    let cartItems = JSON.parse(localStorage.getItem('cartItems'));
    if (!cartItems) cartItems = [];
    const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
    badge.textContent = totalQty;
    badge.classList.remove('pop');
    void badge.offsetWidth;
    badge.classList.add('pop');
    setTimeout(() => badge.classList.remove('pop'), 400);
  }
}

document.addEventListener('DOMContentLoaded', updateCartBadge);
document.addEventListener('DOMContentLoaded', updateBadge);

/* ── Magnetic hover on tier cards ── */
document.querySelectorAll('.tier-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / rect.width * 12;
    const dy = (e.clientY - cy) / rect.height * 12;
    card.style.transform = `translateY(-10px) scale(1.03) rotateX(${-dy}deg) rotateY(${dx}deg)`;
    card.style.boxShadow = `${-dx}px ${-dy}px 40px rgba(0,0,0,0.3)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.boxShadow = '';
  });
});

/* ── Ripple on slot times ── */
document.querySelectorAll('.slot-time:not(.unavailable)').forEach(slot => {
  slot.addEventListener('click', function (e) {
    const rect = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    ripple.style.cssText = `
        position:absolute; width:${size}px; height:${size}px; border-radius:50%;
        background:rgba(45,106,79,0.15); transform:scale(0); pointer-events:none;
        left:${e.clientX - rect.left - size / 2}px; top:${e.clientY - rect.top - size / 2}px;
        animation: rippleOut 0.55s ease forwards;
      `;
    this.style.position = 'relative'; this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

const style = document.createElement('style');
style.textContent = `@keyframes rippleOut { to { transform: scale(2.5); opacity: 0; } }`;
document.head.appendChild(style);

/* ── Nav logo typewriter flash on hover ── */
const logo = document.querySelector('.nav-logo');
logo.addEventListener('mouseenter', () => {
  logo.style.textShadow = '0 0 20px rgba(82,183,136,0.6)';
  logo.style.transition = 'text-shadow 0.3s';
});
logo.addEventListener('mouseleave', () => { logo.style.textShadow = ''; });

/* ── Product card tilt on hover ── */
document.querySelectorAll('.product-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-8px) scale(1.01) rotateX(${-dy * 6}deg) rotateY(${dx * 6}deg)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

/* ── Parallax on hero bg on scroll ── */
const heroBg = document.querySelector('.hero-bg');
window.addEventListener('scroll', () => {
  if (window.scrollY < 600) {
    heroBg.style.transform = `translateY(${window.scrollY * 0.35}px) scale(1)`;
  }
});





/* ── Sticky header on scroll ── */
/*const header = document.querySelector('header');
window.addEventListener('scroll', () => {
  if (window.scrollY > 80) {
    header.classList.add('sticky');
  } else {
    header.classList.remove('sticky');
  }
});

/* ── View toggle for shop grid/list ── */
/*const shopLayout = document.querySelector('.shop-layout');
document.querySelectorAll('.view-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.classList.contains('grid')) {
      shopLayout.classList.remove('list-view');
    } else {
      shopLayout.classList.add('list-view');
    }
  });
});*/

/* ── Sticky header on scroll ── */
const header = document.querySelector('header');
window.addEventListener('scroll', () => {
  // Check if header exists before accessing classList
  if (header && window.scrollY > 80) {
    header.classList.add('sticky');
  } else if (header) {
    header.classList.remove('sticky');
  }
});

/* ── View toggle for shop grid/list ── */
const shopLayout = document.querySelector('.shop-layout');
document.querySelectorAll('.view-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    // Only proceed if shopLayout element was found on the page
    if (!shopLayout) return;

    if (btn.classList.contains('grid')) {
      shopLayout.classList.remove('list-view');
    } else {
      shopLayout.classList.add('list-view');
    }
  });
});


/* ── Close filters on mobile when clicking outside ── */
const filtersPanel = document.querySelector('.filters-panel');
const filterToggle = document.querySelector('.filter-toggle');
if (filtersPanel && filterToggle) {
  document.addEventListener('click', (e) => {
    if (!filtersPanel.contains(e.target) && !filterToggle.contains(e.target)) {
      filtersPanel.classList.remove('active');
    }
  });
}

/* ── User Authentication ── */
function updateNavForUser() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const navActions = document.querySelector('.nav-actions');
  const mobileNavActions = document.querySelector('.mobile-nav-actions');

  if (currentUser) {
    // User is logged in - show avatar/initials
    const initials = (currentUser.fname.charAt(0) + currentUser.lname.charAt(0)).toUpperCase();

    // Desktop nav
    navActions.innerHTML = `
      <div class="user-avatar-dropdown">
        <div class="user-avatar" title="${currentUser.fname} ${currentUser.lname}">
          <div class="user-initials">${initials}</div>
        </div>
        <div class="dropdown-menu">
          <div class="dropdown-header">
            <div class="dropdown-avatar">${initials}</div>
            <div class="dropdown-user-info">
              <p class="dropdown-name">${currentUser.fname} ${currentUser.lname}</p>
              <p class="dropdown-email">${currentUser.email}</p>
            </div>
          </div>
          <div class="dropdown-divider"></div>
          <a href="account.html" class="dropdown-item">
            <span class="dropdown-icon"><i class="ri-account-circle-2-fill"></i></span>
            <span>My Account</span>
          </a>
          <a href="#settings" class="dropdown-item" onclick="window.location='account.html#settings'">
            <span class="dropdown-icon"><i class="ri-settings-fill"></i></span>
            <span>Settings</span>
          </a>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item logout-btn">
            <span class="dropdown-icon"><i class="ri-logout-circle-r-line"></i></span>
            <span>Logout</span>
          </button>
        </div>
      </div>
      <a href="cart.html">
        <button class="btn-cart" style="background-color:white;"><i class="ri-shopping-cart-fill" style="color: red; font-size: 16px; background-color:rgba(244, 132, 95, 0.15); padding: 8px 8px; border: 1px solid #f4845f; border-radius: 50%; position: relative;"></i><span class="cart-badge" position: absolute; top:0px; right: 12px; font-size: 16px;></span></button>
      </a>
    `;

    // Mobile nav
    if (mobileNavActions) {
      mobileNavActions.innerHTML = `
        <div class="user-avatar-dropdown" onclick="window.location.href='account.html'">
        <div class="user-avatar" title="${currentUser.fname} ${currentUser.lname}">
          <div class="user-initials">${initials}</div>
        </div>
        <div class="dropdown-menu">
          <div class="dropdown-header">
            <div class="dropdown-avatar">${initials}</div>
            <div class="dropdown-user-info">
              <p class="dropdown-name">${currentUser.fname} ${currentUser.lname}</p>
              <p class="dropdown-email">${currentUser.email}</p>
            </div>
          </div>
          <div class="dropdown-divider"></div>
          <a href="account.html" class="dropdown-item">
            <span class="dropdown-icon"><i class="ri-account-circle-2-fill"></i></span>
            <span>My Account</span>
          </a>
          <a href="#settings" class="dropdown-item" onclick="window.location='account.html#settings'">
            <span class="dropdown-icon"><i class="ri-settings-fill"></i></span>
            <span>Settings</span>
          </a>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item logout-btn">
            <span class="dropdown-icon"><i class="ri-logout-circle-r-line"></i></span>
            <span>Logout</span>
          </button>
        </div>
      </div>
        <a href="cart.html">
          <button class="btn-cart">🛒 Cart <span class="cart-badge" id="cart-badge">4</span></button>
        </a>
      `;
    }

    // Add dropdown functionality
    const avatarDropdown = navActions.querySelector('.user-avatar-dropdown');
    const dropdownMenu = navActions.querySelector('.dropdown-menu');
    const logoutBtn = navActions.querySelector('.logout-btn');

    if (avatarDropdown && dropdownMenu) {
      // Toggle dropdown on avatar click
      avatarDropdown.querySelector('.user-avatar').addEventListener('click', (e) => {
        e.stopPropagation();
        dropdownMenu.classList.toggle('open');
      });

      // Close dropdown when clicking on a link
      dropdownMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          dropdownMenu.classList.remove('open');
        });
      });

      // Logout functionality
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          dropdownMenu.classList.remove('open');
          if (confirm('Are you sure you want to log out?')) {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('rememberMe');
            location.reload();
          }
        });
      }

      // Close dropdown when clicking outside
      document.addEventListener('click', (e) => {
        if (!avatarDropdown.contains(e.target)) {
          dropdownMenu.classList.remove('open');
        }
      });
    }
  } else {
    // User not logged in - show sign in button
    navActions.innerHTML = `
      <div class="nav-actions" style="border: none;">
        <a href="signup.html">
        <button class="btn-signin" id="signin-btn">Sign In</button>
      </a>
      <a href="cart.html">
        <button class="btn-cart" style = "background-color:white; border:none;"><i class="ri-shopping-cart-fill" style="background-color:rgba(244, 132, 95, 0.15); color:#f4845f; padding:8px 8px; font-size:16px; border-radius: 50%; position: relative; border:1px solid #f4845f;"></i><span class="cart-badge" style:top: 30px;></span></button>
      </a>
      </div>
    `;


    const addBtns = document.querySelectorAll('.btn-add');
    const errorMsg = document.getElementById('errorLogin');
    let timeoutTimer;
    let redirectTimer;

    addBtns.forEach(btn => {
      btn.classList.add('disabled');

      btn.addEventListener('click', (e) => {
        e.preventDefault();

        //alert('Please login')
        console.log('Please login first to shop');
        errorMsg.classList.add('showErr');

        timeoutTimer = setTimeout(() => {
          errorMsg.classList.remove('showErr')
        }, 1500);

        redirectTimer = setTimeout(() => {
          window.location.href = '/signup.html';
        }, 1501);
      });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
      })

      flyToCart(btn);
    });

    if (mobileNavActions) {
      mobileNavActions.innerHTML = `
        <button class="btn-signin" id="signin-btn-mobile" onclick="window.location.href='signup.html'">Sign In</button>
        <a href="cart.html">
          <button class="btn-cart">🛒 Cart <span class="cart-badge" id="cart-badge">4</span></button>
        </a>
      `;
    }
  }

  // Update cart badge
  updateCartBadge();
}

// Run on page load
document.addEventListener('DOMContentLoaded', updateNavForUser);



/* --─ Sign-in modal toggle ── */
const signinBtn = document.getElementById('signin-btn');
const signinModal = document.querySelector('.signin-modal');
const modalClose = document.getElementById('close-signin-modal');
const emailInput = document.getElementById('email-input');
const passwordInput = document.getElementById('password-input');
const signinModalBtn = document.getElementById('signin-modal-btn');
const showPasswordToggle = document.getElementById('toggle-password');



/*signinBtn.addEventListener('click', () => {
  signinModal.classList.add('open');
});

modalClose.addEventListener('click', () => {
  signinBtn.classList.add('closing');
  setTimeout(() => {
    signinModal.classList.remove('open');
    signinBtn.classList.remove('closing');
  }, 100);
});

showPasswordToggle.addEventListener('click', () => {

  if (passwordInput.type === 'password') {
    passwordInput.type = 'text';
    showPasswordToggle.innerHTML = '<i class="ri-eye-line"></i>';
  }
  else {
    passwordInput.type = 'password';
    showPasswordToggle.innerHTML = '<i class="ri-eye-off-line" title="Show password"></i>';
  }
})

signinModalBtn.addEventListener('click', () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();
  const errorMessage = document.getElementById('error-message');

  if (!email || !password) {

    alert('Please enter your email and password')
    emailInput.style.borderColor = 'red';
    passwordInput.style.borderColor = 'red';
    return;
    setTimeout(() => { errorMessage.style.display = 'none'; }, 3000);
  }
  else if (email && !password) {
    localStorage.setItem("user_name", emailInput);
    alert('Please fill the password field!!!');
    emailInput.style.borderColor = 'var(--green';
  }
  else if (password && !email) {
    alert('Please enter your email!!!');
    passwordInput.style.borderColor = 'var(--green';
  }
  else if (password.length < 6) {
    alert('Password must be at least 6 characters long!!!');
    passwordInput.style.borderColor = 'var(--green';
    return;
  }
  else if (email === "[EMAIL_ADDRESS]" && password === "[PASSWORD]") {
    localStorage.setItem("user_name", emailInput);
    alert('Welcome back Michael!!!');
    emailInput.style.borderColor = 'var(--green';

    signinBtn.textContent = 'Signing in...';
    signinBtn.style.color = 'var(--accent';
    signinBtn.style.disable = 'true';
    return;
  }
  else {
    // Simulate successful sign-in

    emailInput.style.borderColor = 'var(--green)';
    passwordInput.style.borderColor = 'var(--green)';
    alert(`Sign-in successful! Welcome back ${emailInput.value}.`);
    signinModal.classList.remove('open');

    const SignInBtn = document.querySelectorAll('.btn-signin');

    signinBtn.innerHTML = `<img class="user-img" src="images/user.jpg" />`;

    const userImg = document.getElementsByClassName('.user-img');

    signinBtn.style.width = '50px';
    signinBtn.style.color = 'var(--accent)';
    signinBtn.style.borderRadius = '50%'
    signinBtn.style.border = 'none';
  }
});*/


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

  // Only attach listener if the button exists
  if (shopNowBtn && target) {
    shopNowBtn.addEventListener('click', () => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const schedBtn = document.getElementById('sched-btn');
  const deliveryTarget = document.getElementById('delivery');

  if (schedBtn && deliveryTarget) {
    schedBtn.addEventListener('click', () => {
      deliveryTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
});

//Scroll to delivery
const schedBtn = document.getElementById('sched-btn');
const deliveryTarget = document.getElementById('delivery');

schedBtn.addEventListener('click', () => {
  deliveryTarget.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
    inline: 'nearest'
  })
});

//Search functionality

const productsData = [
  { name: 'Fresh Apples', category: 'Produce', price: 150 },
  { name: 'Organic Bananas', category: 'Produce', price: 120 },
  { name: 'Whole Milk', category: 'Dairy', price: 200 },
  { name: 'Cheddar Cheese', category: 'Dairy', price: 350 },
  { name: 'Chicken Breast', category: 'Meat', price: 500 },
  { name: 'Salmon Fillet', category: 'Meat', price: 800 },
  { name: 'Sourdough Bread', category: 'Bakery', price: 250 },
  { name: 'Croissants', category: 'Bakery', price: 300 },
  { name: 'Pasta', category: 'Pantry', price: 180 },
  { name: 'Olive Oil', category: 'Pantry', price: 400 },
  { name: 'Orange Juice', category: 'Drinks', price: 220 },];

const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');

// Debounce function to limit search frequency
function debounce(func, delay) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
}

/*
// Search function
function displaySearchResults(filteredProducts) {
  searchResults.innerHTML = '';

  if (filteredProducts.length === 0) {
    const emptyState = document.createElement('li');
    emptyState.className = 'no-results';
    emptyState.textContent = 'No products match your search.';
    searchResults.appendChild(emptyState);
    return;
  }

  filteredProducts.forEach(product => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="result-details">
        <span class="result-name">${product.name}</span>
        <div class="result-meta">
          <span class="result-category">${product.category}</span>
          <span>Item</span>
        </div>
      </div>
      <span class="result-price">KSh ${product.price}</span>
    `;
    li.addEventListener('click', () => {
      searchInput.value = product.name;
      searchInput.focus();
    });
    searchResults.appendChild(li);
  });
}

//Initial display of all products
displaySearchResults(productsData);

//Listen for input changes with debounce
searchInput.addEventListener('input', (e) => {
  const searchTerm = e.target.value.toLowerCase();

  const filteredProducts = productsData.filter(product => {
    return product.name.toLowerCase().includes(searchTerm) ||
           product.category.toLowerCase().includes(searchTerm);
  });
  displaySearchResults(filteredProducts);
});
*/

//Fucntion to add products
/*function addNewProduct(productData) {
  const {
    name,
    category,
    brand,
    tags,
    price,
    oldPrice,
    rating,
    image,
    weight,
    tagBadge
  } = productData;

  const newProductCard = document.createElement('div');
  newProductCard.className = 'product-card';
  newProductCard.setAttribute('data-category', category);
  newProductCard.setAttribute('data-brand', brand);
  newProductCard.setAttribute('data-tags', tags);
  newProductCard.setAttribute('data-price', price);
  newProductCard.setAttribute('data-rating', rating);

  const tagHTML = tagBadge ? `<span class="product-tag tag-${tagBadge}">${tagBadge}</span>` : '';
  const oldPriceHTML = oldPrice ? `<span class="old">Ksh ${oldPrice}</span>` : '';

  newProductCard.innerHTML = `
    <div class="product-img-wrap">
      <img src="${image}" alt="${name}">
      ${tagHTML}
    </div>
    <div class="product-body">
      <div class="product-cat">${category}</div>
      <div class="product-name">${name}</div>
      <div class="product-weight">${weight}</div>
      <div class="product-stars"><span class="st">★★★★★</span><span class="count">(${rating} · 045)</span></div>
      <div class="product-footer">
        <div class="product-price">
          ${oldPriceHTML}
          KSh ${price}
        </div>
        <button class="btn-add">+</button>
      </div>
    </div>
  `;

  const productGrid = document.querySelector('.products-grid');
  productGrid.appendChild(newProductCard);

  //Re-attach event listener for the new add button
  newProductCard.querySelector('.btn-add').addEventListener('click', handleAddToCart);

  //Re-apply filters and sorting to include the new product
  applyFilters();
}

/* ── AI Help Assistant ── */
const aiBotToggle = document.getElementById('aiBotToggle');
const aiBotPanel = document.getElementById('aiBotPanel');
const aiBotClose = document.getElementById('aiBotClose');
const aiBotForm = document.getElementById('aiBotForm');
const aiBotInput = document.getElementById('aiBotInput');
const aiBotMessages = document.getElementById('aiBotMessages');
const aiBotSuggestionButtons = aiBotPanel ? aiBotPanel.querySelectorAll('.ai-bot-suggestion') : [];

const aiBotKnowledge = [
  {
    keywords: ['delivery', 'deliver', 'shipping', 'slot', 'same-day'],
    response: 'We deliver across Nairobi with same-day slots available when you order before 1:00 PM. Choose your preferred delivery time at checkout and we will send you a delivery update.'
  },
  {
    keywords: ['points', 'loyalty', 'redeem', 'reward', 'points balance'],
    response: 'You earn 8 points for every KSh 100 spent. Redeem points at checkout for discounts. Ask me how to use your points on the next order.'
  },
  {
    keywords: ['order', 'track', 'tracking', 'status'],
    response: 'To track your order, open My Orders after signing in and select the order you want to track. You can also see delivery progress and estimated arrival time there.'
  },
  {
    keywords: ['payment', 'mpesa', 'cash', 'card', 'checkout'],
    response: 'We accept M-Pesa and card payment options. If you need help at checkout, just tell me your payment question and I will guide you through it.'
  },
  {
    keywords: ['account', 'login', 'sign in', 'signup', 'register'],
    response: 'Sign in from the top nav to access your account, saved items, and order history. If you do not have an account yet, tap Sign In and then Create Account.'
  },
  {
    keywords: ['refund', 'return', 'cancel', 'substitution'],
    response: 'If you need a return or refund, contact our support team directly or ask me for the refund policy. I can also explain substitutions if an item is unavailable.'
  }
];

function appendAiMessage(text, sender = 'bot') {
  if (!aiBotMessages) return;
  const message = document.createElement('div');
  message.className = `ai-bot-message ${sender}`;
  message.textContent = text;
  aiBotMessages.appendChild(message);
  aiBotMessages.scrollTop = aiBotMessages.scrollHeight;
}

function generateAiReply(query) {
  const normalized = query.toLowerCase();
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)/.test(normalized)) {
    return 'Hello! I am your E-Sokoni Assistant. Ask me about delivery, orders, loyalty points, or checkout.';
  }

  for (const entry of aiBotKnowledge) {
    if (entry.keywords.some(keyword => normalized.includes(keyword))) {
      return entry.response;
    }
  }

  if (normalized.includes('help')) {
    return 'Sure, I can help. Tell me whether you need support with delivery, loyalty rewards, order tracking, or checkout.';
  }

  return 'I am here to help you with orders, delivery, payments and loyalty. Try asking, “How do I redeem my points?” or “What delivery slots do you offer?”';
}

function openAiBot() {
  if (!aiBotPanel) return;
  aiBotPanel.classList.add('open');
  aiBotPanel.setAttribute('aria-hidden', 'false');
}

function closeAiBot() {
  if (!aiBotPanel) return;
  aiBotPanel.classList.remove('open');
  aiBotPanel.setAttribute('aria-hidden', 'true');
}

function submitAiQuestion(question) {
  if (!question.trim()) return;
  appendAiMessage(question, 'user');
  if (!aiBotInput) return;
  aiBotInput.value = '';

  setTimeout(() => {
    appendAiMessage(generateAiReply(question), 'bot');
  }, 450);
}

function handleAiBotSubmit(event) {
  event.preventDefault();
  if (!aiBotInput) return;
  const query = aiBotInput.value.trim();
  submitAiQuestion(query);
}

function handleAiSuggestionClick(event) {
  const button = event.currentTarget;
  const query = button.textContent.trim();
  submitAiQuestion(query);
}

if (aiBotToggle) aiBotToggle.addEventListener('click', openAiBot);
if (aiBotClose) aiBotClose.addEventListener('click', closeAiBot);
if (aiBotForm) aiBotForm.addEventListener('submit', handleAiBotSubmit);
Array.from(aiBotSuggestionButtons).forEach(button => button.addEventListener('click', handleAiSuggestionClick));

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && aiBotPanel && aiBotPanel.classList.contains('open')) {
    closeAiBot();
  }
});

if (aiBotMessages) {
  appendAiMessage('Hi there! I’m Sokoni Assist. Ask me about delivery, rewards, orders, or checkout.', 'bot');
}

//Changer product grid view
const viewListBtn = document.querySelector('#view-list');
const viewGridBtn = document.querySelector('#view-grid');
const productsGrid = document.querySelector('.products-grid');

viewListBtn.addEventListener('click', () => {
  productsGrid.classList.add('list-view');
  viewListBtn.classList.add('active');
  viewGridBtn.classList.remove('active');
});

viewGridBtn.addEventListener('click', () => {
  productsGrid.classList.remove('list-view');
  viewGridBtn.classList.add('active');
  viewListBtn.classList.remove('active');
});
