import Index from "@/app/components/Client/project-details/Index";
import { notFound } from "next/navigation";
import { getVisitorCountry } from "@/lib/visitorCountry";
import { orderKeyForCountry } from "@/lib/countryCodes";
import { projectFilterParams, readProjectFilters } from "@/lib/projectFilters";

import { fetchPageMetadata } from "@/lib/pageMetadata";
import SeoScript from "@/app/components/common/SeoScript";

// SEO from admin (this item's SEO fields): Arabic, falling back to English
export const generateMetadata = async ({ params }: { params: Promise<{ slug: string }> }) =>
    fetchPageMetadata(`/api/admin/project?slug=${(await params).slug}`, "ar");

const page = async({params, searchParams}: {params: Promise<{slug: string}>; searchParams: Promise<Record<string, string | string[] | undefined>>}) => {
    const slug = (await params).slug;
    const query = await searchParams;
    // "Next Project" follows the projects listing order for this visitor (their country's saved order first),
    // the same visitor country the /projects page uses
    const orderKey = orderKeyForCountry(await getVisitorCountry(query.geo));
    // ...within the listing filters the visitor came with (?country / service / sector / status), if any
    const filterParams = projectFilterParams(readProjectFilters(query));
    const projectResponse = await fetch(
      `${process.env.BASE_URL}/api/admin/project?slug=${slug}${orderKey ? `&order=${orderKey}` : ""}${filterParams ? `&${filterParams}` : ""}`,
      { next: { revalidate: 60 } }
    );
    // hidden or unknown project: the API returns 404, so show the not-found page
    if (!projectResponse.ok) notFound();
    const projectData = await projectResponse.json();
  return (
    <>
      <SeoScript data={projectData.data} lang="ar" />
      <Index data={projectData.data} nextProject={projectData.nextProject} nextFilters={projectData.nextFilters}/>
    </>
  )
}

export default page