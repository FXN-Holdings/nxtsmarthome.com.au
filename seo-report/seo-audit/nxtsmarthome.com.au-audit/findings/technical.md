# Technical findings
- 350/350 sitemap URLs 200; canonicals self-referencing; 1 H1 each; no noindex.
- Redirects: http→https 301; www→apex 301; /about → /about/ 308; unknown URL → 404.
- robots.txt: allow-all + disallow admin/api/search/preview; Cloudflare managed AI-bot blocks; Sitemap declared.
- Headers present: X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy. Missing: HSTS, CSP.
- Fetch time avg: articles 84 ms, products 74 ms, category 130 ms.
