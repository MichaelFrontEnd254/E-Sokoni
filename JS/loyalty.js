const redeems = document.querySelectorAll('.avail-rew-item');

redeems.forEach(redeem => {
  redeem.addEventListener('click', (event) => {
    // Use 'redeem' instead of 'event.target' to ensure we search from the container level
    const pointsElement = redeem.querySelector('.red-pts');

    if (!pointsElement) return; // Safety check if element doesn't exist


    let redeemPoints = pointsElement.textContent;
    let currentPts = parseInt(document.getElementById('points').textContent.replace(/,/g, ''));
    redeemPoints = parseInt(redeemPoints.replace(/,/g, ''));

    currentPts = currentPts + redeemPoints;
    document.getElementById('points').textContent = currentPts.toLocaleString();
    console.log(currentPts);
    const silverPts = document.getElementById('silverPts');
    if (silverPts) {
      silverPts.textContent = currentPts.toLocaleString();
    }

    //Update the dashbar
    const dashBar = document.querySelector('#dashBar');
    if (dashBar) {
      dashBar.style.width = `${(currentPts / 5000) * 100}%`;
    }


    //Update remaining points
    let remainingPts = document.querySelector('.rem-pts');
    if (remainingPts) {
      const currentVal = parseInt(remainingPts.textContent.replace(/,/g, ''));
      r = 5000 - currentPts;

      remainingPts.textContent = r.toLocaleString();
      console.log(r);
      console.log(remainingPts.textContent);


    }

    redeem.remove();
    updateTitle();
    showToast();
    clearToasts();
  });
});

//Function show toast
function showToast(message, type = "Redeemed succssfully") {
  const redToast = document.querySelector('.toast-container');

  const existingToast = redToast.querySelector('.toast');
  if (existingToast) {
    existingToast.classList.add('hide');
    existingToast.addEventListener('transitionend', () => existingToast.remove());
  }

  const toast = document.createElement('div');
  toast.classList.add('toast', ...type.split(' '));
  toast.innerText = 'Redeemed succssfully';

  redToast.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hide');
    toast.remove();
  }, 1500);
}

function clearToasts() {
  const container = document.getElementsByClassName('toast-container');
  container.innerHTML = '';
}


//If no available points to redeem, change the text to "No rewards available" and hide the rewards section
const dashPanel = document.querySelector('.dash-panel');

function updateTitle() {
  const titleElement = document.querySelector('#redeemTitle');
  const remainingRewards = document.querySelectorAll('.avail-rew-item').length;

  // Check if titleElement exists to avoid the TypeError
  if (!titleElement) {
    console.warn("Element '#redeemTitle' not found in the DOM.");
    return;
  }

  if (remainingRewards === 0) {
    titleElement.textContent = 'No rewards available';
  }
  else {
    titleElement.textContent = 'Available Rewards';
    if (dashPanel) dashPanel.style.display = 'block';
  }
}

//Update the remaining points needed to reach the next level


//Update user name and avatar after login/register
function submitJoin() {
  const name = document.getElementById('jName').value.trim();
  const email = document.getElementById('jEmail').value.trim();

  if (!name || !email) {
    [document.getElementById('jName'), document.getElementById('jEmail')].forEach(el => {
      if (!el.value.trim()) { el.style.borderColor = '#e76f51'; el.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 300 }); }
    });
    return;
  }

  else if (name || email) {

    const getInitials = (fullName) => {
      const names = name.trim().split(' ');

      if (names.length === 1) {
        return names[0].charAt(0).toUpperCase();
      }

      const firstInitial = names[0].charAt(0);
      const lastInitial = names[names.length - 1].charAt(0);

      return (firstInitial + lastInitial).toUpperCase();
    }

    // ... existing code ...
    const userNameElement = document.querySelector('.name');
    const userAvatar = document.querySelector('.dash-avatar');

    // Use .value if it's an <input> or <textarea>,
    // or .textContent if it's a <div> or <span>
    const nameValue = userNameElement.value || userNameElement.textContent || "";
    userAvatar.innerHTML = getInitials(nameValue);
    // ... rest of code ...

    userNameElement.textContent = name;



    console.log(`${name} ${email}`);
    console.log(userAvatar.textContent);
    console.log(userNameElement.textContent);



  }
  document.getElementById('joinStep1').style.display = 'none';
  document.getElementById('joinStep2').style.display = 'block';
}

document.getElementById('joinBackdrop').addEventListener('click', closeJoinModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeJoinModal(); });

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
        <button class="btn-cart" style="background: transparent; position: relative;">
        <i class="ri-shopping-cart-fill" style="color: var(--accent); font-size: 16px; background-color: rgba(244, 132, 95, 0.15); padding: 8px 8px;
                                                border: 1px solid var(--accent); position: relative; border-radius: 50%;">
        </i><span class="cart-badge" style="position: absolute; top: 1px; right: 14px;">0</span>
        </button>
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
      <a href="signup.html">
        <button class="btn-signin" id="signin-btn">Sign In</button>
      </a>
      <a href="cart.html">
        <button class="btn-cart">🛒 Cart <span class="cart-badge">4</span></button>
      </a>
    `;

    if (mobileNavActions) {
      mobileNavActions.innerHTML = `
        <button class="btn-signin" id="signin-btn-mobile" onclick="window.location.href='signup.html'">Sign In</button>
        <a href="cart.html">
          <button class="btn-cart">🛒 Cart <span class="cart-badge" id="cart-badge">4</span></button>
        </a>
      `;
    }
  }
}

// Run on page load
document.addEventListener('DOMContentLoaded', updateNavForUser);
