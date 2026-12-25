import { icon } from '../icons.ts';
import { each } from '../parts.ts';
import { ending, floor, type Page } from '../layout.ts';
import { GROUPS } from '../questions.ts';

const words = (html: string): string => html.replace(/<\/p><p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

export const faq: Page = {
  path: '/faq/',
  weight: 0.7,
  title: 'Questions and answers | Fitlytix',
  description: 'Price, setup, trainers leaving, your data and signing in. Everything gym owners, trainers and members ask us, with search.',
  scripts: ['find'],
  data: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: GROUPS.flatMap((g) => g.list).map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: words(a) } })) },
  body: `${floor('<h1>Ask away.</h1><p class="lead">What owners, trainers and members ask us. If yours isn’t here, message us and a person answers.</p>')}
<section class="part tight"><div class="wrap narrow" data-find><div class="finder"><div class="search" hidden data-needs-script>${icon('search')}<label class="sr" for="find">Search the questions</label><input id="find" type="search" placeholder="Search, like “password” or “GST”" autocomplete="off"></div>
<nav class="jump" aria-label="Topics">${each(GROUPS, (g) => `<a href="#${g.id}">${g.short}</a>`)}</nav><p class="sr" role="status" data-found></p></div>
${each(GROUPS, (g) => `<section class="faq-group" id="${g.id}" data-group><h2>${g.title}</h2><div class="qs">${each(g.list, ({ q, a }) => `<details class="q" data-item><summary><span>${q}</span>${icon('plus', 20)}</summary><div class="a">${a}</div></details>`)}</div></section>`)}
<p class="nothing lead" data-nothing hidden>No answer to that yet. <a href="/support/#write">Ask us</a> and a person replies.</p></div></section>
${ending('Still wondering?', 'Ask on WhatsApp, or book a demo and we’ll answer it with the app open.')}`,
};
