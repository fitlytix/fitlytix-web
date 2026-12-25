// The three emails Supabase sends for us. `npm run build` writes them to emails/, and somebody pastes them into the dashboard
// (emails/README.md says where). Tables, and styles inside the tags, because Gmail and Outlook drop everything else.
import { each } from './parts.ts';
import { ORIGIN } from './facts.ts';

export interface Email {
  file: string;
  /** Where it goes: Supabase, Authentication, Emails. */
  template: string;
  subject: string;
  /** The grey line beside the subject in an inbox. */
  peek: string;
  title: string;
  line: string;
  button: string;
  /** {{ .TokenHash }} and {{ .ConfirmationURL }} are filled in by Supabase. Never change these addresses without the pages. */
  href: string;
  steps?: string[];
  notes: string[];
}

const link = (href: string, label: string): string => `<a href="${href}" style="color:#7C5706; text-decoration:underline;">${label}</a>`;

export const EMAILS: Email[] = [
  {
    file: 'invite', template: 'Invite user', subject: 'Your gym has invited you to Fitlytix',
    peek: 'Choose a password and you’re in. The link works for 24 hours.',
    title: 'You’re invited.', line: 'Your gym has added you to Fitlytix. Choose a password to open your account.',
    button: 'Choose a password', href: `${ORIGIN}/welcome/?token_hash={{ .TokenHash }}&amp;link=invite`,
    steps: ['Choose a password with the button above', 'Open the Fitlytix app on your phone', 'Sign in with this email address and your new password'],
    notes: [
      `The link works once, for 24 hours. If it has run out, ${link(`${ORIGIN}/forgot-password/`, 'get a new one')}.`,
      'You got this because a gym on Fitlytix added your email address. If you weren’t expecting it, ignore it. Nobody can use the account until the link is opened.',
    ],
  },
  {
    file: 'recovery', template: 'Reset password', subject: 'Choose a new Fitlytix password',
    peek: 'Here’s your link. It works for one hour.',
    title: 'Choose a new password.', line: 'Somebody asked to reset the password on this account. If that was you, carry on.',
    button: 'Choose a new password', href: `${ORIGIN}/welcome/?token_hash={{ .TokenHash }}&amp;link=recovery`,
    notes: [
      'The link works once, for one hour.',
      `<b style="color:#1E1A15;">Wasn’t you?</b> Ignore this email and your password stays as it is. Nobody can change it without this link. If these keep coming, ${link(`${ORIGIN}/support/`, 'tell us')}.`,
    ],
  },
  {
    // Fitlytix is invite-only, so nobody gets this today. It is here so that Supabase's own plain email never goes out.
    file: 'confirm-signup', template: 'Confirm signup', subject: 'Confirm your email for Fitlytix',
    peek: 'One press and your Fitlytix account is ready.',
    title: 'Is this your email?', line: 'Confirm it to finish setting up your Fitlytix account.',
    button: 'Yes, confirm it', href: '{{ .ConfirmationURL }}',
    notes: ['The link works once, for 24 hours. If you didn’t ask for a Fitlytix account, ignore this email.'],
  },
];

const FONT = "font-family:'Segoe UI',Roboto,'Helvetica Neue',Helvetica,Arial,sans-serif;";
const table = (inside: string, style = '', attrs = ''): string => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${attrs}${style && ` style="${style}"`}>${inside}</table>`;
const foot = (href: string, label: string): string => `<a href="${ORIGIN}${href}" style="color:#625B50; text-decoration:underline;">${label}</a>`;

export const email = ({ template, subject, peek, title, line, button, href, steps = [], notes }: Email): string => `<!DOCTYPE html>
<html lang="en">
<head>
<!-- Supabase: Authentication, Emails, ${template}. Made from src/emails.ts: change it there. -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${subject}</title>
</head>
<body style="margin:0; padding:0; background-color:#F8F6F1; -webkit-text-size-adjust:100%; ${FONT}">
<div style="display:none; max-height:0; overflow:hidden; opacity:0;">${peek}</div>
${table(`<tr><td align="center" style="padding:28px 14px 40px;">
${table(`
<tr><td bgcolor="#2A241C" style="padding:26px 28px 34px; background-color:#2A241C; border-radius:24px;">
<a href="${ORIGIN}/" style="text-decoration:none;"><img src="${ORIGIN}/assets/logo-email.png" width="150" height="38" alt="Fitlytix" style="display:block; border:0; width:150px; height:38px; color:#FFFFFF; font-size:20px; font-weight:800;"></a>
<h1 style="margin:34px 0 0; ${FONT} font-size:32px; line-height:1.12; font-weight:800; letter-spacing:-0.6px; color:#FFFFFF;">${title}</h1>
<p style="margin:12px 0 26px; ${FONT} font-size:17px; line-height:1.5; color:#D3C9B8;">${line}</p>
${table(`<tr><td align="center" bgcolor="#F2BE4A" style="background-color:#F2BE4A; border-radius:14px;"><a href="${href}" style="display:block; padding:17px 24px; ${FONT} font-size:17px; line-height:1.2; font-weight:700; color:#1E1A15; text-decoration:none; border-radius:14px;">${button}</a></td></tr>`)}
</td></tr>
<tr><td style="padding:26px 28px 0;">
${steps.length ? `${table(each(steps, (s, i) => `<tr><td width="34" valign="top" style="padding:0 0 12px; ${FONT} font-size:16px; line-height:1.5; font-weight:800; color:#7C5706;">${i + 1}</td><td style="padding:0 0 12px; ${FONT} font-size:16px; line-height:1.5; color:#1E1A15;">${s}</td></tr>`))}\n` : ''}${each(notes, (n) => `<p style="margin:0 0 14px; ${FONT} font-size:15px; line-height:1.55; color:#625B50;">${n}</p>\n`)}</td></tr>
<tr><td style="padding:4px 28px 0;">
<p style="margin:0; padding:16px 0 0; border-top:1px solid #E8E3D8; ${FONT} font-size:13px; line-height:1.5; color:#625B50;">Button not working? Copy this into your browser:<br><span style="color:#1E1A15; word-break:break-all;">${href}</span></p>
<p style="margin:18px 0 0; ${FONT} font-size:13px; line-height:1.5; color:#625B50;">${foot('/', 'fitlytix.in')} &nbsp; ${foot('/support/', 'Support')} &nbsp; ${foot('/privacy/', 'Privacy')}</p>
</td></tr>
`, 'max-width:520px;')}
</td></tr>`, 'background-color:#F8F6F1;', ' bgcolor="#F8F6F1"')}
</body>
</html>
`;
