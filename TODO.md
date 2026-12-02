# TODO — Placeholders to fill in

This file lists every `[PLACEHOLDER]` in the site. Update each one before launch.

---

## ⛔ BLOCKING — Site will not work correctly without these

| Item | File | What to do |
|---|---|---|
| **Formspree ID** | `contact.html` | Sign up at https://formspree.io, create a form, replace `[FORMSPREE_ID]` in `<form action="https://formspree.io/f/[FORMSPREE_ID]">` with the real ID (e.g. `xyzabcde`). The contact form cannot submit without this. |
| **CV PDF** | `assets/cv/Hysterical-CV.pdf` | Create your CV as a PDF and place it at this path. The Download CV buttons on `index.html` and `cv.html` will 404 until this file exists. |
| **OG image** | `assets/img/og-image.png` | Create a 1200×630px banner image (or screenshot) and save it here. All pages reference `og:image` pointing to this path; social previews will show no image until it exists. |

---

## Personal details

| Placeholder | File(s) | Element |
|---|---|---|
| `[YOUR EMAIL]` | `contact.html`, `cv.html` | `<a href="mailto:...">` and `<li>` in cv-contact |
| `[YOUR NUMBER]` | `contact.html`, `cv.html` | `<a href="https://wa.me/...">` and `<li>` in cv-contact |
| `[PHONE]` | `uses.html` | `<li>` in Hardware card |
| `[YOUR EDITOR]` | `uses.html` | `<li>` in Development card |
| `[TIMEFRAME]` | `contact.html` | `<p>` below send button (e.g. "within 48 hours") |
| `[LINKEDIN_URL]` | `index.html`, `about.html`, `projects.html`, `study-tools.html`, `blog.html`, `blog/arch-linux-ventoy.html`, `uses.html`, `cv.html`, `contact.html`, `404.html` footer | `<a href="...">` LinkedIn link |
| Instagram handle | `about.html` | social-card `<a href>` |
| YouTube handle | `about.html` | social-card `<a href>` |
| WhatsApp number | `about.html` | social-card `<a href>` |
| X handle | `about.html`, `contact.html` | social-card and footer link `<a href>` |

---

## CV / academic details

| Placeholder | File | Element |
|---|---|---|
| `[PROGRAMME]` | `cv.html` | `<span class="text-muted">` in cv-entry under Education |
| `[YEARS]` | `cv.html` | `<span class="text-muted">` in cv-entry (e.g. "2023 – 2027") |
| `[COMPANY]` | `cv.html` | `<span class="text-muted">` in Industrial Attachment cv-entry |
| CV summary | `cv.html` | `<p>` under "Summary" h3 |
| Languages | `cv.html` | `<p>` under "Languages" h3 |
| Certifications | `cv.html` | `<p>` under "Certifications" h3 |

---

## About page content

| Placeholder | File | Element |
|---|---|---|
| Intro sentence | `about.html` | `<p>` immediately after the h1 in the intro section |
| My story — paragraph 1 | `about.html` | First `<p>` under "My story" h2 |
| My story — paragraph 2 | `about.html` | Second `<p>` under "My story" h2 |
| Exploring (Right now) | `about.html` | `<p>` in the third "Right now" card |
| Problem card 2 — challenge | `about.html` | First `<p>` in the second `.problem-card` |
| Problem card 2 — solution | `about.html` | Second `<p>` in the second `.problem-card` |
| Problem card 3 — challenge | `about.html` | First `<p>` in the third `.problem-card` |
| Problem card 3 — solution | `about.html` | Second `<p>` in the third `.problem-card` |
| People card — Lecturer name | `about.html` | `<strong>` in first `.people-card` |
| People card — Lecturer description | `about.html` | `<p>` in first `.people-card` |
| People card — Supervisor name | `about.html` | `<strong>` in second `.people-card` |
| People card — Supervisor description | `about.html` | `<p>` in second `.people-card` |
| People card — Classmate name | `about.html` | `<strong>` in third `.people-card` |
| People card — Classmate description | `about.html` | `<p>` in third `.people-card` |
| People card — Family name | `about.html` | `<strong>` in fourth `.people-card` |
| People card — Family description | `about.html` | `<p>` in fourth `.people-card` |

---

## Home page content

| Placeholder | File | Element |
|---|---|---|
| Quote from lecturer | `index.html` | `<blockquote>` in first `.quote-card` |
| Lecturer name (quote) | `index.html` | `<strong>` in first `.quote-card` figcaption |
| Quote from supervisor | `index.html` | `<blockquote>` in second `.quote-card` |
| Supervisor name (quote) | `index.html` | `<strong>` in second `.quote-card` figcaption |
| Quote from classmate | `index.html` | `<blockquote>` in third `.quote-card` |
| Classmate name (quote) | `index.html` | `<strong>` in third `.quote-card` figcaption |

