// The 7 services, identified by a fixed slug (= the `link` field stored on each service document, and their page URL
// /services/<slug> unless SERVICE_URL_SEGMENTS below gives another one). Used by the show/hide feature (admin Services > Main) and everywhere services are listed.
export const SERVICE_REGISTRY = [
  { slug: "engineering-construction", name: "Engineering & Construction", adminHref: "/4dm1n-5p1nt/services/engineering-and-construction" },
  { slug: "mep", name: "MEP", adminHref: "/4dm1n-5p1nt/services/mep" },
  { slug: "design-studio", name: "Design Studio", adminHref: "/4dm1n-5p1nt/services/design-studio" },
  { slug: "interior-design", name: "Interior Design", adminHref: "/4dm1n-5p1nt/services/interior-design" },
  { slug: "facade", name: "Facade", adminHref: "/4dm1n-5p1nt/services/facade" },
  { slug: "integrated-facility-management", name: "Integrated Facility Management", adminHref: "/4dm1n-5p1nt/services/integrated-facility-management" },
  { slug: "water", name: "Water", adminHref: "/4dm1n-5p1nt/services/water" },
] as const;

export type ServiceSlug = (typeof SERVICE_REGISTRY)[number]["slug"];

// service collection (the `type` the services / search APIs return) -> its fixed slug. The APIs use this instead of
// the `link` stored on the document, which is free text in admin and has held wrong values ("Mechanical, Electrical &
// Plumbing", "water-systems"), breaking the service URLs and the show/hide + order keys.
export const SERVICE_SLUG_BY_TYPE: Record<string, ServiceSlug> = {
  Engineering: "engineering-construction",
  Mep: "mep",
  InteriorDesign: "interior-design",
  Facade: "facade",
  IntegratedFacilityManagement: "integrated-facility-management",
  Water: "water",
  DesignStudio: "design-studio",
};

export const SERVICE_SLUGS: string[] = SERVICE_REGISTRY.map((s) => s.slug);

export const isKnownServiceSlug = (slug: unknown): slug is ServiceSlug =>
  typeof slug === "string" && SERVICE_SLUGS.includes(slug);

// Services whose page URL differs from their slug (SEO rename; the old URL 301s to the new one in next.config.ts).
// The slug stays the internal key (visibility, order, featured projects, the stored `link`), only the URL changes.
const SERVICE_URL_SEGMENTS: Partial<Record<ServiceSlug, string>> = { water: "water-systems" };

// "water" -> "water-systems", "mep" -> "mep": the /services/<segment> part of a service's page URL
export const serviceUrlSegment = (slug?: string | null) =>
  (slug && SERVICE_URL_SEGMENTS[slug as ServiceSlug]) || String(slug ?? "");

// "water" -> "/services/water-systems"
export const serviceHref = (slug?: string | null) => `/services/${serviceUrlSegment(slug)}`;

// "/services/mep", "/ar/services/mep/", "mep" -> "mep"; "/services/water-systems" -> "water" (null when it is not a
// service link)
export const serviceSlugFromHref = (href?: string | null) => {
  if (!href) return null;
  const match = String(href).match(/(?:^|\/)services\/([a-z0-9-]+)/);
  const segment = match ? match[1] : String(href).replace(/^\/+|\/+$/g, "");
  const slug = (Object.keys(SERVICE_URL_SEGMENTS) as ServiceSlug[]).find((s) => SERVICE_URL_SEGMENTS[s] === segment) ?? segment;
  return isKnownServiceSlug(slug) ? slug : null;
};

// Saved order -> every known service exactly once (saved ones first, any missing ones after in registry order).
// An empty saved order stays empty: the services were never reordered and every list keeps its own order.
export const normalizeServiceOrder = (order?: unknown): string[] => {
  if (!Array.isArray(order) || !order.length) return [];
  const known = order.filter((slug, i) => isKnownServiceSlug(slug) && order.indexOf(slug) === i) as string[];
  return [...known, ...SERVICE_SLUGS.filter((slug) => !known.includes(slug))];
};

// Puts the service items of a list in the saved order. Items that are not services (slug null) keep their place,
// so mixed lists (menus) are safe. Returns the list untouched when there is no saved order.
export const sortByServiceOrder = <T>(items: T[], order: string[], getSlug: (item: T) => string | null | undefined): T[] => {
  if (!order.length || !Array.isArray(items)) return items;
  const rank = (item: T) => {
    const slug = getSlug(item);
    return slug ? order.indexOf(slug) : -1;
  };
  const serviceItems = items.filter((item) => rank(item) >= 0).sort((a, b) => rank(a) - rank(b));
  let next = 0;
  return items.map((item) => (rank(item) >= 0 ? serviceItems[next++] : item));
};

// Featured Projects section of a service page: the projects picked in admin Services > Main, in the order set there
// (only used by this section; the projects pages keep their own order). Hidden or deleted projects are not in
// `projects` (the API leaves them out), so they simply drop out.
export const pickFeaturedProjects = <T extends { _id?: unknown }>(projects: T[] | undefined, ids: string[] | undefined): T[] => {
  const byId = new Map((projects || []).map((project) => [String(project?._id), project]));
  return [...new Set(ids || [])].map((id) => byId.get(id)).filter((project): project is T => !!project);
};

type FeaturedProjectSource = {
  slug?: string;
  thumbnail?: string;
  thumbnailAlt?: string;
  thumbnailAlt_ar?: string;
  firstSection?: { title?: string; title_ar?: string };
};

// slides for FeaturedProjectCardSlider: projects without a thumbnail are left out
export const toFeaturedSlides = (projects: FeaturedProjectSource[]) =>
  projects
    .filter((project) => project?.thumbnail)
    .map((project) => ({
      image: project.thumbnail,
      imageAlt: project.thumbnailAlt,
      imageAlt_ar: project.thumbnailAlt_ar,
      title: project.firstSection?.title,
      title_ar: project.firstSection?.title_ar,
      slug: project.slug,
    }));
