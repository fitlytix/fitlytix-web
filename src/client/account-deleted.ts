import { $$ } from './dom.ts';

const all = $$('[data-status]'), asked = new URLSearchParams(location.search).get('status');
const status = all.some((el) => el.dataset.status === asked) ? asked : 'invalid';
for (const el of all) el.hidden = el.dataset.status !== status;
