import Index from '@/app/components/Client/GlobalPresence/Index'

import { fetchPageMetadata } from "@/lib/pageMetadata";
import SeoScript from "@/app/components/common/SeoScript";

// SEO from admin (this page's SEO fields): Arabic, falling back to English
export const generateMetadata = () => fetchPageMetadata("/api/admin/global-presence", "ar");

const page = async() => {
  const response = await fetch(`${process.env.BASE_URL}/api/admin/global-presence`, { next: { revalidate: 60 } });
  const data = await response.json();

  // the world map uses the same data as the homepage map: home sixthSection.cities + projects (for clickable cities)
  const homeResponse = await fetch(`${process.env.BASE_URL}/api/admin/home`, { next: { revalidate: 60 } });
  const homeData = await homeResponse.json();

  const projectResponse = await fetch(`${process.env.BASE_URL}/api/admin/project?view=summary`, { next: { revalidate: 60 } }); // only status / sector / location (see the API)
  const projectData = await projectResponse.json();

  return (
    <>
      <SeoScript data={data.data} lang="ar" />
      <Index data={data.data} mapCities={homeData?.data?.sixthSection?.cities || []} projectsData={projectData?.data} />
    </>
  )
}

export default page
