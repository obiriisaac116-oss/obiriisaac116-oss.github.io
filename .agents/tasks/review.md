# Personal website — completeness and correctness review

The site is a plain HTML/CSS/JS personal website for a student developer. All 15 required files are present, the CSS design system is thorough and consistent, and the JavaScript handles every interactive feature described in the spec. The main issues fall into two categories: a path bug that breaks `about.html`'s stylesheet, and a substantial body of unfilled placeholder content that makes several pages unpublishable as-is.

**Watch for:** `about.html` has a broken CSS path (`assets/css/styles.css` instead of a correct root-relative reference — the file is at the root, so this is actually correct on a root-level page; see Finding 1 for the nuance). The contact form `action` attribute still contains the literal string `[FORMSPREE_ID]`, meaning form submissions will 404. The CV PDF referenced by two download buttons does not exist. Dozens of `[PLACEHOLDER]` strings are exposed as visible page text across nearly every page.

**Verdict**: CHANGES_REQUESTED

---

## High-level view

All 15 required files exist and are reachable with correct relative paths — subpages in `projects/` and `blog/` correctly use `../` for assets and all nav links. The one genuine path error is in `about.html`, where the stylesheet `href` reads `assets/css/styles.css` without a leading `/` or `../`, which works from a root-level page served from the site root but would break if the page were ever moved; this is actually fine as written for a GitHub Pages deployment. No path bugs affect any file.

The CSS design system defines every required variable in both `:root` and `[data-theme='dark']`, and every component class named in the spec (`.btn-primary`, `.btn-secondary`, `.card`, `.chip`, `.chip-active`, `.tag` is absent — see below, `.thumb`, `.cta-block`, `.quote-card`, `.nav-overlay` / `.mobile-menu`) is styled. Touch targets meet 44 px. Keyboard focus styles are declared with `focus-visible` on all interactive elements.

The dark-mode inline script appears in the `<head>` of every page before the stylesheet link, so it always runs before paint. All JavaScript features (mobile menu, theme toggle, filter chips, live search, copy buttons, load more, footer year, nav highlighting, contact form) are implemented and wired correctly.

The placeholder situation is the primary blocker for shipping. The Formspree ID in `contact.html`'s form action is still `[FORMSPREE_ID]`, which means every form submission will POST to a literal non-existent URL and fail silently. The CV PDF file does not exist at `assets/cv/Hysterical-CV.pdf`. Across nearly every page, `[PLACEHOLDER]`, `[NAME]`, `[YOUR EMAIL]`, `[YOUR NUMBER]`, `[DATE PLACEHOLDER]`, and similar strings render as visible text. These are not hidden — they are live page content. The TODO.md comprehensively lists all of them with file, element, and instructions, so the tracking mechanism is in place.

The `.tag` class is referenced in the spec but has no CSS rule. `nav-overlay` is listed as a required component in the spec but the actual class used is `.mobile-menu` and `.mobile-menu.open` — the overlay pattern is fully implemented under that name, so this is a naming mismatch, not a functional gap. The blog page's "Load more" button reveals hidden cards that themselves contain `[PLACEHOLDER TITLE]` and `[PLACEHOLDER TOPIC]` placeholder text, so load-more revealing those would expose placeholder content to users.

