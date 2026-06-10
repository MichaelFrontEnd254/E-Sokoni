function getCartItems() {
  return JSON.parse(localStorage.getItem('cartItems')) || [];
}

function getCartStats() {
  const items = getCartItems();
  const qty = items.reduce((sum, item) => sum + (item.qty || 1), 0);
  const total = items.reduce((sum, item) => sum + ((item.price || 0) * (item.qty || 1)), 0);
  const points = Math.round(total * 0.008);
  return { items, qty, total, points };
}

function syncCartBadge() {
  const { qty } = getCartStats();
  document.querySelectorAll('.cart-badge').forEach(badge => {
    badge.textContent = qty;
  });
}

function syncAccountLiveStats() {
  const liveCount = document.getElementById('liveCartCount');
  const liveTotal = document.getElementById('liveCartTotal');
  const livePoints = document.getElementById('liveCartPoints');
  const liveDelivery = document.getElementById('liveCartDelivery');
  if (!liveCount || !liveTotal || !livePoints || !liveDelivery) return;

  const { qty, total, points } = getCartStats();
  liveCount.textContent = qty.toLocaleString();
  liveTotal.textContent = 'KSh ' + total.toLocaleString();
  livePoints.textContent = points.toLocaleString() + ' pts';
  if (qty === 0) {
    liveDelivery.textContent = 'Your cart is empty. Start shopping to see live stats.';
  } else if (total >= 1500) {
    liveDelivery.textContent = '🎉 You qualify for free delivery!';
  } else {
    liveDelivery.textContent = 'Add KSh ' + (1500 - total).toLocaleString() + ' more for free delivery.';
  }
}

function syncAccountPage() {
  syncCartBadge();
  syncAccountLiveStats();
}

window.addEventListener('storage', event => {
  if (event.key === 'cartItems' || event.key === 'savedItems') {
    syncAccountPage();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  syncAccountPage();
});