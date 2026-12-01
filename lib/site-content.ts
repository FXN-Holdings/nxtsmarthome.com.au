import { cache } from 'react'
import { site } from './site'
import { readSnapshot } from './cms'
// Site settings and CMS pages come from data/snapshot/ (exported from the retired Payload CMS).
export const getSettings=cache(async()=>{
 const settings:any=readSnapshot('site-settings')??{}
 return {...site,name:settings.siteName||site.name,ogImage:settings.ogImage||site.ogImage,organisation:{...site.organisation,email:settings.contactEmail||site.organisation.email,operator:settings.operator||site.organisation.operator},homeTitle:settings.homeTitle,homeDescription:settings.homeDescription,footerDescription:settings.footerDescription,headingFont:(settings.headingFont as string)||'inter',bodyFont:(settings.bodyFont as string)||'inter'}
})
export const getPage=cache(async(slug:string)=>{
 const pages:any[]=readSnapshot('pages')??[]
 return pages.find((p)=>p.slug===slug&&p._status==='published')??null
})
