import { icon } from './icons.ts';
import { EMAIL, ORIGIN, SUPABASE_URL, WHATSAPP_SALES } from './facts.ts';
import { button, each, esc, logo } from './parts.ts';

export interface Page {
  /** Where it lives: '/', '/pricing/', '/404.html'. */
  path: string;
  title: string;
  description: string;
  body: string;
  /** Scripts from src/client to load, without the ending. */
  scripts?: string[];
  /** Runs before anything else, as plain text in the page. */
  first?: string;
  /** Structured data for search engines. */
  data?: object;
  /** `account` pages have no menu and are kept out of search. */
  kind?: 'public' | 'account';
  /** How often it changes, for the sitemap. Leave out to keep it off the sitemap. */
  weight?: number;
  /** Photo to fetch early. */
  hero?: string;
}

const NAV: [string, string][] = [
  ['/for-gyms/', 'Owners'], ['/for-trainers/', 'Trainers'], ['/for-members/', 'Members'], ['/features/', 'Features'], ['/pricing/', 'Pricing'],
];
const link = (path: string) => ([href, label]: [string, string]): string => `<li><a href="${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a></li>`;
const brand = `<a class="brand" href="/" aria-label="Fitlytix, home">${logo(30)}<span>Fitlytix</span></a>`;

const header = (path: string): string => `<header class="top"><div class="wrap">
${brand}
<nav aria-label="Main"><ul>${each(NAV, link(path))}</ul></nav>
<div class="top-end"><a class="signin" href="/sign-in/"${path === '/sign-in/' ? ' aria-current="page"' : ''}>Sign in</a>${path === '/demo/' ? '' : button('/demo/', 'Book a demo', { small: true })}<a class="burger" href="#site-map">${icon('menu')}<span class="sr">Menu</span></a></div>
</div></header>
<dialog class="menu" id="menu" aria-label="Menu"><div class="menu-top">${brand}<button class="round" type="button" data-close><span class="sr">Close menu</span>${icon('close')}</button></div>
<ul class="menu-big">${each(NAV, link(path))}</ul>
<ul class="menu-small">${each([['/demo/', 'Book a demo'], ['/sign-in/', 'Sign in'], ['/support/', 'Support'], ['/faq/', 'Questions']], link(path))}</ul></dialog>`;

const FOOT: [string, [string, string][]][] = [
  ['Fitlytix', [['/for-gyms/', 'For gym owners'], ['/for-trainers/', 'For trainers'], ['/for-members/', 'For members'], ['/features/', 'Everything it does'], ['/pricing/', 'Pricing'], ['/demo/', 'Book a demo']]],
  ['Help', [['/support/', 'Support'], ['/faq/', 'Questions'], ['/sign-in/', 'Sign in'], ['/forgot-password/', 'Forgot password'], [WHATSAPP_SALES, 'WhatsApp us'], [`mailto:${EMAIL}`, EMAIL]]],
  ['Legal', [['/privacy/', 'Privacy policy'], ['/terms/', 'Terms of service'], ['/delete-account/', 'Delete account']]],
];
const footer = `<footer class="foot floor" id="site-map"><div class="wrap">
<div class="foot-line">${logo(44)}<p>Every rep on the record.</p></div>
<nav class="foot-links" aria-label="All pages">${each(FOOT, ([title, links]) => `<div><h2>${title}</h2><ul>${each(links, ([href, label]) =>
  `<li><a href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${label}</a></li>`)}</ul></div>`)}</nav>
<p class="small">© FITLYTIX LABS LLP. Made for gyms in India. The gym and people in our photos of the app are made up.</p>
</div></footer>`;

/** What a page may load: only this site and our database. Hashes let the few lines inside a page run. */
const policy = (hashes: string[]): string => [
  "default-src 'self'", "img-src 'self' data:", "style-src 'self' 'unsafe-inline'", `script-src 'self'${hashes.map((h) => ` 'sha256-${h}'`).join('')}`,
  `connect-src 'self' ${SUPABASE_URL}`, `form-action 'self' ${SUPABASE_URL}`, "base-uri 'none'", "object-src 'none'",
].join('; ');

export interface Files { css: string; script: (name: string) => string; font: string; hash: (text: string) => string }

export function render(page: Page, files: Files): string {
  const { path, title, description, body, scripts = [], first, data, kind = 'public', hero } = page;
  const account = kind === 'account', url = ORIGIN + path, open = !account && path !== '/404.html';
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy(first ? [files.hash(first)] : [])}">
${first ? `<script>${first}</script>\n` : ''}<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#2A241C">
${open ? `<link rel="canonical" href="${url}">
<meta property="og:site_name" content="Fitlytix">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}/assets/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Fitlytix. Every rep on the record.">
<meta name="twitter:card" content="summary_large_image">
` : `<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
`}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" type="image/png" sizes="512x512">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="${files.font}" as="font" type="font/woff2" crossorigin>
${hero ? `<link rel="preload" as="image" type="image/avif" imagesrcset="/assets/screens/${hero}-480.avif 480w, /assets/screens/${hero}.avif 780w" imagesizes="300px">\n` : ''}<link rel="stylesheet" href="${files.css}">
${each(account ? scripts : ['site', ...scripts], (s) => `<script type="module" src="${files.script(s)}"></script>\n`)}${data ? `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body${account ? ' class="account"' : ''}>
<a class="skip" href="#main">Skip to the page</a>
${account ? body : `${header(path)}\n<main id="main">\n${body}\n</main>\n${footer}`}
</body>
</html>
`;
}

/** The deep panel a page opens on. */
export const floor = (inside: string, cls = ''): string => `<section class="floor open${cls ? ` ${cls}` : ''}"><div class="wrap">${inside}</div></section>`;

/** Pages with one job: our mark, the job, and a way out. */
export const job = (inside: string, { out = '<a href="/support/">Get help</a>' } = {}): string => `<div class="job">
<aside class="floor job-side" aria-hidden="true"><div>${logo(72)}<p>Every rep<br>on the record.</p></div></aside>
<main id="main" class="job-main"><a class="brand" href="/" aria-label="Fitlytix, home">${logo(30)}<span>Fitlytix</span></a>
<div class="job-box">${inside}</div>
<p class="job-out">${out}<a href="/">fitlytix.in</a></p></main></div>`;

/** The way every public page ends. */
export const ending = (title: string, line: string, buttons = `${button('/demo/', 'Book a demo')}${button(WHATSAPP_SALES, 'Ask on WhatsApp', { kind: 'soft', icon: 'whatsapp' })}`): string => `<section class="floor end"><div class="wrap"><h2>${title}</h2><p>${line}</p>
<div class="row">${buttons}</div></div></section>`;
