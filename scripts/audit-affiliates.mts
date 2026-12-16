import assert from 'node:assert/strict'
import { catalogue } from '../lib/catalogue'
import { affiliateHtmlLinks, affiliateRelFor, affiliateUrl, protectFromRewrite } from '../lib/affiliate'
import { GET } from '../app/api/price-history/route'

const products = await catalogue()
let amazon = 0,
  ebay = 0,
  priced = 0
for (const product of products) {
  assert(!('isAmazonChoice' in product) && !('isAvailable' in product), product.slug)
  for (const offer of product.retailers) {
    assert(!('history' in offer), product.slug)
    assert(!/walmart/i.test(offer.name))
    if (offer.priceAud) priced++
    if (!/^https?:/.test(offer.url)) continue
    const url = new URL(affiliateUrl(offer.url))
    if (/(^|\.)amazon\.com\.au$/.test(url.hostname)) {
      amazon++
      assert(url.searchParams.get('tag'))
      for (const field of ['priceAud', 'price', 'availability', 'checkedAt'])
        assert(!(field in offer), product.slug)
    } else if (/(^|\.)ebay\.com(\.au)?$/.test(url.hostname)) {
      ebay++
      assert(url.searchParams.get('campid') && url.searchParams.get('mkrid'))
    } else continue
    assert(protectFromRewrite(url.href))
    assert(!affiliateRelFor(url.href).includes('noreferrer'))
    assert(affiliateRelFor(url.href).includes('sponsored'))
  }
  for (const review of product.reviews ?? []) assert(!/walmart|ebay|amazon/i.test(review.sourceLabel))
}
assert(amazon && ebay && priced)
assert.equal(GET().status, 410)
const link = 'https://www.ebay.com.au/itm/123?afsrc=1'
assert.equal(affiliateUrl(link), link)
assert.match(
  affiliateHtmlLinks('<a href="https://www.amazon.com.au/dp/123">Check</a>'),
  /commission.*norewrite/,
)
assert(!affiliateHtmlLinks('<a href="https://www.walmart.com/ip/1">Store</a>').includes('href='))
console.log({ products: products.length, amazon, ebay, priced })
