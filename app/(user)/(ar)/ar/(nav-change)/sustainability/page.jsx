import Index from '@/app/components/Client/Sustainability/Index'

import { fetchPageMetadata } from "@/lib/pageMetadata";

// SEO from admin (this page's SEO fields): Arabic, falling back to English
export const generateMetadata = () => fetchPageMetadata("/api/admin/sustainability", "ar");
 
const page = async() => {
  const response = await fetch(`${process.env.BASE_URL}/api/admin/sustainability`, { next: { revalidate: 60 } });
  const data = await response.json();
  return (
    <Index data={data.data}/>
  )
}
 
export default page