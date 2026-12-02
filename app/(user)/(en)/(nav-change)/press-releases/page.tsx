import Index from "@/app/components/Client/press-release/Index"
import SeoScript from "@/app/components/common/SeoScript";

// SEO from admin: News > Page (SEO). Empty fields are left out, so the layout's defaults ("Shapoorji Pallonji", no description) stay.
// Same request as the page below (same URL and options), so Next.js fetches it once.
export async function generateMetadata() {
  try {
    const response = await fetch(`${process.env.BASE_URL}/api/admin/news`, { next: { revalidate: 60 } });
    const { data } = await response.json();
    const title = data?.metaTitle?.trim();
    const description = data?.metaDescription?.trim();
    return {
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
    };
  } catch {
    return {};
  }
}

const page = async() => {
  // independent requests: run them at the same time (faster render, title stays in <head>)
  const [newsData, topicData] = await Promise.all([
    fetch(`${process.env.BASE_URL}/api/admin/news`, { next: { revalidate: 60 } }).then((res) => res.json()),
    fetch(`${process.env.BASE_URL}/api/admin/news/topic`, { next: { revalidate: 60 } }).then((res) => res.json()),
  ]);

  return (
    <>
      <SeoScript data={newsData.data} />
      <Index newsData={newsData.data} topicData={topicData.data}/>
    </>
  )
}

export default page