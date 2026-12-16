# GLYCE

Storefront for GLYCE glass mousepads. A plain static site: no build step, no dependencies.

## Structure

```
index.html            Main page
404.html              Not-found page (used by GitHub Pages, Netlify, Vercel, Cloudflare Pages)
favicon.svg
robots.txt
.nojekyll             Tells GitHub Pages to serve files as-is
assets/
  css/styles.css      All styles
  js/main.js          Page effects: menu, transitions, gallery, scroll animations
  js/checkout.js      Bag and checkout drawer (UI only)
  js/store/           Config, catalog, cart, API client and payment providers
  images/             Product photos
docs/PAYMENTS.md      How to turn on Razorpay
```

## Run locally

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

The site root is the repository root, so any static host works with no configuration:

- **GitHub Pages**: Settings → Pages → Deploy from branch → `main`, folder `/ (root)`.
- **Vercel**: Import the repo, framework preset "Other", no build command, output directory `.`.
- **Netlify / Cloudflare Pages**: no build command, publish directory `/` (or `.`).

## Notes

Checkout runs in preview mode: it validates the form and shows a confirmation, but sends nothing and takes no payment. The payment code is split out so Razorpay can be switched on with a small backend and a config change; see [docs/PAYMENTS.md](docs/PAYMENTS.md).

The scripts are ES modules, so open the site through a local server (above), not by double-clicking `index.html`.
