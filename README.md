# fitlytix.in

The site that sells Fitlytix to gyms, and the pages people reach from its emails:
invites, passwords and account deletion.

GitHub Pages serves this folder as it is, from `main`. The pages are made from
`src/` and **the finished pages are committed too**, so publishing is merging.

```sh
npm ci
npx playwright install chromium webkit   # once, for the tests
npm run build                            # src/ → the pages
npm run serve                            # http://127.0.0.1:4180, with a practice Supabase
npm run verify                           # types, lint, pages match the source, tests on desktop and Android
npm run test:iphone                      # the same tests on Safari's engine
```

Windows' Smart App Control stops Safari's engine from starting. With Docker, this runs the same tests, offline:

```powershell
docker run --rm --init --network none -v "${PWD}:/site:ro" -w /site mcr.microsoft.com/playwright:v1.66.1-noble npx playwright test --project=iphone --output=/tmp/results
```

Needs Node 22.18 or newer. Don't edit an `index.html`, or anything in `assets/`
that ends in `.js` or `.css`: the next build writes over it.

`npm run serve` answers every form and link itself (`tools/practice.ts`), so nothing you try there is real. To set a password as
somebody who was invited, open `/welcome/?token_hash=trainer&link=invite`; `member` instead of `trainer` is a member, and `used` is a
link that has expired. `node tools/serve.ts` serves the pages exactly as they're published, and their forms reach the live database.

## Where things are

| | |
|---|---|
| `src/facts.ts` | Prices, contact details, the Supabase address and key, and the app store links |
| `src/pages/` | One file for each page, or a few small ones together |
| `src/questions.ts` | Every question and answer. Pages pick from it |
| `src/layout.ts`, `src/parts.ts` | The page around the page, and the pieces they share |
| `src/styles/` | Colours and base first (`base.css`), then what's on each page |
| `src/client/` | What runs in the browser, one file for each page that needs it |
| `src/body/` | The app's 3D body. Its README says where it came from |
| `src/emails.ts` | Invite, reset and confirm emails, made into `emails/` |
| `src/legal/` | Privacy policy and terms, word for word |
| `tools/` | The build, and what draws the pictures |
| `docs/redesign/` | Why the site is the way it is |

## House rules

**Only what the app does.** The app is the source of truth. If it can't do
something yet, the site doesn't say it can.

**Words.** Sentence case. Short words. "Members" when talking to owners, "clients"
when talking to trainers, which is what each of them says.

**Colours.** `--p-*` is the page and `--f-*` is the floor, the deep panel. Use the
short names (`--text`, `--accent`): they follow whichever one they stand on.

**Photos.** Every photo is the real app, signed in to a made-up gym. Never a real
gym or a real person. Take them at 390 × 844, twice the size, and run
`node tools/images.ts <folder>`.

**Nothing from other sites.** Fonts and scripts come from here. Each page carries a
policy that blocks the rest, and a test that checks it.

## Things to keep in step

- **The app in the stores.** Fill in `STORES` in `src/facts.ts` and the buttons
  appear on Sign in, For members and after somebody sets a password.
- **Prices** live in `src/facts.ts`. The lowest is also in the front page's data
  for search engines, in `src/pages/home.ts`.
- **The front page passes invites on** to `/welcome/`. Keep that while the app's
  invites come back to `https://fitlytix.in`.
- **Addresses in emails** (`/welcome/`, `/forgot-password/`, `/confirm-deletion/`,
  `/account-deleted/`, `/link-expired/`, `/support/`, `/assets/logo.png`) are in
  inboxes and in the app. They can't move.
- **`/delete-account/`** has to stay public and linked. Google Play asks for it.
- **The body's credit** has to stay on any page that shows it.

`tests/` checks all of this, against a stand-in for Supabase. Nothing in the tests
reaches the real one.
