// Sign-in links from emails. Supabase runs the accounts; this turns a link into a session long enough to set a password.
//
//   /welcome/?token_hash=…&link=invite|recovery        what our emails send now. Not used up until somebody presses Continue,
//                                                      because WhatsApp, Telegram and mail scanners open links too.
//   /welcome/#access_token=…&refresh_token=…&type=…    links that went through Supabase first, from older emails and the app
//   /welcome/#error=…&error_code=otp_expired           the same, already used or too old
//   /welcome/?link=invite|recovery                     our own, after a link was opened and the page was refreshed
import { createClient, type AuthError, type User } from '@supabase/supabase-js';
import { MIN_PASSWORD, SUPABASE_ANON_KEY, SUPABASE_URL } from '../facts.ts';

export const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { detectSessionInUrl: true, flowType: 'implicit', persistSession: true } });

export type LinkType = 'invite' | 'recovery';
export interface Link {
  tokenHash: string | null; linkType: LinkType; resuming: boolean; accessToken: string | null; refreshToken: string | null; type: string | null;
  error: string | null; errorCode: string | null; isClient: boolean;
}
export type Opened = { ok: true; user: User } | { ok: false; reason: 'expired' | 'missing' | 'failed' | 'retry'; message: string };

export function readLink(): Link {
  const hash = new URLSearchParams(location.hash.replace(/^#/, '')), query = new URLSearchParams(location.search);
  return {
    tokenHash: query.get('token_hash'),
    linkType: query.get('link') === 'recovery' ? 'recovery' : 'invite',
    resuming: query.has('link') && !query.get('token_hash'),
    accessToken: hash.get('access_token'),
    refreshToken: hash.get('refresh_token'),
    type: hash.get('type'),
    error: hash.get('error') ?? query.get('error'),
    errorCode: hash.get('error_code') ?? query.get('error_code'),
    isClient: query.get('type') === 'client', // the app adds this when a member is invited, not a trainer
  };
}

/** Takes the tokens out of the address bar, history and any screenshot. What kind of link it was stays, for a refresh. */
const hideTokens = (type: LinkType): void => history.replaceState(null, '', `${location.pathname}?link=${type}`);

const USED = 'Links work once and stop after a while, for safety. This one has been used or is too old.';
const UNKNOWN = 'Something went wrong. Ask for a new link and try that.';
export const OFFLINE = 'We couldn’t connect. Check your internet and try again.';
/** The request never got there, so nothing was used up and nothing was decided. */
export const offline = (error: AuthError | null): boolean => error?.name === 'AuthRetryableFetchError' && (error.status ?? 0) < 500;
/** Supabase's messages, in words that say what to do. Anything we don't recognise is passed on as it is. */
export function explain(message?: string): string {
  if (!message) return UNKNOWN;
  const text = message.replace(/\+/g, ' ');
  if (/expired|invalid/i.test(text)) return USED;
  if (/should be at least/i.test(text)) return `Use at least ${MIN_PASSWORD} characters.`;
  if (/same.*password|different from the old/i.test(text)) return 'That’s your old password. Choose a different one.';
  if (/rate limit|too many/i.test(text)) return 'Too many tries. Wait a minute and try again.';
  if (/session missing/i.test(text)) return 'This page has timed out. Get a new link at fitlytix.in/forgot-password and try again.';
  return text;
}

/** For a refresh, and for links that were already spent on the way here. */
export async function openSession(link: Link): Promise<Opened> {
  if (link.error || link.errorCode) {
    // Never the text from the address: anyone can write a link to this page.
    const old = link.errorCode === 'otp_expired' || link.error === 'access_denied';
    return { ok: false, reason: old ? 'expired' : 'failed', message: old ? USED : UNKNOWN };
  }
  if (!link.accessToken) {
    // Only after a refresh. Otherwise anybody opening this page on a shared computer could set a new password for the last person.
    const session = link.resuming ? (await client.auth.getSession()).data.session : null;
    return session ? { ok: true, user: session.user } : { ok: false, reason: 'missing', message: '' };
  }
  const { data, error } = await client.auth.setSession({ access_token: link.accessToken, refresh_token: link.refreshToken ?? '' });
  // The tokens stay in the address until they have worked, so a refresh is all it takes.
  if (offline(error)) return { ok: false, reason: 'failed', message: 'We couldn’t connect. Check your internet, then refresh this page.' };
  if (error || !data.session) return { ok: false, reason: 'expired', message: explain(error?.message) };
  hideTokens(link.type === 'recovery' ? 'recovery' : 'invite');
  return { ok: true, user: data.session.user };
}

/** Uses up the link. `retry` means it's still good and only the connection failed. */
export async function redeem(link: Link): Promise<Opened> {
  const { data, error } = await client.auth.verifyOtp({ token_hash: link.tokenHash ?? '', type: link.linkType });
  if (error || !data.session) {
    const status = error?.status ?? 0;
    if (offline(error)) return { ok: false, reason: 'retry', message: OFFLINE };
    if (status === 429 || status >= 500) return { ok: false, reason: 'retry', message: 'We’re having trouble right now. Wait a minute and try again.' };
    return { ok: false, reason: 'expired', message: explain(error?.message) };
  }
  hideTokens(link.linkType);
  return { ok: true, user: data.session.user };
}

/** Nice to show, never needed. */
export async function gymName(user: User): Promise<string | null> {
  const id = user.user_metadata?.gym_id as string | undefined;
  if (!id) return null;
  try {
    const { data } = await client.from('gyms').select('name').eq('id', id).single<{ name: string }>();
    return data?.name ?? null;
  } catch { return null; }
}

/** Closes a trainer's invite. If it fails the account still works, so nobody is stopped by it. */
export async function acceptInvite(user: User): Promise<void> {
  if (!user.email) return;
  try { await client.from('trainer_invites').update({ status: 'accepted' }).eq('email', user.email); } catch { /* see above */ }
}

/** Forgets the visitor. The app has its own sign-in, and this may be somebody else's computer. */
export async function leave(): Promise<void> {
  history.replaceState(null, '', location.pathname);
  try { await client.auth.signOut({ scope: 'local' }); } catch { /* the password is already saved */ }
}

export const rules = (password: string): Record<'length' | 'letter' | 'number', boolean> => ({ length: password.length >= MIN_PASSWORD, letter: /[A-Za-z]/.test(password), number: /[0-9]/.test(password) });
