# Build Summary — obiriisaac116-oss Personal Website

---

## 1. Files Created

| File | Description |
|---|---|
| `index.html` | Home page — hero, project highlights, quote cards, tech stack, blog preview, download CV button |
| `about.html` | About page — intro, story paragraphs, "right now" cards, problem/solution cards, people cards, social links |
| `projects.html` | Projects listing — six project cards with pills, links to case study pages |
| `projects/job-card-system.html` | Full case study page for the Job Card System project |
| `cv.html` | Online CV — education, experience, skills, downloadable PDF button |
| `blog.html` | Blog index — post cards with category filter and "Load more" functionality |
| `blog/arch-linux-ventoy.html` | Full blog post: installing Arch Linux via Ventoy |
| `study-tools.html` | Study Tools page — six quiz cards linking to quiz pages |
| `uses.html` | Uses page — hardware, development environment, and software cards |
| `contact.html` | Contact page — Formspree form, email/phone cards, social links |
| `404.html` | Custom 404 error page |
| `assets/css/styles.css` | Site-wide stylesheet — custom properties, layout, components, dark mode, responsive breakpoints |
| `assets/js/main.js` | Site-wide JavaScript — mobile menu, theme toggle, blog filter, scroll-to-top, intersection observer animations |
| `assets/cv/.gitkeep` | Placeholder keeping the `assets/cv/` directory tracked in git until the PDF is added |
| `assets/img/.gitkeep` | Placeholder keeping the `assets/img/` directory tracked in git until images are added |
| `robots.txt` | Search engine crawl rules — allows all bots |
| `sitemap.xml` | XML sitemap listing all pages for search engines |
| `.vscode/launch.json` | VS Code Live Server launch config for local development |
| `TODO.md` | Complete catalogue of every placeholder that must be filled in before launch |

---

## 2. How to Go Live

### Push to GitHub

```bash
# From the project root (/home/hysterical/Desktop/CV)

git init                              # skip if already a repo
git remote add origin https://github.com/obiriisaac116-oss/obiriisaac116-oss.github.io.git
git add .
git commit -m "feat: initial site build"
git branch -M main
git push -u origin main
```

> The repository name **must** be `obiriisaac116-oss.github.io` for GitHub Pages to serve it at `https://obiriisaac116-oss.github.io/`.

### Enable GitHub Pages

1. Open the repository on GitHub → **Settings** → **Pages** (left sidebar).
2. Under **Source**, choose **Deploy from a branch**.
3. Select branch **`main`** and folder **`/ (root)`**.
4. Click **Save**.
5. GitHub will build and publish the site within ~2 minutes. The URL `https://obiriisaac116-oss.github.io/` will go live once the action completes (check the **Actions** tab for progress).

---

## 3. Manual Steps Before Launch

Complete these in order before your first push (or push again after completing them).

### ⛔ Blocking — site broken without these

1. **Formspree ID** (`contact.html`)
   - Go to [formspree.io](https://formspree.io), create a free account, and create a new form.
   - Copy the 8-character form ID (e.g. `xyzabcde`).
   - In `contact.html`, replace `[FORMSPREE_ID]` in `<form action="https://formspree.io/f/[FORMSPREE_ID]">` with the real ID.
   - Without this, every contact form submission will fail.

2. **CV PDF** (`assets/cv/Hysterical-CV.pdf`)
   - Export or create your CV as a PDF.
   - Save it to `assets/cv/Hysterical-CV.pdf` (exact name matters).
   - The Download CV button on both `index.html` and `cv.html` will 404 until this file exists.

3. **OG image** (`assets/img/og-image.png`)
   - Create a 1200×630 px banner or screenshot of the site.
   - Save it as `assets/img/og-image.png`.
   - All 11 pages reference this for social share previews; they will show no image until it exists.

4. **All remaining placeholders** — see `TODO.md` for the complete list. The main groups are:
   - Personal details: `[YOUR EMAIL]`, `[YOUR NUMBER]`, `[PHONE]`, `[TIMEFRAME]`, `[LINKEDIN_URL]`, Instagram/YouTube/WhatsApp/X handles — in `contact.html`, `cv.html`, `about.html`, `uses.html`, and every page footer.
   - CV / academic: `[PROGRAMME]`, `[YEARS]`, `[COMPANY]`, CV summary, languages, certifications — in `cv.html`.
   - About page: intro sentence, story paragraphs, "Right now" exploring card, problem/solution cards (cards 2 and 3), people cards (all four) — in `about.html`.
   - Home page: three quote cards (quotes + names) — in `index.html`.
   - Job Card System case study: problem paragraphs, solution paragraphs, lessons learned, `[YOUR ROLE]`, `[TOOLS]`, live demo URL, source code URL — in `projects/job-card-system.html`.
   - Blog: dates on all three published posts, all article body content in `blog/arch-linux-ventoy.html`, the 4th and 5th hidden post cards (fill in content or remove them before the "Load more" button reveals them) — in `blog.html` and `blog/arch-linux-ventoy.html`.
   - Study Tools: 6th quiz card title and description, all six "Start quiz" `href="#"` links — in `study-tools.html`.
   - Uses page: `[PHONE]` (phone model) and `[YOUR EDITOR]` — in `uses.html`.
   - Project link URLs: HealthAssist, Past Questions Hub, Intern Tracking System, Database Design ERD, Personal Website case study links are all `href="#"` — replace with real URLs in `projects.html`, `index.html`, and `cv.html`.

5. **Commit and push**
   ```bash
   git add .
   git commit -m "feat: fill in all placeholders and add PDF"
   git push
   ```

---

## 4. Remaining Review Findings

The review (`review.json`) returned verdict **CHANGES_REQUESTED** with the following open items:

### Blocking (must fix before launch)

| # | File | Issue |
|---|---|---|
| 1 | `contact.html` | Formspree form action is still a literal `[FORMSPREE_ID]` placeholder. See §3 above. |
| 2 | `assets/cv/Hysterical-CV.pdf` | File does not exist. Download buttons on `index.html` and `cv.html` will 404. See §3 above. |
| 3 | Multiple pages | Dozens of `[PLACEHOLDER]` strings render as visible literal text. Full list in `TODO.md`. See §3 above. |
| 4 | `blog.html` | 4th and 5th hidden post cards contain placeholder topic/title/body text. The "Load more" button in `main.js` reveals all hidden cards, exposing this content to visitors. Fill in the content or remove the cards before launch. |

### Minor (fix when convenient)

| # | File | Issue |
|---|---|---|
| 5 | `assets/img/og-image.png` | File does not exist — social share previews will show no image. See §3 above. |
| 6 | `assets/css/styles.css` | Build spec lists `.tag` as a required component class; no `.tag` rule exists. No HTML currently uses `.tag` so there is no visible impact. |
| 7 | `assets/css/styles.css` | Build spec lists `.nav-overlay` as a required class name; the mobile overlay actually uses `.mobile-menu` and `.mobile-menu.open`. The overlay works correctly — the class name just differs from the spec. |
| 8 | All root-level HTML files | Asset paths are relative (`assets/css/styles.css`) rather than root-relative (`/assets/css/styles.css`). This is correct for deployment at the domain root (`https://obiriisaac116-oss.github.io/`) but will break if the site is ever served under a path prefix. Confirm no path prefix is used. |
| 9 | `contact.html`, `cv.html` | Email and phone contact cards display `[YOUR EMAIL]` and `[YOUR NUMBER]` as visible link text — particularly prominent since these are the primary contact surfaces. Covered by finding 3; called out here because they are the first thing a visitor sees. |
