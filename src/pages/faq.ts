import { icon } from '../icons.ts';
import { each } from '../parts.ts';
import { ending, opening, type Page } from '../layout.ts';
import { GROUPS } from '../questions.ts';

const words = (html: string): string => html.replace(/<\/p><p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

export const faq: Page = {
  path: '/faq/',
  weight: 0.7,
  title: 'Questions and answers | Fitlytix',
  description: 'What it costs, how setup works, what happens when a trainer leaves, who sees what and how to sign in. Short answers for owners, trainers and members.',
  scripts: ['find'],
  data: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: GROUPS.flatMap((g) => g.list).map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: words(a) } })) },
  body: `${opening('<h1>Ask us anything.</h1><p class="lead">Short, straight answers. If your question isn’t here, write to us and a person answers.</p>', '', 'middle')}
<section><div class="wrap ask" data-find><div class="finder"><div class="search" hidden data-needs-script>${icon('search')}<label class="sr" for="find">Search the questions</label><input id="find" type="search" placeholder="Try “password” or “GST”" autocomplete="off"></div>
<nav class="jump" aria-label="Topics">${each(GROUPS, (g) => `<a href="#${g.id}">${g.short}</a>`)}</nav><p class="sr" role="status" data-found></p></div>
<div>${each(GROUPS, (g) => `<section class="faq-group" id="${g.id}" data-group><h2>${g.title}</h2><div class="qs">${each(g.list, ({ q, a }) => `<details class="q" data-item><summary><span>${q}</span>${icon('plus', 20)}</summary><div class="a">${a}</div></details>`)}</div></section>`)}
<p class="nothing lead" data-nothing hidden>Nothing about that yet. <a href="/support/#write">Ask us</a>, and a person answers.</p></div></div></section>
${ending('Didn’t find it?', 'Send it to us on WhatsApp. Or see the app on a call, and ask while you look.', { picture: 'help' })}`,
};
