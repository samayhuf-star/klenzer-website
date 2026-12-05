# klenzer.online daily SEO run: playbook

Goal: every day publish genuinely useful pages that promote one of Samay's apps on https://klenzer.online. Samay approved publishing here (t103u, 2026-12-05): "write app comparisons, blogs, app reviews, create programmatic seo pages ... pick a new app daily". Nothing else is approved by this playbook (no sign-ups, no paid tools, no posting elsewhere).

State file: /home/box/shared/organic-marketing/klenzer-online/rotation.json (read first, update last).

## 1. Repo and publishing
- Site = static HTML on GitHub Pages. Repo: `samayhuf-star/klenzer-website`, branch `main`, custom domain via CNAME `klenzer.online`. Pushing to `main` deploys in about a minute.
- Push access: `gh` is logged in as `samayhuf-star` (admin/push confirmed). Never print tokens.
- Checkout: `/workspace/klenzer-online/repo`. If missing: `mkdir -p /workspace/klenzer-online && cd /workspace/klenzer-online && gh repo clone samayhuf-star/klenzer-website repo`. Always `git pull --rebase origin main` before starting.
- Commit as: `git -c user.name="Samay Vashsht" -c user.email="samayhuf@gmail.com" commit ...` then `git push origin main`.
- Do NOT run `node tools/gen.mjs .` (it rewrites every sitemap lastmod to today and regenerates app pages). The SEO generators below only touch their own files.

## 2. How the site is built
- Home, per-app pages, legal pages: `tools/gen.mjs` from `tools/apps.mjs` (hand-edit data only when adding an app; see section 9).
- `/guides/` (iPhone storage): `tools/guides.mjs`. `/articles/` (3 hand-written pieces): `tools/articles.mjs`. Both are existing, leave alone.
- SEO pages (this playbook): **`tools/seo.mjs`** builds from one JSON file per page in `tools/seo/pages/<type>-<slug>.json`. Run `node tools/seo.mjs .` then `node tools/footer-links.mjs .` from the repo root. Both are idempotent.
  - type `review` -> `/reviews/<slug>/` (hub `/reviews/`)
  - type `compare` -> `/compare/<slug>/` (hub `/compare/`)
  - type `blog` -> `/articles/<slug>/` (listed in `/articles/`, hub rebuilt by `node tools/articles.mjs .`, run it after adding a blog)
  - type `best` -> `/best/<slug>/` (hub `/best/`)
  - type `usecase` -> `/use-cases/<slug>/` (hub `/use-cases/`)
  - The generator also: writes canonical, OG tags, Article + FAQPage + BreadcrumbList + SoftwareApplication JSON-LD, nav/footer, a disclosure line, a CTA card with App Store buttons carrying `utm_source=klenzer.online&utm_medium=organic&utm_campaign=<campaign>`, the "Keep reading" related list, the hub card, the sitemap `<url>` (lastmod = `updated` or `date`), and the managed block in `llms.txt`.
  - CSS: `/s/apps.css` (classes used: `prose guide`, `tldr`, `tbl`, `card tool`, `btn pri`, `grid`, `viz shot`). Real screenshots live in app folders, e.g. `/klenzer-app/klenzer-similar.jpg`, `/alarm-klock/img/*.webp`, `/stargaze/img/*`, `/ank-numerology/img/*`.
- Store links: `tools/seo/store-links.json` (verified live listings). Only apps listed there get store buttons. Add Google Play URLs only after you verify a live Play listing (none verified yet; the site lists Android for some apps but no Play URL is known).

## 3. Page JSON schema (all fields required unless marked optional)
```
{"type":"review|compare|blog|best|usecase","slug":"kebab-case","app":"<app slug from rotation.json>",
 "apps":["other app slugs featured"] (optional),"campaign":"<utm_campaign, usually = slug>",
 "date":"YYYY-MM-DD","updated":"YYYY-MM-DD"(optional),
 "title":"<=60 chars ideal, 70 max, primary keyword first","h1":"...","desc":"<=160 chars meta description",
 "tldr":"2-3 sentence direct answer (HTML ok)","sections":[{"h":"H2 text","html":"<p>..</p>"}],
 "faq":[["Question","Answer"],...3-6 items],"sources":[["Label","https://..."],...],
 "related":["review/slug","compare/slug","/guides/how-to-free-up-space-on-iphone/"],
 "cta":{"h":"...","p":"..."} (optional)}
```
`related` accepts `type/slug` of another SEO page or an absolute site path. Add at least: the app page (the CTA button links `/<app>/` already), 2 related guides/SEO pages. Use real app screenshots with the same `<figure class="viz shot">` markup as in `tools/seo/pages/review-klenzer-ai-storage-cleaner.json`. Copy that file as your reference for tone and structure; `compare-klenzer-vs-slidebox.json` is the reference comparison.

