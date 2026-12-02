import Index from "@/app/components/Client/project-details/Index";
import { notFound } from "next/navigation";
import { getVisitorCountry } from "@/lib/visitorCountry";
import { orderKeyForCountry } from "@/lib/countryCodes";

import { fetchPageMetadata } from "@/lib/pageMetadata";
import SeoScript from "@/app/components/common/SeoScript";

// SEO from admin (this item's SEO fields): Arabic, falling back to English
export const generateMetadata = async ({ params }: { params: Promise<{ slug: string }> }) =>
    fetchPageMetadata(`/api/admin/project?slug=${(await params).slug}`, "ar");

const page = async({params, searchParams}: {params: Promise<{slug: string}>; searchParams: Promise<{ geo?: string | string[] }>}) => {
    const slug = (await params).slug;
    // "Next Project" follows the projects listing order for this visitor (their country's saved order first),
    // the same visitor country the /projects page uses
    const orderKey = orderKeyForCountry(await getVisitorCountry((await searchParams).geo));
    const projectResponse = await fetch(
      `${process.env.BASE_URL}/api/admin/project?slug=${slug}${orderKey ? `&order=${orderKey}` : ""}`,
      { next: { revalidate: 60 } }
    );
    // hidden or unknown project: the API returns 404, so show the not-found page
    if (!projectResponse.ok) notFound();
    const projectData = await projectResponse.json();
  return (
    <>
      <SeoScript data={projectData.data} lang="ar" />
      <Index data={projectData.data} nextProject={projectData.nextProject}/>
    </>
  )
}

export default page