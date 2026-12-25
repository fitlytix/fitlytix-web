// What every form on the site shares: saying what's wrong beside the field, and sending to the database as nobody in particular.
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../facts.ts';
import { $, $$, need } from './dom.ts';

export const isEmail = (s: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
/** An Indian mobile, with or without +91 or a leading 0, or any number written the international way. */
export const isPhone = (s: string): boolean => {
  const digits = s.replace(/[\s\-().]/g, '');
  return /^(\+?91|0)?[6-9]\d{9}$/.test(digits) || /^\+\d{8,15}$/.test(digits);
};

/** Marks fields that need another look and goes to the first. True when there were none. */
export function check(form: HTMLFormElement, wrong: [string, string | false][]): boolean {
  let first: HTMLElement | null = null;
  for (const [id, message] of wrong) {
    const input = need(`#${id}`, form), line = need(`#${id}-error`, form);
    line.textContent = message || '';
    line.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    if (message) first ??= input;
  }
  first?.focus();
  return !first;
}
/** Once a field is being put right, stop saying it's wrong. */
export function forgive(form: HTMLFormElement): void {
  form.addEventListener('input', (e) => {
    const input = (e.target as HTMLElement).closest('[aria-invalid]'), line = input && $(`#${input.id}-error`, form);
    input?.removeAttribute('aria-invalid');
    if (line) line.hidden = true;
  });
}

export function busy(button: HTMLButtonElement, on: boolean, label?: string): void {
  button.disabled = on;
  button.classList.toggle('busy', on);
  if (label) need('.label', button).textContent = label;
}
export function complain(message: string, id = 'problem'): void {
  const box = need(`#${id}`);
  box.textContent = message;
  box.hidden = false;
  box.scrollIntoView({ block: 'nearest' });
}
export const quiet = (id = 'problem'): void => { need(`#${id}`).hidden = true; };

/** Swaps the form for what happened, and tells a screen reader. */
export function done(email?: string): void {
  if (email) for (const el of $$('[data-email]')) el.textContent = email;
  need('[data-form]').hidden = true;
  const sent = need('[data-sent]');
  sent.hidden = false;
  sent.focus({ preventScroll: true });
  sent.scrollIntoView({ block: 'nearest' });
}

export type Sent = 'ok' | 'offline' | 'too many' | 'refused';
/**
 * Adds one row, always as a visitor. Never through the signed-in client: someone who has just followed an email link would send
 * their own session along, and the tables only accept rows from people who aren't signed in.
 */
export async function add(table: 'demo_requests' | 'deletion_requests', row: Record<string, string>): Promise<Sent> {
  try {
    const answer = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, authorization: `Bearer ${SUPABASE_ANON_KEY}`, 'content-type': 'application/json', 'content-profile': 'public' },
      body: JSON.stringify(row),
    });
    if (answer.ok) return 'ok';
    const why = await answer.text().catch(() => '');
    console.error(`${table} said no`, answer.status, why);
    return /too many requests/i.test(why) ? 'too many' : 'refused';
  } catch (error) {
    console.error(`${table} could not be reached`, error);
    return 'offline';
  }
}
