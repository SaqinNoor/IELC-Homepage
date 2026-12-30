import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const SITE_URL = 'https://ielc-homepage.vercel.app';
const SITEMAP_FILE = 'sitemap.xml';

const escapeXml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

function getLastModified(sources) {
  // Use the latest commit touching the page so <lastmod> reflects a real
  // content change instead of every deploy.
  try {
    const date = execFileSync(
      'git',
      ['log', '-1', '--format=%cs', '--', ...sources],
      { cwd: rootDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  } catch {
    // Git metadata unavailable (e.g. source archive): fall back to today's UTC date.
  }
  return new Date().toISOString().slice(0, 10);
}

const pages = [
  {
    path: '/',
    sources: ['index.html'],
    images: ['/IELC-logo.svg', '/moderator%20image.webp', '/events-bg.webp'],
  },
  {
    path: '/ec.html',
    sources: ['ec.html'],
    images: ['/ec-bg.webp', '/9th%20EC/1)Siam.webp', '/9th%20EC/2)Ridan.webp'],
  },
  {
    path: '/8th-ec.html',
    sources: ['8th-ec.html'],
    images: ['/ec-bg.webp', '/8th%20EC/Ahmad%20Abid%20Ahsan-President.webp'],
  },
  {
    path: '/7th-ec.html',
    sources: ['7th-ec.html'],
    images: ['/ec-bg.webp'],
  },
  {
    path: '/6th-ec.html',
    sources: ['6th-ec.html'],
    images: ['/ec-bg.webp', '/6th%20EC/Zaheen%20Naveed%20Haque(President).webp'],
  },
  {
    path: '/5th-ec.html',
    sources: ['5th-ec.html'],
    images: ['/ec-bg.webp'],
  },
  {
    path: '/events.html',
    sources: ['events.html'],
    images: [
      '/events-bg.webp',
      '/NELC/6nelc.webp',
      '/NELC/5nelc.webp',
      '/NELC/4nelc.webp',
      '/NELC/3nelc.webp',
      '/NELC/2nelc.webp',
      '/NELC/1nelc.webp',
      '/Eloquence/3eloquence.webp',
      '/Eloquence/2eloquence.webp',
      '/Eloquence/1eloquence.webp',
    ],
  },
];

const renderImage = (imagePath) =>
  [
    '    <image:image>',
    `      <image:loc>${escapeXml(`${SITE_URL}${imagePath}`)}</image:loc>`,
    '    </image:image>',
  ].join('\n');

const renderPage = (page) =>
  [
    '  <url>',
    `    <loc>${escapeXml(`${SITE_URL}${page.path}`)}</loc>`,
    `    <lastmod>${getLastModified(page.sources)}</lastmod>`,
    ...page.images.map(renderImage),
    '  </url>',
  ].join('\n');

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ...pages.map(renderPage),
  '</urlset>',
  '',
].join('\n');

const publicOnly = process.argv.includes('--public');
const targets = publicOnly
  ? [resolve(rootDir, 'public', SITEMAP_FILE)]
  : [resolve(rootDir, 'dist', SITEMAP_FILE)];

for (const target of targets) {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, sitemap);
}

const imageCount = pages.reduce((total, page) => total + page.images.length, 0);
console.log(
  `✓ ${SITEMAP_FILE} written with ${pages.length} pages and ${imageCount} images to ${targets
    .map((target) => target.replace(`${rootDir}/`, ''))
    .join(', ')}`,
);
