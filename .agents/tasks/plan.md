# Implementation Plan — Hysterical's Personal Website

**Target repo:** `obiriisaac116-oss.github.io`  
**Live URL:** https://obiriisaac116-oss.github.io  
**Stack:** Plain HTML + CSS + vanilla JS. No frameworks, no build step, no npm.  
**Worktree:** `/home/hysterical/Desktop/CV`

---

## Design decisions (recorded once here, not repeated per step)

- **Dark-mode application point:** Set `data-theme` on the `<html>` element via an inline `<script>` as the very first child of `<head>` (before any stylesheet link) so the attribute is present before CSS is parsed — no flash.
- **CSS architecture:** One flat `assets/css/styles.css` file. All CSS variables on `:root` (light) and `[data-theme='dark']`. No separate theme file; keeping it in one file avoids a second network request and makes the cascade obvious.
- **JS architecture:** One `assets/js/main.js` for all behaviour. Functions are grouped by concern (theme, menu, filters, search, copy, load-more, footer year, nav highlight). The script loads with `defer` so it never blocks render.
- **Thumbnails:** Pure CSS — a tinted `<div>` (class `thumb`) with a `data-color` attribute picking the right tint variable, plus a few child `<span>` elements drawn as CSS bars/dots/boxes. No SVG files, no `<canvas>`, no image files.
- **Navbar inclusion:** Copy the full navbar and footer HTML block into every page. There is no server-side include and no JS-injected nav — static hosting requires literal markup in each file. The JS `nav-highlight` function handles active-state dynamically.
- **Formspree:** Keep `[FORMSPREE_ID]` as a visible placeholder string in the `action` attribute. The TODO.md lists it. JS intercepts submission (`fetch`), prevents the default POST, then shows success/error.
- **Print stylesheet:** Embedded as `<link rel="stylesheet" media="print">` pointing to the same `assets/css/styles.css` — a `@media print` block at the bottom of that file hides `<nav>` and `<footer>` and sets the CV sheet to full-width single-column.
- **Filter chips / live search:** Use `data-category` on project/blog cards; `data-name` on quiz cards. JS toggles `hidden` class. No page reload.
- **`sitemap.xml` base URL:** `https://obiriisaac116-oss.github.io` (no trailing slash on root; trailing slash on sub-paths is omitted for consistency).

---

## Step 1 — Folder structure + base styles

**What to do:**  
Create every file and directory in the spec. Write `assets/css/styles.css` with: Google Fonts `@import`, all CSS custom properties (light + dark), reset/base rules, layout helpers (`.container`, `.section`), typography scale, button variants (`.btn-primary`, `.btn-secondary`), pill tags (`.pill`), filter chips (`.chip`, `.chip.active`), card base (`.card`), thumbnail (`.thumb` + colour modifiers), CTA block (`.cta-block`), quote card (`.quote-card`), and the `@media print` block.

**Files to create:**
- `index.html` — empty skeleton (doctype, `<head>`, empty `<body>`)
- `about.html` — same skeleton
- `projects.html` — same skeleton
- `projects/job-card-system.html` — same skeleton
- `study-tools.html` — same skeleton
- `blog.html` — same skeleton
- `blog/arch-linux-ventoy.html` — same skeleton
- `uses.html` — same skeleton
- `cv.html` — same skeleton
- `contact.html` — same skeleton
- `404.html` — same skeleton
- `TODO.md` — stub (will be completed in step 13)
- `assets/css/styles.css` — full design-system stylesheet
- `assets/js/main.js` — empty file (populated in later steps)
- `assets/img/.gitkeep`
- `assets/cv/.gitkeep`

**Shared `<head>` block** (paste into every skeleton, vary only `<title>`, `<meta name="description">`, and canonical URL):

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <!-- dark-mode: applied before paint -->
  <script>
    (function(){
      var saved = localStorage.getItem('theme');
      var sys = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', saved || sys);
    })();
  </script>
  <title>PAGE TITLE — Hysterical</title>
  <meta name="description" content="PAGE DESCRIPTION">
  <!-- SEO / OG tags (Step 12 fills these out per-page) -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/styles.css">
  <!-- PATH must be relative for subpages: ../assets/css/styles.css -->
</head>
<body>
  <!-- navbar -->
  <!-- page content -->
  <!-- footer -->
  <script src="/assets/js/main.js" defer></script>
</body>
</html>
```

**CSS variables to define in `assets/css/styles.css`:**

```css
/* === Google Fonts === */
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500&display=swap');

/* === Light mode (default) === */
:root {
  --bg: #F7F8F5;
  --surface: #FFFFFF;
  --border: #DDE3DF;
  --text: #14201F;
  --text-soft: #33413F;
  --text-muted: #4A5654;
  --accent: #0F6E56;
  --accent-hover: #0A4F3E;
  --cta-bg: #14201F;
  --tint-teal: #E1F5EE;
  --tint-purple: #EEEDFE;
  --tint-amber: #FAEEDA;
  --tint-coral: #FAECE7;
  --tint-blue: #E6F1FB;
  --tint-gray: #F1EFE8;
  --accent-link: #0F6E56;
  --accent-link-hover: #0A4F3E;
  --radius-card: 16px;
  --radius-panel: 22px;
  --radius-btn: 10px;
  --max-width: 1120px;
  --pad-x: 24px;
  --section-gap: 72px;
  font-family: 'Inter', sans-serif;
  font-size: 18px;
  line-height: 1.6;
  color: var(--text);
  background: var(--bg);
}

