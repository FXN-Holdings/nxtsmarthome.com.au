import { mediaUrl } from '@/lib/media';
import { cache } from 'react'
import { cmsDocuments } from './cms'
import { memo } from './memo'
// Products and retailer offers, from data/snapshot/ (exported from the retired Payload CMS).
export const catalogue = cache(async () => (await memo('catalogue', loadCatalogue)).slice())

async function loadCatalogue() {
 const [allProducts,allOffers,allMerchants]=await Promise.all([cmsDocuments('products'),cmsDocuments('offers'),cmsDocuments('merchants')])
 const merchants=new Map<number,any>((allMerchants as any[]).map((m)=>[m.id,m]))
 const products=allProducts.filter((p:any)=>p.active===true)
 const offers=allOffers.filter((o:any)=>o.active===true).sort((a:any,b:any)=>(a.order??0)-(b.order??0))
 const byProduct=new Map<number,any[]>()
 for(const offer of offers as any[]){const merchant=typeof offer.merchant==='object'?offer.merchant:merchants.get(offer.merchant);if(!merchant||typeof merchant!=='object'||merchant.active===false)continue;const id=typeof offer.product==='object'?offer.product.id:offer.product;const rows=byProduct.get(id)??[];const row={...offer.sourceData,name:merchant.name,url:offer.url,primary:offer.primary,deepLink:offer.deepLink,logo:offer.logo||merchant.logo||undefined,offerId:offer.id};if(typeof offer.priceAud==='number')row.priceAud=offer.priceAud;else delete row.priceAud;rows.push(row);byProduct.set(id,rows)}
 return (products as any[]).map(doc=>{
  const retailers=byProduct.get(doc.id)??[]
  const row={...(doc.sourceData??{}),...doc,id:doc.legacyId||doc.slug,retailers,editorial:doc.editorial}
  // pricesCheckedAt from products.json is a snapshot date that never updates; derive it from
  // the most recent offer checkedAt instead so it reflects the last daily price run.
  const latestCheck=retailers.reduce<string|undefined>((best,r)=>{
   const c=r.checkedAt;return typeof c==='string'&&(!best||c>best)?c:best
  },undefined)
  if(latestCheck)row.pricesCheckedAt=latestCheck
  for(const key of Object.keys(row))if(row[key]===null)delete row[key]
  if(doc.imageUpload&&typeof doc.imageUpload==='object')row.image=`/media/uploads/${encodeURIComponent(doc.imageUpload.filename)}`
  if (row.image) row.image = mediaUrl(row.image)
  if (Array.isArray(row.images)) row.images = row.images.map((image: unknown) => typeof image === 'string' ? mediaUrl(image) : image)
  delete row.sourceData;delete row.imageUpload
  return row
 })
}
