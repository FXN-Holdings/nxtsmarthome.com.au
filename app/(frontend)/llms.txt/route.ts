import { articleHref, getAllArticles } from '@/lib/content'
import { categories, site } from '@/lib/site'

// /llms.txt: a short Markdown map of the site for AI tools that read it
// (optional, Google ignores it). Built from the same sources as the sitemap, so
// it refreshes with the articles (ISR, 5 minutes). No claims beyond what the
// site itself says: the product pages are price listings, not tested reviews.
export const revalidate = 300

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim()

export async function GET() {
  const articles = (await getAllArticles())
    .slice()
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 25)

  const topics = categories.filter((c) => c.slug !== 'setup-guides' && c.slug !== 'buying-guides')

  const body = `# ${site.name}

> ${oneLine(site.metaDescription)}

An independent Australian smart-home site: buying guides, setup tutorials, comparisons and troubleshooting, written for Australian homes (AUD pricing, Australian retailers, plugs, voltage and tenancy rules). Product pages are price listings with links to Australian retailers; a product is only described as tested when the page says so.

## Key pages

- [All products](${site.url}/products/): smart-home devices sold by Australian retailers, with the lowest price last seen
- [All topics](${site.url}/all-topics/): every guide and article by topic
- [How we test](${site.url}/how-we-test/): the testing methodology and what "tested" means here
- [About](${site.url}/about/): who runs the site
- [Affiliate disclosure](${site.url}/affiliate-disclosure/): how the site earns from retailer links

## Guides by topic

${topics.map((c) => `- [${c.name}](${site.url}/categories/${c.slug}/): ${oneLine(c.blurb)}`).join('\n')}

## Product listings by category

${topics.map((c) => `- [${c.name} products](${site.url}/products/category/${c.slug}/)`).join('\n')}

## Latest articles

${articles.map((a) => `- [${oneLine(a.title)}](${site.url}${articleHref(a)}): ${oneLine(a.description)}`).join('\n')}
`
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
