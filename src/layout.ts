import { icon } from './icons.ts';
import { EMAIL, ORIGIN, SUPABASE_URL, WHATSAPP_SALES } from './facts.ts';
import { button, dots, each, esc, face, logo, scene, type Scene } from './parts.ts';
import { LOOKS } from './looks.ts';
import { wearKept } from './wear.ts';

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
}

const NAV: [string, string][] = [
  ['/for-gyms/', 'Owners'], ['/for-trainers/', 'Trainers'], ['/for-members/', 'Members'], ['/features/', 'Features'], ['/pricing/', 'Pricing'],
];
const here = (path: string, href: string): string => (href === path ? ' aria-current="page"' : '');
const link = (path: string) => ([href, label]: [string, string]): string => `<li><a href="${href}"${here(path, href)}>${label}</a></li>`;
const brand = `<a class="brand" href="/" aria-label="Fitlytix, home">${logo(30)}<span>Fitlytix</span></a>`;
/** The three people Fitlytix is for, with a face each. */
export const WHO = [
  ['/for-gyms/', 'I own a gym', 'See everything, even on your day off', 'kavitha'],
  ['/for-trainers/', 'I’m a trainer', 'Coach more, write less', 'arjun'],
  ['/for-members/', 'I’m a member', 'See your plan and your progress', 'karthik'],
] as const;
export const who = (path = ''): string => `<ul class="who">${each(WHO, ([href, title, text, name]) => `<li><a href="${href}"${here(path, href)}>${face(name)}<span><b>${title}</b><small>${text}</small></span>${icon('next', 20)}</a></li>`)}</ul>`;

const header = (path: string): string => `<header class="top"><div class="wrap">
${brand}
<nav aria-label="Main"><ul>${each(NAV, link(path))}</ul></nav>
<div class="top-end"><a class="signin" href="/sign-in/"${here(path, '/sign-in/')}>Sign in</a>${path === '/demo/' ? '' : button('/demo/', 'Book a demo', { small: true })}<a class="burger" href="#site-map">${icon('menu')}<span class="sr">Menu</span></a></div>
</div></header>
<dialog class="menu" id="menu" aria-label="Menu"><div class="menu-top">${brand}<button class="round" type="button" data-close><span class="sr">Close menu</span>${icon('close')}</button></div>
${who(path)}
<ul class="menu-more">${each([['/features/', 'Features'], ['/pricing/', 'Pricing'], ['/faq/', 'Questions'], ['/support/', 'Support'], ['/sign-in/', 'Sign in']], link(path))}</ul>
<div class="menu-end">${button('/demo/', 'Book a demo')}${dots()}</div></dialog>`;

const FOOT: [string, [string, string][]][] = [
  ['Fitlytix', [['/for-gyms/', 'For gym owners'], ['/for-trainers/', 'For trainers'], ['/for-members/', 'For members'], ['/features/', 'Features'], ['/pricing/', 'Pricing'], ['/demo/', 'Book a demo']]],
  ['Help', [['/support/', 'Support'], ['/faq/', 'Questions'], ['/sign-in/', 'Sign in'], ['/forgot-password/', 'Forgot password'], [WHATSAPP_SALES, 'WhatsApp us'], [`mailto:${EMAIL}`, EMAIL]]],
  ['Legal', [['/privacy/', 'Privacy policy'], ['/terms/', 'Terms of service'], ['/delete-account/', 'Delete account']]],
];
const footer = `<footer class="foot" id="site-map"><div class="wrap">
<div class="foot-top"><p class="foot-line">Be the gym nobody quits.</p><div class="foot-colour" hidden data-needs-script><span>Pick a colour</span>${dots()}</div></div>
<nav class="foot-links" aria-label="All pages">${each(FOOT, ([title, links]) => `<div><h2>${title}</h2><ul>${each(links, ([href, label]) =>
  `<li><a href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${label}</a></li>`)}</ul></div>`)}</nav>
<p class="small foot-end">${logo(26)}<span>© FITLYTIX LABS LLP, Villupuram, Tamil Nadu. The gym and the people in our pictures are made up.</span></p>
</div></footer>`;

