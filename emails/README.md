# Emails

The three emails Supabase sends for us, through Resend. They are made from
[`src/emails.ts`](../src/emails.ts) by `npm run build`, and pasted into the
Supabase dashboard by hand. **This folder is the original and the dashboard is
the copy**: change the words in `src/emails.ts`, build, and paste.

| File | Paste it into Supabase, Authentication, Emails | Subject |
|---|---|---|
| `invite.html` | Invite user | `Your gym has invited you to Fitlytix` |
| `recovery.html` | Reset password | `Choose a new Fitlytix password` |
| `confirm-signup.html` | Confirm signup | `Confirm your email for Fitlytix` |

This folder isn't served on fitlytix.in (see `_config.yml`).

## Putting a change live

1. Publish the site first. The emails show `assets/logo-email.png` from it and
   link to its pages.
2. Paste the files into the dashboard.
3. Send yourself a real invite and a real reset, and press the button in both.

## Invite and reset links wait for a person

`invite.html` and `recovery.html` link to
`/welcome/?token_hash={{ .TokenHash }}&link=invite` (or `recovery`), and not to
`{{ .ConfirmationURL }}`. That second kind is used up by whatever opens it first:
on 17 December 2026 Telegram's link preview spent a real invite 35 seconds after
it was sent. WhatsApp previews and mail scanners can do the same. The page only
spends the link when somebody presses Continue.

Only `confirm-signup.html`, and emails sent before that change, still use
`{{ .ConfirmationURL }}`. Those come back to whatever address the app asked for:
`https://fitlytix.in` for invites, and `https://fitlytix.in/welcome/` for resets.
The front page passes them on to `/welcome/`. Keep that until the app's invites
ask for `/welcome/` themselves.

## Supabase settings they depend on

**Authentication, URL Configuration**

- Site URL: `https://fitlytix.in`
- Redirect URLs. An address that isn't listed is ignored, and people land on the
  Site URL instead.
  ```
  https://fitlytix.in/welcome/
  https://fitlytix.in/welcome/?type=client
  https://fitlytix.in/link-expired/
  ```

**Authentication, Providers, Email**

- Minimum password length: `8`. Has to match `MIN_PASSWORD` in `src/facts.ts`, or
  the page accepts a password that Supabase then turns down.

## If you change how they look

- Tables, and styles inside the tags. Gmail drops `<style>`, and Outlook ignores
  flexbox, grid and variables.
- Colours are the Gold look's own: page `#F8F6F1`, panel `#2A241C`, button
  `#F2BE4A`, text `#1E1A15`, softer text `#625B50`, links `#7C5706`.
- The address is printed under every button on purpose. Some company mail
  servers take buttons out.
- The logos are pictures on their own dark tile (`tools/brand.ts`), so they can be
  read whatever an inbox does to the background. Emails already sent point at
  `assets/logo.png`: that name has to stay.

## Getting delivered

Resend needs SPF, DKIM and DMARC on the domain we send from. Send from an address
at `fitlytix.in`, with a reply-to somebody reads. A From address that doesn't
match the DKIM signature is the usual reason gym staff never see an invite.
