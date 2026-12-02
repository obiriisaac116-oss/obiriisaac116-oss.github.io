# Hysterical’s Personal Website: Build Prompt and Design Spec

Prepared for Hysterical · December 2026

## How to use this document

- Paste this whole document into your AI coding tool (Claude Code works well) as your first message.
- The AI builds the site in small steps and waits for you after each one.
- The visual design lives on the design canvas: https://claude.ai/artifact/4xbu4moM8VHtXd9yS5A7dY. Use it to compare the result. AI tools usually cannot open it, so everything they need is written below.

## The prompt

You are a senior front-end developer helping a university student build a personal website. Build the complete site described in this document.

Rules:

1. Static site: plain HTML, CSS and vanilla JavaScript. No frameworks, no build step, no npm packages.
2. Host on GitHub Pages. The GitHub username is obiriisaac116-oss, so the repository is named obiriisaac116-oss.github.io and the live address is https://obiriisaac116-oss.github.io.
3. I work on Arch Linux (KDE Plasma) in the terminal. Give exact commands one at a time and say what each one does.
4. Work through the build steps at the end of this document. Finish one step completely, tell me how to check it, then wait for me to say “next”.
5. Explain every new idea with a simple everyday analogy first, then show the code. One concept at a time.
6. Every step must work with no errors or warnings left behind. If something breaks, fix it fully before moving on.
7. Follow the design spec exactly: colours, fonts, spacing and wording. Keep every \[PLACEHOLDER\] visible on the page and list all of them in a file called TODO.md so I can fill them in later.
8. Quality: semantic HTML, a label on every input, touch targets at least 44px, visible keyboard focus, AA colour contrast, and a layout that works from 360px to 1440px wide.

## Folder structure

```
index.html
about.html
projects.html
projects/job-card-system.html   (template for every project page)
study-tools.html
blog.html
blog/arch-linux-ventoy.html     (template for every post)
uses.html
cv.html
contact.html
404.html
TODO.md
assets/css/styles.css
assets/js/main.js
assets/img/
assets/cv/Hysterical-CV.pdf
```

## Design system

Feel: clean, friendly, professional, with a teal accent. The brand name is “Hysterical”.

**Fonts:** Space Grotesk (weights 500 and 700) for headings and the logo. Inter (weights 400 and 500) for everything else. Load both from Google Fonts with sans-serif fallbacks.

**Layout:** content width up to 1120px. Side padding 24px (20px on phones). Space between sections 72px (48px on phones).

**Shapes:** cards have a 16px radius and a 1px border. Large panels have a 20 to 24px radius. Buttons have a 10px radius. Pills and chips are fully rounded.

**Type sizes:** h1 56px (38px on phones) with line height 1.05. h2 36px (28px). h3 20 to 22px. Body 17 to 19px. Small text 13 to 15px.

### Colours, light mode

- Page background #F7F8F5
- Card surface #FFFFFF
- Border #DDE3DF
- Main text #14201F
- Soft text #33413F
- Muted text #4A5654
- Accent for buttons and links #0F6E56 (hover #0A4F3E)
- Dark call-to-action block #14201F with white text
- Thumbnail tints: teal #E1F5EE, purple #EEEDFE, amber #FAEEDA, coral #FAECE7, blue #E6F1FB, gray #F1EFE8

### Colours, dark mode

- Page background #0F1614
- Card surface #18221F
- Border #2B3835
- Main text #E8EFEC
- Soft text #C9D3D0
- Muted text #A9B8B4
- Links and small accents #5DCAA5 (hover #9FE1CB). Buttons keep #0F6E56 with white text.
- Call-to-action block #22302C. Its button stays white with dark text.
- Tints: teal #12352C, purple #26244A, amber #3A2A10, coral #3B1F17, gray #2A2926

Use CSS variables for every colour. Dark mode starts from the visitor’s system setting (prefers-color-scheme) and a toggle button overrides it. Save the choice in localStorage and apply it before the page paints so there is no flash.

### Reusable components

- **Primary button:** teal background, white text, 14px by 26px padding, weight 500.
- **Secondary button:** transparent, 1.5px border in the text colour.
- **Pill tag:** small rounded label with the gray tint.
- **Filter chips:** a row of buttons. The active chip is filled with the text colour. The others have a light border.
- **Card:** surface colour, 1px border, 16px radius.
- **Thumbnail:** a tinted panel with simple CSS shapes, such as bars, boxes or dots. No image files needed.
- **Call-to-action block:** the dark rounded block with a heading, one line of text and a white button.
- **Quote card:** a quote, a circle with an initial, a name and a role.
- **Footer:** a top border, “© 2026 Hysterical” on the left, GitHub, LinkedIn and Contact links on the right.

