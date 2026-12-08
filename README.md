# OrderShed website

The public site for www.ordershed.com: static pages, built by one Node script, hosted on Vercel.

## Layout

| Path | What it is |
| --- | --- |
| `src/pages/*.html` | One file per page. The first line is a JSON comment: `path`, `title`, `description`, `nav`, `close`. |
| `src/build.mjs` | Wraps each page in the shared header and footer and writes `src/dist/`. Addresses and names used across the site are constants at the top. |
| `src/site.css`, `src/site.js` | Styles and the small script (tabs, phone menu, hero video). |
| `src/media/` | Optional footage. See `src/media/README.md`. |
| `src/vercel.json` | Build command, clean URLs and redirects from old page addresses. |
| `original/` | Snapshot of the site that was live before this version, kept for reference. |
| `tools/`, `.github/workflows/snapshot.yml` | The script that took that snapshot. |

## Build and preview

    cd src
    node build.mjs          # writes src/dist/
    npx serve dist          # or any static file server

No packages to install. Node 18 or later.

## Deploy

The Vercel project is `ordershed` with Root Directory `src`. Vercel runs `node build.mjs` and serves `dist`.
A push to any branch other than the production branch gives a preview address; production changes only
when the production branch changes or a preview is promoted.

## Where things point

| Address | Goes to |
| --- | --- |
| `www.ordershed.com` | This site |
| Quote form, shop application, careers | The Odoo site (`PORTAL` in `build.mjs`, and the two quote redirects in `vercel.json`) |
| `floor.ordershed.com`, `<shop>.floor.ordershed.com` | The OrderShed Floor servers. Not part of this site. |

## Content rules

Publish only what is verified. Sample data on the home page is labelled as sample data.
