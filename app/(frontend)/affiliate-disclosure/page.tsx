import CmsPage, { pageMetadata } from '@/components/CmsPage'
export const revalidate = false;
export const generateMetadata=()=>pageMetadata('affiliate-disclosure')
export default function Page(){return <CmsPage slug="affiliate-disclosure"/>}
