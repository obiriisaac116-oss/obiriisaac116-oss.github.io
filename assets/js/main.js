/* =============================================
   main.js — Hysterical's personal website
   ============================================= */

/* 1. Footer year */
(function () {
  var el = document.querySelector('.footer-year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* 2. Theme toggle */
function getTheme() {
  return localStorage.getItem('theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('theme', t);
  document.querySelectorAll('.btn-theme').forEach(function (btn) {
    btn.textContent = t === 'dark' ? 'Light mode' : 'Dark mode';
    btn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  });
}

document.querySelectorAll('.btn-theme').forEach(function (btn) {
  btn.addEventListener('click', function () {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  });
});

applyTheme(getTheme());

/* 3. Mobile menu */
var burger = document.getElementById('menuOpen');
var closeBtn = document.getElementById('menuClose');
var menu = document.getElementById('mobileMenu');

function openMenu() {
  if (!menu) return;
  menu.classList.add('open');
  menu.setAttribute('aria-hidden', 'false');
  if (burger) burger.setAttribute('aria-expanded', 'true');
  if (closeBtn) closeBtn.focus();
}

function closeMenu() {
  if (!menu) return;
  menu.classList.remove('open');
  menu.setAttribute('aria-hidden', 'true');
  if (burger) burger.setAttribute('aria-expanded', 'false');
  if (burger) burger.focus();
}

if (burger) burger.addEventListener('click', openMenu);
if (closeBtn) closeBtn.addEventListener('click', closeMenu);

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && menu && menu.classList.contains('open')) closeMenu();
});

if (menu) {
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });
}

/* 4. Nav highlight (current page) */
(function () {
  var path = window.location.pathname.replace(/\/$/, '') || '/index.html';
  document.querySelectorAll('.nav__links a, .mobile-menu__links a').forEach(function (a) {
    try {
      var href = new URL(a.href).pathname.replace(/\/$/, '') || '/index.html';
      // Exact match (root-level pages) OR subpage belonging to this section
      // e.g. /projects/job-card-system.html starts with /projects
      var hrefBase = href.replace(/\.html$/, '');
      var pathBase = path.replace(/\.html$/, '');
      var isExact = href === path;
      var isParent = hrefBase !== '/index' && pathBase.startsWith(hrefBase + '/');
      if (isExact || isParent) a.classList.add('nav-current');
    } catch (e) {}
  });
})();

/* 5. Filter chips (Projects + Blog pages) */
document.querySelectorAll('.chip[data-filter]').forEach(function (chip) {
  chip.addEventListener('click', function () {
    var parent = chip.closest('.chip-row');
    if (!parent) return;
    parent.querySelectorAll('.chip').forEach(function (c) {
      c.classList.remove('active');
    });
    chip.classList.add('active');
    var filter = chip.dataset.filter;
    /* Search the whole page for filterable cards */
    document.querySelectorAll('[data-category]').forEach(function (card) {
      var cats = card.dataset.category || '';
      card.hidden = filter !== 'all' && !cats.split(' ').includes(filter);
    });
  });
});

/* 6. Live search (Study tools) */
var searchInput = document.getElementById('quizSearch');
if (searchInput) {
  searchInput.addEventListener('input', function () {
    var q = searchInput.value.toLowerCase();
    document.querySelectorAll('.quiz-card').forEach(function (card) {
      var name = (card.dataset.name || '').toLowerCase();
      card.hidden = !name.includes(q);
    });
  });
}

/* 7. Copy code buttons */
document.querySelectorAll('.btn-copy[data-copy-target]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var target = document.getElementById(btn.dataset.copyTarget);
    if (target) {
      navigator.clipboard.writeText(target.textContent).then(function () {
        btn.textContent = 'Copied!';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1500);
      });
    }
  });
});

/* 8. Copy link (share) */
var copyLinkBtn = document.getElementById('copyLink');
if (copyLinkBtn) {
  copyLinkBtn.addEventListener('click', function () {
    navigator.clipboard.writeText(window.location.href).then(function () {
      copyLinkBtn.textContent = 'Copied!';
      setTimeout(function () { copyLinkBtn.textContent = 'Copy link'; }, 1500);
    });
  });
}

/* 9. Load more posts */
var loadMoreBtn = document.getElementById('loadMorePosts');
if (loadMoreBtn) {
  loadMoreBtn.addEventListener('click', function () {
    var hidden = document.querySelectorAll('.post-grid [data-category][hidden]');
    hidden.forEach(function (card) {
      card.hidden = false;
    });
    loadMoreBtn.hidden = true;
  });
}

/* 10. Contact form topic chips */
var topicChips = document.getElementById('topicChips');
var topicInput = document.getElementById('topicInput');
if (topicChips) {
  topicChips.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      topicChips.querySelectorAll('.chip').forEach(function (c) {
        c.classList.remove('active');
      });
      chip.classList.add('active');
      if (topicInput) topicInput.value = chip.dataset.topic;
    });
  });
}

/* 11. Contact form submission */
var contactForm = document.getElementById('contactForm');
var formStatus = document.getElementById('formStatus');
if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = document.getElementById('submitBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Sending\u2026'; }

    fetch(contactForm.action, {
      method: 'POST',
      body: new FormData(contactForm),
      headers: { Accept: 'application/json' }
    }).then(function (res) {
      if (res.ok) {
        if (formStatus) {
          formStatus.textContent = "Message sent! I'll get back to you soon.";
          formStatus.className = 'form-status form-status--success visible';
        }
        contactForm.reset();
      } else {
        return res.json().then(function (data) {
          if (formStatus) {
            formStatus.textContent = data.error || 'Something went wrong. Please try again.';
            formStatus.className = 'form-status form-status--error visible';
          }
        });
      }
    }).catch(function () {
      if (formStatus) {
        formStatus.textContent = 'Could not send. Please check your connection and try again.';
        formStatus.className = 'form-status form-status--error visible';
      }
    }).finally(function () {
      if (btn) { btn.disabled = false; btn.textContent = 'Send message'; }
    });
  });
}