Existing guides to link to (storage topics): /guides/iphone-storage-full/, /guides/iphone-system-data-storage/, /guides/iphone-storage-full-after-deleting/, /guides/whatsapp-storage-iphone/, /guides/iphone-storage-full-with-icloud/, /guides/is-64gb-enough-for-iphone/, /guides/what-happens-when-iphone-storage-is-full/, /guides/cant-delete-photos-iphone-storage-full/, /guides/how-to-free-up-space-on-iphone/, /guides/how-to-clear-storage-on-iphone/, /guides/how-many-photos-fit-on-64gb-128gb-256gb-iphone/, /guides/how-much-storage-do-i-need-on-iphone/. Articles: /articles/ (Geminid 2026 -> Stargaze, Life Path number -> Ank Numerology, heavy sleepers -> Alarm Klock).

## 4. Picking today's app and content
1. Read rotation.json. App = `next_app` (first entry after `last_app` with `live:true`). Type = `type_cycle[next_type_index]`.
2. Verify the app is live and refresh facts (do this every run, never rely on memory):
   - `curl -s "https://itunes.apple.com/lookup?id=<id>&country=us"`: read trackName, description, releaseNotes, version, currentVersionReleaseDate, price, fileSizeBytes, minimumOsVersion, contentAdvisoryRating, languages, averageUserRating, userRatingCount, genres, screenshotUrls.
   - Find the developer's live apps: `curl -s "https://itunes.apple.com/search?term=Sunny+Vashisht&entity=software&country=us&limit=50"` and keep sellerName == "Sunny Vashisht". (Rate-limited: sleep 3s between calls.)
   - Also read the app's own page on the site (`/<slug>/index.html` in the repo, or `tools/apps.mjs`, `tools/app-details*.mjs`) for features, how-it-works, FAQs. Where site copy and the App Store listing disagree (names, prices, status), the live listing wins; mention the mismatch in your run report.
   - Store listing texts are the source of truth for features. Sources for each page must be cited in `sources`.
3. First visit to an app (`has_review:false`): ALWAYS publish its review too, in addition to the cycle type. So a normal day = review + one other page (compare / blog / pSEO batch). Later passes: cycle type only.
4. Cycle: review -> compare -> blog -> pseo, then repeat. Advance `next_type_index` by 1 (mod 4) after each run.

## 5. Content rules by type
All articles: ~900-1500 words of real content (the generator prints a word count per page; below 900 means expand with useful content, not padding). Direct answer first (tldr), then useful depth, then a short honest verdict and FAQs.
- **review**: What it is (store name, category, version, size, iOS, date checked), what it does (only from the listing/app), a step-by-step first-use routine, free vs paid (exact limits and tiers; if prices are "shown in the app", do not invent a number), privacy (only what the policy/listing says), limits (what it does not do), who it suits, how it compares with built-in iOS tools, verdict. Mention missing ratings honestly when `userRatingCount` is 0.
- **compare** ("X vs Y"): only real, named competitors verified in the App Store (see `competitors_to_verify` in rotation.json). Facts from each listing on a stated date: price/tiers, trials, features listed, iOS minimum, size, languages, rating and count. Say where the competitor is better. No disparagement, no claims about performance or accuracy you have not verified, no "best/fastest". Include an at-a-glance table, features both ways, pricing, privacy, "which to choose", "how to test both", FAQ.
- **blog** (how-to / problem): solves a real user problem connected to the app (e.g. for Alarm Klock: waking up, snooze habits; Stargaze: what is in the sky this month; Divi Mood: understanding mood tracking). Use authoritative sources (CDC, NASA, Apple Support, etc.) for any factual claims and cite them in `sources`. The app appears as one helpful option in a section, not the whole article. Re-run `node tools/articles.mjs .`.
- **pseo** (programmatic): a batch of **3-5 pages per run**, type `best` or `usecase`, templated structure built from real data, e.g. "<use case> app for <audience/device>" ("duplicate photo cleaner for iPhone 64GB", "alarm app for heavy sleepers", "best cycle tracking apps for partners") or "best <category> apps". Each page needs: a unique intro, a data table drawn from verified listings (name, price model, trial, size, iOS, rating+count, one distinguishing feature), a use-case-specific section that differs between pages, a unique FAQ, and links to the sibling pages. Write a throwaway script (e.g. `tools/seo/pseo/<date>-<topic>.mjs`) that reads the verified data and emits the JSON files, so tables are data-driven; but each page still needs hand-written unique analysis. Never publish two pages that target the same query. Minimum ~500 unique words per pSEO page; if you cannot make them useful, publish fewer.
- Never invent features, ratings, prices, awards, statistics or user counts. Never show a rating the listing doesn't have. Never claim an app is on Google Play without a verified Play URL. Cleaning-app copy must avoid "boost", "speed up", "RAM", "battery", "virus", "junk", "cache" claims (Apple 2.3.1). No medical/financial promises (Divi Mood, numerology: frame as reflection/entertainment where the listing does).
- Every page includes the generated disclosure (we publish these apps). Keep it.
- The brand/name: use the app's store name on first mention, then the short name. Keep the Krosz-blue/green rules out of this site (not relevant). Do not mention Stripe. Do not publish anything for Krosz Visa/Atlys-related topics here.

