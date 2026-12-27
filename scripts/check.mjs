// GRAIN ISSUE deploy smoke check.
// Usage:
//   node scripts/check.mjs                  -> checks dist/ (runs automatically after every build via postbuild)
//   node scripts/check.mjs --live <baseUrl> -> checks the live site, e.g. --live https://minsohng.github.io/Grainissue
// Exits non-zero if any check fails.
//
// The layout bug of 2026-12-08 (Astro scoped styles in Base.astro never reached
// page components, so nav/grid rendered unstyled) is caught by check 2:
// core selectors must have at least one rule that is NOT scoped with [data-astro-cid].

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const liveIdx = process.argv.indexOf('--live');
const liveBase = liveIdx >= 0 ? process.argv[liveIdx + 1].replace(/\/$/, '') : null;

const failures = [];
const ok = (cond, label) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`);
  if (!cond) failures.push(label);
};

async function getPage(rel) {
  if (liveBase) {
    const res = await fetch(`${liveBase}/${rel}`);
    return { status: res.status, body: res.ok ? await res.text() : '' };
  }
  const p = join(root, 'dist', rel);
  return existsSync(p)
    ? { status: 200, body: readFileSync(p, 'utf8') }
    : { status: 404, body: '' };
}

async function getAsset(urlPath) {
  if (liveBase) {
    const origin = new URL(liveBase).origin;
    const res = await fetch(origin + urlPath);
    return { status: res.status, body: res.ok ? await res.text() : '' };
  }
  const rel = urlPath.replace(/^\/Grainissue\//, '');
  const p = join(root, 'dist', rel);
  return existsSync(p)
    ? { status: 200, body: readFileSync(p, 'utf8') }
    : { status: 404, body: '' };
}

function collectCss(html) {
  let css = '';
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) css += m[1] + '\n';
  return css;
}

async function collectLinkedCss(html) {
  let css = '';
  for (const m of html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/g)) {
    if (/^https?:\/\//.test(m[1])) continue; // external CDN (fonts) is not a deploy artifact
    const a = await getAsset(m[1]);
    ok(a.status === 200, `stylesheet loads: ${m[1]}`);
    css += a.body + '\n';
  }
  return css;
}

// Rules whose selector text mentions the given core selector.
function rulesFor(css, selector) {
  const out = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sels = m[1].split(',').map((s) => s.trim());
    if (sels.some((s) => s === selector || s.startsWith(selector + ' ') || s.startsWith(selector + '.') || s.startsWith(selector + ':'))) {
      out.push({ selectorText: m[1], body: m[2] });
    }
  }
  return out;
}

const CORE = [
  ['.post-cover img', 'width:100%'],
  ['.post h3', 'font-size'],
  ['header h1', 'letter-spacing'],
  ['.ptags a', 'text-decoration'],
];

async function checkPage(rel, label) {
  const page = await getPage(rel);
  ok(page.status === 200, `${label} responds 200 (${rel})`);
  if (page.status !== 200) return '';
  return page.body;
}

// Post sources, scanned once and reused by the home, post and tag checks.
const postsDir = join(root, 'src/content/posts');
const slugs = readdirSync(postsDir)
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => f.replace(/\.mdx$/, ''));
const postMeta = {};
for (const slug of slugs) {
  const src = readFileSync(join(postsDir, `${slug}.mdx`), 'utf8');
  postMeta[slug] = {
    draft: /^draft:\s*true/m.test(src),
    cover: /^cover:/m.test(src),
  };
}
const published = slugs.filter((s) => !postMeta[s].draft);

// --- Home page ---
const home = await checkPage('index.html', 'home');
if (home) {
  const css = collectCss(home) + (await collectLinkedCss(home));
  for (const [sel, needle] of CORE) {
    const rules = rulesFor(css, sel);
    const unscoped = rules.filter((r) => !r.selectorText.includes('[data-astro-cid'));
    ok(unscoped.length > 0, `${sel} has an unscoped (global) rule`);
    if (unscoped.length > 0) {
      ok(
        unscoped.some((r) => r.body.replace(/\s/g, '').includes(needle)),
        `${sel} rule includes ${needle}`
      );
    }
  }
  ok(!home.includes('id="grid"'), 'home has no separate Photos grid (removed Dec 27, 2026)');
  const posts = (home.match(/class="post"/g) || []).length;
  ok(posts === published.length, `home lists all ${published.length} published posts (found ${posts})`);
  const covers = (home.match(/class="post-cover"/g) || []).length;
  const withCovers = published.filter((s) => postMeta[s].cover).length;
  ok(covers === withCovers, `home shows covers for ${withCovers} posts (found ${covers})`);
}

// --- Post pages ---
for (const slug of slugs) {
  const body = await checkPage(`posts/${slug}.html`, `post ${slug}`);
  if (body) {
    ok(body.includes('class="article-title"'), `post ${slug} has article title header`);
    ok(body.includes('class="article-body"'), `post ${slug} has article body column`);
    const css = collectCss(body) + (await collectLinkedCss(body));
    const titleRules = rulesFor(css, '.article-title').filter((r) => !r.selectorText.includes('[data-astro-cid'));
    ok(titleRules.length > 0, `post ${slug} article styles are global (unscoped)`);
  }
}

// --- Tag pages ---
// Tags come from post frontmatter; parse them cheaply from the MDX sources.
const tagSet = new Set();
for (const slug of slugs) {
  const src = readFileSync(join(postsDir, `${slug}.mdx`), 'utf8');
  const m = src.match(/^tags:\s*\[([^\]]*)\]/m);
  if (m) m[1].split(',').forEach((t) => tagSet.add(t.trim().replace(/^["']|["']$/g, '')));
}
for (const tag of tagSet) {
  if (!tag) continue;
  const body = await checkPage(`tags/${tag}.html`, `tag ${tag}`);
  if (body) {
    ok(body.includes('class="tag-list"'), `tag ${tag} page lists its posts`);
  }
}
for (const slug of slugs) {
  const page = await getPage(`posts/${slug}.html`);
  if (page.status === 200 && tagSet.size > 0) {
    ok(page.body.includes('/tags/'), `post ${slug} links to tag pages`);
  }
}

// --- Sitemap ---
const sm = await getPage('sitemap-index.xml');
ok(sm.status === 200 && sm.body.includes('sitemap-0.xml'), 'sitemap-index.xml present and lists sitemap-0.xml');

// --- Admin panel ---
const adm = await getPage('admin/index.html');
ok(adm.status === 200 && adm.body.includes('sveltia-cms'), 'admin page present and loads the CMS');
const admCfg = await getPage('admin/config.yml');
ok(admCfg.status === 200 && admCfg.body.includes('minsohng/Grainissue'), 'admin config present and points at the repo');
ok(admCfg.body.includes('cloudinary') && admCfg.body.includes('go83epgp'), 'admin config wires the Cloudinary media library');

if (failures.length) {
  console.error(`\n${failures.length} check(s) FAILED`);
  process.exit(1);
}
console.log(`\nAll checks passed (${liveBase ? 'live: ' + liveBase : 'dist'})`);
