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
npm run phone                            # the same, for a phone on the same Wi-Fi: it prints the address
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
| `src/looks.ts`, `src/wear.ts` | The five colours, exactly as the app works them out, and how the page puts one on |
| `src/styles/` | Colours and base first (`base.css`), then what's on each page |
| `src/client/` | What runs in the browser, one file for each page that needs it |
| `src/gym/` | The little 3D gym on the front page: its people, how they move, and what draws them |
| `src/body/` | The app's 3D body. Its README says where it came from |
| `src/emails.ts` | Invite, reset and confirm emails, made into `emails/` |
| `src/legal/` | Privacy policy and terms, word for word |
| `tools/` | The build, and what draws the pictures (below) |
| `docs/redesign/` | Why the site is the way it is |

## House rules

**Only what the app does.** The app is the source of truth. If it can't do
something yet, the site doesn't say it can.

**Words.** Sentence case. Short words, the way people talk. One idea in a sentence. "Members", never "clients" or "users".
Nothing copied from an older version of the site.

**Colours.** `--p-*` is the page and `--f-*` is the floor, the deep panel. Use the
short names (`--text`, `--accent`): they follow whichever one they stand on. A picture with colour in it exists five times, once in
each look, with the class `in-<look>`. Only the one people see is downloaded.

**Photos.** Every photo is the real app, signed in to a made-up gym. Never a real
gym or a real person. Whose phone it is shows in its colour: silver for the owner, orange for a trainer, blue for a member. The
site never names the phone.

**Nothing from other sites.** Fonts and scripts come from here. Each page carries a
policy that blocks the rest, and a test that checks it.

## Drawing the pictures again

Each of these writes into `assets/`, and its first lines say more. Run `npm run build` afterwards.

| Run | When |
|---|---|
| `node tools/images.ts <folder>` | The app looks different. The folder has one folder for each look, with photos of 402 × 874 points: an iPhone 17 Pro's screen, with the room the app keeps for the camera. This adds the clock and the signal |
| `node tools/phone.ts` | The phone itself should change |
| `node tools/people.ts`, then `node tools/gym.ts` | The little people or the gym change. Draws the still gym, the small scenes and the faces |
| `node tools/figure.ts` | The 3D body changes |
| `node tools/brand.ts` | The logo, the icons, the pictures in emails or the picture beside a shared link change |

A graphics card makes the last four much quicker.

## Things to keep in step

- **The app in the stores.** Fill in `STORES` in `src/facts.ts` and the buttons
  appear on Sign in, For members and after somebody sets a password.
- **Prices** live in `src/facts.ts`. The lowest is also in the front page's data
  for search engines, in `src/pages/home.ts`.
- **The front page passes invites on** to `/welcome/`. Keep that while the app's
  invites come back to `https://fitlytix.in`.
- **Addresses in emails** (`/welcome/`, `/forgot-password/`, `/confirm-deletion/`,
  `/account-deleted/`, `/link-expired/`, `/support/`, `/assets/logo.png`,
  `/assets/logo-email.png`, `/assets/mail/`) are in inboxes and in the app. They can't move.
  `/assets/og-image.png` stays too, for links already shared.
- **`/delete-account/`** has to stay public and linked. Google Play asks for it.
- **The body's credit** has to stay on any page that shows it.

`tests/` checks all of this, against a stand-in for Supabase. Nothing in the tests
reaches the real one.