## 6. SEO checklist per page
- Title: primary keyword first, <=60 chars ideal (generator warns above 70). Meta description <=160. One H1. Canonical set by the generator.
- JSON-LD generated (Article, FAQPage, BreadcrumbList, SoftwareApplication per featured app). Do not add Review/AggregateRating markup (no ratings of our own).
- Internal links: the app page, 2+ related guides/SEO pages, hub (via breadcrumb). Add links back from older pages when sensible via `related` (edit the older JSON, rerun the generator, set its `updated` date).
- App Store/Play links: only through the generated CTA card or links built as `https://apps.apple.com/us/app/id<ID>?utm_source=klenzer.online&utm_medium=organic&utm_campaign=<slug>`. (Apple ignores utm_*, it is for our own analytics/link tagging; harmless.)
- Sitemap: updated by `seo.mjs`; verify the new URL appears in `sitemap.xml`. Hub pages and `llms.txt` update automatically.
- Images: only real screenshots/icons already in the repo or downloaded from the app's own App Store listing; always `alt` text, width set.

## 7. Run steps (the daily routine)
1. `cd /workspace/klenzer-online/repo && git pull --rebase origin main`; read rotation.json; refresh facts (section 4).
2. Write the JSON page(s) into `tools/seo/pages/`.
3. `node tools/seo.mjs . && node tools/articles.mjs . && node tools/footer-links.mjs .` and read the printed word counts and warnings. Fix anything under the limits. Check no broken internal links (a quick script that resolves every `href="/..."` to a file in the repo). Open the page text once and read it for accuracy.
4. `git status` should show only new/changed SEO files, hubs, sitemap.xml, llms.txt (and the footer-links change only on first run). If a large unrelated diff appears, stop and investigate.
5. Commit and `git push origin main`.
6. Wait ~1-2 min, then verify: `curl -s -o /dev/null -w "%{http_code}" https://klenzer.online/<path>/` returns 200 for each new URL, hubs, and `sitemap.xml` contains each new `<loc>`.
7. Ping IndexNow: `node tools/indexnow.mjs <new urls and hubs>` (key file already live at `/3c6f8ad5e3d84bdda322617693b8d5e7.txt`; expect HTTP 200/202).
8. Update rotation.json: `last_run`, `last_app`, `next_app`, `next_type_index`, `runs`, `has_review`, append each URL to `published` with date/type/app/words.
9. Report: app, URLs, word counts, anything skipped or flagged. If the site and store data disagree, say how.

## 8. Search Console / indexing
- Google Search Console: verification file `googled672315d7f5f329e.html` exists, so the property is verified. There is no API access from the box. Samay (or a browser session) must submit `https://klenzer.online/sitemap.xml` and can use URL Inspection > Request indexing; do not sign up for anything new. IndexNow (step 7) is already set up and works for Bing and others.
- `robots.txt` allows all and lists the sitemap.

## 9. Adding an app that is live but missing from the site (e.g. Surefit)
Add its entry to `tools/apps.mjs` (name, cat, features copied from the store listing, status `live`, `store.ios`) plus an `/<slug>/` page via the generator for that app only. `gen.mjs` regenerates everything and rewrites sitemap lastmods, so after running it restore the sitemap with `git checkout sitemap.xml` and re-run `node tools/seo.mjs .` if needed, and check `git status` diff is limited to the new app page, home and legal footers. If that gets messy, skip the app and move on, and flag it in the report.

## 10. Hard rules
- Honest and accurate: only facts you verified today. No fake urgency, no fake reviews, no stealth promotion; the disclosure stays.
- Do not edit existing app pages' copy, legal pages, or the /klenzer-app/ prebuilt site.
- Do not touch Stripe. Do not sign up for tools/accounts. No secrets in output.
- Don't push if verification of facts failed or a page is thin: publish fewer pages instead.
- sozal.pro is Samay's in-house tool: never warn about its trial/billing (not relevant here, but a standing rule).
