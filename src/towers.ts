import { each } from './parts.ts';
import { HEIGHT, MONTH, WIDTH, count } from './month.ts';

const bars = (state: string): string => each(MONTH.filter((s) => s.state === state), ({ x, tall }) => `M${x} ${HEIGHT}V${HEIGHT - tall}`);

/** Every session of a month at the demo gym, one tower each. Solid is done, short is missed, outlined is booked. */
export const month = (): string => `<div class="month"><svg viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="A month of sessions at our demo gym, one bar each: ${count('d')} done, ${count('m')} missed, ${count('b')} still to come.">
<defs><linearGradient id="lit" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="${HEIGHT}"><stop offset="0" class="lit-top"/><stop offset="1" class="lit-foot"/></linearGradient></defs>
<path class="done" stroke="url(#lit)" d="${bars('d')}"/><path class="missed" d="${bars('m')}"/><g class="booked">${each(MONTH.filter((s) => s.state === 'b'), ({ x, tall }) => `<rect x="${x - 1.4}" y="${HEIGHT - tall - 1}" width="2.8" height="${tall + 4}" rx="1.4"/>`)}</g>
<path class="picked" d=""/></svg><div class="month-tip" hidden></div></div>`;
export { count, MONTH };
