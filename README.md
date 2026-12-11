# Gallery

A static online gallery: plain HTML, CSS and JavaScript with no build step.

## Run locally

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Add your art

1. Put your images in `images/` (JPG or WebP around 2000px on the long side works well).
2. Edit `js/artworks.js`:
   - `ARTIST`: your name, tagline, location, email, Instagram, about text, studio portrait.
   - `ARTWORKS`: one entry per piece. `featured: true` puts a work in the Current Exhibition hall (5–7 is best);
     `series` creates the filter buttons in the Collection.
3. Delete the placeholder `images/art-*.svg` files once you've replaced them.

## Deploy

Upload the folder as-is to any static host: GitHub Pages, Netlify (drag and drop), Vercel or Cloudflare Pages.
