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

/* 5. Filter chips (Projects + Blog pages) + blog search */
function applyBlogFilters() {
  var grid = document.getElementById('postGrid');
  if (!grid) return;
  var activeChip = document.querySelector('#blogFilters .chip.active');
  var filter = activeChip ? activeChip.dataset.filter : 'all';
  var searchEl = document.getElementById('blogSearch');
  var q = searchEl ? searchEl.value.trim().toLowerCase() : '';
  grid.querySelectorAll('.post-card').forEach(function (card) {
    var cats = card.dataset.category || '';
    var matchFilter = filter === 'all' || cats.split(' ').includes(filter);
    var matchQuery = q === '' || (card.textContent + ' ' + cats).toLowerCase().includes(q);
    card.hidden = !(matchFilter && matchQuery);
  });
}

var postGridEl = document.getElementById('postGrid');
if (postGridEl) {
  if (String(postGridEl.dataset.postsCount || '') === '0') {
    ['blogSearch', 'blogFilters', 'loadMorePosts'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = true;
    });
  }
  document.querySelectorAll('#blogFilters .chip[data-filter]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      document.querySelectorAll('#blogFilters .chip').forEach(function (c) {
        c.classList.remove('active');
      });
      chip.classList.add('active');
      applyBlogFilters();
    });
  });
  var blogSearch = document.getElementById('blogSearch');
  if (blogSearch) blogSearch.addEventListener('input', applyBlogFilters);
}

/* Chips on pages without #postGrid (Projects page, etc.) */
if (!document.getElementById('postGrid')) {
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
}

/* 5b. 'd' keyboard theme shortcut */
document.addEventListener('keydown', function (e) {
  if ((e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey && !e.altKey) {
    var active = document.activeElement;
    var tag = active ? active.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (active && active.isContentEditable)) return;
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }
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
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('active');
      chip.setAttribute('aria-pressed', 'true');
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

/* 12. Scroll reveal (skipped entirely under reduced motion) */
(function () {
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.reveal').forEach(function (el) {
    io.observe(el);
  });
})();

/* 13. Reading progress bar (blog post pages only) */
(function () {
  if (!document.querySelector('[data-reading-progress]')) return;

  var bar = document.createElement('div');
  bar.className = 'reading-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  var ticking = false;
  function update() {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 100;
    bar.style.width = pct + '%';
  }
  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();
})();

/* 14. TOC active section highlight (blog post pages only) */
(function () {
  if (!document.querySelector('.toc')) return;
  if (!('IntersectionObserver' in window)) return;

  var headings = document.querySelectorAll('.post-body h2[id]');
  if (headings.length === 0) return;

  var links = document.querySelectorAll('.toc a');
  function setActive(id) {
    links.forEach(function (a) {
      a.classList.toggle('toc-active', a.getAttribute('href') === '#' + id);
    });
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) setActive(e.target.id);
    });
  }, { rootMargin: '-80px 0px -70% 0px' });

  headings.forEach(function (h) {
    io.observe(h);
  });
})();