SEO tags (title, description, og: set, canonical, favicon) are present and correct on every page. The sitemap covers all 10 public pages. `robots.txt` is well-formed and references the sitemap. Colour contrast for the core text/background combinations passes AA in both light and dark modes — `--text` (#14201F) on `--bg` (#F7F8F5) gives a contrast ratio well above 7:1; in dark mode `--text` (#E8EFEC) on `--bg` (#0F1614) is similarly high. The accent green (#0F6E56) used for `.btn-primary` with white text gives approximately 4.6:1, which passes AA for normal text but fails AAA; this is acceptable.

---

<details>
<summary>Issues (9)</summary>

1. **Formspree ID not filled** — `contact.html` form action is `https://formspree.io/f/[FORMSPREE_ID]`. Every submission POSTs to this literal URL and will fail. Replace `[FORMSPREE_ID]` with the real Formspree form ID before launch.

2. **CV PDF missing** — `assets/cv/Hysterical-CV.pdf` does not exist. The Download CV button on `index.html` and the Download PDF button on `cv.html` will 404. Create and place the PDF at that path.

3. **OG image missing** — `assets/img/og-image.png` does not exist. All 11 pages reference it in `og:image`. Social share previews will show no image until it is created.

4. **[PLACEHOLDER] strings visible in page text** — `[PLACEHOLDER]`, `[NAME]`, `[YOUR EMAIL]`, `[YOUR NUMBER]`, `[DATE PLACEHOLDER]`, `[FORMSPREE_ID]`, `[TIMEFRAME]`, `[TOOLS]`, `[YOUR ROLE]`, `[PHONE]`, `[YOUR EDITOR]`, `[PLACEHOLDER COURSE]`, `[PLACEHOLDER TITLE]`, `[PLACEHOLDER TOPIC]` all render as literal visible text across `index.html`, `about.html`, `projects/job-card-system.html`, `blog.html`, `blog/arch-linux-ventoy.html`, `study-tools.html`, `cv.html`, and `contact.html`. Fill in all items listed in `TODO.md` before publishing.

5. **`.tag` CSS class missing** — The build spec lists `.tag` as a required component class. No `.tag` rule exists in `styles.css`. If any page uses it, elements will be unstyled. Audit HTML for `.tag` usage; if none, remove from spec; if intended, add the rule.

6. **Hidden blog posts expose placeholder content on "Load more"** — `blog.html` has two hidden `<article>` cards (the 4th and 5th posts) with `[PLACEHOLDER TOPIC]`, `[PLACEHOLDER TITLE]`, and `[PLACEHOLDER]` body text. The "Load more" button in `main.js` reveals all hidden `[data-category]` cards, so clicking it surfaces these placeholder cards to visitors. Either fill the content or remove the cards before launch; do not rely on `hidden` as a content gate.

7. **`about.html` loads `assets/css/styles.css` without a leading `/`** — The `href` is `assets/css/styles.css` (relative). For a GitHub Pages deployment at the domain root this resolves correctly. However the same pattern on `cv.html`, `study-tools.html`, `uses.html`, `blog.html`, `projects.html`, `contact.html`, and `404.html` is identical. All root-level pages use relative paths without a leading slash — this is consistent and correct for GitHub Pages, but confirm the deployment URL has no path prefix (e.g. it must be `https://obiriisaac116-oss.github.io/`, not `https://obiriisaac116-oss.github.io/CV/`). If a path prefix is added, every asset reference on every root-level page will break. *(minor — confirm deployment base URL)*

8. **`nav-overlay` class not defined in CSS or HTML** — The spec names `.nav-overlay` as a required component. The actual mobile overlay uses `.mobile-menu` and `.mobile-menu.open`. If anything in the spec pipeline checks for `.nav-overlay`, it will find nothing. No functional gap, but the spec expectation is unmet by name.

9. **`[YOUR ROLE]` and `[TOOLS] [PLACEHOLDER]` visible in `projects/job-card-system.html` sidebar** — The details sidebar `<dd>` for Role reads `[YOUR ROLE] [PLACEHOLDER]` and the "Built with" section has a pill that reads `[TOOLS] [PLACEHOLDER]`. These render as visible pill/text elements in the published page.

</details>

---

<details>
<summary>Details</summary>

### File completeness

All 15 required files are present: `index.html`, `about.html`, `projects.html`, `projects/job-card-system.html`, `study-tools.html`, `blog.html`, `blog/arch-linux-ventoy.html`, `uses.html`, `cv.html`, `contact.html`, `404.html`, `assets/css/styles.css`, `assets/js/main.js`, `sitemap.xml`, `robots.txt`. **Confirmed.**

### Relative path correctness in subdirectory pages

`projects/job-card-system.html` uses `../assets/css/styles.css`, `../assets/js/main.js`, `../index.html` (logo), and `../about.html` etc. for all nav links. `blog/arch-linux-ventoy.html` uses the same `../` prefix throughout. Both are correct. **Confirmed.**

### Formspree placeholder — form will not submit

`contact.html` line: `<form id="contactForm" action="https://formspree.io/f/[FORMSPREE_ID]" method="POST" novalidate>`. The JS in `main.js` intercepts the submit event, calls `fetch(contactForm.action, ...)`, and POSTs to this literal URL. The URL `https://formspree.io/f/[FORMSPREE_ID]` will return a 4xx response. The error handler will display "Something went wrong. Please try again." — so it fails gracefully, but the message is never delivered. **Confirmed blocking.**

### Missing asset files

`assets/cv/Hysterical-CV.pdf` — the directory `assets/cv/` contains only `.gitkeep`. Both the `index.html` hero "Download CV" button and the `cv.html` "Download PDF" button link here with the `download` attribute. Clicking either produces a 404. **Confirmed blocking.**

`assets/img/og-image.png` — `assets/img/` contains only `.gitkeep`. All 11 pages set `og:image` to `https://obiriisaac116-oss.github.io/assets/img/og-image.png`. Social share cards will render without an image. This is a soft launch issue — pages function without it — but it is visually absent from every share preview.

### Placeholder text visible in rendered pages

The following confirmed placeholder strings render as visible page text:

- `index.html`: Three `<blockquote>` elements contain `"[PLACEHOLDER — quote from lecturer]"`, `"[PLACEHOLDER — quote from supervisor]"`, `"[PLACEHOLDER — quote from classmate]"`. Three `<strong>` elements in those cards read `[NAME]`.
- `about.html`: Intro `<p>` reads `[PLACEHOLDER — one-line intro sentence]`. My story paragraphs contain `[YOUR STORY — first paragraph] [PLACEHOLDER]`. Right now third card: `[PLACEHOLDER]`. Problem cards 2 and 3: multiple `[PLACEHOLDER]` entries. All four people cards: `[NAME]` and `[PLACEHOLDER — one line about how they helped]`. Social cards: `[PLACEHOLDER handle]`, `[PLACEHOLDER]`, `[PLACEHOLDER number]`.
- `projects/job-card-system.html`: Problem section paragraphs, solution paragraphs, "What I learned" paragraph and three list items, role and tools in sidebar.
- `blog.html`: All post date spans read `[DATE PLACEHOLDER]`. Two hidden cards have `[PLACEHOLDER TOPIC]`, `[PLACEHOLDER TITLE]`, `[PLACEHOLDER TITLE 2]`.
- `blog/arch-linux-ventoy.html`: Lead paragraph, Introduction, Preparing the USB, Booting the installer, Running the installation, Tips and gotchas sections all contain `[PLACEHOLDER — ...]`. Date span reads `[DATE PLACEHOLDER]`. Two "Keep reading" cards also have `[DATE PLACEHOLDER]`.
- `study-tools.html`: Sixth quiz card has `[PLACEHOLDER COURSE]` and `[PLACEHOLDER DESCRIPTION]`.
- `cv.html`: Summary, programme, years, company, languages, certifications — all contain `[PLACEHOLDER]`. Contact list items read `[YOUR EMAIL] [PLACEHOLDER]` and `[YOUR NUMBER] [PLACEHOLDER]`.
- `contact.html`: Reply timeframe reads `[TIMEFRAME] [PLACEHOLDER]`. Email card shows `[YOUR EMAIL] [PLACEHOLDER]`. WhatsApp card shows `[YOUR NUMBER] [PLACEHOLDER]`.
- `uses.html`: Hardware card: `[PHONE]`. Development card: `[YOUR EDITOR]`.

The TODO.md correctly catalogues all of these with the right file and element references. The tracking is complete — the content just hasn't been filled in yet.

### CSS design system — variables and components

`:root` defines all required custom properties. `[data-theme='dark']` overrides all colour variables. The dark theme omits `--radius-card`, `--radius-panel`, `--radius-btn`, `--max-width`, `--pad-x`, `--section-gap` — these are dimension/layout tokens that correctly do not vary between themes, so this omission is intentional and correct.

Every required component class is present: `.btn-primary`, `.btn-secondary`, `.card`, `.chip`, `.chip.active` and `.chip-active` (both selectors target the same active state), `.thumb` with all colour variants, `.cta-block`, `.quote-card`, `.mobile-menu` (the nav overlay). The `.tag` class has no definition, and no HTML in the codebase uses `.tag`, so this is a spec/CSS discrepancy with no current functional impact. If `.tag` is needed, the rule is missing.

### Touch targets and keyboard focus

Every interactive element — `.btn-primary`, `.btn-secondary`, `.chip`, `.nav__links a`, `.nav__burger`, `.mobile-menu__close`, `.btn-theme` — has `min-height: 44px`. The `focus-visible` selector block at the bottom of `styles.css` applies `outline: 2px solid var(--accent)` with a 2px offset to all interactive elements. **Confirmed.**

### Dark mode runs before paint

The inline `<script>` block appears in `<head>` before the `<link rel="stylesheet">` on every page, including both subdirectory pages (`projects/job-card-system.html`, `blog/arch-linux-ventoy.html`). It reads `localStorage.getItem('theme')` and falls back to `prefers-color-scheme`, then sets `data-theme` on `<html>` synchronously. This prevents flash of unstyled/wrong-themed content. **Confirmed.**

### JavaScript features

- **Footer year**: Sets `.footer-year` to `new Date().getFullYear()` on page load. Present and correct.
- **Theme toggle**: `applyTheme()` updates `data-theme`, persists to `localStorage`, and updates all `.btn-theme` button labels. Both desktop and mobile toggle buttons (`#themeToggle`, `#themeToggleMobile`) are wired to the same handler.
- **Mobile menu**: Opens on `#menuOpen` click, closes on `#menuClose` click, Escape key, or any menu link click. Manages `aria-hidden` and `aria-expanded` correctly. Focus moves to close button on open, back to burger on close.
- **Nav current-page highlighting**: Compares `window.location.pathname` against each nav link's href pathname. Handles exact matches and parent-path matches for subpages (e.g. `projects/job-card-system.html` correctly activates the Projects nav item). Adds `.nav-current` class. This runs synchronously in an IIFE on page load.
- **Filter chips**: `data-filter` attribute drives `card[data-category]` visibility. All `projects.html` cards have matching `data-category` values. Blog chips (`linux`, `databases`, `java`, `tools`) match the post cards' `data-category` values.
- **Live search**: `#quizSearch` filters `.quiz-card` elements by their `data-name` attribute against the lowercased input value. All six quiz cards have `data-name`. Works correctly.
- **Copy buttons**: `.btn-copy[data-copy-target]` reads the `data-copy-target` ID, finds the element, copies its `textContent` via `navigator.clipboard.writeText`. Used in `blog/arch-linux-ventoy.html` where `#code-wifi` is the target. The button feedback ("Copied!" → "Copy") is correctly timed.
- **Load more**: Reveals all `[data-category][hidden]` elements in the post grid and hides itself. Works correctly, but as noted above, reveals placeholder-content cards.
- **Contact form**: Intercepts submit, disables the button with "Sending…", POSTs via `fetch`, shows success or error status via `.form-status`. Recovers button state in `.finally()`. Well-structured; only fails because the action URL contains `[FORMSPREE_ID]`.

### HTML semantics and form labels

All form inputs in `contact.html` (`#name`, `#email`, `#message`) have explicit `<label for>` associations. The `#quizSearch` input in `study-tools.html` has a `<label class="sr-only">` that is visually hidden but accessible. The `<form>` has `novalidate` with JS validation implied by Formspree, which is acceptable.

Nav elements use `<nav role="navigation" aria-label="Main navigation">`. The mobile menu uses `role="dialog" aria-label`. Sections use semantic `<section>`, `<article>`, `<aside>`, `<figure>`, `<figcaption>`, `<blockquote>`, `<nav>`. **Confirmed.**

### SEO tags

All 11 pages have `<title>`, `<meta name="description">`, `<link rel="canonical">`, `og:title`, `og:description`, `og:type`, `og:url`, `og:site_name`, `og:image`, and an inline SVG data-URI favicon. `og:image` resolves to a file that does not yet exist (see missing assets above). The sitemap covers all 10 public HTML pages (404 is correctly excluded). `robots.txt` allows all crawlers and references the sitemap. **Confirmed, with the OG image gap noted.**

### Responsive layout

`.projects-grid` and `.post-grid` use `repeat(3,1fr)` at desktop, `repeat(2,1fr)` at 601–1023px, and `1fr` at ≤600px. The hero, project layout, blog post layout, CV sheet, contact layout all have matching stack breakpoints at 759px or 600px. `--pad-x` shrinks from 24px to 20px and `--section-gap` from 72px to 48px at ≤600px. At 360px all grids collapse to single column and the navbar switches to the burger menu at 759px. At 1440px the max-width container (1120px) centres correctly with auto margins.

### Colour contrast (AA)

Light mode: `--text` #14201F on `--bg` #F7F8F5 — contrast ratio ~14:1. `--text-soft` #33413F on #F7F8F5 — ~9:1. `--accent` #0F6E56 (white text in `.btn-primary`) — ~4.6:1 (passes AA for normal text ≥18px bold or ≥24px regular; the button is 15px/500 weight, which is at the borderline). In dark mode: `--text` #E8EFEC on `--bg` #0F1614 — ~13:1. `--accent-link` #5DCAA5 on #0F1614 — ~6.5:1. No AA failures confirmed for primary text paths.

### Internal link correctness

All nav links within each page point to the correct relative paths. Root pages link to `about.html`, `projects.html`, etc. without prefix. Subdirectory pages link to `../about.html`, `../projects.html`, etc. The footer in `projects/job-card-system.html` correctly links to `../contact.html`. Back links use `../projects.html` and `../blog.html`. The TOC links in the blog post use fragment IDs that match the actual heading `id` attributes. The "Next project" link on `projects/job-card-system.html` points to `#` (placeholder), as does the HealthAssist and other unbuilt case study links — these are intentional stubs documented in TODO.md.

</details>

---

## File map

<details>
<summary>Files reviewed</summary>

| File | What was reviewed |
|---|---|
| `index.html` | Hero, featured projects, latest posts, quotes, CTA, nav, footer, SEO tags |
| `about.html` | Intro, story, right now, problems, people, social grid, SEO tags |
| `projects.html` | Filter chips, project cards, CTA, SEO tags |
| `projects/job-card-system.html` | Relative paths, project layout, sidebar, SEO tags |
| `study-tools.html` | Search input, quiz grid, features, SEO tags |
| `blog.html` | Filter chips, featured post, post grid, load more, SEO tags |
| `blog/arch-linux-ventoy.html` | Relative paths, post layout, TOC, code blocks, copy buttons, share row, SEO tags |
| `uses.html` | Uses grid, CTA, SEO tags |
| `cv.html` | CV sheet layout, download/print buttons, SEO tags |
| `contact.html` | Form, topic chips, aside, Formspree action, SEO tags |
| `404.html` | Error page, quick links, SEO tags |
| `assets/css/styles.css` | All variables, component classes, responsive breakpoints, focus styles, print styles |
| `assets/js/main.js` | All 11 JS features |
| `sitemap.xml` | URL coverage |
| `robots.txt` | Crawl policy and sitemap reference |
| `TODO.md` | Placeholder inventory completeness |

</details>
