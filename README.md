# F1 Contracts

A fan site that shows when every Formula 1 driver's contract ends.

## How it works

- **Data:** every contract is one entry in `src/data/f1data.json`, with its end year, any option, whether the length is official or reported, a note and a source link. Contract news goes in `src/data/changes.json`.
- **Build:** `npm run build` renders a share image per driver, pre-renders every page (drivers, teams, market, grid, salaries, team principals, reserve drivers, seasons and more) to static HTML in seven languages, and packs the result into a Cloudflare Worker. Besides the small search script, only the home page and `/grid-builder` load JavaScript. On the home page only the contract grid is hydrated; `slimData` in `vite.config.ts` lists the data fields that reach the browser, so a new field used in `Grid.tsx` or `GridBuilder.tsx` must be added there.
- **Hosting:** the Worker (`worker/index.js`) serves the files with cache and security headers, puts the stylesheet inline in each page and redirects `f1-contracts.com` and plain `http` to `https://www.f1-contracts.com`. There is no workers.dev copy. A Vercel project also builds this repo; `vercel.json` sends its public address to the real site, so search engines see one copy.
- **Updates:** a Claude Code scheduled task runs every morning. It checks for contract news, updates the data and translations, opens and merges a pull request when the build passes, and deploys `main`.

## Updating contracts

All data lives in [`src/data/f1data.json`](src/data/f1data.json). For each driver:

