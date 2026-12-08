import CmsPage, { pageMetadata } from '@/components/CmsPage'
export const revalidate = false;
export const generateMetadata=()=>pageMetadata('privacy')
export default function Page(){return <CmsPage slug="privacy"/>}
