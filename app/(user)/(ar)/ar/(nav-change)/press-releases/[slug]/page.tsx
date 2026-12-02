import Index from "@/app/components/Client/news-details/Index"

import { fetchPageMetadata } from "@/lib/pageMetadata";
import SeoScript from "@/app/components/common/SeoScript";

// SEO from admin (this item's SEO fields): Arabic, falling back to English
export const generateMetadata = async ({ params }: { params: Promise<{ slug: string }> }) =>
    fetchPageMetadata(`/api/admin/news?slug=${(await params).slug}`, "ar");

const page = async({params}: {params: Promise<{slug:string}>}) => {
    const slug = (await params).slug;
  const newsResponse = await fetch(`${process.env.BASE_URL}/api/admin/news?slug=${slug}`, { next: { revalidate: 60 } });
  const newsData = await newsResponse.json();

  const allNewsResponse = await fetch(`${process.env.BASE_URL}/api/admin/news`, { next: { revalidate: 60 } });
  const allNewsData = await allNewsResponse.json();

  return (
    <>
      <SeoScript data={newsData.data} lang="ar" />
      <Index newsData={newsData.data} allNewsData={allNewsData.data}/>
    </>
  )
}

export default page