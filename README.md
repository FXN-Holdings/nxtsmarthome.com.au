# nxtsmarthome.com.au

Independent Australian smart-home reviews and guides. Static Next.js export on Cloudflare Pages:
articles in Git (`content/articles/*.md`), catalogue and settings in `data/snapshot/*.json`,
images in Cloudflare R2. See [CLOUDFLARE.md](CLOUDFLARE.md) for hosting, build, images, forms and
recovery. Content rules for writers are in [CLAUDE.md](CLAUDE.md).

```bash
npm ci
npm run dev              # http://127.0.0.1:3022 (run `npm run media:pull` first for images)
npm run build:cloudflare # what Pages runs; output in out/
```
