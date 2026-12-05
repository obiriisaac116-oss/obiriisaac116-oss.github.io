# CMS Guide — Managing your site content

This site uses [Decap CMS](https://decapcms.org/) (formerly Netlify CMS) as a browser-based admin panel. You can add blog posts, projects, and update site settings without touching code.

## Logging in

1. Go to `https://your-site.netlify.app/admin` (replace with your actual Netlify URL or custom domain).
2. Click "Login with Netlify Identity".
3. Use the email and password you set when you accepted the Netlify invite.

You will be redirected to `/admin/` after logging in from any page on the site.

---

## Adding a blog post

1. In the admin panel, click **Blog Posts** in the left sidebar.
2. Click **New Blog Posts**.
3. Fill in the fields:
   - **Title** — the post heading (e.g. "Setting up a home lab with Proxmox")
   - **Date** — publication date
   - **Topic** — category chip shown on the blog card (e.g. `Linux`, `Data`, `Cloud`)
   - **Summary** — one sentence shown under the title on the blog listing page
   - **Thumbnail Tint** — colour tint for the post card: `teal`, `purple`, `amber`, `coral`, `blue`, or `gray`
   - **Body** — full post content, written in Markdown
4. Click **Publish** (top right).

Decap CMS commits a Markdown file to `_posts/` in your GitHub repo. Netlify detects the commit and redeploys — your change is live in roughly 30 seconds.

> **Note:** The blog listing page (`blog.html`) currently shows hardcoded cards. After adding posts via the CMS, you will need to manually add matching cards to `blog.html`, or set up a build tool (like Eleventy or a simple Node script) to generate them automatically from the Markdown files. See the **Static site limitation** section below.

---

## Adding a project

1. Click **Projects** in the sidebar.
2. Click **New Projects**.
3. Fill in the fields:
   - **Title** — project name
   - **Summary** — one-line description for the project card
   - **Year** — year completed or started
   - **Type** — `Data`, `Cloud`, `Linux`, or `Other`
   - **Tags** — comma-separated tech tags shown on the card (e.g. Python, PostgreSQL, AWS)
   - **Thumbnail Tint** — card colour tint
   - **The Problem / The Solution / How It Works / What I Learned** — optional sections for the project detail page
   - **Live URL / Code URL** — links shown on the card
   - **Featured** — toggle on to include this project on the homepage
4. Click **Publish**.

Same caveat as blog posts: `projects.html` and `index.html` currently have hardcoded project cards.

---

## Updating site settings

1. Click **Site Settings** → **General Settings** in the sidebar.
2. Update any field:
   - **Hero Title / Hero Subtitle** — the headline and subtext on the homepage
   - **Your Title** — the subtitle shown on your profile card (e.g. "Data Analyst & Cloud Engineer")
   - **Your Institution** — your university or employer
   - **Your Email / Your Phone** — contact details
   - **LinkedIn URL / GitHub URL** — social links
   - **Reply Timeframe** — shown on the contact page (e.g. "within 24 hours")
   - **Currently Learning / Currently Building / Currently Exploring** — the three status lines shown on your about/uses page
3. Click **Publish**.

This writes updated values to `_data/settings.yml` in the repo.

> **Note:** The HTML pages do not automatically read from `_data/settings.yml` yet — that requires a build step. For now, settings.yml is a single source of truth you can copy values from when updating the HTML manually.

---

## Static site limitation

This site is currently **pure static HTML** — there is no build process that reads Markdown files and injects their content into HTML pages automatically.

What the CMS does right now:
- Provides a friendly UI to write and store content as Markdown files in `_posts/` and `_projects/`.
- Commits those files to GitHub on publish.
- Netlify redeploys on every commit (fast, since no build step runs).

What it does NOT do yet:
- Automatically generate blog post pages from `_posts/*.md`.
- Automatically populate the blog listing (`blog.html`) or projects listing (`projects.html`) from those files.

**Future step (when you are ready):** Add [Eleventy (11ty)](https://www.11ty.dev/) as a build tool. It reads your Markdown files and your HTML templates and generates the full site. The workflow then becomes: write in CMS → commit → Netlify runs `eleventy` → site regenerates with new content. This is a one-time setup step and does not require rewriting your HTML from scratch.

---

## Media / images

To upload images for a post or project:
1. Use the image widget inside a post/project field, or the **Media** section in the sidebar.
2. Images are stored in `assets/img/uploads/` in your repo.
3. Reference them in Markdown as `/assets/img/uploads/your-image.png`.

---

## How the build script works

When you save content in the admin panel, Netlify automatically runs `node build.js`. The script reads your markdown files from `_posts/` and `_projects/`, plus the settings from `_data/settings.yml`, and updates the HTML pages in-place. Changes are live within roughly 30 seconds of saving in the admin panel.

### What the script does

- **Settings injection** — reads `_data/settings.yml` and replaces placeholder text (like `[YOUR TITLE]`, `[YOUR EMAIL]`) in every HTML page with your actual values.
- **Projects grid** — reads every `.md` file in `_projects/` and regenerates the projects grid in `projects.html` and the featured projects section on `index.html`.
- **Blog grid** — reads every `.md` file in `_posts/` and regenerates the post grid and featured post section in `blog.html`.
- **Blog post pages** — generates a full HTML page at `blog/SLUG.html` for each post, using `blog/arch-linux-ventoy.html` as the template.
- **Project detail pages** — generates a full HTML page at `projects/SLUG.html` for each project, using `projects/job-card-system.html` as the template.

### Running the build locally

If you want to preview changes before pushing:

```bash
cd /home/hysterical/Desktop/CV
node build.js
```

No npm install needed — the script uses only Node.js built-ins.

### Troubleshooting

- If a page does not update, check that the injection comment markers (`<!-- PROJECTS-GRID-START -->` etc.) are still present in the HTML file.
- The script skips `.gitkeep` files and empty directories gracefully.
- Netlify uses Node 18+ by default, which matches the `engines` field in `package.json`.