## Navbar

- Left: the logo “Hysterical”. Right: About, Projects, Study tools, Blog, Uses, CV, Contact, then a green pill badge reading “Open to internships”, then a “Light mode” or “Dark mode” toggle button.
- The current page link is bold with a 2px teal underline.
- Under 760px wide, collapse the links into a “Menu” button. It opens a full-screen list of large links (Space Grotesk 24px bold, divider lines between them), with the badge and the theme toggle at the bottom, and a “Close” button at the top.

## Pages

### Home

1. **Hero.** A pill reading “Takoradi, Ghana · TTU”. Heading: “Hi, I’m Hysterical. I build useful software.” Paragraph: “Student at Takoradi Technical University. I design and build web apps that solve real problems, from a symptom checker to a repair booking system.” Buttons: “View projects” and “Download CV”. On the right, a profile card with a teal circle holding the letter H, the name, “Student developer”, and chips for Java, Linux, Git and Web apps.
2. **Featured projects.** Heading plus an “All projects →” link. Three cards: Job card system (a digital repair booking system with an approval workflow and email notifications), HealthAssist (a symptom-checker web app that guides users through simple health questions), Past questions hub (a website where students upload and share past exam questions). Each has a thumbnail and a “View case study →” link.
3. **Latest posts.** Three cards with thumbnails: “Installing Arch Linux with a Ventoy USB” (Linux), “Drawing an ERD in Crow’s Foot notation” (Databases), “Learning Java one concept at a time” (Java).
4. **What people say.** Three quote cards for a lecturer, a supervisor and a classmate. All placeholders.
5. **Call to action.** “Let’s build something useful.” with the line “Have an idea, a project or an opportunity? I’d like to hear about it.” and an “Email me” button.

### Projects

Header: “Things I’ve built”, with a short intro. Filter chips: All, Web apps, Systems, Coursework. A grid of six cards, each with a thumbnail, title, description, two tags and a “View case study →” link: Job card system, HealthAssist, Past questions hub, Intern tracking system (tracks internship personnel and how many times each has interned), Database design: ERD (a Crow’s Foot ERD with entities and business rules drawn in draw.io), Personal website. End with a dark block: “Have a project in mind?” and a “Get in touch” button.

### Single project page (template)

Back link “← All projects”, title, one-line summary, a large hero panel with a simple browser-window drawing, then the story in a column up to 720px wide: The problem, The solution, How it works (three small cards: Book, Approve, Notify), What I learned. A details card sits beside it with Type, Year, Role, Built with (tags) and two buttons, “View live demo” and “View code”. At the bottom, a “Next project” link card. Use the Job card system as the first example.

### About

This page is personal. It is not a CV, so it has no timeline.

1. Intro with a large portrait square (the letter H until a photo is added) and buttons “View my CV” and “Get in touch”.
2. **My story.** Two placeholder paragraphs.
3. **What I care about.** Three cards: Solve real problems, Keep it simple, Keep learning.
4. **Right now.** One row: Learning (Java and database design), Building (this personal website), Exploring (placeholder).
5. **Problems I’ve run into.** Three cards, each with “The challenge” and “What I did”. The first is filled in: Wi-Fi did not work during the Arch Linux install, so I connected through my phone’s hotspot and carried on. The other two are placeholders.
6. **People who helped me grow.** Four cards (lecturer, supervisor, classmate, family) with a circle initial, \[NAME\], role and a placeholder line.
7. **Find me online.** Link cards for GitHub (@obiriisaac116-oss), LinkedIn, X, Instagram, YouTube and WhatsApp.

### Study tools

Header: “Quizzes to help you pass”. A search box that filters the cards live as you type. Cards for DPTM 105 Principles of Management, UGRC 150 Critical Thinking and Practical Reasoning, GEOD 212 Geomorphology, BITD 335 Database Design, Java Programming, and one placeholder card. Each card says “Interactive multiple-choice quiz with instant marking.” and has a “Start quiz” button that links to the quiz’s own HTML file. Below the cards, three feature items (Instant marking, Works on your phone, Free for students) and a dark block “Need a quiz for your course?” with a “Request a quiz” button that goes to the Contact page.

### Blog

Header: “What I’m learning”. Filter chips: All, Linux, Databases, Java, Tools. One wide featured post (thumbnail on the left, text on the right), then a grid of five post cards, then a “Load more posts” button. Each card shows a thumbnail, topic, date, title, a short summary and “Read post →”.

### Single blog post (template)

