import Index from '@/app/components/Client/projects-v2/Index'
import { getVisitorCountry } from '@/lib/visitorCountry'

import { fetchPageMetadata } from "@/lib/pageMetadata";
import SeoScript from "@/app/components/common/SeoScript";

// SEO from admin (this page's SEO fields): Arabic, falling back to English
export const generateMetadata = () => fetchPageMetadata("/api/admin/project?view=list", "ar");

const page = async({ searchParams }: { searchParams: Promise<{ geo?: string | string[] }> }) => {
    const visitorCountry = await getVisitorCountry((await searchParams).geo);

    // the five requests are independent, so they run in parallel (same requests, same caching as before).
    // view=list: only the fields the listing uses (cards + filters + country order), not the full project content
    const [projectResponse, sectorResponse, countryResponse, serviceResponse, orderResponse, countryOrderResponse] = await Promise.all([
        fetch(`${process.env.BASE_URL}/api/admin/project?view=list`, { next: { revalidate: 60 } }),
        fetch(`${process.env.BASE_URL}/api/admin/project/sector`, { next: { revalidate: 60 } }),
        fetch(`${process.env.BASE_URL}/api/admin/home/countries`, { next: { revalidate: 60 } }),
        fetch(`${process.env.BASE_URL}/api/admin/services`, { next: { revalidate: 60 } }),
        fetch(`${process.env.BASE_URL}/api/admin/project/order`, { next: { revalidate: 60 } }),
        // country filter order set in admin Projects > Project List > Country Filter
        fetch(`${process.env.BASE_URL}/api/admin/project/country-filter-order`, { next: { revalidate: 60 } }),
    ]);
    const [projectData, sectorData, countryData, serviceData, orderData, countryOrderData] = await Promise.all([
        projectResponse.json(),
        sectorResponse.json(),
        countryResponse.json(),
        serviceResponse.json(),
        orderResponse.ok ? orderResponse.json() : { data: [] },
        countryOrderResponse.ok ? countryOrderResponse.json() : { data: { order: [] } },
    ]);

  return (
    <>
      <SeoScript data={projectData.data} lang="ar" />
      <Index data={projectData.data} sectorData={sectorData.data} countryData={countryData.data} serviceData={(serviceData.data || []).filter((s: { hidden?: boolean }) => !s.hidden)} visitorCountry={visitorCountry} projectOrders={orderData.data} countryFilterOrder={countryOrderData?.data?.order || []}/>
    </>
  )
}

export default page