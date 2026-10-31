# nxtsmarthome.com.au

Independent Australian smart-home reviews and guides. Static Next.js export on Cloudflare Pages:
articles in Git (`content/articles/*.md`), catalogue and settings in `data/snapshot/*.json`,
images in Cloudflare R2. See [CLOUDFLARE.md](CLOUDFLARE.md) for hosting, build, images, forms and
recovery. Content rules for writers are in [CLAUDE.md](CLAUDE.md).

No CMS: the site does not read Strapi or Payload at build or run time, and needs no CMS credentials
(verified 31 Oct 2026 with Strapi unreachable). Old CMS sync scripts are in `scripts/retired-strapi/`.

```bash
npm ci
npm run dev              # http://127.0.0.1:3022 (run `npm run media:pull` first for images)
npm run build:cloudflare # what Pages runs; output in out/
```

Article images get their width and height from `data/image-sizes.json` (the files are in R2, not Git).
After adding an image to an article, with the images pulled locally, run `node scripts/image-sizes.mjs`.
