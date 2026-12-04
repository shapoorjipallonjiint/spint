// The /projects listing filters that a project page's "Next Project" follows. They travel as query params from the
// listing to the project page, and from project to project through the Next Project link:
//   country / sector / status: the listing's own filter slugs (slug of the English name)
//   service: the service's fixed slug ("mep", ...), which also opens that service's tab on the project page
export const PROJECT_FILTER_KEYS = ["country", "service", "sector", "status"] as const;

export type ProjectFilterKey = (typeof PROJECT_FILTER_KEYS)[number];
export type ProjectFilters = Partial<Record<ProjectFilterKey, string>>;

type ParamSource = URLSearchParams | Record<string, string | string[] | undefined> | null | undefined;

// filter slugs only (a-z, 0-9, "-", as slugify makes them); anything else is ignored
const SLUG = /^[a-z0-9-]+$/;

// the filters in a page's searchParams / a request's query (first value of each)
export const readProjectFilters = (source: ParamSource): ProjectFilters => {
  const filters: ProjectFilters = {};
  PROJECT_FILTER_KEYS.forEach((key) => {
    const raw = source instanceof URLSearchParams ? source.get(key) : source?.[key];
    const value = (Array.isArray(raw) ? raw[0] : raw)?.trim();
    if (value && SLUG.test(value)) filters[key] = value;
  });
  return filters;
};

// "country=uae&service=mep" ("" without filters), always in the same key order
export const projectFilterParams = (filters?: ProjectFilters | null) => {
  const params = new URLSearchParams();
  PROJECT_FILTER_KEYS.forEach((key) => {
    const value = filters?.[key];
    if (value && SLUG.test(value)) params.set(key, value);
  });
  return params.toString();
};