---

## Project pages

| Placeholder | File | Element |
|---|---|---|
| The problem — paragraph 1 | `projects/job-card-system.html` | First `<p>` under "The problem" h2 |
| The problem — paragraph 2 | `projects/job-card-system.html` | Second `<p>` under "The problem" h2 |
| The solution — paragraph 1 | `projects/job-card-system.html` | First `<p>` under "The solution" h2 |
| The solution — paragraph 2 | `projects/job-card-system.html` | Second `<p>` under "The solution" h2 |
| What I learned | `projects/job-card-system.html` | `<p>` and `<li>` items under "What I learned" h2 |
| `[YOUR ROLE]` | `projects/job-card-system.html` | `<dd>` after "Role" dt in details aside |
| `[TOOLS]` | `projects/job-card-system.html` | Last `<span class="pill">` in "Built with" section |
| View live demo URL | `projects/job-card-system.html` | `<a href="#">` — replace `#` with live URL |
| View code URL | `projects/job-card-system.html` | `<a href="#">` for "View code" — replace with GitHub URL |
| HealthAssist case study URL | `projects.html`, `index.html`, `cv.html`, `projects/job-card-system.html` | `href="#"` on HealthAssist links |
| Past Questions Hub case study URL | `projects.html`, `index.html`, `cv.html` | `href="#"` on Past Questions Hub links |
| Intern tracking system case study URL | `projects.html` | `href="#"` on that card |
| Database design ERD case study URL | `projects.html` | `href="#"` on that card |
| Personal website case study URL | `projects.html` | `href="#"` on that card |

---

## Blog

| Placeholder | File | Element |
|---|---|---|
| `[DATE PLACEHOLDER]` (Arch Linux post) | `blog.html`, `blog/arch-linux-ventoy.html` | `<span class="text-muted">` date elements |
| `[DATE PLACEHOLDER]` (Databases post) | `blog.html`, `blog/arch-linux-ventoy.html` | date in Databases post card |
| `[DATE PLACEHOLDER]` (Java post) | `blog.html`, `blog/arch-linux-ventoy.html` | date in Java post card |
| Intro paragraph | `blog/arch-linux-ventoy.html` | `<p class="lead">` |
| Article section — Introduction | `blog/arch-linux-ventoy.html` | `<p>` under `#intro` h2 |
| Article section — Preparing the USB | `blog/arch-linux-ventoy.html` | `<p>` and `<li>` items under `#prepare` h2 |
| Article section — Booting the installer | `blog/arch-linux-ventoy.html` | `<p>` under `#boot` h2 |
| Article section — Running the installation | `blog/arch-linux-ventoy.html` | `<p>` and `<li>` items under `#install` h2 |
| Article section — Tips and gotchas | `blog/arch-linux-ventoy.html` | `<p>` and `<li>` items under `#tips` h2 |
| Post 4 topic, title, summary | `blog.html` | 4th post card (currently hidden) |
| Post 5 topic, title, summary | `blog.html` | 5th post card (currently hidden) |
| Related post 1 date | `blog/arch-linux-ventoy.html` | date in first "Keep reading" card |
| Related post 2 date | `blog/arch-linux-ventoy.html` | date in second "Keep reading" card |

---

## Study tools

| Placeholder | File | Element |
|---|---|---|
| `[PLACEHOLDER COURSE]` | `study-tools.html` | `<h3>` in the 6th quiz card |
| `[PLACEHOLDER DESCRIPTION]` | `study-tools.html` | `<p>` in the 6th quiz card |
| Quiz page URLs | `study-tools.html` | All 6 "Start quiz" button `href="#"` attributes — replace when quiz pages are built |

---

## Formspree

| Placeholder | File | Element |
|---|---|---|
| `[FORMSPREE_ID]` | `contact.html` | `<form action="https://formspree.io/f/[FORMSPREE_ID]">` |

**⛔ This is a launch blocker — see the BLOCKING section above.**

**To set up Formspree:**
1. Go to https://formspree.io and create a free account.
2. Create a new form and copy the form ID (looks like `xyzabcde`).
3. Replace `[FORMSPREE_ID]` in `contact.html` with that ID.

---

## Uses page

| Placeholder | File | Element |
|---|---|---|
| `[PHONE]` | `uses.html` | `<li>` → `<strong>[PHONE]</strong>` in Hardware card |
| `[YOUR EDITOR]` | `uses.html` | `<li>` → `<strong>[YOUR EDITOR]</strong>` in Development card |

---

## PDF CV

| Placeholder | File | Notes |
|---|---|---|
| `assets/cv/Hysterical-CV.pdf` | `index.html`, `cv.html` | The PDF file does not exist yet. Create it and place it at `assets/cv/Hysterical-CV.pdf`. The download button on `cv.html` and the hero button on `index.html` link here. |