Back link “← All posts”, topic and date, title, summary, a large cover panel, then the article in a column up to 720px wide with h2 headings, lists, a dark code block with a “Copy” button, and a tinted tip box. Beside it, an “On this page” contents box with links to the headings. Under the article: a share row (Copy link, WhatsApp, X), an author box (“Written by Hysterical”) and a “Keep reading” row with two related posts. Use “Installing Arch Linux with a Ventoy USB” as the example, including this code block:

```
iwctl
station wlan0 scan
station wlan0 connect "YOUR-HOTSPOT"
```

### Uses

Header: “What I work with”. Four cards: Hardware (HP EliteBook 745 G6, \[PHONE\]), Operating system (Arch Linux, KDE Plasma), Development (Git and GitHub, the terminal, \[YOUR EDITOR\]), Diagrams and tools (draw.io, Ventoy, Flatpak). Each item has a name and a one-line description. End with a dark block “Questions about my setup?” and an “Ask me” button.

### CV

Header with “Download PDF” (links to assets/cv/Hysterical-CV.pdf) and “Print” (opens the print dialog; add a print stylesheet that hides the navbar and footer). Below it, a white sheet in two columns. Left: name and title, Summary, Education (Takoradi Technical University, \[PROGRAMME\], \[YEARS\], with coursework in Java programming, database design, principles of management and critical thinking), Experience (Industrial attachment, technical department, 2026, building internal tools including the job card system), and Selected projects with links. Right: Contact (email, phone, Takoradi, Ghana, GitHub), Skills (Java, Web apps, Databases, Linux, Git and GitHub), Languages, Certifications, References (“Available on request.”).

### Contact

Header: “Let’s talk”. A form card with topic chips (Project, Internship, Collaboration, Just saying hi), Name, Email, Message and a “Send message” button, followed by the line “I usually reply within \[TIMEFRAME\].” Beside it, cards for Email, WhatsApp and Location (Takoradi, Ghana), and a small “Find me online” card with the social links. The form must send for real. Use Formspree (free) and show a clear success or error message under the button.

### 404

A row of three coloured bars, a large “404”, the heading “This page doesn’t exist”, the line “The link may be broken, or the page may have moved. Let’s get you back on track.”, buttons “Back to home” and “See my projects”, and a row of quick links.

## Behaviour in JavaScript

- Theme toggle with saved choice and no flash.
- Mobile menu open and close, closing on Escape and on link tap.
- Filter chips on Projects and Blog. Live search on Study tools.
- Copy buttons for code blocks and “Copy link”.
- “Load more posts” reveals the next batch.
- The current year in the footer fills in automatically.
- Highlight the current page in the navbar.

## SEO and performance

- A unique title and meta description on every page, Open Graph tags, a favicon, sitemap.xml and robots.txt.
- No large images. Lazy-load any image below the fold. Keep the whole site light.
- Add an alt attribute to every image.

## Placeholders to keep visible

&#91;YOUR EMAIL\], \[YOUR NUMBER\], \[PROGRAMME\], \[YEARS\], \[YOUR ROLE\], \[TOOLS\], \[YOUR EDITOR\], \[PHONE\], \[TIMEFRAME\], \[NAME\] and the quote or story text on Home and About, social handles for LinkedIn, X, Instagram and YouTube, and the article body text in blog posts. Add them all to TODO.md with the file and place where each one appears.

## Build steps

1. Create the repository obiriisaac116-oss.github.io locally, add the folder structure, and write the base styles (variables, fonts, layout, buttons, cards).
2. Build the navbar and footer as reusable markup, including the mobile menu and the dark mode toggle.
3. Build Home.
4. Build Projects and the single project template.
5. Build About.
6. Build Study tools.
7. Build Blog and the single post template.
8. Build Uses and CV, including the print stylesheet.
9. Build Contact and connect the form to Formspree.
10. Build the 404 page.
11. Check every page on a phone width (360px), a tablet and a laptop, in both light and dark mode. Fix everything you find.
12. Add SEO tags, sitemap.xml and robots.txt.
13. Deploy: commit, push to the main branch, and turn on GitHub Pages in the repository settings (Pages, deploy from the main branch, root folder). Then confirm the live address works.

## Final checklist

- All eleven pages exist and every link works. Nothing points to a dead page.
- Light and dark mode both look right on every page, with no flash on load.
- The site is readable and comfortable on a 360px phone screen.
- The navbar highlights the right page, and the mobile menu opens and closes.
- All placeholders are visible and listed in TODO.md.
- There are no console errors and no broken fonts.
- The site is live at https://obiriisaac116-oss.github.io.