| Field | Meaning |
| --- | --- |
| `contractEnd` | Last season covered by the current deal |
| `optionYear` | An extra season available through an option (drawn as a striped bar) |
| `optionBeyond` | `true` when the deal has an open-ended option after `contractEnd` |
| `basis` | `official`: the end year was confirmed by the team or driver. `reported`: from media reports, or the team confirmed the driver for next season without saying when the contract ends |
| `status` | `signed`, `unsigned` (team confirmed but no contract yet) or `leaving` (not on next season's grid) |
| `rookie` | `true` for a driver's first season |
| `source` | Link shown next to the note. Always add one. |
| `updated` | Date the entry was last changed or re-checked (`YYYY-MM-DD`). Shown as "Updated …" on the site. |
| `careers.json` | Teams and seasons each driver has raced for, in `src/data/careers.json` (`standIn` marks stand-in drives). Shown as "F1 career" and a FAQ on the driver page. |
| `salary` | Optional: a salary story in the news, as `{ q, a, sources, date }`. Shown under the contract details on the driver page; translate `q` and `a` under `salary` in `src/i18n/content/<lang>.json`. Say what is reported and what is confirmed; the site does not publish salary figures as fact. |

Bump `updated` whenever you change the data, and add a dated entry to [`src/data/changes.json`](src/data/changes.json) (newest first is not required; the site sorts them). Each entry has a `date` (`YYYY-MM-DD`, or `YYYY-MM` if only the month is known), a `driver` or `team` id, the `text` and a `source`. Changes show on the home page, on `/changes` and on the driver and team pages.

Other data files:

- `src/data/seasons.json`: regular drivers per team, the champion and in-season changes for every season since 2015. Feeds `/seasons` and `/seasons/<year>`; who joined, moved and left is worked out from the season before.
- `src/data/teamInfo.json`: each team's principal, power unit and base, shown as "Team facts" and FAQs on the team page.
- `src/data/juniors.json`: academy drivers with a confirmed programme for next season, each with a source. `f1Academy` lists every driver confirmed for the F1 Academy series that season; `backer` is a team id or the name of a partner. Feeds `/juniors`; all text is generated, so no translations are needed.
- `src/data/rumours.json`: driver market rumours, each with a date, a status (`rumour`, `denied`, `cooled`, `confirmed`) and sources. Feeds `/rumours` and a Rumours section on the driver page. Translations go under `rumours` in `src/i18n/content/<lang>.json`. Rumours never change contract data; when a deal is announced, mark it `confirmed` and update `f1data.json`.
- `src/data/pastDrivers.json`: former race drivers since 2015 who are not on the current grid: full F1 career, how it ended (`exit`), what they do now (`now`, only with a source). Feeds `/drivers/<id>` and `/drivers/former`; season pages link to them. Translations under `past` in `src/i18n/content/<lang>.json`. When a former driver returns to a race seat, move them to `f1data.json` (the page then switches to the contract page automatically).
- `src/data/salaries.json`: reported base salaries (US$ millions) of the grid for one season, from one full-grid media estimate (`source`), plus a Forbes figure including bonuses. Feeds `/salaries` and the "How much does X earn?" answer on driver pages. Replace the whole table when a newer full-grid estimate is published; never mix sources in one table. Drivers no longer in `f1data.json` are skipped.
- `src/data/principals.json`: team principals (or the person leading a team without that title) and their contracts: when they took charge, the latest deal (`kind`: fixed end year, multi-year, long-term or no news), shareholder status and any reported successor, all with sources. `former` lists principals who have left: `since`, `until`, `reason` (`personal`, `replaced` or `handover`), `signed` (month of the last multi-year contract, optional) and `next` (`none`, `stays` or left out). Move a principal there when they leave, so the page stays at the same address. When a former principal gets a new team, delete the `former` entry and add them to `principals`. Feeds `/team-principals`, `/team-principals/<id>` and the link on team pages. All text is generated from these fields in every language, so no translations are needed.
- `src/data/reserves.json`: official reserve drivers per team, with sources. `season` is the season the names hold the role: next season once a team has announced it, otherwise the current one (the team page then says the next season's reserve is not announced yet). An empty `drivers` list means the team has named no official reserve. Feeds `/reserve-drivers`, the team facts and a FAQ on each team page; all text is generated, so no translations are needed.
- `src/data/compare.ts`: no data file of its own. Builds the teammate pairs for `/compare` and `/compare/<a>-vs-<b>` from `f1data.json` (next season's line-ups), `careers.json` (debut, seasons, teammates since) and `salaries.json`. "Who is safer" is judged by contract end year for the season after next. Pages update themselves when those files change.
- `src/data/rookies.ts`: no data file of its own. `/rookies` lists next season's rookies (`rookie: true` in `f1data.json`), drivers whose first season was the current one, the juniors from `juniors.json`, and full-time rookies per season worked out from `seasons.json` plus the first start year in `careers.json`/`pastDrivers.json`.
- **Site search** (every page): `src/search/client.ts` is a separate 4 kB script that opens the search from any `[data-search]` link (or the `/` key) and fetches `/search-index.json` (`/<lang>/search-index.json`) the first time. The build writes the indexes from `src/search/data.ts`: teams, drivers, team principals, former drivers, reserves, juniors, overview pages and seasons. Nothing to maintain, except `NICKNAMES` in that file. Matching ignores accents and forgives small typos (`src/search/rank.ts`). Without JavaScript the link goes to `/drivers`.
- `/grid-builder` is a client-side page: it starts with the drivers already signed for the season after next and saves the visitor's picks in their browser only.
- `/latin-america` lists grid drivers from Mexico, Argentina and Brazil (by `nationality`).

Text for these pages is in `src/i18n/extra-en.ts` (English, the template) and `src/i18n/extra-<lang>.ts` (other languages).

Every driver and team gets its own pre-rendered page (`/drivers/<id>`, `/teams/<id>`), plus `/drivers`, `/teams` and `/changes`, all listed in `sitemap.xml`. There is also a `/driver-market` page for the next season's market, a `/grid` page with the confirmed line-up, `/out-of-contract/<year>` pages for later years, and an RSS feed of changes at `/changes.xml`.

The About page (`/about`, texts under `about` in `src/i18n/extra-*.ts`) says who runs the site and how contracts are checked. The owner's name, photo and GitHub link are in `OWNER` in `src/config.ts`. The guide `/guides/how-f1-contracts-work` (`src/pages/ContractsGuidePage.tsx`) is in English only; its numbers come from `f1data.json`, but its driver examples (Verstappen, Hamilton, Russell, Bottas, Hadjar) are written by hand: check them when one of those contracts changes. `/guides/verstappen-exit-clause` (`src/pages/VerstappenClausePage.tsx`, English only) is written by hand except the table of rivals' contracts: update it when there is news about Verstappen's contract. `/guides/how-often-f1-drivers-change-teams` (`src/pages/TeamChangesPage.tsx`) gets its numbers from `seasons.json` and `f1data.json` through `src/data/seats.ts`, but the text about the quiet and busy winters is written by hand: check it when a season is added. `/guides/which-f1-seats-could-open-in-2028` (`src/pages/OpenSeatsPage.tsx`) is written by hand from its sources: check it when one of the 2027 contracts changes. Titles and dates of all articles are in `src/pages/guide.ts`; `/guides` lists them.

Dates: `updated` on a driver is the day the contract was last checked and is shown as "Last checked". It sits in a `<time>` tag, which `scripts/prerender.mjs` ignores when it decides whether a page has changed, so a check without changes does not give a new date in the sitemap. The date in `src/Privacy.tsx` is written by hand: change it only when the policy changes.

The build prints `WARNING` lines for data that has become due (a confirmed new team principal who should have started, a season that has started or ended) and for live pages missing from the build. They do not stop the build, so read them.

**On 1 January 2027** Jonathan Wheatley takes over from Adrian Newey as Aston Martin team principal: make him the principal in `principals.json` and `teamInfo.json`, and move Newey to `former` (reason `handover`, next `stays`).

`npm run build` renders a social preview image for each driver and the market page into `public/og/` (`scripts/og-images.mjs`, using Playwright and the Barlow fonts in `scripts/og/`). Where Playwright isn't installed, the committed images are kept. Seasons in `f1data.json`: `nextSeason` is the season the site is about (its grid, its contracts), and `currentSeason` is the season being raced or last raced. The yearly cycle:

- **Season start** (first race weekend, around March): set `currentSeason` to `nextSeason`, so both are the same year. The site keeps showing that season's grid, and "what's new" compares it with the season before.
- **Season end** (after the final race): archive the season in `seasons.json`, then move `nextSeason` forward by one and update the year in the `<title>` and meta tags in `index.html`. `currentSeason` stays on the finished season over the winter.

## Languages

The site is published in English (`/`), Spanish (`/es`), Portuguese (`/pt`), German (`/de`), Dutch (`/nl`), Italian (`/it`) and French (`/fr`). Every page links its other language versions with `hreflang` tags.

- Interface text and sentence templates: `src/i18n/en.ts` (the template) and `es.ts`, `pt.ts`, `de.ts`, `nl.ts`, `it.ts`, `fr.ts`. TypeScript fails the build if a language is missing a key.
- Driver notes and change texts: `src/i18n/content/<lang>.json`. Notes are keyed by driver id; changes by `date|driver-or-team`, for example `2026-11-18|valtteri-bottas`. When you change a note or add a change in English, add the translations too. The build fails and lists anything missing.

## Development

```sh
npm install
npm run dev      # local dev server
npm run build    # type-check, build, pre-render HTML, write robots.txt/sitemap.xml
npm run preview  # build and serve with Wrangler, like production
npm test         # after a build: crawls dist/, tests the Worker, the email alerts and the data check
```

The build pre-renders the page into `dist/index.html` so search engines get the full content. It also adds JSON-LD (`WebPage`, `ItemList` and `FAQPage`).

## Deploying to Cloudflare

The site is deployed as the Cloudflare Worker `f1contracts` (`wrangler.jsonc`). `npm run build` pre-renders the pages and packs every file in `dist/` into the Worker: the bytes in `worker/assets.generated.bin`, the index in `worker/assets.generated.js`. The build stops when the package gets close to Cloudflare's 3 MB limit. `worker/index.js` serves those files, sets cache and security headers, redirects `f1-contracts.com` to `www.f1-contracts.com` and moved pages (`MOVED`), sends old season addresses (`/out-of-contract/<past year>`, former teammate pairs) and `/<lang>/` versions of English-only pages to the current page (`elsewhere`), and answers unknown paths with a 404 page in the visitor's language (`dist/404.html`, `dist/<lang>/404.html`). Packing the files into the Worker means a deploy needs only an API token, with no separate asset upload.

**Automatic deploys (optional):** In the Cloudflare dashboard, open the `f1contracts` Worker → Settings → Builds → Connect, and pick this repo. Use:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Build variable `SITE_URL` (optional): defaults to `https://www.f1-contracts.com`; used for the canonical URL, `og:url` and `sitemap.xml`

Every push to `main` then deploys.

**Sitemap dates:** the build publishes `/page-hashes.json`, a hash of each page's content with its date. The next build fetches the live file: an unchanged page keeps its date, a changed or new page gets today's date. Without the live file (first deploy, offline) the dates come from the data files.

**Search engines:** `npm run deploy` finishes by sending the pages that changed since the live version to IndexNow, used by Bing, DuckDuckGo, Yandex and others (fallback: sitemap `lastmod` within 2 days). The key file is `public/<key>.txt`. `npm run indexnow:all` submits every page.

**Manual deploy:** `npx wrangler login` (or set `CLOUDFLARE_API_TOKEN`) and then `npm run deploy`. It stops when `origin/main` has commits your checkout lacks, so an older build never replaces a newer one: merge `main` and run it again.

### Email alerts

Readers can get an email when a driver's contract, a team's contracts or any contract changes. The forms sit on driver pages, team pages and `/changes` and are plain HTML (no JavaScript).

- **Code:** `worker/alerts.js` (sign-up, confirm, unsubscribe, sending), `src/components/AlertForm.tsx`, status pages in `src/pages/AlertPages.tsx`, texts under `alerts` in `src/i18n/extra-*.ts`. The build writes `worker/alerts.generated.js` with every change in every language.
- **Flow:** sign-up → confirmation email → the reader clicks a button on `/alerts/confirm` (a button, because mail scanners open links). At most every 30 minutes, triggered by normal site traffic, the Worker queues each new `changes.json` entry for the people who follow that driver, team or everything, and sends one email per person through Resend. The first run marks everything already published as sent. Entries older than 14 days are never sent.
- **Limits:** at most 90 emails a day (Resend's free plan allows 100), of which 30 for confirmations; 5 sign-ups per IP address per hour; a honeypot field against bots. Unconfirmed sign-ups are deleted after 7 days. Unsubscribing deletes the address.
- **Setup:** emails go out from `alerts@mail.f1-contracts.com` (Resend domain `mail.f1-contracts.com`, region EU, DNS records and DMARC in Cloudflare) with replies to `hi@f1-contracts.com`. The Worker secret `RESEND_API_KEY` holds a sending-only key for that domain. Sign-ups live in the KV namespace bound as `ALERTS` in `wrangler.jsonc` (key layout at the top of `worker/alerts.js`); there is no cron trigger, because the account's five free cron triggers are used by other Workers (adding one in `wrangler.jsonc` would make the `scheduled` handler run the same job); `alerts.enabled` in `src/config.ts` shows the forms.
- **Duplicates:** every Resend call has an idempotency key (per confirmation, and per batch of updates), so a retry or two overlapping runs never send the same email twice. 429 and 5xx answers are retried once. Without the KV binding or the key the forms' endpoints show an error page and nothing is sent.
- **Changing an entry:** the key of a change is `date|driver-or-team`. Changing the date or driver of a recent entry makes it a new change, which is emailed again.

### Analytics

Cloudflare Web Analytics runs in automatic mode on the `f1-contracts.com` zone: Cloudflare adds the beacon to pages it serves, so no token is needed in the build. To use a manual token instead (for example on a domain outside Cloudflare), set the `CF_BEACON_TOKEN` build variable.

## Ads (Google AdSense)

Ads are off until you add your IDs to [`src/config.ts`](src/config.ts):

1. In AdSense, add the site `f1-contracts.com` and copy your publisher ID (`ca-pub-…`) into `adsense.client`. The build then adds the AdSense script and writes `/ads.txt`, which AdSense checks during site approval.
2. Create three responsive display ad units (Ads → By ad unit → Display ads) and paste their slot IDs into `afterGrid`, `afterMarket` and `afterFaq`. Empty slots are skipped. You can also skip the units and turn on Auto ads instead.
3. Turn on a consent message for EEA and UK visitors: AdSense → Privacy & messaging → European regulations. Google requires this for visitors from Norway and the EU, and the AdSense script shows it automatically.

The privacy page at `/privacy` describes the ads once `adsense.client` is set.

## License

Code and data are released under the [MIT License](LICENSE). The Barlow fonts in `src/fonts/` and `scripts/og/` are under the SIL Open Font License. Contract notes link to their original sources, which belong to their publishers.
