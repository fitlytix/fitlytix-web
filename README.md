# fitlytix.in

Static site, served by GitHub Pages. No build step: every page is a plain
`index.html` in its own folder.

## House rules

**Styles.** All shared styles live in `assets/styles.css`, tokens first.
Page-only rules go in a `<style>` block in that page's `<head>`. No
`style=""` attributes and no hex colours in markup: SVG icons use
`currentColor` and get their colour from a class (`.feat-ico`, `.sec-ico`,
`.mock-chart`, `.result-icon-*`).

**Icons.** Shared icons are symbols in `assets/icons.svg`, used with
`<svg><use href="/assets/icons.svg#name"/></svg>`. Don't paste the path again.

**Copy.** Sentence case for headings, labels and buttons (CSS uppercases
buttons and display headings where the design wants it). Don't describe a
feature the app doesn't have. The app repo is the source of truth for what
the product does.

## Where contact options appear

| Channel        | Where it appears                                                    |
| -------------- | ------------------------------------------------------------------- |
| Book a demo    | Nav on every marketing page, hero and closing section of each page  |
| WhatsApp       | Nav button and footer link on every marketing page; in the page body only on Pricing (closing section), FAQ (closing section) and Support |
| Support email  | Support page, FAQ "Getting help", delete-account page               |

Auth pages (`/welcome/`, `/forgot-password/`, `/link-expired/`,
`/account-deleted/`) and the 404 page have no nav and no sales buttons.

## Things to keep in step

- `assets/config.js` holds the Supabase URL and anon key, support email and
  minimum password length.
- The Supabase JS client is pinned with an integrity hash on the four pages
  that load it. To upgrade, change the version in all four and recompute
  the hash:
  `curl -sL <url> | openssl dgst -sha384 -binary | openssl base64 -A`
- Prices are written straight into `pricing/index.html` and the
  `lowPrice` in the structured data on the home page.
- The home page forwards invitation links to `/welcome/`. Keep that while the
  invite functions redirect to the site root.
