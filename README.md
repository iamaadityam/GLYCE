# GLYCE

Storefront for GLYCE tempered glass mousepads. A plain static site: no build step, no dependencies.

## Structure

```
index.html            Main page
404.html              Not-found page (used by GitHub Pages, Netlify, Vercel, Cloudflare Pages)
favicon.svg
robots.txt
.nojekyll             Tells GitHub Pages to serve files as-is
assets/
  css/styles.css      All styles
  js/main.js          Menu, transitions, gallery, bag and checkout preview
  images/             Product photos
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

Checkout is a preview: the order form validates input but sends nothing and takes no payment.
