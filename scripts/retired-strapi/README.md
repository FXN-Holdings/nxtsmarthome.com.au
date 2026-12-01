# Retired Strapi scripts

Kept for history only. They do not run: the `nxtsmarthome-*` content types and the
nxtsmarthome.com.au commerce site no longer exist in the shared Strapi (checked 31 Oct 2026),
and nothing in the build calls them.

| Script | What it did |
|---|---|
| `export-strapi.mjs` | One-off read-only export of posts, authors, categories and menu from Strapi |
| `fetch-product-descriptions.mjs` | Pulled `commerce-product.shortDescription` from Strapi into `public/data/products.json` |
| `strapi-import.mjs` | Pushed `content/articles/*.md` into Strapi |
| `strapi-import-products.mjs` | Pushed the product catalogue into the Strapi commerce types |
| `seed-strapi-menu.mjs` | Pushed the header navigation into Strapi |

Edit the site's content in Git instead: articles in `content/articles/`, catalogue in
`public/data/products.json`, everything else in `data/snapshot/*.json`.
