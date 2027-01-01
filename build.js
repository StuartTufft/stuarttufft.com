// build.js
// Converts posts/*.md to writing/[slug].html
// Generates writing-index.json
// Run: node build.js
//
// Requires: npm install marked

const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

// ── Helpers ───────────────────────────────────────────────────────────

function parseFrontmatter(raw) {
  // Split on first two --- delimiters
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: raw };
  }
  const frontmatter = match[1];
  const body = match[2];
  const meta = {};

  frontmatter.split(/\r?\n/).forEach(function (line) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) return;
    const key = line.slice(0, colonIdx).trim();
    let value = line.slice(colonIdx + 1).trim();

    // Handle YAML arrays: [item1, item2]
    if (value.startsWith('[') && value.endsWith(']')) {
      value = value
        .slice(1, -1)
        .split(',')
        .map(function (s) { return s.trim().replace(/^['"]|['"]$/g, ''); })
        .filter(Boolean);
    }

    meta[key] = value;
  });

  return { meta, body };
}

function calculateReadTime(text) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

function slugify(filename) {
  // Strip .md extension, return filename as slug
  return path.basename(filename, '.md');
}

function renderTags(tags) {
  if (!tags || tags.length === 0) return '';
  return tags
    .map(function (tag) {
      return '<span class="post-tag">' + tag + '</span>';
    })
    .join('');
}

function renderYoutube(youtubeId) {
  if (!youtubeId) return '';
  return (
    '<div class="video-wrap mb-4">' +
      '<iframe src="https://www.youtube.com/embed/' + youtubeId + '" ' +
        'title="YouTube video" ' +
        'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" ' +
        'allowfullscreen></iframe>' +
    '</div>'
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

// ── Main ──────────────────────────────────────────────────────────────

const POSTS_DIR = path.join(__dirname, 'posts');
const OUTPUT_DIR = path.join(__dirname, 'writing');
const TEMPLATE = fs.readFileSync(
  path.join(__dirname, 'templates', 'post.html'), 'utf8'
);

const files = fs.readdirSync(POSTS_DIR).filter(function (f) {
  return f.endsWith('.md');
});

const index = [];

for (const file of files) {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const slug = slugify(file);
  const content = marked(body);
  const readtime = calculateReadTime(body);

  const html = TEMPLATE
    .replace(/{{title}}/g, meta.title || 'Untitled')
    .replace(/{{date}}/g, formatDate(meta.date) || meta.date || '')
    .replace(/{{readtime}}/g, readtime)
    .replace(/{{tags}}/g, renderTags(meta.tags || []))
    .replace(/{{youtube}}/g, renderYoutube(meta.youtube_id))
    .replace(/{{content}}/g, content)
    .replace(/{{slug}}/g, slug)
    // Share picture, and the closing strip: straight to the LinkedIn version when there is one
    .replace(/{{image}}/g, meta.image || 'assets/img/og-site.jpg')
    .replace(/{{hello_text}}/g, meta.linkedin ? 'This one is on LinkedIn too.' : 'Drop me a message on LinkedIn.')
    .replace(/{{hello_link}}/g, meta.linkedin || 'https://www.linkedin.com/in/stuart-tufft/')
    .replace(/{{hello_button}}/g, meta.linkedin ? 'Join in there' : 'Connect with me')
    .replace(/{{excerpt}}/g, meta.excerpt || '');

  fs.writeFileSync(path.join(OUTPUT_DIR, slug + '.html'), html);
  console.log('Built: writing/' + slug + '.html');

  index.push({
    slug,
    title: meta.title || 'Untitled',
    date: meta.date || '',
    tags: meta.tags || [],
    excerpt: meta.excerpt || '',
    readtime,
    youtube_id: meta.youtube_id || null,
  });
}

// Process posts/*.html (rich HTML posts copied as-is)
const htmlFiles = fs.readdirSync(POSTS_DIR).filter(function (f) {
  return f.endsWith('.html');
});

for (const file of htmlFiles) {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
  // Extract frontmatter from opening <!-- --- ... --- --> comment block
  const fmMatch = raw.match(/^<!--\s*\r?\n---\r?\n([\s\S]*?)\r?\n---\r?\n\s*-->/);
  const { meta } = fmMatch ? parseFrontmatter('---\n' + fmMatch[1] + '\n---\n') : { meta: {} };
  const slug = path.basename(file, '.html');
  // Read time: strip tags, count words
  const stripped = raw.replace(/<[^>]+>/g, ' ');
  const autoReadtime = calculateReadTime(stripped);

  fs.copyFileSync(path.join(POSTS_DIR, file), path.join(OUTPUT_DIR, file));
  console.log('Copied: writing/' + file);

  index.push({
    slug,
    title: meta.title || 'Untitled',
    date: meta.date || '',
    tags: meta.tags || [],
    excerpt: meta.excerpt || '',
    readtime: Number(meta.readtime) || autoReadtime,
    youtube_id: meta.youtube_id || null,
  });
}

// Sort by date descending
index.sort(function (a, b) {
  return new Date(b.date) - new Date(a.date);
});

fs.writeFileSync(
  path.join(__dirname, 'writing-index.json'),
  JSON.stringify(index, null, 2)
);

// ── Sync staticPlaceholders in writing.html ───────────────────────────

function buildPlaceholderJS(index) {
  var entries = index.map(function (post) {
    return [
      '      {',
      '        slug: ' + JSON.stringify(post.slug) + ',',
      '        title: ' + JSON.stringify(post.title) + ',',
      '        date: ' + JSON.stringify(post.date) + ',',
      '        tags: ' + JSON.stringify(post.tags) + ',',
      '        excerpt: ' + JSON.stringify(post.excerpt) + ',',
      '        readtime: ' + post.readtime + ',',
      '        youtube_id: ' + (post.youtube_id ? JSON.stringify(post.youtube_id) : 'null'),
      '      }'
    ].join('\n');
  });
  return '    var staticPlaceholders = [\n' + entries.join(',\n') + '\n    ];';
}

function syncPlaceholders(index) {
  var writingHtmlPath = path.join(__dirname, 'writing.html');
  var html = fs.readFileSync(writingHtmlPath, 'utf8');
  var START = '// [build:placeholders]';
  var END   = '// [/build:placeholders]';
  var startIdx = html.indexOf(START);
  var endIdx   = html.indexOf(END);
  if (startIdx === -1 || endIdx === -1) {
    console.warn('Warning: sentinel comments not found in writing.html — placeholder sync skipped.');
    return;
  }
  var before   = html.slice(0, startIdx + START.length);
  var after    = html.slice(endIdx);
  var newBlock = '\n' + buildPlaceholderJS(index) + '\n    ';
  fs.writeFileSync(writingHtmlPath, before + newBlock + after, 'utf8');
  console.log('Updated: writing.html (staticPlaceholders synced)');
}

syncPlaceholders(index);

// ── Sitemap, so search engines can find each page ─────────────────────
// List public pages by hand: a page left out here stays out of the sitemap
const SITE = 'https://www.stuarttufft.com/';
const PAGES = ['', 'builds.html', 'builds/antiphaser.html', 'builds/lofi.html',
  'writing.html', 'about.html', 'work.html'];
const urls = PAGES.concat(index.map(function (p) { return 'writing/' + p.slug + '.html'; }));
fs.writeFileSync(path.join(__dirname, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(function (u) { return '  <url><loc>' + SITE + u + '</loc></url>'; }).join('\n') +
  '\n</urlset>\n');

console.log('Done. Built ' + index.length + ' post(s).');
