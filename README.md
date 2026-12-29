# OrderShed website

The public site for www.ordershed.com: static pages, built by one Node script, hosted on Vercel.

## Layout

| Path | What it is |
| --- | --- |
| `pages/*.html` | One file per page. The first line is a JSON comment: `path`, `title`, `description`, `nav`, `close`. |
| `build.mjs` | Wraps each page in the shared header and footer and writes `dist/`. Addresses and names used across the site are constants at the top. |
| `site.css`, `site.js` | Styles and the small script (tabs, phone menu, hero video). |
| `logo.svg`, `logo-on-dark.svg`, `favicon.svg` | The logo for the header (light) and footer (dark), and the browser tab icon. |
| `media/` | Optional footage. See `media/README.md`. |
| `vercel.json` | Build command, clean URLs and redirects from old page addresses. |
| `original/` | Snapshot of the site that was live before this version, kept for reference. |
| `tools/`, `.github/workflows/snapshot.yml` | The script that took that snapshot. |

## Build and preview

    node build.mjs          # writes dist/
    npx serve dist          # or any static file server

No packages to install. Node 18 or later.

## Deploy

The Vercel project is `ordershed`, with the repository root as its root directory. Vercel runs `node build.mjs` and serves `dist`.
A push to any branch other than the production branch gives a preview address; production changes only
when the production branch changes or a preview is promoted.

## Where things point

| Address | Goes to |
| --- | --- |
| `www.ordershed.com` | This site |
| Call booking | Calendly (`CALL` in `site.js`): shown on `/book/`, a popup from every other "Book a call" link. |
| Quote form, shop application, careers | The Odoo site (`PORTAL` in `build.mjs`, and the two quote redirects in `vercel.json`). Form links carry `?from=<page>` so the CRM lead notes show which page the visitor came from. |
| Visitor numbers | Vercel Web Analytics (cookieless), loaded by the two script tags at the end of every page |
| PostHog | `analytics.js`, loaded only when `POSTHOG_KEY` (public `phc_` key) is set in Vercel, and only on ordershed.com. Cookieless; no recordings; form field names are sent, never what people type. |
| `floor.ordershed.com`, `<shop>.floor.ordershed.com` | The OrderShed Floor servers. Not part of this site. |

## Content rules

Publish only what is verified. Sample data on the home page is labelled as sample data.

## Decibyl (the chat assistant)

`akbar.js` is the chat on every page. It talks to Floor's add-ons `floor_akbar` and `ordershed_akbar` through `/api/floor/akbar/`
(the existing rewrite). If Floor has it switched off or cannot be reached, the chat button does not appear, so either side can be deployed first.
The file is an exact copy of `addons/floor_akbar/static/src/akbar.js` in `ordershed-floor`: change it there, then copy it here.
What it may say about the company is edited in Floor (app "Decibyl", Answers), not in this repo.

## Blog

Posts are written in Floor (app "Blog", module `floor_blog`). `api/blog.js` + `lib/blog.js` draw `/blog/`, `/blog/<post>/` and `/blog-sitemap.xml` on request, cached for a minute, so publishing needs no deploy. `build.mjs` writes `lib/blog-shell.html`, the page around each post. `posts/*.html` are the starter posts: shown only while Floor has no Blog app or cannot be reached.
