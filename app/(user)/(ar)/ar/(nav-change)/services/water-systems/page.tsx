import { notFound } from "next/navigation";
import { getFeaturedProjectIds, isServiceHidden } from "@/lib/serviceVisibility";
import Index from "@/app/components/Client/services/water/Index";
import React from "react";

import { fetchPageMetadata } from "@/lib/pageMetadata";
import SeoScript from "@/app/components/common/SeoScript";

// SEO from admin (this page's SEO fields): Arabic, falling back to English
export const generateMetadata = () => fetchPageMetadata("/api/admin/services/water", "ar");

const page = async () => {
    // hidden in admin (Services > Main) -> this service page is not available
    if (await isServiceHidden("water")) notFound();

    const response = await fetch(`${process.env.BASE_URL}/api/admin/services/water`, { next: { revalidate: 60 } });
    const data = await response.json();

    const projectResponse = await fetch(`${process.env.BASE_URL}/api/admin/project`, { next: { revalidate: 60 } });
    const projectData = await projectResponse.json();
    // projects picked in admin Services > Main for this page's Featured Projects section
    const featuredIds = await getFeaturedProjectIds("water");
    return (
      <>
        <SeoScript data={data.data} lang="ar" />
        <Index data={data.data} projectData={projectData.data} featuredIds={featuredIds} />
      </>
    );
};

export default page;
