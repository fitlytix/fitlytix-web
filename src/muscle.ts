// What the home page says about one muscle. The page is written with the first one, and src/client/home.ts swaps in the others.
import type { Muscle } from './muscles.ts';

/** On offer as buttons, front to back. Touching the body itself reaches all of them. */
export const OFFERED = ['chest', 'front_delts', 'biceps', 'abs', 'obliques', 'quads', 'lats', 'triceps', 'glutes', 'hamstrings', 'calves', 'lower_back'];

export const about = (m: Muscle, latin = m.latin): string =>
  `<p class="muscle-name"><b>${m.label}</b> <span>${latin}</span></p><p>${m.about}</p>` +
  `<p class="muscle-count">${m.main ? `<b>${m.main}</b> ${m.main === 1 ? 'exercise trains' : 'exercises train'} it most` : 'Nothing is only for this one. These work it'}</p>` +
  `<ul class="muscle-list">${m.names.map((n) => `<li>${n}</li>`).join('')}</ul>`;
