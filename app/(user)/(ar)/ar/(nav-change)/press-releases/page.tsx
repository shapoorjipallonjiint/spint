import Index from "@/app/components/Client/press-release/Index"

import { fetchPageMetadata } from "@/lib/pageMetadata";
import SeoScript from "@/app/components/common/SeoScript";

// SEO from admin (this page's SEO fields): Arabic, falling back to English
export const generateMetadata = () => fetchPageMetadata("/api/admin/news", "ar");

const page = async() => {
  const newsResponse = await fetch(`${process.env.BASE_URL}/api/admin/news`, { next: { revalidate: 60 } });
  const newsData = await newsResponse.json();

  const topicResponse = await fetch(`${process.env.BASE_URL}/api/admin/news/topic`, { next: { revalidate: 60 } });
  const topicData = await topicResponse.json();

  return (
    <>
      <SeoScript data={newsData.data} lang="ar" />
      <Index newsData={newsData.data} topicData={topicData.data}/>
    </>
  )
}

export default page