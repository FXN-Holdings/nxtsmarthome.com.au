import { mediaUrl } from '@/lib/media'
import { notFound } from 'next/navigation'
import sanitizeHtml from 'sanitize-html'
import { getPage } from '@/lib/site-content'
import { affiliateHtmlLinks } from '@/lib/affiliate'
import ContactForm from './ContactForm'
import ContactPage from './ContactPage'
import JsonLd from './JsonLd'
import LegalSidebarTOC from './LegalSidebarTOC'
import { infoPageJsonLd, metaDescription, pageAlternates, pageOpenGraph, pageTitle } from '@/lib/seo'
// Contact body classes are dropped: ContactPage styles the lifted header/aside itself.
const TAGS=[...sanitizeHtml.defaults.allowedTags,'img','section','main','nav','header','aside','figure','figcaption','div','span']
const unstyled=(h:string)=>sanitizeHtml(h,{allowedTags:TAGS,allowedAttributes:{'*':['id','aria-*'],a:['href','target','rel','title']}})
const LEGAL_PAGE_SLUGS=new Set(['terms','privacy','cookies','affiliate-disclosure','how-we-test'])
const LEGAL_PAGE_WRAPPER=/^<div class="container py-14 lg:py-20"><div class="lg:grid lg:grid-cols-1 lg:gap-12 items-start"><main class="min-w-0 max-w-3xl">([\s\S]*)<\/main><\/div><\/div>$/
// Title: brand once (pageTitle strips a stored " | NXT Smart Home"); description capped at ~155 chars.
export async function pageMetadata(slug:string){const p=await getPage(slug);if(!p)return{};const title=pageTitle(p.seoTitle||p.title),description=metaDescription(p.seoDescription||undefined);return{title,description,alternates:pageAlternates(`/${slug}/`),openGraph:pageOpenGraph(`/${slug}/`,title,description)}}
export default async function CmsPage({slug}:{slug:string}){
 const page=await getPage(slug);if(!page)notFound()
 let html=sanitizeHtml(page.bodyHtml,{
  transformTags: { img: (tagName, attribs) => ({tagName, attribs: {...attribs, src: mediaUrl(attribs.src)}}) },
  allowedTags:TAGS,allowedAttributes:{'*':['class','id','role','aria-*'],a:['href','target','rel','title'],img:['src','srcset','sizes','alt','width','height','loading','decoding']},allowedSchemes:['http','https','mailto','tel'],allowProtocolRelative:false})
 html=affiliateHtmlLinks(html) // Sovrn affiliates supported retailer links on click.
 const title=sanitizeHtml(page.title,{allowedTags:[],allowedAttributes:{}})
 html=/<h1\b/i.test(html)?html.replace(/(<h1\b[^>]*>)[\s\S]*?<\/h1>/i,(_,start)=>`${start}${title}</h1>`):`<h1>${title}</h1>${html}`
 // AboutPage / ContactPage / WebPage + BreadcrumbList for the information pages (schema audit #5).
 const schema=<JsonLd data={infoPageJsonLd({slug,name:page.title,description:metaDescription(page.seoDescription||undefined)})}/>
 if(slug==='contact'){const hero=html.match(/<header\b[^>]*>([\s\S]*?)<\/header>/i)?.[1];const notes=html.match(/<aside\b[^>]*>([\s\S]*?)<\/aside>/i)?.[1];if(hero&&notes)return <>{schema}<ContactPage hero={unstyled(hero.replace(/<nav\b[\s\S]*?<\/nav>/i,''))} notes={unstyled(notes)}/></>}
 if(LEGAL_PAGE_SLUGS.has(slug)){
  const content=html.match(LEGAL_PAGE_WRAPPER)?.[1]
  if(content===undefined)throw new Error(`Unexpected legal page layout for "${slug}"`)
  return <>{schema}<div className="container py-12 lg:py-20"><div className="grid items-start gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12"><LegalSidebarTOC contentId="legal-page-content"/><article id="legal-page-content" className="min-w-0 max-w-3xl" dangerouslySetInnerHTML={{__html:content}}/></div></div></>
 }
 return <>{schema}<div dangerouslySetInnerHTML={{__html:html}}/>{slug==='contact'&&<div className="container pb-20"><div className="max-w-3xl"><ContactForm/></div></div>}</>
}
