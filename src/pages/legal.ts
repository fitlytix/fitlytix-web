import { readFileSync } from 'node:fs';
import { each } from '../parts.ts';
import { opening, type Page } from '../layout.ts';

// The wording lives in src/legal and is a legal document. This only adds the frame and a list of its sections.
const page = (name: 'privacy' | 'terms', title: string, description: string, intro: string): Page => {
  const sections: [string, string][] = [];
  const text = readFileSync(`src/legal/${name}.html`, 'utf8').replace(/<br\s*\/>/g, '<br>').replace(/<h2>([\s\S]*?)<\/h2>/g, (_, heading: string) => {
    const id = heading.replace(/<[^>]+>|&\w+;|^\s*\d+\.\s*/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    sections.push([id, heading]);
    return `<h2 id="${id}">${heading}</h2>`;
  });
  return {
    path: `/${name}/`, weight: 0.4, title: `${title} | Fitlytix`, description, scripts: ['legal'],
    body: `${opening(`<h1>${title}</h1><p class="lead">${intro}</p>`)}
<div class="part tight"><div class="wrap legal"><details class="toc"><summary>On this page</summary><nav aria-label="On this page">${each(sections, ([id, heading]) => `<a href="#${id}">${heading}</a>`)}</nav></details>
<article class="prose">
${text}</article></div></div>`,
  };
};

export const privacy = page('privacy', 'Privacy Policy', 'How FITLYTIX handles personal data in the app and on fitlytix.in: what is collected, why, who it is shared with, how long it is kept, and your rights.', 'Version 1.1 · Effective 1 January 2027');
export const terms = page('terms', 'Terms of Service', 'The terms for using the FITLYTIX app and website: accounts, gyms, trainers, members, fees, health and safety, and how disputes are handled.', 'Version 1.1 · Effective 1 January 2027');
