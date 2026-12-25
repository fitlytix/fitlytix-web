// A stand-in for Supabase, so that no test ever reaches the real one. It answers the calls the site makes and writes each of them down.
// Anything else outside this site is refused and written down too.
import type { Page, Request } from '@playwright/test';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../src/facts.ts';

export interface Call { method: string; path: string; body: unknown; as: 'visitor' | 'signed in' | 'nobody' }
export interface Answer { status: number; body?: unknown }
/** What to answer instead of "fine", by the end of the path: `verify`, `demo_requests`. `offline` cuts the line. */
export type Answers = Record<string, Answer | 'offline'>;
export type Role = 'trainer' | 'client';

export const TOKEN_HASH = 'pkce_0f3b6a1c9d', GYM_ID = '7d0c1c52-6a0f-4a53-9d3e-0d9f5b1f7a11';
const part = (o: object): string => Buffer.from(JSON.stringify(o)).toString('base64url');
export const person = (role: Role): { id: string; email: string; aud: string; user_metadata: object } => ({
  id: 'b8f5a7de-3f61-4a0e-8a55-51f7f7a0c111', aud: 'authenticated', email: role === 'client' ? 'member@example.com' : 'trainer@example.com', user_metadata: { role, full_name: 'Test Person', gym_id: GYM_ID },
});
export const session = (role: Role): Record<string, unknown> & { access_token: string; refresh_token: string } => {
  const expires_at = Math.floor(Date.now() / 1000) + 3600;
  return { access_token: `${part({ alg: 'HS256', typ: 'JWT' })}.${part({ sub: person(role).id, role: 'authenticated', aud: 'authenticated', exp: expires_at })}.c2lnbmVk`, refresh_token: 'refresh-me', token_type: 'bearer', expires_in: 3600, expires_at, user: person(role) };
};

const sent = (r: Request): unknown => {
  const raw = r.postData();
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return Object.fromEntries(new URLSearchParams(raw)); }
};
const whoAsks = (r: Request): Call['as'] => {
  const auth = r.headers()['authorization'];
  return !auth ? 'nobody' : auth === `Bearer ${SUPABASE_ANON_KEY}` ? 'visitor' : 'signed in';
};

export async function standIn(page: Page, { role = 'trainer', answers = {}, allow = [] }: { role?: Role; answers?: Answers; allow?: string[] } = {}): Promise<{ calls: Call[]; outside: string[]; answers: Answers }> {
  const calls: Call[] = [], outside: string[] = [];
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  await page.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, async (route) => {
    const request = route.request(), url = new URL(request.url());
    if (url.origin !== SUPABASE_URL) {
      if (allow.includes(url.hostname)) { await route.continue(); return; }
      outside.push(request.url());
      await route.abort();
      return;
    }
    if (request.method() === 'OPTIONS') { await route.fulfill({ status: 204, headers: cors }); return; }
    calls.push({ method: request.method(), path: url.pathname + url.search, body: sent(request), as: whoAsks(request) });
    const name = url.pathname.split('/').pop() as string, planned = answers[name];
    if (planned === 'offline') { await route.abort('internetdisconnected'); return; }
    const fine: Record<string, Answer> = {
      verify: { status: 200, body: session(role) }, user: { status: 200, body: person(role) }, gyms: { status: 200, body: { name: 'Apex Strength Club' } }, trainer_invites: { status: 204 }, logout: { status: 204 }, recover: { status: 200, body: {} },
      demo_requests: { status: 201 }, deletion_requests: { status: 201 },
    };
    if (name === 'confirm-deletion' && !planned) { await route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Handled</title>' }); return; }
    const { status, body } = planned ?? fine[name] ?? { status: 404, body: { message: `The stand-in doesn't know ${name}` } };
    await route.fulfill({ status, headers: cors, contentType: 'application/json', body: body === undefined ? '' : JSON.stringify(body) });
  });
  return { calls, outside, answers };
}
