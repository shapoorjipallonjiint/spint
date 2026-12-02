import Index from '@/app/components/Client/ContactUs/Index'

import { fetchPageMetadata } from "@/lib/pageMetadata";

// SEO from admin (this page's SEO fields): Arabic, falling back to English
export const generateMetadata = () => fetchPageMetadata("/api/admin/contact", "ar");
 
const page = async() => {
  const response = await fetch(`${process.env.BASE_URL}/api/admin/contact`, { next: { revalidate: 60 } });
  const data = await response.json();
  return (
    
    <Index data={data.data}/>
  )
}
 
export default page