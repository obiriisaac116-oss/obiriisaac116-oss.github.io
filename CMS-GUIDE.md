# CMS Guide — Managing your site content

This site uses [Decap CMS](https://decapcms.org/) as a browser-based admin panel. Every part of the site's content is managed from there — you should never need to edit HTML by hand.

## Logging in

1. Go to `https://your-site.netlify.app/admin` (or your custom domain's `/admin`).
2. Click "Login with Netlify Identity".
3. Use the email and password you set when you accepted the Netlify invite.

## How publishing works

When you click **Publish**, the CMS commits your content to GitHub. Netlify then runs `node build.js`, which injects the content into the HTML pages, and redeploys. Your change is live in roughly 30–60 seconds.

---

## Collections in the admin panel

### Blog Posts (`_posts/`)

- **Title**, **Date**, **Summary** — shown on the card and post page
- **Topic** — a dropdown: Linux, Data, Cloud, Tools. Also decides the thumbnail shape (terminal, bar chart, node diagram, line graph)
- **Thumbnail Tint** — colour of the card
- **Draft** — toggle on to keep a post out of the grids, homepage, sitemap and feed while you work on it. The draft still gets its own previewable page (noindexed) at `blog/<slug>.html` — see "What the build script does" below. Turn it off and publish again to make it live
- **Body** — Markdown. The preview pane shows the post styled with the real site CSS

### Projects (`_projects/`)

- **Title**, **Summary**, **Year**, **Tags** (shown as pills), **Featured** (shows on homepage)
- **Type** — dropdown: Data (bar chart thumbnail), Cloud (node diagram), Linux (terminal), Other (line graph)
- **Problem / Solution / How It Works / What I Learned** — sections of the project detail page
- **Live URL / Code URL** — buttons on the detail page

### Site Settings (`_data/settings.yml`)

Hero title/subtitle, your title, institution, email, phone, LinkedIn/GitHub URLs, reply timeframe, and the "Right now" lines (learning/building/exploring) on the About page.

### Pages (the "Pages" collection)

File-based editors for the rest of the site:

- **About** (`_data/about.yml`) — intro sentence, story paragraphs, "What I care about" cards, "Problems I've run into" cards, "People who helped me grow", and your social links
- **Testimonials** (`_data/testimonials.yml`) — the three quote cards on the homepage
- **Uses** (`_data/uses.yml`) — the four setup cards (Hardware, OS, Data stack, Cloud & infrastructure)
- **CV** (`_data/cv.yml`) — summary, education, experience entries, selected projects, languages, certifications
- **Social** (`_data/social.yml`) — shared social link list used by the About and Contact pages

---

## What the build script does

`node build.js` (run by Netlify on every deploy, or by you locally):

- **Settings** — injects values from `settings.yml` into every page
- **Projects grid** — regenerates the cards in `projects.html` and the featured section on `index.html`; generates a detail page per project
- **Blog grid** — regenerates the post cards and featured post in `blog.html`; generates a page per post
- **Drafts** — a post or project with `draft: true` still generates its own page at `blog/<slug>.html` / `projects/<slug>.html`, but with a `noindex` robots meta so search engines ignore it, and it never appears in the grids, the homepage, the sitemap, or the RSS feed. Save the draft, open the direct URL to preview it, and share that link with anyone before publishing. Turn the toggle off and publish to make it live everywhere.
- **Related posts** — every blog post's "Keep reading" section is filled with up to two other non-draft posts (same topic first, then most recent). It regenerates on every build.
- **Next project** — each project detail page links to the next project (alphabetical by slug), wrapping around to the first; with a single project it links back to the projects grid.
- **Orphan cleanup** — if you delete or rename a post/project in the CMS, the build deletes its old generated HTML page so you never ship stale pages.
- **Empty states** — if there are no published posts or projects yet, the grids and featured sections show a friendly "coming soon" line instead of nothing.
- **About / Testimonials / Uses / CV / Contact social** — injects the `_data/*.yml` content into their marker zones

All injections are idempotent — running the build twice changes nothing.

## Site features worth knowing

- **Blog search** — the search box above the post grid filters cards live, and combines with the topic chips (click a chip and type to narrow both ways).
- **`d` keyboard shortcut** — press `d` anywhere (not while typing in a field) to flip between light and dark theme.
- **WhatsApp prefill** — the WhatsApp links on the About and Contact pages open the chat with a ready-made greeting message, so visitors don't have to type one.

## Running the build locally

```bash
cd /home/hysterical/Desktop/CV
node build.js
```

No npm install needed — the script uses only Node.js built-ins.

## Media / images

Upload images through the **Media** section or image widgets. They're stored in `assets/img/uploads/` — reference them in Markdown as `/assets/img/uploads/your-image.png`.

## Troubleshooting

- If a page does not update, check that the injection comment markers (e.g. `<!-- POSTS-GRID-START -->`) are still present in the HTML file
- After editing HTML by hand, run `node build.js` locally and confirm the page still builds
- Netlify uses Node 18+, matching the `engines` field in `package.json`
