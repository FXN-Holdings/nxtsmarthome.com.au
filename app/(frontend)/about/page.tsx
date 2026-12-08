import CmsPage, { pageMetadata } from '@/components/CmsPage'
export const revalidate = false;
export const generateMetadata=()=>pageMetadata('about')
export default function Page(){return <CmsPage slug="about"/>}