/** What a page may load: only this site and our database. Hashes let the few lines inside a page run. */
const policy = (hashes: string[]): string => [
  "default-src 'self'", "img-src 'self' data:", "style-src 'self' 'unsafe-inline'", `script-src 'self'${hashes.map((h) => ` 'sha256-${h}'`).join('')}`,
  `connect-src 'self' ${SUPABASE_URL}`, `form-action 'self' ${SUPABASE_URL}`, "base-uri 'none'", "object-src 'none'",
].join('; ');

/** Somebody new to a page starts at its top. Not after a link into the middle, a refresh or the back button: then all of it has to be there at once. */
const fromTop = "(function(){var n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='navigate'&&!location.hash&&n.name.indexOf('#')<0)document.documentElement.classList.add('fresh')})()";

export interface Files { css: string; script: (name: string) => string; font: string; hash: (text: string) => string }

export function render(page: Page, files: Files): string {
  const { path, title, description, body, scripts = [], first, data, kind = 'public' } = page, early = kind === 'account' ? wearKept : `${wearKept};${fromTop}`;
  const account = kind === 'account', url = ORIGIN + path, open = !account && path !== '/404.html';
  return `<!doctype html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy([...(first ? [first] : []), early].map(files.hash))}">
${first ? `<script>${first}</script>\n` : ''}<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="${LOOKS[0].p.bg}">
<script>${early}</script>
${open ? `<link rel="canonical" href="${url}">
<meta property="og:site_name" content="Fitlytix">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}/assets/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Be the gym nobody quits. A small gym in 3D, built round a phone that shows Fitlytix.">
<meta name="twitter:card" content="summary_large_image">
` : `<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
`}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" type="image/png" sizes="512x512">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="${files.font}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${files.css}">
${each(account ? scripts : ['site', ...scripts], (s) => `<script type="module" src="${files.script(s)}"></script>\n`)}${data ? `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body${account ? ' class="account"' : ''}>
<a class="skip" href="#main">Skip to the page</a>
${account ? body : `${header(path)}\n<main id="main">\n${body}\n</main>\n${footer}`}
</body>
</html>
`;
}

/** What a page opens with: the words, and a picture beside them. */
export const opening = (words: string, picture = '', cls = ''): string => `<section class="open${cls && ` ${cls}`}"><div class="wrap${picture ? ' two' : ''}"><div class="open-words">${words}</div>${picture && `<div class="open-picture">${picture}</div>`}</div></section>`;

/** Pages with one job: the gym beside it on a wide screen, the job, and a way out. */
export const job = (inside: string, { out = '<a href="/support/">Get help</a>' } = {}): string => `<div class="job">
<aside class="job-side" aria-hidden="true"><p>Your gym,<br>in your pocket.</p>${each(LOOKS, ({ id }) => `<img class="in-${id}" src="/assets/gym/${id}/tall-800.avif" srcset="/assets/gym/${id}/tall-800.avif 800w, /assets/gym/${id}/tall-1200.avif 1200w" sizes="42vw" width="400" height="440" alt="" loading="lazy">`)}</aside>
<main id="main" class="job-main">${brand}
<div class="job-box">${inside}</div>
<p class="job-out">${out}<a href="/">fitlytix.in</a></p></main></div>`;

/** The way every public page ends. */
export const ending = (title: string, line: string, { buttons = `${button('/demo/', 'Book a demo')}${button(WHATSAPP_SALES, 'WhatsApp us', { kind: 'soft', icon: 'whatsapp' })}`, picture = 'hello' }: { buttons?: string; picture?: Scene } = {}): string => `<section class="end"><div class="wrap"><div><h2>${title}</h2><p class="lead">${line}</p>
<div class="row">${buttons}</div></div>${scene(picture)}</div></section>`;
