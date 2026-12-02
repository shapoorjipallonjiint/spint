import { notFound } from "next/navigation";
import { getFeaturedProjectIds, isServiceHidden } from "@/lib/serviceVisibility";
import Index from '@/app/components/Client/services/design-studio/Index'
import React from 'react'

import { fetchPageMetadata } from "@/lib/pageMetadata";
import SeoScript from "@/app/components/common/SeoScript";

// SEO from admin: Services > Design Studio > SEO
export const generateMetadata = () => fetchPageMetadata("/api/admin/services/design-studio");

const page = async() => {
    // hidden in admin (Services > Main) -> this service page is not available
    if (await isServiceHidden("design-studio")) notFound();

    const response = await fetch(`${process.env.BASE_URL}/api/admin/services/design-studio`, { next: { revalidate: 60 } });
  const data = await response.json();

  const projectResponse = await fetch(`${process.env.BASE_URL}/api/admin/project`, { next: { revalidate: 60 } });
  const projectData = await projectResponse.json();
  // projects picked in admin Services > Main for this page's Featured Projects section
  const featuredIds = await getFeaturedProjectIds("design-studio");
  return (
    <>
      <SeoScript data={data.data} />
      <Index data={data.data} projectData={projectData.data} featuredIds={featuredIds}/>
    </>
  )
}

export default page