/* === Dark mode === */
[data-theme='dark'] {
  --bg: #0F1614;
  --surface: #18221F;
  --border: #2B3835;
  --text: #E8EFEC;
  --text-soft: #C9D3D0;
  --text-muted: #A9B8B4;
  --accent: #0F6E56;
  --accent-hover: #0A4F3E;
  --cta-bg: #22302C;
  --tint-teal: #12352C;
  --tint-purple: #26244A;
  --tint-amber: #3A2A10;
  --tint-coral: #3B1F17;
  --tint-blue: #1A2D40;
  --tint-gray: #2A2926;
  --accent-link: #5DCAA5;
  --accent-link-hover: #9FE1CB;
}
```

**Additional CSS rules to write (all in one file):**

- `* { box-sizing: border-box; margin: 0; padding: 0; }` reset
- `body { background: var(--bg); color: var(--text); }` 
- `.container { max-width: var(--max-width); margin: 0 auto; padding: 0 var(--pad-x); }`
- `.section { padding-block: var(--section-gap); }`
- `@media (max-width: 600px)` — `--pad-x: 20px; --section-gap: 48px;`
- Typography: `h1 { font-family: 'Space Grotesk', sans-serif; font-size: 56px; line-height: 1.05; font-weight: 700; }` — plus h2 36px, h3 22px, body 18px, small 14px; all h* use Space Grotesk. Phone sizes via `@media (max-width: 600px)`: h1 → 38px, h2 → 28px.
- `.btn-primary { display: inline-flex; align-items: center; gap: 6px; background: var(--accent); color: #fff; border: none; padding: 14px 26px; border-radius: var(--radius-btn); font-family: 'Inter', sans-serif; font-size: 15px; font-weight: 500; cursor: pointer; text-decoration: none; transition: background .15s; }` with `:hover { background: var(--accent-hover); }`
- `.btn-secondary { ... background: transparent; border: 1.5px solid var(--text); color: var(--text); ... }`
- `.pill { display: inline-block; padding: 4px 12px; border-radius: 999px; background: var(--tint-gray); font-size: 13px; font-weight: 500; color: var(--text-soft); }`
- `.pill--green { background: var(--tint-teal); color: var(--accent); }` (for the "Open to internships" badge)
- `.chip { ... border: 1.5px solid var(--border); border-radius: 999px; padding: 6px 16px; font-size: 14px; background: transparent; color: var(--text); cursor: pointer; }` `.chip.active { background: var(--text); color: var(--bg); border-color: var(--text); }`
- `.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-card); overflow: hidden; }`
- `.thumb { border-radius: var(--radius-card) var(--radius-card) 0 0; height: 180px; display: flex; align-items: center; justify-content: center; gap: 8px; overflow: hidden; }` Colour modifiers: `.thumb--teal { background: var(--tint-teal); }` `.thumb--purple { background: var(--tint-purple); }` `.thumb--amber { background: var(--tint-amber); }` `.thumb--coral { background: var(--tint-coral); }` `.thumb--blue { background: var(--tint-blue); }` `.thumb--gray { background: var(--tint-gray); }`
- CSS shapes inside `.thumb`: three child `<span class="bar">` elements — `.thumb .bar { display: block; width: 36px; height: 80px; border-radius: 6px; background: currentColor; opacity: .3; }` `.thumb .bar:nth-child(2) { height: 56px; }` `.thumb .bar:nth-child(3) { height: 100px; }`; colour is set via `color` property on `.thumb--teal { color: var(--accent); }` etc.
- `.cta-block { background: var(--cta-bg); color: #fff; border-radius: var(--radius-panel); padding: 56px 48px; text-align: center; }` — `.cta-block h2 { color: #fff; }` — `.cta-block .btn-primary { background: #fff; color: var(--cta-bg); }`
- `.quote-card { ... }` — `<figure>` with `<blockquote>`, then `<figcaption>` containing a `.avatar` circle (40px, `var(--tint-teal)`, centred letter), `<strong>` name, `<span>` role.
- `@media print { nav, footer { display: none !important; } body { background: #fff; color: #000; } .cv-sheet { width: 100%; max-width: 100%; box-shadow: none; } }`

**Verify:** Open `index.html` in a browser (via `python3 -m http.server 8080` in `/home/hysterical/Desktop/CV`, then visit `http://localhost:8080`). The page background should be `#F7F8F5` in light mode. Opening DevTools → Console should show no errors. Toggle `data-theme="dark"` on `<html>` manually in DevTools; the background should shift to `#0F1614`.

---

## Step 2 — Navbar + footer (reusable markup)

**What to do:**  
Write the full navbar HTML block and footer HTML block. Add the corresponding CSS to `assets/css/styles.css`. Add the theme-toggle, mobile-menu, and nav-highlight JS to `assets/js/main.js`. Then paste the navbar and footer into every page skeleton created in step 1.

**Navbar HTML structure:**

```html
<nav class="nav" role="navigation" aria-label="Main navigation">
  <div class="nav__inner container">
    <a href="/index.html" class="nav__logo">Hysterical</a>
    <ul class="nav__links" role="list">
      <li><a href="/about.html">About</a></li>
      <li><a href="/projects.html">Projects</a></li>
      <li><a href="/study-tools.html">Study tools</a></li>
      <li><a href="/blog.html">Blog</a></li>
      <li><a href="/uses.html">Uses</a></li>
      <li><a href="/cv.html">CV</a></li>
      <li><a href="/contact.html">Contact</a></li>
    </ul>
    <div class="nav__actions">
      <span class="pill pill--green" aria-label="Employment status">Open to internships</span>
      <button class="btn-theme" id="themeToggle" aria-label="Toggle dark mode">Dark mode</button>
    </div>
    <button class="nav__burger" id="menuOpen" aria-label="Open menu" aria-expanded="false" aria-controls="mobileMenu">Menu</button>
  </div>
</nav>

<!-- Mobile menu overlay -->
<div class="mobile-menu" id="mobileMenu" aria-hidden="true" role="dialog" aria-label="Navigation menu">
  <button class="mobile-menu__close" id="menuClose" aria-label="Close menu">Close</button>
  <ul class="mobile-menu__links" role="list">
    <li><a href="/about.html">About</a></li>
    <li><a href="/projects.html">Projects</a></li>
    <li><a href="/study-tools.html">Study tools</a></li>
    <li><a href="/blog.html">Blog</a></li>
    <li><a href="/uses.html">Uses</a></li>
    <li><a href="/cv.html">CV</a></li>
    <li><a href="/contact.html">Contact</a></li>
  </ul>
  <div class="mobile-menu__footer">
    <span class="pill pill--green">Open to internships</span>
    <button class="btn-theme" id="themeToggleMobile" aria-label="Toggle dark mode">Dark mode</button>
  </div>
</div>
```

**Note:** Subpages (`projects/`, `blog/`) must use `../` prefix for all `href` paths (e.g. `../about.html`, `../assets/css/styles.css`).

**Footer HTML structure:**

```html
<footer class="footer">
  <div class="footer__inner container">
    <span class="footer__copy">© <span class="footer-year"></span> Hysterical</span>
    <nav class="footer__links" aria-label="Footer navigation">
      <a href="https://github.com/obiriisaac116-oss" target="_blank" rel="noopener">GitHub</a>
      <a href="[LINKEDIN_URL]" target="_blank" rel="noopener">LinkedIn</a>
      <a href="/contact.html">Contact</a>
    </nav>
  </div>
</footer>
```

**Navbar CSS rules (add to `assets/css/styles.css`):**

- `.nav { position: sticky; top: 0; z-index: 100; background: var(--bg); border-bottom: 1px solid var(--border); }` 
- `.nav__inner { display: flex; align-items: center; gap: 24px; height: 64px; }`
- `.nav__logo { font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 20px; color: var(--text); text-decoration: none; }`
- `.nav__links { display: flex; gap: 4px; list-style: none; }` — links: `font-size: 15px; color: var(--text-soft); text-decoration: none; padding: 6px 10px; border-radius: 6px;` hover: `color: var(--text); background: var(--tint-gray);`
- `.nav-current { font-weight: 700; text-decoration: underline; text-decoration-color: var(--accent); text-underline-offset: 3px; }` (applied by JS)
- `.nav__actions { display: flex; align-items: center; gap: 12px; margin-left: auto; }`
- `.btn-theme { font-size: 13px; padding: 6px 14px; border-radius: 999px; border: 1.5px solid var(--border); background: transparent; color: var(--text); cursor: pointer; }`
- `.nav__burger { display: none; }` — `@media (max-width: 759px) { .nav__links { display: none; } .nav__actions { display: none; } .nav__burger { display: block; ... } }`
- `.mobile-menu { display: none; position: fixed; inset: 0; z-index: 200; background: var(--bg); flex-direction: column; padding: 24px; }` `.mobile-menu.open { display: flex; }`
- `.mobile-menu__links li { border-bottom: 1px solid var(--border); }` — links: `font-family: 'Space Grotesk', sans-serif; font-size: 24px; font-weight: 700; display: block; padding: 20px 0; color: var(--text); text-decoration: none;`
- `.mobile-menu__close { align-self: flex-end; ... }`

**Footer CSS:**

- `.footer { border-top: 1px solid var(--border); margin-top: auto; padding: 24px 0; }`
- `.footer__inner { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }`
- `.footer__copy { font-size: 14px; color: var(--text-muted); }`
- `.footer__links { display: flex; gap: 20px; }` — links: `font-size: 14px; color: var(--text-soft); text-decoration: none;` hover: `color: var(--accent-link);`

**JS functions in `assets/js/main.js`:**

```js
// 1. Footer year
document.querySelector('.footer-year').textContent = new Date().getFullYear();

// 2. Theme toggle
function getTheme() {
  return localStorage.getItem('theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('theme', t);
  document.querySelectorAll('.btn-theme').forEach(btn => {
    btn.textContent = t === 'dark' ? 'Light mode' : 'Dark mode';
  });
}
document.querySelectorAll('.btn-theme').forEach(btn =>
  btn.addEventListener('click', () =>
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark'))
);
applyTheme(getTheme()); // sync button label on load

// 3. Mobile menu
const burger = document.getElementById('menuOpen');
const closeBtn = document.getElementById('menuClose');
const menu = document.getElementById('mobileMenu');
function openMenu() {
  menu.classList.add('open');
  menu.setAttribute('aria-hidden', 'false');
  burger.setAttribute('aria-expanded', 'true');
  closeBtn.focus();
}
function closeMenu() {
  menu.classList.remove('open');
  menu.setAttribute('aria-hidden', 'true');
  burger.setAttribute('aria-expanded', 'false');
  burger.focus();
}
if (burger) burger.addEventListener('click', openMenu);
if (closeBtn) closeBtn.addEventListener('click', closeMenu);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) closeMenu(); });
menu && menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

// 4. Nav highlight (current page)
(function() {
  const path = window.location.pathname.replace(/\/$/, '') || '/index.html';
  document.querySelectorAll('.nav__links a, .mobile-menu__links a').forEach(a => {
    const href = new URL(a.href).pathname.replace(/\/$/, '') || '/index.html';
    if (href === path) a.classList.add('nav-current');
  });
})();
```

**Files to modify:** Every `.html` file (insert nav + footer blocks). `assets/css/styles.css` (append navbar + footer CSS). `assets/js/main.js` (add JS above).

**Verify:** `python3 -m http.server 8080` in the workspace root. Visit `http://localhost:8080`. The sticky navbar shows. Clicking the theme toggle switches the page background between `#F7F8F5` and `#0F1614`. Resizing below 760px shows the "Menu" button; clicking opens the full-screen overlay; pressing Escape closes it. The footer year displays the current year.

---

## Step 3 — Home page (`index.html`)

**What to do:**  
Build the five sections of the Home page inside `index.html` using the components from step 1.

**Section 1 — Hero:**

```html
<section class="section hero">
  <div class="container hero__inner">
    <div class="hero__text">
      <span class="pill">Takoradi, Ghana · TTU</span>
      <h1>Hi, I'm Hysterical.<br>I build useful software.</h1>
      <p>Student at Takoradi Technical University. I design and build web apps that solve real problems, from a symptom checker to a repair booking system.</p>
      <div class="hero__btns">
        <a href="/projects.html" class="btn-primary">View projects</a>
        <a href="/assets/cv/Hysterical-CV.pdf" class="btn-secondary" download>Download CV</a>
      </div>
    </div>
    <div class="hero__card card">
      <div class="avatar avatar--lg">H</div>
      <strong>Hysterical</strong>
      <span class="text-muted">Student developer</span>
      <div class="chip-row">
        <span class="pill">Java</span>
        <span class="pill">Linux</span>
        <span class="pill">Git</span>
        <span class="pill">Web apps</span>
      </div>
    </div>
  </div>
</section>
```

CSS for hero: `.hero__inner { display: grid; grid-template-columns: 1fr 320px; gap: 48px; align-items: center; }` Phone: `grid-template-columns: 1fr` with the card below. `.avatar { width: 72px; height: 72px; border-radius: 50%; background: var(--tint-teal); color: var(--accent); font-family: 'Space Grotesk', sans-serif; font-size: 28px; font-weight: 700; display: flex; align-items: center; justify-content: center; }` `.avatar--lg { width: 96px; height: 96px; font-size: 40px; }`

**Section 2 — Featured projects (3 cards):**

Each card:
```html
<article class="card project-card" data-category="web">
  <div class="thumb thumb--teal">
    <span class="bar"></span><span class="bar"></span><span class="bar"></span>
  </div>
  <div class="card__body">
    <h3>Job card system</h3>
    <p>A digital repair booking system with an approval workflow and email notifications.</p>
    <a href="/projects/job-card-system.html" class="link-arrow">View case study →</a>
  </div>
</article>
```

Section heading row: `<h2>Featured projects</h2> <a href="/projects.html" class="link-arrow">All projects →</a>`

Cards grid CSS: `.projects-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }` Phone: `repeat(1,1fr)`. Tablet (600–1023px): `repeat(2,1fr)`.

Three cards: Job card system (`.thumb--teal`), HealthAssist (`.thumb--purple`), Past questions hub (`.thumb--amber`).

**Section 3 — Latest posts (3 cards):**

Same grid. Cards: `thumb--teal` + "Linux" pill + "Installing Arch Linux with a Ventoy USB"; `thumb--blue` + "Databases" + "Drawing an ERD in Crow's Foot notation"; `thumb--purple` + "Java" + "Learning Java one concept at a time". Each links to `blog/arch-linux-ventoy.html` or `#` for placeholders.

**Section 4 — What people say (3 quote cards):**

```html
<figure class="quote-card card">
  <blockquote>"[PLACEHOLDER — quote from lecturer]"</blockquote>
  <figcaption>
    <div class="avatar">L</div>
    <div>
      <strong>[NAME]</strong>
      <span class="text-muted">Lecturer, TTU</span>
    </div>
  </figcaption>
</figure>
```

Three cards: lecturer, supervisor, classmate.

**Section 5 — CTA block:**

```html
<div class="cta-block">
  <h2>Let's build something useful.</h2>
  <p>Have an idea, a project or an opportunity? I'd like to hear about it.</p>
  <a href="/contact.html" class="btn-primary">Email me</a>
</div>
```

**Files to modify:** `index.html`  
**Files to modify (CSS):** `assets/css/styles.css` — append hero, quote-card, `link-arrow`, `chip-row` rules.

**Verify:** Visit `http://localhost:8080/index.html`. All five sections visible. Hero text matches spec exactly. Three project cards show teal/purple/amber thumbnails. Three blog cards show. Three quote cards show placeholder text. CTA block has dark background. No console errors.

---

## Step 4 — Projects page + single project template

**What to do:**  
Build `projects.html` (grid with filter chips) and `projects/job-card-system.html` (full case study layout).

### `projects.html`

Header section:
```html
<div class="page-header container">
  <h1>Things I've built</h1>
  <p>A mix of coursework, personal projects and experiments.</p>
</div>
```

Filter chips row (wire up in JS, step 4 JS section below):
```html
<div class="chip-row container">
  <button class="chip active" data-filter="all">All</button>
  <button class="chip" data-filter="web">Web apps</button>
  <button class="chip" data-filter="systems">Systems</button>
  <button class="chip" data-filter="coursework">Coursework</button>
</div>
```

Six project cards (use `data-category` attribute for filtering):

| Title | Thumb | Category | Tags |
|---|---|---|---|
| Job card system | `thumb--teal` | `web` | Web app, Java |
| HealthAssist | `thumb--purple` | `web` | Web app, Health |
| Past questions hub | `thumb--amber` | `web` | Web app, Students |
| Intern tracking system | `thumb--coral` | `systems` | Systems, Database |
| Database design: ERD | `thumb--blue` | `coursework` | Coursework, Databases |
| Personal website | `thumb--gray` | `web` | Web app, HTML/CSS |

Each card: thumbnail, `<h3>` title, description `<p>`, two `.pill` tags, `<a class="link-arrow">View case study →</a>` (links to `job-card-system.html` for the first; `#` for the rest as placeholders).

End with a `.cta-block`: "Have a project in mind?" + `<a href="/contact.html" class="btn-primary">Get in touch</a>`.

**Filter JS** (add to `assets/js/main.js`):

```js
// Filter chips (Projects + Blog pages)
document.querySelectorAll('.chip[data-filter]').forEach(chip => {
  chip.addEventListener('click', () => {
    const parent = chip.closest('.chip-row');
    parent.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const filter = chip.dataset.filter;
    const grid = parent.nextElementSibling; // the card grid div
    grid.querySelectorAll('[data-category]').forEach(card => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
    });
  });
});
```

### `projects/job-card-system.html`

This is a subpage — use `../` prefix on all asset and nav hrefs.

Layout structure:
```html
<article class="project-page container">
  <a href="../projects.html" class="back-link">← All projects</a>

  <!-- title + summary -->
  <h1>Job Card System</h1>
  <p class="lead">A digital repair booking system with an approval workflow and email notifications.</p>

  <!-- hero panel: browser-window CSS drawing -->
  <div class="browser-panel">
    <div class="browser-bar">
      <span class="dot dot--red"></span>
      <span class="dot dot--yellow"></span>
      <span class="dot dot--green"></span>
      <span class="browser-url">job-card-system.local</span>
    </div>
    <div class="browser-body thumb thumb--teal">
      <span class="bar"></span><span class="bar"></span><span class="bar"></span>
    </div>
  </div>

  <!-- two-column layout: story + details -->
  <div class="project-layout">
    <div class="project-story">
      <h2>The problem</h2>
      <p>[PLACEHOLDER — describe the problem the system solves]</p>
      <h2>The solution</h2>
      <p>[PLACEHOLDER — describe the solution]</p>
      <h2>How it works</h2>
      <div class="how-it-works">
        <div class="card step-card"><strong>Book</strong><p>A technician logs a new job card with the fault details.</p></div>
        <div class="card step-card"><strong>Approve</strong><p>A supervisor reviews and approves or rejects the job.</p></div>
        <div class="card step-card"><strong>Notify</strong><p>The system sends an email notification to the technician.</p></div>
      </div>
      <h2>What I learned</h2>
      <p>[PLACEHOLDER — reflect on what you learned]</p>
    </div>

    <aside class="project-details card">
      <dl>
        <dt>Type</dt><dd>Web application</dd>
        <dt>Year</dt><dd>2026</dd>
        <dt>Role</dt><dd>[YOUR ROLE]</dd>
        <dt>Built with</dt>
        <dd class="chip-row">
          <span class="pill">Java</span>
          <span class="pill">HTML/CSS</span>
          <span class="pill">[TOOLS]</span>
        </dd>
      </dl>
      <a href="#" class="btn-primary">View live demo</a>
      <a href="#" class="btn-secondary">View code</a>
    </aside>
  </div>

  <!-- next project -->
  <a href="#" class="next-project card">
    <span class="text-muted">Next project</span>
    <span class="next-project__title">HealthAssist →</span>
  </a>
</article>
```

CSS to add: `.project-layout { display: grid; grid-template-columns: 1fr 300px; gap: 48px; align-items: start; }` Phone: `grid-template-columns: 1fr` (details card below story). `.browser-panel { border: 1px solid var(--border); border-radius: var(--radius-panel); overflow: hidden; margin-block: 32px; }` `.browser-bar { background: var(--surface); border-bottom: 1px solid var(--border); padding: 10px 16px; display: flex; align-items: center; gap: 6px; }` `.dot { width: 10px; height: 10px; border-radius: 50%; }` `.dot--red { background: #FF5F57; }` `.dot--yellow { background: #FFBD2E; }` `.dot--green { background: #28C840; }` `.story max-width 720px`. `.how-it-works { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }` Phone: `repeat(1,1fr)`.

**Files to create/modify:** `projects.html`, `projects/job-card-system.html`, `assets/css/styles.css` (append), `assets/js/main.js` (append filter chips JS).

**Verify:** `http://localhost:8080/projects.html` — all 6 cards visible, filter chips hide/show cards by category. `http://localhost:8080/projects/job-card-system.html` — back link, browser panel, two-column story+details layout visible. No console errors.

---

## Step 5 — About page (`about.html`)

**What to do:**  
Build all 7 sections of the About page.

**Section 1 — Intro:**
```html
<section class="section container about-intro">
  <div class="portrait">H</div>
  <div class="about-intro__text">
    <h1>About me</h1>
    <p>[PLACEHOLDER — one-line intro sentence]</p>
    <div class="btn-row">
      <a href="/cv.html" class="btn-primary">View my CV</a>
      <a href="/contact.html" class="btn-secondary">Get in touch</a>
    </div>
  </div>
</section>
```
`.portrait { width: 180px; height: 180px; border-radius: var(--radius-panel); background: var(--tint-teal); font-family: 'Space Grotesk', sans-serif; font-size: 72px; font-weight: 700; color: var(--accent); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }`

**Section 2 — My story:** Two `<p>[PLACEHOLDER]</p>` paragraphs under an `<h2>`.

**Section 3 — What I care about:** Three `.card` items: "Solve real problems", "Keep it simple", "Keep learning" — each with a brief one-line description.

**Section 4 — Right now:** A three-column row (`display: grid; grid-template-columns: repeat(3,1fr); gap: 24px;`) — Learning / Building / Exploring. Exploring is `[PLACEHOLDER]`.

**Section 5 — Problems I've run into:** Three cards, each with:
```html
<div class="card problem-card">
  <p class="label">The challenge</p>
  <p>Wi-Fi did not work during the Arch Linux install.</p>
  <p class="label">What I did</p>
  <p>I connected through my phone's hotspot and carried on.</p>
</div>
```
Cards 2 and 3: challenge and solution both `[PLACEHOLDER]`.

**Section 6 — People who helped me grow:** Four cards:
```html
<div class="card people-card">
  <div class="avatar">L</div>
  <strong>[NAME]</strong>
  <span class="text-muted">Lecturer, TTU</span>
  <p>[PLACEHOLDER — one line about how they helped]</p>
</div>
```
Roles: Lecturer, Supervisor, Classmate, Family.

**Section 7 — Find me online:** Seven link cards in a grid:
```html
<a href="https://github.com/obiriisaac116-oss" class="card social-card" target="_blank" rel="noopener">
  <span class="social-card__platform">GitHub</span>
  <span class="social-card__handle">@obiriisaac116-oss</span>
</a>
```
Remaining: LinkedIn `[PLACEHOLDER]`, X `[PLACEHOLDER]`, Instagram `[PLACEHOLDER]`, YouTube `[PLACEHOLDER]`, WhatsApp `[PLACEHOLDER]`.

CSS additions: `.about-intro { display: grid; grid-template-columns: 180px 1fr; gap: 48px; align-items: start; }` Phone: single column. `.label { font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: .06em; color: var(--text-muted); margin-bottom: 4px; }` `.social-card { text-decoration: none; display: flex; flex-direction: column; gap: 4px; padding: 20px; }` Grid for social cards: `repeat(auto-fill, minmax(180px,1fr))`.

**Files to modify:** `about.html`, `assets/css/styles.css`.

**Verify:** `http://localhost:8080/about.html` — all 7 sections present, placeholder text visible in every card, portrait square shows "H", buttons link correctly, social cards link to GitHub correctly. No console errors.

---

## Step 6 — Study tools page (`study-tools.html`)

**What to do:**  
Build the study tools page with a live-search box that filters quiz cards.

**Header:**
```html
<div class="page-header container">
  <h1>Quizzes to help you pass</h1>
</div>
```

**Search box:**
```html
<div class="container">
  <label for="quizSearch" class="sr-only">Search quizzes</label>
  <input type="search" id="quizSearch" class="search-input" placeholder="Search quizzes…" aria-label="Search quizzes">
</div>
```

**Cards grid** (6 cards, `data-name` holds the searchable text):
```html
<div class="container quiz-grid" id="quizGrid">
  <article class="card quiz-card" data-name="dptm 105 principles of management">
    <div class="card__body">
      <h3>DPTM 105 — Principles of Management</h3>
      <p>Interactive multiple-choice quiz with instant marking.</p>
      <a href="#" class="btn-primary">Start quiz</a>
    </div>
  </article>
  <!-- repeat for: UGRC 150, GEOD 212, BITD 335, Java Programming, [PLACEHOLDER CARD] -->
</div>
```

Cards list:
1. `data-name="dptm 105 principles of management"` → DPTM 105 Principles of Management
2. `data-name="ugrc 150 critical thinking practical reasoning"` → UGRC 150 Critical Thinking and Practical Reasoning
3. `data-name="geod 212 geomorphology"` → GEOD 212 Geomorphology
4. `data-name="bitd 335 database design"` → BITD 335 Database Design
5. `data-name="java programming"` → Java Programming
6. `data-name="placeholder"` → `[PLACEHOLDER COURSE]` — `[PLACEHOLDER DESCRIPTION]`

**Features row (3 items):**
```html
<div class="features-row container">
  <div class="feature-item">
    <strong>Instant marking</strong>
    <p>See your score as soon as you finish.</p>
  </div>
  <div class="feature-item">
    <strong>Works on your phone</strong>
    <p>Designed for small screens from the start.</p>
  </div>
  <div class="feature-item">
    <strong>Free for students</strong>
    <p>No sign-up, no payment, just open and study.</p>
  </div>
</div>
```

**CTA block:** "Need a quiz for your course?" + `<a href="/contact.html" class="btn-primary">Request a quiz</a>`.

**Live search JS** (add to `assets/js/main.js`):
```js
const searchInput = document.getElementById('quizSearch');
if (searchInput) {
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase();
    document.querySelectorAll('.quiz-card').forEach(card => {
      card.hidden = !card.dataset.name.includes(q);
    });
  });
}
```

CSS: `.search-input { width: 100%; max-width: 480px; padding: 12px 16px; border: 1.5px solid var(--border); border-radius: var(--radius-btn); font-size: 16px; background: var(--surface); color: var(--text); }` `.quiz-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px,1fr)); gap: 24px; margin-block: 32px; }` `.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }`

**Files to modify:** `study-tools.html`, `assets/css/styles.css`, `assets/js/main.js`.

**Verify:** `http://localhost:8080/study-tools.html` — all 6 cards show. Typing "java" in the search box hides all cards except "Java Programming". Clearing the input shows all cards again. No console errors.

---

## Step 7 — Blog page + single post template

**What to do:**  
Build `blog.html` (filter chips + featured post + grid + load-more) and `blog/arch-linux-ventoy.html` (full post layout with code block, TOC, share row).

### `blog.html`

**Header + filter chips:**
```html
<div class="page-header container">
  <h1>What I'm learning</h1>
</div>
<div class="chip-row container" id="blogFilters">
  <button class="chip active" data-filter="all">All</button>
  <button class="chip" data-filter="linux">Linux</button>
  <button class="chip" data-filter="databases">Databases</button>
  <button class="chip" data-filter="java">Java</button>
  <button class="chip" data-filter="tools">Tools</button>
</div>
```

**Featured post** (wide card, thumb left + text right):
```html
<div class="container">
  <article class="card featured-post" data-category="linux">
    <div class="thumb thumb--teal featured-post__thumb">
      <span class="bar"></span><span class="bar"></span><span class="bar"></span>
    </div>
    <div class="featured-post__text">
      <span class="pill">Linux</span>
      <span class="text-muted">[DATE PLACEHOLDER]</span>
      <h2>Installing Arch Linux with a Ventoy USB</h2>
      <p>A step-by-step account of installing Arch Linux on my HP EliteBook using a Ventoy USB — including fixing the Wi-Fi problem mid-install.</p>
      <a href="/blog/arch-linux-ventoy.html" class="btn-primary">Read post</a>
    </div>
  </article>
</div>
```

**Post grid** (5 cards — first 3 visible, last 2 `hidden` for load-more):

Cards:
1. Linux · `[DATE]` · "Installing Arch Linux with a Ventoy USB" (`.thumb--teal`) — visible
2. Databases · `[DATE]` · "Drawing an ERD in Crow's Foot notation" (`.thumb--blue`) — visible
3. Java · `[DATE]` · "Learning Java one concept at a time" (`.thumb--purple`) — visible
4. Tools · `[DATE]` · "[PLACEHOLDER POST TITLE]" (`.thumb--gray`) — `hidden`
5. Linux · `[DATE]` · "[PLACEHOLDER POST TITLE 2]" (`.thumb--teal`) — `hidden`

Each card has: `data-category` attribute, thumbnail, `.pill` topic, `.text-muted` date, `<h3>` title, description `<p>`, `<a class="link-arrow">Read post →</a>`.

**Load-more button:**
```html
<div class="container" style="text-align:center; margin-top: 32px;">
  <button class="btn-secondary" id="loadMorePosts">Load more posts</button>
</div>
```

**Load-more JS** (add to `assets/js/main.js`):
```js
const loadMoreBtn = document.getElementById('loadMorePosts');
if (loadMoreBtn) {
  loadMoreBtn.addEventListener('click', () => {
    const hidden = document.querySelectorAll('.post-grid [data-category][hidden]');
    let shown = 0;
    hidden.forEach(card => {
      if (shown < 3) { card.hidden = false; shown++; }
    });
    if (!document.querySelectorAll('.post-grid [data-category][hidden]').length) {
      loadMoreBtn.hidden = true;
    }
  });
}
```

The filter chips JS from step 4 also applies here — the blog filter chips target `data-category` on the post cards. No new JS required; just ensure `.chip[data-filter]` logic targets the correct grid.

CSS: `.featured-post { display: grid; grid-template-columns: 320px 1fr; gap: 0; }` `.featured-post__thumb { border-radius: var(--radius-card) 0 0 var(--radius-card); height: auto; min-height: 240px; }` Phone: `grid-template-columns: 1fr; border-radius` reset. `.post-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 24px; }` Tablet: `repeat(2,1fr)`. Phone: `repeat(1,1fr)`.

### `blog/arch-linux-ventoy.html`

Subpage — use `../` prefix. Layout:

```html
<div class="post-wrapper container">
  <a href="../blog.html" class="back-link">← All posts</a>
  <span class="pill">Linux</span>
  <span class="text-muted">[DATE PLACEHOLDER]</span>
  <h1>Installing Arch Linux with a Ventoy USB</h1>
  <p class="lead">A step-by-step account of installing Arch Linux on my HP EliteBook using a Ventoy USB — including fixing the Wi-Fi problem mid-install.</p>

  <!-- cover panel -->
  <div class="thumb thumb--teal cover-panel">
    <span class="bar"></span><span class="bar"></span><span class="bar"></span>
  </div>

  <!-- two-column: article + TOC aside -->
  <div class="post-layout">
    <article class="post-body">
      <h2 id="getting-started">Getting started</h2>
      <p>[PLACEHOLDER — introductory paragraph]</p>

      <h2 id="wifi-problem">The Wi-Fi problem</h2>
      <p>[PLACEHOLDER]</p>

      <h2 id="connecting">Connecting with iwctl</h2>
      <p>Once I switched to my phone's hotspot, I used these commands to connect:</p>

      <!-- code block -->
      <div class="code-block">
        <div class="code-block__header">
          <span>bash</span>
          <button class="btn-copy" data-copy-target="code1" aria-label="Copy code">Copy</button>
        </div>
        <pre><code id="code1">iwctl
station wlan0 scan
station wlan0 connect "YOUR-HOTSPOT"</code></pre>
      </div>

      <!-- tip box -->
      <div class="tip-box">
        <strong>Tip:</strong> Replace <code>YOUR-HOTSPOT</code> with the exact name of your phone's hotspot, including any spaces.
      </div>

      <h2 id="what-i-learned">What I learned</h2>
      <p>[PLACEHOLDER]</p>
    </article>

    <aside class="toc">
      <strong>On this page</strong>
      <nav aria-label="Table of contents">
        <ul>
          <li><a href="#getting-started">Getting started</a></li>
          <li><a href="#wifi-problem">The Wi-Fi problem</a></li>
          <li><a href="#connecting">Connecting with iwctl</a></li>
          <li><a href="#what-i-learned">What I learned</a></li>
        </ul>
      </nav>
    </aside>
  </div>

  <!-- share row -->
  <div class="share-row">
    <button class="btn-secondary btn-copy-link" id="copyLink" aria-label="Copy page link">Copy link</button>
    <a href="https://wa.me/?text=Installing%20Arch%20Linux%20with%20a%20Ventoy%20USB%20https://obiriisaac116-oss.github.io/blog/arch-linux-ventoy.html" class="btn-secondary" target="_blank" rel="noopener">Share on WhatsApp</a>
    <a href="https://x.com/intent/tweet?url=https://obiriisaac116-oss.github.io/blog/arch-linux-ventoy.html&text=Installing+Arch+Linux+with+a+Ventoy+USB" class="btn-secondary" target="_blank" rel="noopener">Share on X</a>
  </div>

  <!-- author box -->
  <div class="author-box card">
    <div class="avatar">H</div>
    <div>
      <strong>Written by Hysterical</strong>
      <p class="text-muted">Student developer at Takoradi Technical University.</p>
    </div>
  </div>

  <!-- keep reading -->
  <div class="keep-reading">
    <h2>Keep reading</h2>
    <div class="post-grid" style="grid-template-columns: repeat(2,1fr)">
      <!-- 2 related post cards (can link to # as placeholders) -->
    </div>
  </div>
</div>
```

**Copy code JS** (add to `assets/js/main.js`):
```js
document.querySelectorAll('.btn-copy').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.copyTarget);
    if (target) navigator.clipboard.writeText(target.textContent).then(() => {
      btn.textContent = 'Copied!';
      setTimeout(() => btn.textContent = 'Copy', 2000);
    });
  });
});

const copyLinkBtn = document.getElementById('copyLink');
if (copyLinkBtn) {
  copyLinkBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      copyLinkBtn.textContent = 'Copied!';
      setTimeout(() => copyLinkBtn.textContent = 'Copy link', 2000);
    });
  });
}
```

CSS: `.post-layout { display: grid; grid-template-columns: 1fr 220px; gap: 48px; align-items: start; }` Phone: `grid-template-columns: 1fr` (TOC moves above article on phone via `order: -1`). `.post-body { max-width: 720px; }` `.toc ul { list-style: none; }` `.toc a { color: var(--accent-link); font-size: 14px; }` `.code-block { background: #0F1614; border-radius: var(--radius-card); overflow: hidden; margin-block: 24px; }` `.code-block__header { display: flex; justify-content: space-between; align-items: center; padding: 10px 16px; border-bottom: 1px solid #2B3835; }` `.code-block pre { padding: 20px; overflow-x: auto; }` `.code-block code { font-family: 'Courier New', monospace; font-size: 14px; color: #E8EFEC; }` `.tip-box { background: var(--tint-teal); border-left: 3px solid var(--accent); border-radius: 0 var(--radius-btn) var(--radius-btn) 0; padding: 16px 20px; margin-block: 24px; }` `.cover-panel { height: 280px; border-radius: var(--radius-panel); margin-block: 24px; }` `.share-row { display: flex; gap: 12px; flex-wrap: wrap; margin-block: 32px; }` `.author-box { display: flex; align-items: center; gap: 20px; padding: 24px; margin-block: 32px; }`

**Files to modify:** `blog.html`, `blog/arch-linux-ventoy.html`, `assets/css/styles.css`, `assets/js/main.js`.

**Verify:** `http://localhost:8080/blog.html` — featured post visible; filter chips hide/show cards by topic; "Load more posts" reveals the 2 hidden cards and then disappears. `http://localhost:8080/blog/arch-linux-ventoy.html` — article renders, code block is dark-themed, "Copy" button copies the code and flashes "Copied!", TOC links scroll to headings. No console errors.

---

## Step 8 — Uses page + CV page (with print stylesheet)

**What to do:**  
Build `uses.html` and `cv.html`. Add the `@media print` block to `assets/css/styles.css` (it may already be a stub from step 1; fill it out fully now).

### `uses.html`

```html
<div class="page-header container">
  <h1>What I work with</h1>
</div>
<div class="container uses-grid">
  <article class="card uses-card">
    <h2>Hardware</h2>
    <ul>
      <li><strong>HP EliteBook 745 G6</strong> — the machine I do all my work on.</li>
      <li><strong>[PHONE]</strong> — [PLACEHOLDER description]</li>
    </ul>
  </article>
  <article class="card uses-card">
    <h2>Operating system</h2>
    <ul>
      <li><strong>Arch Linux</strong> — I installed it myself using a Ventoy USB.</li>
      <li><strong>KDE Plasma</strong> — the desktop environment.</li>
    </ul>
  </article>
  <article class="card uses-card">
    <h2>Development</h2>
    <ul>
      <li><strong>Git and GitHub</strong> — version control for every project.</li>
      <li><strong>The terminal</strong> — where most things happen.</li>
      <li><strong>[YOUR EDITOR]</strong> — [PLACEHOLDER description]</li>
    </ul>
  </article>
  <article class="card uses-card">
    <h2>Diagrams and tools</h2>
    <ul>
      <li><strong>draw.io</strong> — for ERDs and flow diagrams.</li>
      <li><strong>Ventoy</strong> — for booting multiple ISOs from one USB.</li>
      <li><strong>Flatpak</strong> — for installing desktop apps on Arch.</li>
    </ul>
  </article>
</div>
<div class="container">
  <div class="cta-block">
    <h2>Questions about my setup?</h2>
    <a href="/contact.html" class="btn-primary">Ask me</a>
  </div>
</div>
```

CSS: `.uses-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 24px; margin-block: 48px; }` Phone: `repeat(1,1fr)`. `.uses-card ul { list-style: none; display: flex; flex-direction: column; gap: 12px; margin-top: 16px; }` `.uses-card li { font-size: 15px; }`

### `cv.html`

```html
<div class="cv-header container">
  <h1>Curriculum Vitae</h1>
  <div class="btn-row">
    <a href="/assets/cv/Hysterical-CV.pdf" class="btn-primary" download>Download PDF</a>
    <button class="btn-secondary" onclick="window.print()">Print</button>
  </div>
</div>

<div class="container">
  <div class="cv-sheet card">
    <div class="cv-left">
      <h2>Hysterical</h2>
      <p class="text-muted">Student Developer</p>

      <h3>Summary</h3>
      <p>[PLACEHOLDER — 2–3 sentence professional summary]</p>

      <h3>Education</h3>
      <div class="cv-entry">
        <strong>Takoradi Technical University</strong>
        <span class="text-muted">[PROGRAMME]</span>
        <span class="text-muted">[YEARS]</span>
        <p>Coursework: Java programming, database design, principles of management, critical thinking.</p>
      </div>

      <h3>Experience</h3>
      <div class="cv-entry">
        <strong>Industrial Attachment — Technical Department</strong>
        <span class="text-muted">2026</span>
        <p>Built internal tools including the job card system — a digital repair booking system with approval workflow and email notifications.</p>
      </div>

      <h3>Selected projects</h3>
      <ul class="cv-projects">
        <li><a href="/projects/job-card-system.html">Job card system</a> — digital repair booking</li>
        <li><a href="#">HealthAssist</a> — symptom-checker web app</li>
        <li><a href="#">Past questions hub</a> — exam question sharing</li>
      </ul>
    </div>

    <div class="cv-right">
      <h3>Contact</h3>
      <ul class="cv-contact">
        <li>[YOUR EMAIL]</li>
        <li>[YOUR NUMBER]</li>
        <li>Takoradi, Ghana</li>
        <li><a href="https://github.com/obiriisaac116-oss" target="_blank" rel="noopener">github.com/obiriisaac116-oss</a></li>
      </ul>

      <h3>Skills</h3>
      <div class="chip-row">
        <span class="pill">Java</span>
        <span class="pill">Web apps</span>
        <span class="pill">Databases</span>
        <span class="pill">Linux</span>
        <span class="pill">Git</span>
      </div>

      <h3>Languages</h3>
      <p>[PLACEHOLDER]</p>

      <h3>Certifications</h3>
      <p>[PLACEHOLDER]</p>

      <h3>References</h3>
      <p>Available on request.</p>
    </div>
  </div>
</div>
```

CSS: `.cv-sheet { display: grid; grid-template-columns: 1fr 280px; gap: 48px; padding: 48px; max-width: 900px; margin: 0 auto; }` Phone: `grid-template-columns: 1fr`. `.cv-entry { margin-block: 12px 24px; display: flex; flex-direction: column; gap: 2px; }` `.cv-projects { list-style: none; display: flex; flex-direction: column; gap: 8px; }` `.cv-contact { list-style: none; display: flex; flex-direction: column; gap: 6px; font-size: 14px; }` `.cv-header { display: flex; justify-content: space-between; align-items: center; padding-block: 32px; }`

**Print stylesheet** (at the bottom of `assets/css/styles.css`):
```css
@media print {
  .nav, .footer, .cv-header .btn-row { display: none !important; }
  body { background: #fff !important; color: #000 !important; }
  .cv-sheet { box-shadow: none; border: none; max-width: 100%; }
  a { color: #000; text-decoration: underline; }
  .pill { border: 1px solid #ccc; }
}
```

**Files to modify:** `uses.html`, `cv.html`, `assets/css/styles.css`.

**Verify:** `http://localhost:8080/uses.html` — 4 uses cards show in a 2-column grid on desktop. `http://localhost:8080/cv.html` — 2-column CV sheet visible; clicking "Print" opens the browser print dialog; in print preview the navbar and footer should be absent and the layout should be clean.

---

## Step 9 — Contact page (`contact.html`)

**What to do:**  
Build the contact form with Formspree integration, topic chips, and JS-driven success/error display.

**Form HTML:**
```html
<div class="contact-layout container">
  <div class="contact-form-col">
    <h1>Let's talk</h1>

    <!-- topic chips (purely cosmetic — hidden input carries value) -->
    <div class="chip-row" id="topicChips" role="group" aria-label="Topic">
      <button type="button" class="chip active" data-topic="Project">Project</button>
      <button type="button" class="chip" data-topic="Internship">Internship</button>
      <button type="button" class="chip" data-topic="Collaboration">Collaboration</button>
      <button type="button" class="chip" data-topic="Just saying hi">Just saying hi</button>
    </div>

    <form id="contactForm" action="https://formspree.io/f/[FORMSPREE_ID]" method="POST" novalidate>
      <input type="hidden" name="topic" id="topicInput" value="Project">

      <div class="form-group">
        <label for="name">Name</label>
        <input type="text" id="name" name="name" required autocomplete="name" placeholder="Your name">
      </div>
      <div class="form-group">
        <label for="email">Email</label>
        <input type="email" id="email" name="email" required autocomplete="email" placeholder="your@email.com">
      </div>
      <div class="form-group">
        <label for="message">Message</label>
        <textarea id="message" name="message" required rows="6" placeholder="What's on your mind?"></textarea>
      </div>

      <button type="submit" class="btn-primary" id="submitBtn">Send message</button>
      <div id="formStatus" role="alert" aria-live="polite"></div>
      <p class="text-muted" style="margin-top:12px; font-size:14px;">I usually reply within [TIMEFRAME].</p>
    </form>
  </div>

  <aside class="contact-aside">
    <div class="card contact-info-card">
      <strong>Email</strong>
      <a href="mailto:[YOUR EMAIL]">[YOUR EMAIL]</a>
    </div>
    <div class="card contact-info-card">
      <strong>WhatsApp</strong>
      <a href="https://wa.me/[YOUR NUMBER]">[YOUR NUMBER]</a>
    </div>
    <div class="card contact-info-card">
      <strong>Location</strong>
      <span>Takoradi, Ghana</span>
    </div>
    <div class="card contact-info-card">
      <strong>Find me online</strong>
      <div class="social-links">
        <a href="https://github.com/obiriisaac116-oss" target="_blank" rel="noopener">GitHub</a>
        <a href="[LINKEDIN_URL]" target="_blank" rel="noopener">LinkedIn</a>
        <a href="[X_URL]" target="_blank" rel="noopener">X</a>
      </div>
    </div>
  </aside>
</div>
```

**Form JS** (add to `assets/js/main.js`):
```js
// Topic chips on contact page
const topicChips = document.getElementById('topicChips');
const topicInput = document.getElementById('topicInput');
if (topicChips) {
  topicChips.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      topicChips.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      topicInput.value = chip.dataset.topic;
    });
  });
}

// Contact form submission via Formspree
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      const res = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' }
      });
      if (res.ok) {
        formStatus.textContent = "Message sent! I'll get back to you soon.";
        formStatus.className = 'form-status form-status--success';
        contactForm.reset();
      } else {
        const data = await res.json();
        formStatus.textContent = data.error || 'Something went wrong. Please try again.';
        formStatus.className = 'form-status form-status--error';
      }
    } catch {
      formStatus.textContent = 'Could not send. Please check your connection and try again.';
      formStatus.className = 'form-status form-status--error';
    }
    btn.disabled = false;
    btn.textContent = 'Send message';
  });
}
```

CSS to add: `.contact-layout { display: grid; grid-template-columns: 1fr 320px; gap: 48px; align-items: start; padding-block: 48px; }` Phone: `grid-template-columns: 1fr`. `.form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 20px; }` `.form-group label { font-size: 14px; font-weight: 500; }` `.form-group input, .form-group textarea { padding: 12px 14px; border: 1.5px solid var(--border); border-radius: var(--radius-btn); font-size: 16px; background: var(--surface); color: var(--text); font-family: inherit; }` `:focus { outline: 2px solid var(--accent); outline-offset: 2px; }` `.form-status { margin-top: 16px; padding: 12px 16px; border-radius: var(--radius-btn); font-size: 14px; }` `.form-status--success { background: var(--tint-teal); color: var(--accent); }` `.form-status--error { background: var(--tint-coral); color: #c0392b; }` `.contact-info-card { padding: 20px; display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }` `.contact-aside { display: flex; flex-direction: column; gap: 16px; }`

**Files to modify:** `contact.html`, `assets/css/styles.css`, `assets/js/main.js`.

**Verify:** `http://localhost:8080/contact.html` — form renders with all fields, topic chips switch the active chip; submitting with the network offline shows the error message; layout is two-column on desktop. No console errors.

---

## Step 10 — 404 page (`404.html`)

**What to do:**  
Build the 404 error page.

```html
<div class="four-oh-four section container">
  <!-- three coloured bars -->
  <div class="error-bars">
    <span class="error-bar" style="background: var(--tint-teal); width: 80px; height: 12px;"></span>
    <span class="error-bar" style="background: var(--tint-purple); width: 120px; height: 12px;"></span>
    <span class="error-bar" style="background: var(--tint-amber); width: 60px; height: 12px;"></span>
  </div>

  <p class="four-oh-four__number">404</p>
  <h1>This page doesn't exist</h1>
  <p class="lead">The link may be broken, or the page may have moved. Let's get you back on track.</p>

  <div class="btn-row">
    <a href="/index.html" class="btn-primary">Back to home</a>
    <a href="/projects.html" class="btn-secondary">See my projects</a>
  </div>

  <nav class="quick-links" aria-label="Quick links">
    <a href="/about.html">About</a>
    <a href="/blog.html">Blog</a>
    <a href="/study-tools.html">Study tools</a>
    <a href="/contact.html">Contact</a>
  </nav>
</div>
```

CSS: `.four-oh-four { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 20px; padding-block: 96px; }` `.four-oh-four__number { font-family: 'Space Grotesk', sans-serif; font-size: 120px; font-weight: 700; line-height: 1; color: var(--accent); }` `.error-bars { display: flex; gap: 8px; align-items: flex-end; margin-bottom: 8px; }` `.quick-links { display: flex; gap: 24px; flex-wrap: wrap; justify-content: center; margin-top: 8px; }` `.quick-links a { color: var(--accent-link); font-size: 14px; }`

**Files to modify:** `404.html`, `assets/css/styles.css`.

**Verify:** Navigate to `http://localhost:8080/404.html` — large "404", heading, two buttons, and quick-links row all visible. Both buttons link to valid pages (home and projects). Dark mode toggle works on this page. No console errors.

---

## Step 11 — Cross-browser / responsive check

**What to do:**  
Open every page in the browser and test at three widths: 360px (phone), 768px (tablet), 1280px (laptop), in both light mode and dark mode. Fix every layout, contrast, or interaction issue found.

**Checklist to verify on each page at each size:**

- Navbar: at 360px and 768px the "Menu" burger button is visible; the desktop links are hidden; the mobile overlay opens and closes.
- At 1280px the full desktop navbar shows; all 7 nav links + badge + toggle are visible without wrapping.
- Hero (index.html): at 360px the profile card is below the text, not beside it.
- Project grid (projects.html): 1 column at 360px, 2 columns at 768px, 3 columns at 1280px.
- Filter chips: scroll horizontally if they overflow at 360px (use `overflow-x: auto; white-space: nowrap` on `.chip-row` for narrow screens).
- Featured post (blog.html): at 360px the thumb is above the text, not beside it.
- Post layout (blog/arch-linux-ventoy.html): TOC moves above article on phone via `order: -1` on the aside.
- Code block: scrolls horizontally, never breaks layout.
- CV sheet: at 360px goes to single column.
- Contact layout: at 360px form is full-width, aside cards stack below.
- CTA block: padding reduces on phone (24px sides instead of 48px).
- Dark mode: no white flash on page load; CTA block is `#22302C` not `#14201F`; all tint colours swap correctly; text is readable (check `--text-muted` `#A9B8B4` on `#0F1614` — contrast ~4.6:1, acceptable).
- Touch targets: all buttons and links at least 44px tall. Add `min-height: 44px` to `.btn-primary`, `.btn-secondary` if not already set.

**Key CSS fixes to apply in `assets/css/styles.css` during this step:**

```css
/* chip row horizontal scroll on small screens */
.chip-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
@media (max-width: 600px) {
  .chip-row {
    overflow-x: auto;
    flex-wrap: nowrap;
    padding-bottom: 4px;
  }
}

/* min touch target */
.btn-primary, .btn-secondary, .chip, .nav__links a {
  min-height: 44px;
}

/* CTA block phone padding */
@media (max-width: 600px) {
  .cta-block {
    padding: 36px 24px;
  }
}
```

**Files to modify:** `assets/css/styles.css` (append fixes), and any `.html` file where layout is broken.

**Verify:** Use Chrome DevTools responsive mode. Cycle through each page at 360px, 768px, 1280px in both light and dark mode. All pages pass the checklist above. No horizontal scroll on the page body at 360px (the chip row and code block may scroll internally — that is correct).

---

## Step 12 — SEO tags, `sitemap.xml`, `robots.txt`

**What to do:**  
Add unique `<title>`, `<meta name="description">`, Open Graph tags, canonical link, and inline SVG favicon to every HTML file. Create `sitemap.xml` and `robots.txt` at the root.

### Per-page `<head>` SEO block

Add these tags inside `<head>` on every page (replace PAGE-specific values as listed below):

```html
<!-- SEO -->
<title>PAGE TITLE — Hysterical</title>
<meta name="description" content="PAGE DESCRIPTION">
<link rel="canonical" href="https://obiriisaac116-oss.github.io/PAGE-PATH">

<!-- Open Graph -->
<meta property="og:title" content="PAGE TITLE — Hysterical">
<meta property="og:description" content="PAGE DESCRIPTION">
<meta property="og:type" content="website">
<meta property="og:url" content="https://obiriisaac116-oss.github.io/PAGE-PATH">
<meta property="og:site_name" content="Hysterical">

<!-- Favicon (inline SVG with 'H' in teal) -->
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%230F6E56'/><text x='50%25' y='50%25' dominant-baseline='central' text-anchor='middle' font-family='sans-serif' font-size='20' font-weight='700' fill='white'>H</text></svg>">
```

**Per-page values:**

| File | Title | Description | PATH |
|---|---|---|---|
| `index.html` | Hi, I'm Hysterical | Student developer at TTU building web apps that solve real problems. | (empty) |
| `about.html` | About — Hysterical | Learn about Hysterical, a student developer at Takoradi Technical University. | about.html |
| `projects.html` | Projects — Hysterical | Web apps, systems and coursework projects built by Hysterical. | projects.html |
| `projects/job-card-system.html` | Job Card System — Hysterical | Case study: a digital repair booking system with approval workflow and email notifications. | projects/job-card-system.html |
| `study-tools.html` | Study Tools — Hysterical | Free interactive quizzes to help TTU students pass their exams. | study-tools.html |
| `blog.html` | Blog — Hysterical | Notes on Linux, databases, Java and tools from a student developer. | blog.html |
| `blog/arch-linux-ventoy.html` | Installing Arch Linux with a Ventoy USB — Hysterical | Step-by-step guide to installing Arch Linux using a Ventoy USB, including fixing Wi-Fi mid-install. | blog/arch-linux-ventoy.html |
| `uses.html` | Uses — Hysterical | The hardware, OS, and tools Hysterical uses every day. | uses.html |
| `cv.html` | CV — Hysterical | Curriculum vitae of Hysterical, student developer at Takoradi Technical University. | cv.html |
| `contact.html` | Contact — Hysterical | Get in touch with Hysterical for projects, internships, or collaborations. | contact.html |
| `404.html` | Page not found — Hysterical | This page doesn't exist. Let's get you back on track. | 404.html |

For blog post and project subpages, the `og:type` should be `article`.

### `sitemap.xml` (at repo root)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://obiriisaac116-oss.github.io/</loc><priority>1.0</priority></url>
  <url><loc>https://obiriisaac116-oss.github.io/about.html</loc></url>
  <url><loc>https://obiriisaac116-oss.github.io/projects.html</loc></url>
  <url><loc>https://obiriisaac116-oss.github.io/projects/job-card-system.html</loc></url>
  <url><loc>https://obiriisaac116-oss.github.io/study-tools.html</loc></url>
  <url><loc>https://obiriisaac116-oss.github.io/blog.html</loc></url>
  <url><loc>https://obiriisaac116-oss.github.io/blog/arch-linux-ventoy.html</loc></url>
  <url><loc>https://obiriisaac116-oss.github.io/uses.html</loc></url>
  <url><loc>https://obiriisaac116-oss.github.io/cv.html</loc></url>
  <url><loc>https://obiriisaac116-oss.github.io/contact.html</loc></url>
</urlset>
```

### `robots.txt` (at repo root)

```
User-agent: *
Allow: /
Sitemap: https://obiriisaac116-oss.github.io/sitemap.xml
```

**Files to create:** `sitemap.xml`, `robots.txt`  
**Files to modify:** All 11 `.html` files (add SEO block to `<head>`).

**Verify:** Open every page in the browser. The browser tab shows the correct title. In DevTools, `<head>` contains `og:title`, `og:description`, `og:url`, `og:site_name`. The favicon (teal square with white "H") appears in the browser tab on every page. `http://localhost:8080/sitemap.xml` returns valid XML. `http://localhost:8080/robots.txt` returns the plaintext content. No console errors.

---

## Step 13 — Final verification + `TODO.md`

**What to do:**  
Run through the full final checklist and write `TODO.md` listing every placeholder with its file and location.

### Final checklist

Walk through each item:

1. **All 11 pages exist and load:** `index.html`, `about.html`, `projects.html`, `projects/job-card-system.html`, `study-tools.html`, `blog.html`, `blog/arch-linux-ventoy.html`, `uses.html`, `cv.html`, `contact.html`, `404.html`. Visit each in the browser.
2. **Internal links:** Every `<a href>` that is not `#` or a placeholder URL resolves to a real page. The back links on subpages (`← All projects`, `← All posts`) work. The CTA "Email me" goes to `contact.html`. The footer "Contact" goes to `contact.html`.
3. **No console errors:** Open DevTools → Console on every page. Zero red errors. Zero resource-not-found warnings (404 on CSS/JS/fonts).
4. **Light and dark mode:** Toggle works on every page. No flash on load (confirmed by hard-refresh with DevTools network throttle on "Slow 3G").
5. **360px layout:** No horizontal overflow on page body. Nav shows burger button. All text readable.
6. **Navbar highlight:** Visiting `about.html` bolds the "About" link with the teal underline. Same for every nav page.
7. **Mobile menu:** Opens and closes on every page. Escape key closes it.
8. **Placeholders visible:** Every `[PLACEHOLDER]` string is literally rendered on the page — not hidden, not empty.
9. **Footer year:** Shows the current year (not hardcoded "2026").
10. **Filter chips:** Working on `projects.html` and `blog.html`.
11. **Live search:** Working on `study-tools.html`.
12. **Copy buttons:** Working on `blog/arch-linux-ventoy.html`.
13. **Load more:** Working on `blog.html`.
14. **Print:** `cv.html` print dialog hides nav and footer.
15. **sitemap.xml and robots.txt** accessible at root.

### `TODO.md` — write this file at the root

The file must list every placeholder with its file, section, and element. Starter content:

```markdown
# TODO — Placeholders to fill in

This file lists every [PLACEHOLDER] in the site. Update each one before launch.

## Personal details

| Placeholder | File(s) | Element |
|---|---|---|
| [YOUR EMAIL] | contact.html, cv.html, footer | `<a href="mailto:...">`, `<li>` in cv-contact |
| [YOUR NUMBER] | contact.html, cv.html | `<a href="https://wa.me/...">`, `<li>` in cv-contact |
| [PHONE] | uses.html | `<li>` in Hardware card |
| [YOUR EDITOR] | uses.html | `<li>` in Development card |
| [TIMEFRAME] | contact.html | `<p>` below send button |
| [LINKEDIN_URL] | footer, about.html, contact.html | `<a href="...">` |
| [X_URL] | contact.html, about.html | `<a href="...">` |
| Instagram handle | about.html | social-card `<a href>` |
| YouTube handle | about.html | social-card `<a href>` |
| WhatsApp number | about.html | social-card `<a href>` |

## CV details

| Placeholder | File | Element |
|---|---|---|
| [PROGRAMME] | cv.html, about.html (education section) | `<span>` in cv-entry |
| [YEARS] | cv.html | `<span>` in cv-entry |
| [YOUR ROLE] | projects/job-card-system.html | `<dd>` in project details |
| [TOOLS] | projects/job-card-system.html | `<span class="pill">` in Built with |
| CV summary | cv.html | `<p>` under Summary heading |
| Languages | cv.html | `<p>` under Languages heading |
| Certifications | cv.html | `<p>` under Certifications heading |

## Content placeholders

| Placeholder | File | Element |
|---|---|---|
| My story paragraph 1 | about.html | `<p>` under "My story" h2 |
| My story paragraph 2 | about.html | `<p>` under "My story" h2 |
| Exploring (Right now) | about.html | Third column of "Right now" row |
| Problem card 2 — challenge | about.html | `.problem-card` 2nd card |
| Problem card 2 — solution | about.html | `.problem-card` 2nd card |
| Problem card 3 — challenge | about.html | `.problem-card` 3rd card |
| Problem card 3 — solution | about.html | `.problem-card` 3rd card |
| People card — Lecturer name | about.html | `<strong>` in people-card |
| People card — Supervisor name | about.html | `<strong>` in people-card |
| People card — Classmate name | about.html | `<strong>` in people-card |
| People card — Family name | about.html | `<strong>` in people-card |
| People card — 4× description lines | about.html | `<p>` in each people-card |
| Quote from lecturer | index.html | `<blockquote>` in quote-card 1 |
| Quote from supervisor | index.html | `<blockquote>` in quote-card 2 |
| Quote from classmate | index.html | `<blockquote>` in quote-card 3 |
| Lecturer name (quote) | index.html | `<strong>` in quote-card 1 |
| Supervisor name (quote) | index.html | `<strong>` in quote-card 2 |
| Classmate name (quote) | index.html | `<strong>` in quote-card 3 |

## Project pages

| Placeholder | File | Element |
|---|---|---|
| The problem | projects/job-card-system.html | `<p>` under "The problem" h2 |
| The solution | projects/job-card-system.html | `<p>` under "The solution" h2 |
| What I learned | projects/job-card-system.html | `<p>` under "What I learned" h2 |
| View live demo URL | projects/job-card-system.html | `<a href="#">` |
| View code URL | projects/job-card-system.html | `<a href="#">` |
| HealthAssist project page | projects.html | "View case study →" link `href="#"` |
| All remaining 5 project case study pages | projects.html | links for 5 cards pointing to `#` |

## Blog

| Placeholder | File | Element |
|---|---|---|
| [DATE PLACEHOLDER] | blog.html, blog/arch-linux-ventoy.html | `<span class="text-muted">` |
| Article body paragraphs | blog/arch-linux-ventoy.html | `<p>[PLACEHOLDER]` throughout article |
| Post 4 title and content | blog.html | 4th post card |
| Post 5 title and content | blog.html | 5th post card |
| Related posts (keep reading) | blog/arch-linux-ventoy.html | 2 cards in "Keep reading" row |

## Study tools

| Placeholder | File | Element |
|---|---|---|
| [PLACEHOLDER COURSE] | study-tools.html | 6th quiz card `<h3>` |
| [PLACEHOLDER DESCRIPTION] | study-tools.html | 6th quiz card `<p>` |
| Quiz HTML files | study-tools.html | "Start quiz" button `href="#"` for all 6 cards |

## Formspree

| Placeholder | File | Element |
|---|---|---|
| [FORMSPREE_ID] | contact.html | `<form action="https://formspree.io/f/[FORMSPREE_ID]">` — replace after creating a free Formspree account at https://formspree.io |
```

**Files to create/modify:** `TODO.md`  
**No new HTML or CSS changes in this step** unless the checklist finds a broken link or missing element.

**Verify:** Open every page at `http://localhost:8080` and walk the checklist above. Zero console errors on all 11 pages. All placeholder strings are visible in the browser. `TODO.md` lists every placeholder with file + element.

---

## Dependency order summary

```
Step 1  → Step 2 (CSS must exist before nav CSS is added)
Step 2  → Steps 3–10 (every page needs nav + footer)
Step 3  → independent of 4–10
Step 4  → adds filter-chip JS used also by Blog (Step 7)
Step 5  → independent
Step 6  → independent
Step 7  → depends on Step 4 JS (filter chips)
Step 8  → independent (print CSS is additive)
Step 9  → independent
Step 10 → independent
Step 11 → depends on all pages existing (Steps 3–10)
Step 12 → depends on all pages existing (Steps 3–10)
Step 13 → depends on Steps 11–12 (final pass)
```

Steps 3–10 may be executed in order 3, 4, 5, 6, 7, 8, 9, 10 without issue. The filter-chip JS written in Step 4 handles both Projects and Blog, so it must be in `main.js` before Step 7 is verified, but since they are sequential this is automatic.
