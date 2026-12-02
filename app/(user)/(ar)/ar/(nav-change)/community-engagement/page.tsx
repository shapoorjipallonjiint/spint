import Index from '@/app/components/Client/CommunityEngagement/Index'

import { fetchPageMetadata } from "@/lib/pageMetadata";
import SeoScript from "@/app/components/common/SeoScript";

// SEO from admin (this page's SEO fields): Arabic, falling back to English
export const generateMetadata = () => fetchPageMetadata("/api/admin/community-engagement", "ar");
 
const page = async() => {
  const response = await fetch(`${process.env.BASE_URL}/api/admin/community-engagement`, { next: { revalidate: 60 } });
  const data = await response.json();
  return (
    <>
      <SeoScript data={data.data} lang="ar" />
    
      <Index data={data.data}/>
    </>
  )
}
 
export default page