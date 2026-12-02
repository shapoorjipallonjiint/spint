import type { Metadata } from "next";

type SeoFields = {
  metaTitle?: string;
  metaTitle_ar?: string;
  metaDescription?: string;
  metaDescription_ar?: string;
};

// <title> + meta description from a page's admin SEO fields. Arabic pages use the _ar fields and fall back to the
// English ones when those are empty. Empty fields are left out, so the layout's defaults ("Shapoorji Pallonji", no
// description) stay.
export const toPageMetadata = (data: SeoFields | null | undefined, lang: "en" | "ar" = "en"): Metadata => {
  const pick = (en?: string, ar?: string) => ((lang === "ar" ? ar?.trim() : "") || en?.trim() || "");
  const title = pick(data?.metaTitle, data?.metaTitle_ar);
  const description = pick(data?.metaDescription, data?.metaDescription_ar);
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
  };
};

// Same as toPageMetadata, loading the page's data from its admin API (e.g. "/api/admin/about"). Same URL and options
// as the page's own request, so Next.js fetches it once.
export const fetchPageMetadata = async (apiPath: string, lang: "en" | "ar" = "en"): Promise<Metadata> => {
  try {
    const response = await fetch(`${process.env.BASE_URL}${apiPath}`, { next: { revalidate: 60 } });
    if (!response.ok) return {};
    const { data } = await response.json();
    return toPageMetadata(data, lang);
  } catch {
    return {};
  }
};
