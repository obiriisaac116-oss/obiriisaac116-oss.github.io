'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

function readFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf8');
}

function writeFile(filePath, content) {
  fs.writeFileSync(filePath, content, 'utf8');
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  // Try YYYY-MM-DD
  const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const year = parseInt(m[1], 10);
    const month = parseInt(m[2], 10) - 1;
    const day = parseInt(m[3], 10);
    return `${day} ${months[month]} ${year}`;
  }
  return String(dateStr);
}

function injectZone(html, startMarker, endMarker, innerContent) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker);
  if (start === -1 || end === -1) return html;
  return (
    html.slice(0, start) +
    startMarker + '\n' +
    innerContent + '\n' +
    endMarker +
    html.slice(end + endMarker.length)
  );
}

// ---------------------------------------------------------------------------
// Step A — Parse settings.yml
// ---------------------------------------------------------------------------

function parseSettingsYml(text) {
  const settings = {};
  const lines = text.split('\n');
  let currentKey = null;
  let currentList = null;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    // Skip blank lines and comments
    if (!trimmed || trimmed.startsWith('#')) continue;

    // Continuation of a multi-line value: indented line that is not a
    // "key: value" pair and not a list item. Decap wraps long strings this way.
    if (currentKey !== null && /^ {2,}/.test(raw) && !trimmed.startsWith('- ') && !/^[A-Za-z0-9_]+\s*:/.test(trimmed)) {
      if (typeof settings[currentKey] === 'string' && !Array.isArray(settings[currentKey])) {
        settings[currentKey] = (settings[currentKey] + ' ' + trimmed).replace(/\s+/g, ' ').trim();
      }
      continue;
    }

    // List item
    if (trimmed.startsWith('- ') && currentKey !== null) {
      const item = trimmed.slice(2).trim().replace(/^["']|["']$/g, '');
      if (!currentList) {
        currentList = [];
        settings[currentKey] = currentList;
      }
      currentList.push(item);
      continue;
    }

    // Key: value
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const rest = trimmed.slice(colonIdx + 1).trim();

    currentKey = key;
    currentList = null;

    if (rest === '') {
      // Value on following lines (list)
      settings[key] = '';
    } else if (rest === 'true') {
      settings[key] = true;
    } else if (rest === 'false') {
      settings[key] = false;
    } else {
      // Strip surrounding quotes
      settings[key] = rest.replace(/^["']|["']$/g, '');
    }
  }

  return settings;
}

// Parse a YAML subset with one extra nesting level (lists of maps whose
// fields may themselves hold lists of maps, e.g. uses.yml categories).
// Supported shapes:
//   key: value                    (scalar, quotes stripped, true/false)
//   key:\n  - item                (flat string list)
//   key:\n  - field: value\n    field: value   (list of maps)
//   key:\n  - field:\n      - sub: v        (list of maps with nested list)
// Multi-line folded scalars (indented non-key continuation lines) are
// joined onto the previous scalar, like parseSettingsYml.
function parseStructuredYml(text) {
  const items = [];
  for (const raw of text.split('\n')) {
    const line = raw.replace(/\r$/, '');
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    items.push({ indent: line.match(/^ */)[0].length, text: trimmed });
  }

  let i = 0;

  function scalar(rest) {
    if (rest === 'true') return true;
    if (rest === 'false') return false;
    return rest.replace(/^["']|["']$/g, '');
  }

  function isKeyLine(t) {
    return /^[A-Za-z0-9_]+\s*:(\s|$)/.test(t);
  }

  function parseMap(indent) {
    const obj = {};
    while (i < items.length && items[i].indent === indent) {
      const t = items[i].text;
      if (!isKeyLine(t)) break;
      const colon = t.indexOf(':');
      const key = t.slice(0, colon).trim();
      const rest = t.slice(colon + 1).trim();
      i++;

      if (rest !== '') {
        obj[key] = scalar(rest);
        // Folded continuation: more indented lines that are not keys or list items
        while (i < items.length && items[i].indent > indent
               && !items[i].text.startsWith('- ') && !isKeyLine(items[i].text)) {
          obj[key] = String(obj[key] + ' ' + items[i].text).replace(/\s+/g, ' ').trim();
          i++;
        }
      } else {
        const next = items[i];
        if (next && next.indent > indent && next.text.startsWith('- ')) {
          obj[key] = parseList(next.indent);
        } else if (next && next.indent > indent && isKeyLine(next.text)) {
          obj[key] = parseMap(next.indent);
        } else {
          obj[key] = '';
        }
      }
    }
    return obj;
  }

  function parseList(indent) {
    const arr = [];
    while (i < items.length && items[i].indent === indent && items[i].text.startsWith('- ')) {
      const rest = items[i].text.slice(2).trim();
      if (isKeyLine(rest)) {
        // Map item: first field is inline; treat it as a field line at
        // the indent continuation fields use (item indent + 2).
        items[i] = { indent: indent + 2, text: rest };
        arr.push(parseMap(indent + 2));
      } else {
        arr.push(scalar(rest));
        i++;
      }
    }
    return arr;
  }

  return parseMap(0);
}

// Inject a setting so it can be re-injected on every build.
// Values are wrapped in HTML comment markers, e.g. <!--S:your_title-->...<!--/S:your_title-->
// On the first build the visible placeholder form is replaced; on later
// builds the marker pair is matched, so changed settings always propagate.
function injectSetting(html, key, placeholder, value) {
  if (value === undefined || value === null) return html;
  const open = `<!--S:${key}-->`;
  const close = `<!--/S:${key}-->`;
  const re = new RegExp(open.replace(/[:/]/g, '\\$&') + '[\\s\\S]*?' + close.replace(/[:/]/g, '\\$&'), 'g');
  const wrapped = open + value + close;
  if (re.test(html)) {
    return html.replace(re, wrapped);
  }
  if (html.includes(placeholder)) {
    return html.split(placeholder).join(wrapped);
  }
  return html;
}

function applySettings(html, settings) {
  html = injectSetting(html, 'your_title', '[YOUR TITLE]', settings.your_title || '');
  html = injectSetting(html, 'your_institution', '[YOUR INSTITUTION]', settings.your_institution || '');
  html = injectSetting(html, 'your_email', '[YOUR EMAIL]', settings.your_email || '');
  html = injectSetting(html, 'your_phone', '[YOUR NUMBER]', settings.your_phone || '');
  html = injectSetting(html, 'currently_learning', '[WHAT YOU\'RE LEARNING]', settings.currently_learning || '');
  html = injectSetting(html, 'currently_building', '[WHAT YOU\'RE BUILDING]', settings.currently_building || '');
  html = injectSetting(html, 'currently_exploring', '[WHAT YOU\'RE EXPLORING]', settings.currently_exploring || '');
  html = injectSetting(html, 'timeframe', '[TIMEFRAME]', settings.timeframe || '');
  html = injectSetting(html, 'hero_title', 'Hi, I\'m Hysterical.<br>I work with data, cloud, and Linux.', settings.hero_title || '');
  html = injectSetting(html, 'hero_subtitle', 'Data analyst, cloud engineer, and Linux administrator. I turn raw data into decisions, build infrastructure that scales, and keep systems running.', settings.hero_subtitle || '');

  // LinkedIn link — also idempotent via markers
  const li = settings.linkedin_url;
  if (li && li !== '#') {
    // Unwrap any existing markers, then rebuild the anchor from scratch so
    // attributes never stack up across builds.
    html = html.replace(/<!--S:linkedin_url-->([\s\S]*?)<!--\/S:linkedin_url-->/g, '$1');
    html = html.replace(/<a href="[^"]*"[^>]*>\s*LinkedIn\s*<\/a>/g,
      `<!--S:linkedin_url--><a href="${li}" target="_blank" rel="noopener">LinkedIn</a><!--/S:linkedin_url-->`);
  }

  return html;
}

function runStepA() {
  const settingsPath = path.join(ROOT, '_data', 'settings.yml');
  const settingsText = readFile(settingsPath);
  if (!settingsText) {
    console.log('[Step A] settings.yml not found, skipping settings injection.');
    return;
  }

  const settings = parseSettingsYml(settingsText);
  console.log('[Step A] Parsed settings:', JSON.stringify(settings, null, 2));

  const htmlFiles = [
    path.join(ROOT, 'index.html'),
    path.join(ROOT, 'about.html'),
    path.join(ROOT, 'projects.html'),
    path.join(ROOT, 'blog.html'),
    path.join(ROOT, 'uses.html'),
    path.join(ROOT, 'cv.html'),
    path.join(ROOT, 'contact.html'),
    path.join(ROOT, '404.html'),
    path.join(ROOT, 'projects', 'job-card-system.html'),
    path.join(ROOT, 'blog', 'arch-linux-ventoy.html'),
  ];

  for (const filePath of htmlFiles) {
    let html = readFile(filePath);
    if (!html) {
      console.log(`[Step A] Skipping (not found): ${filePath}`);
      continue;
    }
    const updated = applySettings(html, settings);
    if (updated !== html) {
      writeFile(filePath, updated);
      console.log(`[Step A] Updated: ${path.relative(ROOT, filePath)}`);
    }
  }
}

// ---------------------------------------------------------------------------
// Frontmatter parser (used in Steps B, C, D, E)
// ---------------------------------------------------------------------------

function parseFrontmatter(text) {
  const lines = text.split('\n');
  if (lines[0].trim() !== '---') return null;

  const data = {};
  let i = 1;
  let currentKey = null;
  let currentList = null;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();
    i++;

    if (trimmed === '---') break;
    if (!trimmed || trimmed.startsWith('#')) continue;

    // List item
    if (trimmed.startsWith('- ') && currentKey !== null) {
      const item = trimmed.slice(2).trim().replace(/^["']|["']$/g, '');
      if (!currentList) {
        currentList = [];
        data[currentKey] = currentList;
      }
      currentList.push(item);
      continue;
    }

    // Key: value
    const colonIdx = trimmed.indexOf(': ');
    if (colonIdx === -1) {
      // Could be "key:" with no value
      const colonOnly = trimmed.indexOf(':');
      if (colonOnly !== -1 && colonOnly === trimmed.length - 1) {
        currentKey = trimmed.slice(0, colonOnly).trim();
        currentList = null;
        data[currentKey] = '';
      }
      continue;
    }

    const key = trimmed.slice(0, colonIdx).trim();
    const rest = trimmed.slice(colonIdx + 2).trim();
    currentKey = key;
    currentList = null;

    if (rest === 'true') {
      data[key] = true;
    } else if (rest === 'false') {
      data[key] = false;
    } else if (rest.startsWith('[') && rest.endsWith(']')) {
      // Inline array
      data[key] = rest.slice(1, -1).split(',').map(s => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else {
      data[key] = rest.replace(/^["']|["']$/g, '');
    }
  }

  // Body is everything after the second ---
  // Find second --- in original text
  const firstDelim = text.indexOf('---');
  const secondDelim = text.indexOf('---', firstDelim + 3);
  const body = secondDelim !== -1 ? text.slice(secondDelim + 3).trim() : '';

  return { data, body };
}

function readMdFiles(dir) {
  if (!fs.existsSync(dir)) {
    console.log(`[Info] Directory not found, skipping: ${dir}`);
    return [];
  }
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.md') && f !== '.gitkeep');
  if (files.length === 0) {
    console.log(`[Info] No .md files in ${dir}, skipping.`);
    return [];
  }

  const results = [];
  for (const filename of files) {
    const filePath = path.join(dir, filename);
    const text = readFile(filePath);
    if (!text) continue;
    const parsed = parseFrontmatter(text);
    if (!parsed) {
      console.log(`[Info] No frontmatter in ${filename}, skipping.`);
      continue;
    }
    const slug = filename.replace(/\.md$/, '');
    const isDraft = parsed.data.draft === true || parsed.data.draft === 'true';
    if (isDraft) {
      console.log(`[Info] Draft detected: ${filename} (page generated, not listed)`);
    }
    results.push({ slug, filename, data: parsed.data, body: parsed.body, isDraft });
  }
  return results;
}

// Only the entries that should appear in grids, sitemap and feed.
// Draft pages still generate (runStepD/runStepE), but are never listed.
function nonDrafts(list) {
  return list.filter(p => !p.isDraft);
}

// ---------------------------------------------------------------------------
// Step B — Projects grid
// ---------------------------------------------------------------------------

// Map a project type / post topic to a thumbnail shape modifier.
function shapeFor(kind) {
  const k = String(kind || '').toLowerCase();
  if (k.includes('data')) return 'chart';
  if (k.includes('cloud')) return 'nodes';
  if (k.includes('linux')) return 'term';
  return 'graph';
}

// Inner markup for a thumb, given a shape. `pad` = leading spaces (default 4).
function thumbInner(shape, pad) {
  const p = ' '.repeat(typeof pad === 'number' ? pad : 4);
  if (shape === 'chart') {
    return `${p}<span class="bar"></span><span class="bar"></span><span class="bar"></span><span class="bar"></span>`;
  }
  if (shape === 'graph') {
    return `${p}<span class="shape-graph"></span>`;
  }
  if (shape === 'nodes') {
    return `${p}<span class="shape-nodes"><span class="node"></span><span class="node"></span><span class="node"></span></span>`;
  }
  return [
    `${p}<div class="shape-term">`,
    `${p}  <div class="term-dots"><span></span><span></span><span></span></div>`,
    `${p}  <div class="term-prompt">~ $ ▍</div>`,
    `${p}</div>`
  ].join('\n');
}

function buildProjectCard(project) {
  const d = project.data;
  const typeLower = (d.type || 'other').toLowerCase();
  const tint = d.thumbnail_tint || 'teal';
  const shape = shapeFor(d.type);
  const title = d.title || project.slug;
  const summary = d.summary || '';
  const tags = Array.isArray(d.tags) ? d.tags : [];
  const tagsHtml = tags.map(t => `<span class="pill">${t}</span>`).join('\n      ');

  return `<article class="card reveal" data-category="${typeLower}">
  <div class="thumb thumb--${tint} thumb--${shape}">
    ${thumbInner(shape)}
  </div>
  <div class="card__body">
    <h3>${title}</h3>
    <p>${summary}</p>
    <div class="chip-row" style="margin-top:8px;">
      ${tagsHtml}
    </div>
    <a href="projects/${project.slug}.html" class="link-arrow">View case study →</a>
  </div>
</article>`;
}

function runStepB() {
  const projectsDir = path.join(ROOT, '_projects');
  const projects = nonDrafts(readMdFiles(projectsDir));

  const projectsHtmlPath = path.join(ROOT, 'projects.html');
  const indexHtmlPath = path.join(ROOT, 'index.html');

  let projectsHtml = readFile(projectsHtmlPath);
  let indexHtml = readFile(indexHtmlPath);

  if (projects.length === 0) {
    console.log('[Step B] No projects found — injecting empty state.');
    const emptyState = '<p class="text-muted" style="text-align:center; grid-column:1/-1;">My first project case study is coming soon.</p>';
    if (projectsHtml) {
      projectsHtml = injectZone(projectsHtml, '<!-- PROJECTS-GRID-START -->', '<!-- PROJECTS-GRID-END -->', emptyState);
      writeFile(projectsHtmlPath, projectsHtml);
    }
    if (indexHtml) {
      indexHtml = injectZone(indexHtml, '<!-- FEATURED-PROJECTS-START -->', '<!-- FEATURED-PROJECTS-END -->', emptyState);
      writeFile(indexHtmlPath, indexHtml);
    }
    return;
  }

  const allCards = projects.map(buildProjectCard).join('\n');
  const featured = projects.filter(p => p.data.featured === true || p.data.featured === 'true').slice(0, 3);
  const featuredCards = featured.length > 0 ? featured.map(buildProjectCard).join('\n') : '<!-- no projects yet -->';

  if (projectsHtml) {
    projectsHtml = injectZone(projectsHtml, '<!-- PROJECTS-GRID-START -->', '<!-- PROJECTS-GRID-END -->', allCards);
    writeFile(projectsHtmlPath, projectsHtml);
    console.log(`[Step B] Wrote ${projects.length} project card(s) to projects.html`);
  }

  if (indexHtml) {
    indexHtml = injectZone(indexHtml, '<!-- FEATURED-PROJECTS-START -->', '<!-- FEATURED-PROJECTS-END -->', featuredCards);
    writeFile(indexHtmlPath, indexHtml);
    console.log(`[Step B] Wrote ${featured.length} featured project card(s) to index.html`);
  }
}

// ---------------------------------------------------------------------------
// Step C — Blog grid
// ---------------------------------------------------------------------------

function buildFeaturedPostCard(post) {
  const d = post.data;
  const topicLower = (d.topic || 'general').toLowerCase();
  const tint = d.thumbnail_tint || 'teal';
  const shape = shapeFor(d.topic);
  const title = d.title || post.slug;
  const summary = d.summary || '';
  const topic = d.topic || '';
  const dateFormatted = formatDate(d.date);

  return `<article class="card featured-post reveal" data-category="${topicLower}">
  <div class="thumb thumb--${tint} featured-post__thumb thumb--${shape}">
    ${thumbInner(shape)}
  </div>
  <div class="featured-post__text">
    <span class="pill">${topic}</span>
    <span class="text-muted">${dateFormatted}</span>
    <h2>${title}</h2>
    <p>${summary}</p>
    <a href="blog/${post.slug}.html" class="btn-primary" style="align-self:flex-start; margin-top:8px;">Read post</a>
  </div>
</article>`;
}

function buildPostGridCard(post) {
  const d = post.data;
  const topicLower = (d.topic || 'general').toLowerCase();
  const tint = d.thumbnail_tint || 'teal';
  const shape = shapeFor(d.topic);
  const title = d.title || post.slug;
  const summary = d.summary || '';
  const topic = d.topic || '';
  const dateFormatted = formatDate(d.date);

  return `<article class="card post-card reveal" data-category="${topicLower}">
  <div class="thumb thumb--${tint} thumb--${shape}">
    ${thumbInner(shape)}
  </div>
  <div class="post-card__body">
    <span class="pill">${topic}</span>
    <span class="text-muted">${dateFormatted}</span>
    <h3>${title}</h3>
    <p>${summary}</p>
    <a href="blog/${post.slug}.html" class="link-arrow">Read post →</a>
  </div>
</article>`;
}

function buildIndexPostCard(post) {
  const d = post.data;
  const tint = d.thumbnail_tint || 'teal';
  const shape = shapeFor(d.topic);
  const title = d.title || post.slug;
  const topic = d.topic || '';

  return `<article class="card post-card reveal">
  <div class="thumb thumb--${tint} thumb--${shape}">
    ${thumbInner(shape)}
  </div>
  <div class="post-card__body">
    <span class="pill">${topic}</span>
    <h3>${title}</h3>
    <a href="blog/${post.slug}.html" class="link-arrow">Read post →</a>
  </div>
</article>`;
}

// Set or refresh data-posts-count on the #postGrid element in blog.html.
function setPostGridCount(blogHtml, count) {
  if (new RegExp('id="postGrid"[^>]*data-posts-count="\\d+"').test(blogHtml)) {
    return blogHtml.replace(/(id="postGrid"[^>]*data-posts-count=")\d+(")/, `$1${count}$2`);
  }
  return blogHtml.replace('id="postGrid"', `id="postGrid" data-posts-count="${count}"`);
}

// Show or hide the load-more button depending on whether posts exist.
// Always rewrites the attribute so repeated builds never stack it.
function setLoadMoreVisibility(blogHtml, hasPosts) {
  const btnRe = /<button([^>]*id="loadMorePosts"[^>]*)>/;
  const m = blogHtml.match(btnRe);
  if (!m) return blogHtml;
  let attrs = m[1].replace(/\s+hidden\b/g, '');
  if (!hasPosts) attrs += ' hidden';
  return blogHtml.replace(btnRe, `<button${attrs}>`);
}

function runStepC() {
  const postsDir = path.join(ROOT, '_posts');
  const posts = nonDrafts(readMdFiles(postsDir));

  const blogHtmlPath = path.join(ROOT, 'blog.html');
  const indexHtmlPath = path.join(ROOT, 'index.html');

  let blogHtml = readFile(blogHtmlPath);
  let indexHtml = readFile(indexHtmlPath);

  if (posts.length === 0) {
    console.log('[Step C] No posts found — injecting empty state.');
    if (blogHtml) {
      blogHtml = injectZone(blogHtml, '<!-- FEATURED-POST-START -->', '<!-- FEATURED-POST-END -->', '<p class="text-muted" style="text-align:center; grid-column:1/-1;">No posts yet. The first one is on its way.</p>');
      blogHtml = injectZone(blogHtml, '<!-- POSTS-GRID-START -->', '<!-- POSTS-GRID-END -->', '<p class="text-muted" style="text-align:center; grid-column:1/-1;">No posts yet. The first one is on its way.</p>');
      blogHtml = setPostGridCount(blogHtml, 0);
      blogHtml = setLoadMoreVisibility(blogHtml, false);
      writeFile(blogHtmlPath, blogHtml);
    }
    if (indexHtml) {
      indexHtml = injectZone(indexHtml, '<!-- FEATURED-POST-START -->', '<!-- FEATURED-POST-END -->', 'My first post is coming soon — watch this space.');
      writeFile(indexHtmlPath, indexHtml);
    }
    return;
  }

  // Sort descending by date
  posts.sort((a, b) => {
    const da = String(a.data.date || '');
    const db = String(b.data.date || '');
    return db.localeCompare(da);
  });

  const featuredPost = posts[0];
  const featuredHtml = buildFeaturedPostCard(featuredPost);
  const gridHtml = posts.map(buildPostGridCard).join('\n');
  const indexPostCards = posts.slice(0, 3).map(buildIndexPostCard).join('\n');

  if (blogHtml) {
    blogHtml = injectZone(blogHtml, '<!-- FEATURED-POST-START -->', '<!-- FEATURED-POST-END -->', featuredHtml);
    blogHtml = injectZone(blogHtml, '<!-- POSTS-GRID-START -->', '<!-- POSTS-GRID-END -->', gridHtml);
    blogHtml = setPostGridCount(blogHtml, posts.length);
    blogHtml = setLoadMoreVisibility(blogHtml, true);
    writeFile(blogHtmlPath, blogHtml);
    console.log(`[Step C] Wrote ${posts.length} post card(s) to blog.html (data-posts-count=${posts.length})`);
  }

  if (indexHtml) {
    indexHtml = injectZone(indexHtml, '<!-- FEATURED-POST-START -->', '<!-- FEATURED-POST-END -->', indexPostCards);
    writeFile(indexHtmlPath, indexHtml);
    console.log(`[Step C] Wrote up to 3 latest post cards to index.html`);
  }
}

// ---------------------------------------------------------------------------
// Minimal Markdown → HTML converter
// ---------------------------------------------------------------------------

function markdownToHtml(md) {
  if (!md) return '';
  const lines = md.split('\n');
  const output = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim() || '';
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      const codeContent = escapeHtml(codeLines.join('\n'));
      output.push(`<div class="code-block"><div class="code-block__header"><span>${lang}</span></div><pre><code>${codeContent}</code></pre></div>`);
      continue;
    }

    // ATX headings
    const h2Match = line.match(/^## (.+)$/);
    if (h2Match) {
      const text = h2Match[1].trim();
      const id = slugify(text);
      output.push(`<h2 id="${id}">${inlineMarkdown(text)}</h2>`);
      i++;
      continue;
    }

    const h3Match = line.match(/^### (.+)$/);
    if (h3Match) {
      const text = h3Match[1].trim();
      const id = slugify(text);
      output.push(`<h3 id="${id}">${inlineMarkdown(text)}</h3>`);
      i++;
      continue;
    }

    const h1Match = line.match(/^# (.+)$/);
    if (h1Match) {
      const text = h1Match[1].trim();
      const id = slugify(text);
      output.push(`<h1 id="${id}">${inlineMarkdown(text)}</h1>`);
      i++;
      continue;
    }

    // Unordered list
    if (line.trim().match(/^[-*] /)) {
      const items = [];
      while (i < lines.length && lines[i].trim().match(/^[-*] /)) {
        items.push(`<li>${inlineMarkdown(lines[i].trim().slice(2).trim())}</li>`);
        i++;
      }
      output.push(`<ul>\n${items.join('\n')}\n</ul>`);
      continue;
    }

    // Blank line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Paragraph
    output.push(`<p>${inlineMarkdown(line.trim())}</p>`);
    i++;
  }

  return output.join('\n');
}

function inlineMarkdown(text) {
  // Bold **text**
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  // Italic *text* (not part of **)
  text = text.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>');
  // Inline code `code`
  text = text.replace(/`([^`]+)`/g, (_, code) => `<code>${escapeHtml(code)}</code>`);
  return text;
}

function generateToc(html) {
  const toc = [];
  const re = /<h2 id="([^"]+)">(.+?)<\/h2>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    // Strip any inner HTML tags from the text for the TOC label
    const text = m[2].replace(/<[^>]+>/g, '');
    toc.push(`<li><a href="#${m[1]}">${text}</a></li>`);
  }
  if (toc.length === 0) return '<ul></ul>';
  return `<ul>\n${toc.join('\n')}\n</ul>`;
}

// ---------------------------------------------------------------------------
// Step D — Generate blog post pages
// ---------------------------------------------------------------------------

// Build the 2 related posts for a Keep-reading zone: prefer same-topic
// non-draft posts, then top up with the most recent others.
function buildRelatedPosts(currentPost, posts) {
  const candidates = nonDrafts(posts)
    .filter(p => p.slug !== currentPost.slug)
    .sort((a, b) => String(b.data.date || '').localeCompare(String(a.data.date || '')));

  const topic = String(currentPost.data.topic || '').toLowerCase();
  const sameTopic = candidates.filter(
    p => String(p.data.topic || '').toLowerCase() === topic
  );
  const picked = sameTopic.slice(0, 2);
  if (picked.length < 2) {
    for (const c of candidates) {
      if (picked.length >= 2) break;
      if (!picked.includes(c)) picked.push(c);
    }
  }

  if (picked.length === 0) {
    return '<p class="text-muted">More posts coming soon.</p>';
  }

  return picked.map(post => {
    const d = post.data;
    const tint = d.thumbnail_tint || 'teal';
    const shape = shapeFor(d.topic);
    const title = d.title || post.slug;
    const topicPill = d.topic || '';
    return `<article class="card post-card reveal">
  <div class="thumb thumb--${tint} thumb--${shape}">
    ${thumbInner(shape)}
  </div>
  <div class="post-card__body">
    <span class="pill">${topicPill}</span>
    <h3>${title}</h3>
    <a href="${post.slug}.html" class="link-arrow">Read post →</a>
  </div>
</article>`;
  }).join('\n');
}

function runStepD() {
  const postsDir = path.join(ROOT, '_posts');
  const posts = readMdFiles(postsDir);

  const templatePath = path.join(ROOT, 'blog', 'arch-linux-ventoy.html');
  let template = readFile(templatePath);
  if (!template) {
    console.log('[Step D] Template blog/arch-linux-ventoy.html not found, skipping.');
    return;
  }

  if (posts.length === 0) {
    console.log('[Step D] No posts found, skipping blog page generation.');
    // Still refresh the template's Keep-reading zone (muted line).
    template = injectZone(template, '<!-- RELATED-POSTS-START -->', '<!-- RELATED-POSTS-END -->', '<p class="text-muted">More posts coming soon.</p>');
    writeFile(templatePath, template);
    return;
  }

  for (const post of posts) {
    if (post.slug === 'arch-linux-ventoy') {
      console.log(`[Step D] Skipping arch-linux-ventoy — that is the template.`);
      continue;
    }

    const d = post.data;
    const title = d.title || post.slug;
    const summary = d.summary || '';
    const topic = d.topic || '';
    const topicLower = topic.toLowerCase();
    const dateFormatted = formatDate(d.date);
    const tint = d.thumbnail_tint || 'teal';
    const bodyHtml = markdownToHtml(post.body);
    const tocHtml = generateToc(bodyHtml);
    const encodedUrl = encodeURIComponent(`https://obiriisaac116-oss.github.io/blog/${post.slug}.html`);
    const encodedTitle = encodeURIComponent(title);

    let page = template;

    // 1. Title tag
    page = page.replace(
      '<title>Installing Arch Linux with a Ventoy USB | Hysterical</title>',
      `<title>${title} | Hysterical</title>`
    );

    // 2. Meta description
    page = page.replace(
      /(<meta name="description" content=")[^"]*(")/,
      `$1${summary}$2`
    );

    // 2b. Drafts get a previewable page that search engines ignore
    if (post.isDraft) {
      page = page.replace(
        /(<meta name="description" content="[^"]*">)/,
        `$1\n  <meta name="robots" content="noindex">`
      );
    }

    // 3. og:title
    page = page.replace(
      /(<meta property="og:title" content=")[^"]*(")/,
      `$1${title} | Hysterical$2`
    );

    // 4. og:description
    page = page.replace(
      /(<meta property="og:description" content=")[^"]*(")/,
      `$1${summary}$2`
    );

    // 5. Pill topic span
    page = page.replace(
      /<span class="pill">Linux<\/span>\s*(<span class="text-muted">)/,
      `<span class="pill">${topic}</span>\n      $1`
    );

    // 6. Date placeholder
    page = page.split('[DATE PLACEHOLDER]').join(dateFormatted);

    // 7. h1 title
    page = page.replace(
      '<h1>Installing Arch Linux with a Ventoy USB</h1>',
      `<h1>${title}</h1>`
    );

    // 8. Lead paragraph
    page = page.replace(
      /<p class="lead"[^>]*>\[PLACEHOLDER[^\]]*\]<\/p>/,
      `<p class="lead" style="margin-top:16px;">${summary}</p>`
    );

    // 9. Replace post-body article
    page = page.replace(
      /<article class="post-body">[\s\S]*?<\/article>/,
      `<article class="post-body">\n${bodyHtml}\n</article>`
    );

    // 10. Replace TOC ul
    page = page.replace(
      /<aside class="toc">[\s\S]*?<\/aside>/,
      `<aside class="toc">\n        <strong>On this page</strong>\n        <nav aria-label="Table of contents">\n          ${tocHtml}\n        </nav>\n      </aside>`
    );

    // 11. Share links
    page = page.replace(
      /href="https:\/\/wa\.me\/\?text=[^"]*"/,
      `href="https://wa.me/?text=${encodedTitle}%20https://obiriisaac116-oss.github.io/blog/${post.slug}.html"`
    );
    page = page.replace(
      /href="https:\/\/x\.com\/intent\/tweet\?[^"]*"/,
      `href="https://x.com/intent/tweet?url=https://obiriisaac116-oss.github.io/blog/${post.slug}.html&text=${encodedTitle}"`
    );

    // Update canonical and og:url
    page = page.replace(
      /(<link rel="canonical" href=")[^"]*(")/,
      `$1https://obiriisaac116-oss.github.io/blog/${post.slug}.html$2`
    );
    page = page.replace(
      /(<meta property="og:url" content=")[^"]*(")/,
      `$1https://obiriisaac116-oss.github.io/blog/${post.slug}.html$2`
    );

    // Update tint + shape in cover panel (regex tolerant of the new
    // tint/shape/term markup so class changes round-trip across builds)
    const coverShape = shapeFor(topic);
    page = page.replace(
      /<div class="thumb thumb--\w+ cover-panel[^"]*">[\s\S]*?\n    <\/div>/,
      `<div class="thumb thumb--${tint} cover-panel thumb--${coverShape}">\n${thumbInner(coverShape, 6)}\n    </div>`
    );

    // Keep-reading zone: 2 related non-draft posts
    page = injectZone(page, '<!-- RELATED-POSTS-START -->', '<!-- RELATED-POSTS-END -->', buildRelatedPosts(post, posts));

    const outPath = path.join(ROOT, 'blog', `${post.slug}.html`);
    writeFile(outPath, page);
    if (post.isDraft) {
      console.log(`[Step D] Generated blog/${post.slug}.html (noindex, not listed)`);
    } else {
      console.log(`[Step D] Generated blog/${post.slug}.html`);
    }
  }

  // The template page is live too — fill its Keep-reading zone with the
  // 2 most recent non-draft posts overall (or the muted line).
  const recent = nonDrafts(posts)
    .slice()
    .sort((a, b) => String(b.data.date || '').localeCompare(String(a.data.date || '')))
    .slice(0, 2);
  if (recent.length === 0) {
    template = injectZone(template, '<!-- RELATED-POSTS-START -->', '<!-- RELATED-POSTS-END -->', '<p class="text-muted">More posts coming soon.</p>');
  } else {
    template = injectZone(template, '<!-- RELATED-POSTS-START -->', '<!-- RELATED-POSTS-END -->', recent.map(post => {
      const d = post.data;
      const tint = d.thumbnail_tint || 'teal';
      const shape = shapeFor(d.topic);
      return `<article class="card post-card reveal">
  <div class="thumb thumb--${tint} thumb--${shape}">
    ${thumbInner(shape)}
  </div>
  <div class="post-card__body">
    <span class="pill">${d.topic || ''}</span>
    <h3>${d.title || post.slug}</h3>
    <a href="${post.slug}.html" class="link-arrow">Read post →</a>
  </div>
</article>`;
    }).join('\n'));
  }
  writeFile(templatePath, template);
  console.log('[Step D] Refreshed Keep-reading zone in blog/arch-linux-ventoy.html');
}

// ---------------------------------------------------------------------------
// Step E — Generate project detail pages
// ---------------------------------------------------------------------------

// The "Next project" card for a project page: alphabetically-next non-draft
// project, wrapping; with a single project, a back-to-all card instead.
function nextProjectLink(currentSlug, orderedList) {
  if (!orderedList || orderedList.length === 0 || orderedList.length === 1) {
    return '<a href="../projects.html" class="next-project card reveal"><span class="text-muted">Back to all projects</span><span class="next-project__title">All projects →</span></a>';
  }
  let idx = orderedList.findIndex(p => p.slug === currentSlug);
  if (idx === -1) idx = -1; // current not listed (draft) → wrap to first
  const next = orderedList[(idx + 1) % orderedList.length];
  const title = next.data.title || next.slug;
  const summary = next.data.summary || '';
  return `<a href="${next.slug}.html" class="next-project card reveal"><span class="text-muted">Next project</span><span class="next-project__title">${title} →</span><p class="text-muted" style="margin-top:8px;">${summary}</p></a>`;
}

function runStepE() {
  const projectsDir = path.join(ROOT, '_projects');
  const projects = readMdFiles(projectsDir);

  const templatePath = path.join(ROOT, 'projects', 'job-card-system.html');
  let template = readFile(templatePath);
  if (!template) {
    console.log('[Step E] Template projects/job-card-system.html not found, skipping.');
    return;
  }

  if (projects.length === 0) {
    console.log('[Step E] No projects found, skipping project page generation.');
    // Still refresh the template's Next-project zone (back to all).
    template = injectZone(template, '<!-- NEXT-PROJECT-START -->', '<!-- NEXT-PROJECT-END -->', nextProjectLink('job-card-system', []));
    writeFile(templatePath, template);
    return;
  }

  // Non-draft projects in alphabetical order, for the Next-project chain
  const orderedProjectList = nonDrafts(projects)
    .slice()
    .sort((a, b) => a.slug.localeCompare(b.slug, undefined, { sensitivity: 'base' }));

  for (const project of projects) {
    if (project.slug === 'job-card-system') {
      console.log(`[Step E] Skipping job-card-system — that is the template.`);
      continue;
    }

    const d = project.data;
    const title = d.title || project.slug;
    const summary = d.summary || '';
    const tint = d.thumbnail_tint || 'teal';
    const tags = Array.isArray(d.tags) ? d.tags : [];
    const year = d.year || '';
    const liveUrl = d.live_url && d.live_url !== '#' ? d.live_url : null;
    const codeUrl = d.code_url && d.code_url !== '#' ? d.code_url : null;

    let page = template;

    // 1. Title
    page = page.replace(
      '<title>Job Card System | Hysterical</title>',
      `<title>${title} | Hysterical</title>`
    );

    // 2. og:title
    page = page.replace(
      /(<meta property="og:title" content=")[^"]*(")/,
      `$1${title} | Hysterical$2`
    );

    // 3. Meta description
    page = page.replace(
      /(<meta name="description" content=")[^"]*(")/,
      `$1${summary}$2`
    );

    // 3b. Drafts get a previewable page that search engines ignore
    // (same convention as Step D for draft posts)
    if (project.isDraft) {
      page = page.replace(
        /(<meta name="description" content="[^"]*">)/,
        `$1\n  <meta name="robots" content="noindex">`
      );
    }

    // 4. og:description
    page = page.replace(
      /(<meta property="og:description" content=")[^"]*(")/,
      `$1${summary}$2`
    );

    // 5. canonical and og:url
    page = page.replace(
      /(<link rel="canonical" href="[^"]*?)job-card-system([^"]*")/,
      `$1${project.slug}$2`
    );
    page = page.replace(
      /(<meta property="og:url" content="[^"]*?)job-card-system([^"]*")/,
      `$1${project.slug}$2`
    );

    // 6. h1
    page = page.replace(
      '<h1>Job Card System</h1>',
      `<h1>${title}</h1>`
    );

    // 7. Lead paragraph
    page = page.replace(
      '<p class="lead">A web-based repair-booking system for a maintenance workshop, built for my industrial attachment.</p>',
      `<p class="lead">${summary}</p>`
    );

    // 8. Browser-bar URL
    page = page.replace(
      '<span class="browser-url">job-card-system.local</span>',
      `<span class="browser-url">${project.slug}.local</span>`
    );

    // 9. Tint + shape in browser panel
    const browserShape = shapeFor(d.type);
    page = page.replace(
      /<div class="browser-body thumb thumb--\w+[^"]*">[\s\S]*?\n      <\/div>/,
      `<div class="browser-body thumb thumb--${tint} thumb--${browserShape}">\n${thumbInner(browserShape, 8)}\n      </div>`
    );

    // 10–11. Problem / Solution / What I learned / How it works
    if (d.problem) {
      const problemHtml = markdownToHtml(d.problem);
      page = page.replace(
        /<h2>The problem<\/h2>\s*<p>\[PLACEHOLDER[^\]]*\]<\/p>\s*<p>\[PLACEHOLDER[^\]]*\]<\/p>/,
        `<h2>The problem</h2>\n${problemHtml}`
      );
    }

    if (d.solution) {
      const solutionHtml = markdownToHtml(d.solution);
      page = page.replace(
        /<h2>The solution<\/h2>\s*<p>\[PLACEHOLDER[^\]]*\]<\/p>\s*<p>\[PLACEHOLDER[^\]]*\]<\/p>/,
        `<h2>The solution</h2>\n${solutionHtml}`
      );
    }

    if (d.what_i_learned) {
      const learnedHtml = markdownToHtml(d.what_i_learned);
      page = page.replace(
        /<h2>What I learned<\/h2>\s*<p>\[PLACEHOLDER[^\]]*\]<\/p>[\s\S]*?<\/ul>/,
        `<h2>What I learned</h2>\n${learnedHtml}`
      );
    }

    if (d.how_it_works) {
      const howHtml = markdownToHtml(d.how_it_works);
      page = page.replace(
        /<div class="how-it-works">[\s\S]*?<\/div>/,
        `<div class="how-it-works">\n${howHtml}\n</div>`
      );
    }

    // 12. Tags in sidebar
    const tagPills = tags.map(t => `<span class="pill">${t}</span>`).join('\n              ');
    const yearPill = year ? `<span class="pill">${year}</span>` : '';
    const allPills = [tagPills, yearPill].filter(Boolean).join('\n              ');

    page = page.replace(
      /<div class="chip-row" style="margin-top:4px;">\s*<span class="pill">HTML<\/span>\s*<span class="pill">CSS<\/span>\s*<span class="pill">JavaScript<\/span>\s*<span class="pill">\[TOOLS\] \[PLACEHOLDER\]<\/span>\s*<\/div>/,
      `<div class="chip-row" style="margin-top:4px;">\n              ${allPills}\n            </div>`
    );

    // Update year in sidebar
    if (year) {
      page = page.replace(
        /<dt>Year<\/dt>\s*<dd>2026<\/dd>/,
        `<dt>Year</dt>\n          <dd>${year}</dd>`
      );
    }

    // Update type in sidebar
    if (d.type) {
      page = page.replace(
        /<dt>Type<\/dt>\s*<dd>Web application<\/dd>/,
        `<dt>Type</dt>\n          <dd>${d.type}</dd>`
      );
    }

    // 13. Live URL and code URL
    if (liveUrl) {
      page = page.replace(
        /<a href="#" class="btn-primary">View live demo<\/a>/,
        `<a href="${liveUrl}" class="btn-primary" target="_blank" rel="noopener">View live demo</a>`
      );
    }
    if (codeUrl) {
      page = page.replace(
        /<a href="#" class="btn-secondary">View code<\/a>/,
        `<a href="${codeUrl}" class="btn-secondary" target="_blank" rel="noopener">View code</a>`
      );
    }

    // Next-project zone: alphabetically-next non-draft project
    page = injectZone(page, '<!-- NEXT-PROJECT-START -->', '<!-- NEXT-PROJECT-END -->', nextProjectLink(project.slug, orderedProjectList));

    const outPath = path.join(ROOT, 'projects', `${project.slug}.html`);
    writeFile(outPath, page);
    if (project.isDraft) {
      console.log(`[Step E] Generated draft projects/${project.slug}.html (noindex, not listed)`);
    } else {
      console.log(`[Step E] Generated projects/${project.slug}.html`);
    }
  }

  // The template page is live too — refresh its Next-project zone
  // (the template's own slug is the current project).
  template = injectZone(template, '<!-- NEXT-PROJECT-START -->', '<!-- NEXT-PROJECT-END -->', nextProjectLink('job-card-system', orderedProjectList));
  writeFile(templatePath, template);
  console.log('[Step E] Refreshed Next-project zone in projects/job-card-system.html');
}

// ---------------------------------------------------------------------------
// Orphan cleanup — delete generated HTML with no matching .md
// ---------------------------------------------------------------------------

function runOrphanCleanup() {
  const guards = {
    blog: 'arch-linux-ventoy.html',
    projects: 'job-card-system.html'
  };

  for (const dir of ['blog', 'projects']) {
    const mdDir = path.join(ROOT, '_' + (dir === 'blog' ? 'posts' : 'projects'));
    const slugs = new Set();
    if (fs.existsSync(mdDir)) {
      for (const f of fs.readdirSync(mdDir).filter(f => f.endsWith('.md') && f !== '.gitkeep')) {
        // (drafts included — their preview pages must survive)
        slugs.add(f.replace(/\.md$/, ''));
      }
    }

    const htmlDir = path.join(ROOT, dir);
    if (!fs.existsSync(htmlDir)) continue;
    for (const f of fs.readdirSync(htmlDir).filter(f => f.endsWith('.html'))) {
      if (f === guards[dir]) continue;
      const slug = f.replace(/\.html$/, '');
      if (!slugs.has(slug)) {
        fs.unlinkSync(path.join(htmlDir, f));
        console.log(`[Orphan] Deleted ${dir}/${f} (no matching .md)`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Step F — About page + contact social (from _data/about.yml, _data/social.yml)
// ---------------------------------------------------------------------------

function socialEntriesWithUrl(social) {
  return (Array.isArray(social) ? social : []).filter(s => s.url && s.url !== '#');
}

function renderSocialCards(social, indent) {
  const p = ' '.repeat(indent);
  return socialEntriesWithUrl(social).map(s => {
    const platform = s.platform || '';
    const handle = (s.handle && String(s.handle).trim() !== '') ? s.handle : platform;
    return [
      `${p}<a href="${escapeHtml(s.url)}" class="card social-card reveal" target="_blank" rel="noopener">`,
      `${p}  <span class="social-card__platform">${escapeHtml(platform)}</span>`,
      `${p}  <span class="social-card__handle">${escapeHtml(handle)}</span>`,
      `${p}</a>`
    ].join('\n');
  }).join('\n');
}

function renderSocialAnchors(social, indent) {
  const p = ' '.repeat(indent);
  return socialEntriesWithUrl(social).map(s =>
    `${p}<a href="${escapeHtml(s.url)}" target="_blank" rel="noopener">${escapeHtml(s.platform || '')}</a>`
  ).join('\n');
}

function runStepF() {
  const aboutText = readFile(path.join(ROOT, '_data', 'about.yml'));
  const socialText = readFile(path.join(ROOT, '_data', 'social.yml'));

  const about = aboutText ? parseStructuredYml(aboutText) : null;
  if (!about) console.log('[Step F] _data/about.yml not found, skipping about injection.');

  const social = socialText ? (parseStructuredYml(socialText).social || []) : [];
  if (!socialText) console.log('[Step F] _data/social.yml not found, skipping social injection.');

  if (about) {
    const aboutPath = path.join(ROOT, 'about.html');
    let html = readFile(aboutPath);
    if (!html) {
      console.log('[Step F] about.html not found, skipping.');
    } else {
      // 1. Intro sentence (idempotent settings marker)
      html = injectSetting(html, 'story_intro', '[PLACEHOLDER — one-line intro sentence]', about.story_intro || '');

      // 2. Story paragraphs
      const storyParas = (Array.isArray(about.story) ? about.story : [])
        .map(p => `        <p>${escapeHtml(p)}</p>`)
        .join('\n');
      html = injectZone(html, '<!-- ABOUT-STORY-START -->', '<!-- ABOUT-STORY-END -->',
        storyParas || '        <!-- no story yet -->');

      // 3. What I care about
      const caresCards = (Array.isArray(about.cares) ? about.cares : []).map(c => [
        `        <div class="card reveal" style="padding:24px;">`,
        `          <h3 style="margin-bottom:12px;">${escapeHtml(c.title || '')}</h3>`,
        `          <p>${escapeHtml(c.text || '')}</p>`,
        `        </div>`
      ].join('\n')).join('\n');
      html = injectZone(html, '<!-- ABOUT-CARES-START -->', '<!-- ABOUT-CARES-END -->',
        caresCards || '        <!-- no cares yet -->');

      // 4. Problems (only cards with a non-empty challenge)
      const problemCards = (Array.isArray(about.problems) ? about.problems : [])
        .filter(p => p.challenge && String(p.challenge).trim() !== '')
        .map(p => [
          `        <div class="card problem-card reveal">`,
          `          <p class="label">The challenge</p>`,
          `          <p>${escapeHtml(p.challenge)}</p>`,
          `          <p class="label" style="margin-top:12px;">What I did</p>`,
          `          <p>${escapeHtml(p.solution || '')}</p>`,
          `        </div>`
        ].join('\n')).join('\n');
      html = injectZone(html, '<!-- ABOUT-PROBLEMS-START -->', '<!-- ABOUT-PROBLEMS-END -->',
        problemCards || '        <!-- no problems yet -->');

      // 5. People (only cards with a non-empty name)
      const peopleCards = (Array.isArray(about.people) ? about.people : [])
        .filter(p => p.name && String(p.name).trim() !== '')
        .map(p => {
          const lines = [
            `        <div class="card people-card reveal">`,
            `          <div class="avatar">${escapeHtml(String(p.name).charAt(0).toUpperCase())}</div>`,
            `          <strong>${escapeHtml(p.name)}</strong>`,
            `          <span class="text-muted">${escapeHtml(p.role || '')}</span>`
          ];
          if (p.note && String(p.note).trim() !== '') {
            lines.push(`          <p>${escapeHtml(p.note)}</p>`);
          }
          lines.push(`        </div>`);
          return lines.join('\n');
        }).join('\n');
      html = injectZone(html, '<!-- ABOUT-PEOPLE-START -->', '<!-- ABOUT-PEOPLE-END -->',
        peopleCards || '        <!-- no people yet -->');

      // 6. Social cards (only entries with a usable url)
      const socialCards = renderSocialCards(social, 8);
      html = injectZone(html, '<!-- ABOUT-SOCIAL-START -->', '<!-- ABOUT-SOCIAL-END -->',
        socialCards || '        <!-- no social links yet -->');

      writeFile(aboutPath, html);
      console.log('[Step F] Injected about zones into about.html');
    }
  }

  if (socialText) {
    const contactPath = path.join(ROOT, 'contact.html');
    let contact = readFile(contactPath);
    if (contact) {
      const anchors = renderSocialAnchors(social, 10);
      contact = injectZone(contact, '<!-- CONTACT-SOCIAL-START -->', '<!-- CONTACT-SOCIAL-END -->',
        anchors || '          <!-- no social links yet -->');
      writeFile(contactPath, contact);
      console.log('[Step F] Injected contact social links into contact.html');
    }
  }
}

// ---------------------------------------------------------------------------
// Step G — Testimonials (index.html) + Uses (uses.html)
// ---------------------------------------------------------------------------

function runStepG() {
  const tText = readFile(path.join(ROOT, '_data', 'testimonials.yml'));
  const uText = readFile(path.join(ROOT, '_data', 'uses.yml'));

  // Testimonials → QUOTES zone in index.html
  if (tText) {
    const quotes = parseStructuredYml(tText).quotes || [];
    const figures = (Array.isArray(quotes) ? quotes : [])
      .filter(q => q.quote && String(q.quote).trim() !== '')
      .map(q => [
        `        <figure class="quote-card card reveal">`,
        `          <blockquote>"${escapeHtml(q.quote)}"</blockquote>`,
        `          <figcaption>`,
        `            <div class="avatar">${escapeHtml(q.initial || (q.name || '?').charAt(0).toUpperCase())}</div>`,
        `            <div>`,
        `              <strong>${escapeHtml(q.name || '')}</strong>`,
        `              <div class="text-muted">${escapeHtml(q.role || '')}</div>`,
        `            </div>`,
        `          </figcaption>`,
        `        </figure>`
      ].join('\n')).join('\n');

    const indexPath = path.join(ROOT, 'index.html');
    const indexHtml = readFile(indexPath);
    if (indexHtml) {
      const updated = injectZone(indexHtml, '<!-- QUOTES-START -->', '<!-- QUOTES-END -->',
        figures || '        <!-- no quotes yet -->');
      writeFile(indexPath, updated);
      console.log('[Step G] Injected quotes zone into index.html');
    }
  } else {
    console.log('[Step G] _data/testimonials.yml not found, skipping quotes injection.');
  }

  // Uses → USES zone in uses.html
  if (uText) {
    const categories = parseStructuredYml(uText).categories || [];
    const articles = (Array.isArray(categories) ? categories : []).map(cat => {
      const items = (Array.isArray(cat.items) ? cat.items : [])
        .filter(it => it.name && String(it.name).trim() !== '');
      if (items.length === 0) return null;
      const lis = items.map(it =>
        `        <li><strong>${escapeHtml(it.name)}</strong> — ${escapeHtml(it.description || '')}</li>`
      ).join('\n');
      return [
        `    <article class="card uses-card">`,
        `      <h2>${escapeHtml(cat.title || '')}</h2>`,
        `      <ul>`,
        lis,
        `      </ul>`,
        `    </article>`
      ].join('\n');
    }).filter(Boolean).join('\n');

    const usesPath = path.join(ROOT, 'uses.html');
    const usesHtml = readFile(usesPath);
    if (usesHtml) {
      const updated = injectZone(usesHtml, '<!-- USES-START -->', '<!-- USES-END -->',
        articles || '    <!-- no uses yet -->');
      writeFile(usesPath, updated);
      console.log('[Step G] Injected uses zone into uses.html');
    }
  } else {
    console.log('[Step G] _data/uses.yml not found, skipping uses injection.');
  }
}

// ---------------------------------------------------------------------------
// Step H — CV page (from _data/cv.yml)
// ---------------------------------------------------------------------------

function renderCvYears(years) {
  const y = String(years || '').trim();
  if (y === '') return '';
  return /^\d+$/.test(y) ? `${y} years` : y;
}

function runStepH() {
  const cvText = readFile(path.join(ROOT, '_data', 'cv.yml'));
  if (!cvText) {
    console.log('[Step H] _data/cv.yml not found, skipping CV injection.');
    return;
  }

  const cv = parseStructuredYml(cvText);
  const cvPath = path.join(ROOT, 'cv.html');
  let html = readFile(cvPath);
  if (!html) {
    console.log('[Step H] cv.html not found, skipping.');
    return;
  }

  // 1. Summary
  const summary = String(cv.summary || '').trim();
  html = injectZone(html, '<!-- CV-SUMMARY-START -->', '<!-- CV-SUMMARY-END -->',
    `          <p>${escapeHtml(summary)}</p>`);

  // 2. Education (skip entries without a school)
  const education = (Array.isArray(cv.education) ? cv.education : [])
    .filter(e => e.school && String(e.school).trim() !== '');
  const educationHtml = education.map(e => {
    const lines = [
      `          <div class="cv-entry">`,
      `            <strong>${escapeHtml(e.school)}</strong>`
    ];
    if (e.programme && String(e.programme).trim() !== '') {
      lines.push(`            <span class="text-muted">${escapeHtml(e.programme)}</span>`);
    }
    const years = renderCvYears(e.years);
    if (years) {
      lines.push(`            <span class="text-muted">${escapeHtml(years)}</span>`);
    }
    if (e.coursework && String(e.coursework).trim() !== '') {
      lines.push(`            <p>Coursework: ${escapeHtml(e.coursework)}</p>`);
    }
    lines.push(`          </div>`);
    return lines.join('\n');
  }).join('\n');
  html = injectZone(html, '<!-- CV-EDUCATION-START -->', '<!-- CV-EDUCATION-END -->',
    educationHtml || '          <!-- no education entries yet -->');

  // 3. Experience (skip entries without a role)
  const experience = (Array.isArray(cv.experience) ? cv.experience : [])
    .filter(x => x.role && String(x.role).trim() !== '');
  const experienceHtml = experience.map(x => {
    const period = [x.period, x.org]
      .map(v => String(v || '').trim())
      .filter(Boolean)
      .join(' · ');
    const lines = [
      `          <div class="cv-entry">`,
      `            <strong>${escapeHtml(x.role)}</strong>`
    ];
    if (period) {
      lines.push(`            <span class="text-muted">${escapeHtml(period)}</span>`);
    }
    if (x.description && String(x.description).trim() !== '') {
      lines.push(`            <p>${escapeHtml(x.description)}</p>`);
    }
    lines.push(`          </div>`);
    return lines.join('\n');
  }).join('\n');
  html = injectZone(html, '<!-- CV-EXPERIENCE-START -->', '<!-- CV-EXPERIENCE-END -->',
    experienceHtml || '          <!-- no experience entries yet -->');

  // 4. Selected projects (skip entries without a name)
  const projects = (Array.isArray(cv.projects) ? cv.projects : [])
    .filter(p => p.name && String(p.name).trim() !== '');
  const projectsHtml = projects.map(p => {
    const href = String(p.url || '#').trim() || '#';
    let li = `            <li><a href="${escapeHtml(href)}">${escapeHtml(p.name)}</a>`;
    if (p.description && String(p.description).trim() !== '') {
      li += ` — ${escapeHtml(p.description)}`;
    }
    li += `</li>`;
    return li;
  }).join('\n');
  html = injectZone(html, '<!-- CV-PROJECTS-START -->', '<!-- CV-PROJECTS-END -->',
    projectsHtml || '            <!-- no projects yet -->');

  // 5. Languages (comma-joined scalar list)
  const languages = (Array.isArray(cv.languages) ? cv.languages : [])
    .map(l => String(l || '').trim())
    .filter(Boolean)
    .join(', ');
  html = injectZone(html, '<!-- CV-LANGUAGES-START -->', '<!-- CV-LANGUAGES-END -->',
    `          <p>${escapeHtml(languages)}</p>`);

  // 6. Certifications (skip entries without a name)
  const certs = (Array.isArray(cv.certs) ? cv.certs : [])
    .filter(c => c.name && String(c.name).trim() !== '');
  const certsHtml = certs.map(c => {
    const issuerYear = [c.issuer, c.year]
      .map(v => String(v || '').trim())
      .filter(Boolean)
      .join(', ');
    let li = `            <li>${escapeHtml(c.name)}`;
    if (issuerYear) {
      li += ` — ${escapeHtml(issuerYear)}`;
    }
    li += `</li>`;
    return li;
  }).join('\n');
  html = injectZone(html, '<!-- CV-CERTS-START -->', '<!-- CV-CERTS-END -->',
    certsHtml || '            <!-- no certifications yet -->');

  writeFile(cvPath, html);
  console.log('[Step H] Injected CV zones into cv.html');
}

// ---------------------------------------------------------------------------
// Step I — Sitemap generation
// ---------------------------------------------------------------------------

const SITE_ORIGIN = 'https://obiriisaac116-oss.github.io';
const RSS_LINK_TAG = '<link rel="alternate" type="application/rss+xml" title="Hysterical" href="' + SITE_ORIGIN + '/feed.xml">';

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Idempotently insert the RSS <link> tag into a page's <head>, right after
// the canonical link tag. Does nothing if the tag is already present.
function ensureRssLink(filePath) {
  let html = readFile(filePath);
  if (!html) {
    console.log(`[Step I] Skipping RSS link (not found): ${path.relative(ROOT, filePath)}`);
    return;
  }
  if (html.includes('type="application/rss+xml"')) return;
  const canonicalRe = /<link rel="canonical" href="[^"]*">\s*/;
  if (!canonicalRe.test(html)) {
    console.log(`[Step I] No canonical link in ${path.relative(ROOT, filePath)}, skipping RSS link.`);
    return;
  }
  html = html.replace(canonicalRe, match => match + '\n  ' + RSS_LINK_TAG + '\n  ');
  writeFile(filePath, html);
  console.log(`[Step I] Added RSS link to ${path.relative(ROOT, filePath)}`);
}

// Only list URLs whose page actually exists on disk.
function urlExistsOnDisk(urlPath) {
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\//, '');
  return fs.existsSync(path.join(ROOT, rel));
}

// Normalize a frontmatter date to YYYY-MM-DD, or null.
function normalizeDate(dateStr) {
  const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

function runStepI() {
  // 1. Add the RSS <link> to the static pages (idempotent)
  const staticPages = [
    'index.html', 'about.html', 'projects.html', 'blog.html', 'uses.html',
    'cv.html', 'contact.html', '404.html',
    path.join('projects', 'job-card-system.html'),
    path.join('blog', 'arch-linux-ventoy.html'),
  ];
  for (const rel of staticPages) {
    ensureRssLink(path.join(ROOT, rel));
  }
  // Generated post/project pages inherit the tag from the template, but
  // ensure it for any page generated before the template was updated.
  for (const dir of ['blog', 'projects']) {
    const dirPath = path.join(ROOT, dir);
    if (!fs.existsSync(dirPath)) continue;
    for (const f of fs.readdirSync(dirPath).filter(f => f.endsWith('.html'))) {
      ensureRssLink(path.join(dirPath, f));
    }
  }

  // 2. Collect URLs from the same in-memory lists the page steps use
  const urls = [
    { loc: '/', priority: '1.0' },
    { loc: '/about.html' },
    { loc: '/projects.html' },
    { loc: '/blog.html' },
    { loc: '/uses.html' },
    { loc: '/cv.html' },
    { loc: '/contact.html' },
    { loc: '/404.html' },
    { loc: '/projects/job-card-system.html' },
    { loc: '/blog/arch-linux-ventoy.html' },
  ];

  const posts = nonDrafts(readMdFiles(path.join(ROOT, '_posts')));
  for (const post of posts) {
    const entry = { loc: `/blog/${post.slug}.html` };
    const lastmod = normalizeDate(post.data.date);
    if (lastmod) entry.lastmod = lastmod;
    urls.push(entry);
  }

  const projects = nonDrafts(readMdFiles(path.join(ROOT, '_projects')));
  for (const project of projects) {
    if (project.slug === 'job-card-system') continue; // template, already listed
    const entry = { loc: `/projects/${project.slug}.html` };
    const lastmod = normalizeDate(project.data.date);
    if (lastmod) entry.lastmod = lastmod;
    urls.push(entry);
  }

  const lines = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
  let listed = 0;
  let skipped = 0;
  for (const u of urls) {
    if (!urlExistsOnDisk(u.loc)) {
      console.log(`[Step I] Skipping sitemap URL (no file on disk): ${u.loc}`);
      skipped++;
      continue;
    }
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(SITE_ORIGIN + u.loc)}</loc>`);
    if (u.lastmod) lines.push(`    <lastmod>${u.lastmod}</lastmod>`);
    if (u.priority) lines.push(`    <priority>${u.priority}</priority>`);
    lines.push('  </url>');
    listed++;
  }
  lines.push('</urlset>');

  writeFile(path.join(ROOT, 'sitemap.xml'), lines.join('\n') + '\n');
  console.log(`[Step I] Wrote sitemap.xml with ${listed} URL(s) (${skipped} skipped, not on disk).`);
}

// ---------------------------------------------------------------------------
// Step J — RSS 2.0 feed generation
// ---------------------------------------------------------------------------

// RFC 822 date from a YYYY-MM-DD string, e.g. "Wed, 02 Dec 2026 00:00:00 +0000".
function toRfc822(dateStr) {
  const d = normalizeDate(dateStr);
  if (!d) return '';
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dt = new Date(`${d}T00:00:00Z`);
  return `${days[dt.getUTCDay()]}, ${String(dt.getUTCDate()).padStart(2, '0')} ${months[dt.getUTCMonth()]} ${dt.getUTCFullYear()} 00:00:00 +0000`;
}

function runStepJ() {
  const settingsText = readFile(path.join(ROOT, '_data', 'settings.yml'));
  let description = '';
  if (settingsText) {
    const settings = parseSettingsYml(settingsText);
    description = settings.hero_subtitle || '';
  } else {
    console.log('[Step J] settings.yml not found, using empty channel description.');
  }

  const posts = nonDrafts(readMdFiles(path.join(ROOT, '_posts')));
  posts.sort((a, b) => String(b.data.date || '').localeCompare(String(a.data.date || '')));

  const lines = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    `    <title>${escapeXml('Hysterical')}</title>`,
    `    <link>${SITE_ORIGIN}/</link>`,
    `    <description>${escapeXml(description)}</description>`];

  for (const post of posts) {
    const url = `${SITE_ORIGIN}/blog/${post.slug}.html`;
    const pubDate = toRfc822(post.data.date);
    lines.push('    <item>');
    lines.push(`      <title>${escapeXml(post.data.title || post.slug)}</title>`);
    lines.push(`      <link>${escapeXml(url)}</link>`);
    if (pubDate) lines.push(`      <pubDate>${pubDate}</pubDate>`);
    lines.push(`      <guid>${escapeXml(url)}</guid>`);
    lines.push(`      <description>${escapeXml(post.data.summary || '')}</description>`);
    lines.push('    </item>');
  }
  lines.push('  </channel>');
  lines.push('</rss>');

  writeFile(path.join(ROOT, 'feed.xml'), lines.join('\n') + '\n');
  console.log(`[Step J] Wrote feed.xml with ${posts.length} item(s).`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

console.log('=== build.js starting ===');

try {
  runStepA();
} catch (err) {
  console.error('[Step A] Error:', err.message);
  process.exit(1);
}

try {
  runStepB();
} catch (err) {
  console.error('[Step B] Error:', err.message);
  process.exit(1);
}

try {
  runStepC();
} catch (err) {
  console.error('[Step C] Error:', err.message);
  process.exit(1);
}

try {
  runStepD();
} catch (err) {
  console.error('[Step D] Error:', err.message);
  process.exit(1);
}

try {
  runStepE();
} catch (err) {
  console.error('[Step E] Error:', err.message);
  process.exit(1);
}

try {
  runOrphanCleanup();
} catch (err) {
  console.error('[Orphan] Error:', err.message);
  process.exit(1);
}

try {
  runStepF();
} catch (err) {
  console.error('[Step F] Error:', err.message);
  process.exit(1);
}

try {
  runStepG();
} catch (err) {
  console.error('[Step G] Error:', err.message);
  process.exit(1);
}

try {
  runStepH();
} catch (err) {
  console.error('[Step H] Error:', err.message);
  process.exit(1);
}

try {
  runStepI();
} catch (err) {
  console.error('[Step I] Error:', err.message);
  process.exit(1);
}

try {
  runStepJ();
} catch (err) {
  console.error('[Step J] Error:', err.message);
  process.exit(1);
}

console.log('=== build.js complete ===');
