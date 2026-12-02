import { unstable_cache } from "next/cache";
import type { Model } from "mongoose";
import connectDB from "@/lib/mongodb";
import About from "@/app/models/About";
import Accreditation from "@/app/models/Accreditation";
import Career from "@/app/models/Career";
import Community from "@/app/models/Community";
import Contact from "@/app/models/Contact";
import Country from "@/app/models/Country";
import DesignStudio from "@/app/models/DesignStudio";
import Engineering from "@/app/models/Engineering";
import Facade from "@/app/models/Facade";
import Gallery from "@/app/models/Gallery";
import GlobalPresence from "@/app/models/GlobalPresence";
import Header from "@/app/models/Header";
import Home from "@/app/models/Home";
import Hse from "@/app/models/Hse";
import IntegratedFacilityManagement from "@/app/models/IntegratedFacilityManagement";
import InteriorDesign from "@/app/models/InteriorDesign";
import Leadership from "@/app/models/Leadership";
import Mep from "@/app/models/Mep";
import News from "@/app/models/News";
import Project from "@/app/models/Project";
import Quality from "@/app/models/Quality";
import Sector from "@/app/models/Sector";
import Service from "@/app/models/Service";
import Sustainability from "@/app/models/sustainability";
import TermsAndConditions from "@/app/models/TermsAndConditions";
import Water from "@/app/models/Water";
import { DEFAULT_HEADER, normalizeHeader } from "@/lib/header";
import { readHiddenServiceSlugs } from "@/lib/serviceVisibility";
import { SERVICE_REGISTRY, SERVICE_SLUG_BY_TYPE, serviceHref } from "@/lib/serviceRegistry";
import type { SearchEntry, SearchField } from "@/lib/searchScore";

const ADMIN = "/4dm1n-5p1nt";

// CMS text can hold HTML / entities; the index only needs plain words
const plain = (value: unknown) =>
    String(value ?? "")
        .replace(/<[^>]*>/g, " ")
        .replace(/&[a-z#0-9]+;/gi, " ")
        .replace(/\s+/g, " ")
        .trim();

// article bodies are matched too (low weight); capped so the index stays small
const BODY_LIMIT = 6000;

// [text, weight] pairs, empty values dropped
const fields = (...pairs: [unknown, number][]): SearchField[] =>
    pairs.map(([value, weight]) => [plain(value), weight] as SearchField).filter(([text]) => text);

type Named = { _id: unknown; name?: string; name_ar?: string };
type Text = string | undefined;
type ProjectItem = {
    _id: unknown;
    slug?: string;
    isHidden?: boolean;
    metaTitle?: Text;
    metaTitle_ar?: Text;
    metaDescription?: Text;
    metaDescription_ar?: Text;
    firstSection?: { title?: Text; title_ar?: Text; subTitle?: Text; subTitle_ar?: Text };
    secondSection?: { project?: Text; project_ar?: Text; location?: unknown; sector?: unknown[]; service?: unknown[]; status?: Text };
};
type NewsItem = {
    _id: unknown;
    slug?: string;
    title?: Text;
    title_ar?: Text;
    metaTitle?: Text;
    metaTitle_ar?: Text;
    metaDescription?: Text;
    metaDescription_ar?: Text;
    content?: Text;
    content_ar?: Text;
};
type ServiceDoc = { title?: Text; title_ar?: Text; pageTitle?: Text; pageTitle_ar?: Text; description?: Text; description_ar?: Text };
// any single-document CMS model (only findOne is used)
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the CMS models are untyped mongoose models
type AnyModel = Model<any>;
type PageSeoDoc = { pageTitle?: string; metaTitle?: string; metaTitle_ar?: string; metaDescription?: string; metaDescription_ar?: string };

// website pages that have their own CMS document (title / SEO text is matched); path -> model + CMS editor
const PAGE_SOURCES: Record<string, { model: AnyModel; admin: string }> = {
    "/": { model: Home, admin: `${ADMIN}/home` },
    "/about-us": { model: About, admin: `${ADMIN}/about` },
    "/leadership": { model: Leadership, admin: `${ADMIN}/leadership` },
    "/global-presence": { model: GlobalPresence, admin: `${ADMIN}/global-presence` },
    "/projects": { model: Project, admin: `${ADMIN}/projects/main` },
    "/accreditation": { model: Accreditation, admin: `${ADMIN}/accreditation` },
    "/hse": { model: Hse, admin: `${ADMIN}/hse` },
    "/quality": { model: Quality, admin: `${ADMIN}/quality` },
    "/sustainability": { model: Sustainability, admin: `${ADMIN}/sustainability` },
    "/community-engagement": { model: Community, admin: `${ADMIN}/community-engagement` },
    "/gallery": { model: Gallery, admin: `${ADMIN}/gallery` },
    "/careers": { model: Career, admin: `${ADMIN}/careers` },
    "/contact-us": { model: Contact, admin: `${ADMIN}/contact` },
    "/press-releases": { model: News, admin: `${ADMIN}/news` },
    "/terms-and-conditions": { model: TermsAndConditions, admin: `${ADMIN}/terms-and-conditions` },
};

const SERVICE_MODELS: { type: string; model: AnyModel }[] = [
    { type: "Engineering", model: Engineering },
    { type: "Mep", model: Mep },
    { type: "InteriorDesign", model: InteriorDesign },
    { type: "Facade", model: Facade },
    { type: "IntegratedFacilityManagement", model: IntegratedFacilityManagement },
    { type: "Water", model: Water },
    { type: "DesignStudio", model: DesignStudio },
];

// CMS-only sections for the admin palette (mirrors the admin sidebar); the website pages, services, projects and
// press releases are added from the data
const ADMIN_SECTIONS: { title: string; href: string; keywords?: string }[] = [
    { title: "Dashboard", href: ADMIN, keywords: "overview" },
    { title: "Project List", href: `${ADMIN}/projects`, keywords: "projects add reorder visibility certifications country filter order" },
    { title: "Map Locations", href: `${ADMIN}/home/map-locations`, keywords: "map dots cities presence" },
    { title: "Services Main", href: `${ADMIN}/services/main`, keywords: "services show hide order featured projects" },
    { title: "Accreditation List", href: `${ADMIN}/accreditation/list`, keywords: "accreditations certificates categories" },
    { title: "Contact Enquiries", href: `${ADMIN}/contact/enquiries`, keywords: "enquiries messages form submissions" },
    { title: "Header", href: `${ADMIN}/header`, keywords: "menu navigation portal employee login" },
    { title: "Footer", href: `${ADMIN}/footer`, keywords: "social links address" },
    { title: "Settings", href: `${ADMIN}/settings`, keywords: "password account" },
];

type Built = { site: SearchEntry; admin: SearchEntry }[];

async function buildEntries(): Promise<Built> {
    await connectDB();

    const [projectDocs, newsDocs, countryDocs, sectorDocs, serviceDocs, headerDoc, hiddenServiceSlugs, serviceDocsByType, pageDocs] =
        await Promise.all([
            // only the matched fields, not the detail-page content
            Project.find(
                {},
                {
                    "projects._id": 1,
                    "projects.slug": 1,
                    "projects.isHidden": 1,
                    "projects.metaTitle": 1,
                    "projects.metaTitle_ar": 1,
                    "projects.metaDescription": 1,
                    "projects.metaDescription_ar": 1,
                    "projects.firstSection.title": 1,
                    "projects.firstSection.title_ar": 1,
                    "projects.firstSection.subTitle": 1,
                    "projects.firstSection.subTitle_ar": 1,
                    "projects.secondSection.project": 1,
                    "projects.secondSection.project_ar": 1,
                    "projects.secondSection.location": 1,
                    "projects.secondSection.sector": 1,
                    "projects.secondSection.service": 1,
                    "projects.secondSection.status": 1,
                }
            ).lean<{ projects?: ProjectItem[] }[]>(),
            News.find({}, { news: 1 }).lean<{ news?: NewsItem[] }[]>(),
            Country.find({}, { _id: 1, name: 1, name_ar: 1 }).lean<Named[]>(),
            Sector.find({}, { _id: 1, name: 1, name_ar: 1 }).lean<Named[]>(),
            Service.find({}, { _id: 1, name: 1, name_ar: 1 }).lean<Named[]>(),
            Header.findOne({}).lean(),
            readHiddenServiceSlugs(),
            Promise.all(
                SERVICE_MODELS.map(({ model }) =>
                    model.findOne({}, { title: 1, title_ar: 1, pageTitle: 1, pageTitle_ar: 1, description: 1, description_ar: 1 }).lean<ServiceDoc>()
                )
            ),
            Promise.all(
                Object.values(PAGE_SOURCES).map(({ model }) =>
                    model
                        .findOne({}, { pageTitle: 1, metaTitle: 1, metaTitle_ar: 1, metaDescription: 1, metaDescription_ar: 1 })
                        .lean<PageSeoDoc>()
                        .catch(() => null)
                )
            ),
        ]);

    const countryMap = new Map(countryDocs.map((item) => [String(item._id), item]));
    const sectorMap = new Map(sectorDocs.map((item) => [String(item._id), item]));
    const serviceMap = new Map(serviceDocs.map((item) => [String(item._id), item]));

    const built: Built = [];

    // ---- projects (same fields and weights as the old /api/search)
    for (const doc of projectDocs) {
        for (const project of doc.projects ?? []) {
            if (!project?.slug) continue;
            const location = countryMap.get(String(project?.secondSection?.location ?? ""));
            const sectors = (project?.secondSection?.sector ?? []).map((id: unknown) => sectorMap.get(String(id))).filter(Boolean) as Named[];
            const services = (project?.secondSection?.service ?? [])
                .map((item) => serviceMap.get(String((item as { serviceId?: unknown })?.serviceId ?? item)))
                .filter(Boolean) as Named[];
            const title = plain(project?.firstSection?.title) || project.slug;
            const entryFields = fields(
                [project?.firstSection?.title, 1.4],
                [project?.firstSection?.title_ar, 1.4],
                [project?.metaTitle, 1.2],
                [project?.metaTitle_ar, 1.2],
                [project?.firstSection?.subTitle, 1],
                [project?.firstSection?.subTitle_ar, 1],
                [project?.secondSection?.project, 1],
                [project?.secondSection?.project_ar, 1],
                [location?.name, 0.9],
                [location?.name_ar, 0.9],
                ...sectors.flatMap((item): [unknown, number][] => [[item.name, 0.85], [item.name_ar, 0.85]]),
                ...services.flatMap((item): [unknown, number][] => [[item.name, 0.85], [item.name_ar, 0.85]]),
                [project?.secondSection?.status, 0.7],
                [project?.metaDescription, 0.45],
                [project?.metaDescription_ar, 0.45]
            );
            const base = { type: "project" as const, title, title_ar: plain(project?.firstSection?.title_ar), fields: entryFields };
            built.push({
                site: { ...base, href: `/projects/${project.slug}`, isHidden: Boolean(project.isHidden) },
                admin: { ...base, href: `${ADMIN}/projects/edit/${project._id}`, isHidden: Boolean(project.isHidden) },
            });
        }
    }

    // ---- press releases
    for (const doc of newsDocs) {
        for (const item of doc.news ?? []) {
            if (!item?.slug) continue;
            const entryFields = fields(
                [item?.title, 1.4],
                [item?.title_ar, 1.4],
                [item?.metaTitle, 1.2],
                [item?.metaTitle_ar, 1.2],
                [item?.metaDescription, 0.5],
                [item?.metaDescription_ar, 0.5],
                [plain(item?.content).slice(0, BODY_LIMIT), 0.35],
                [plain(item?.content_ar).slice(0, BODY_LIMIT), 0.35]
            );
            const base = { type: "news" as const, title: plain(item.title) || item.slug, title_ar: plain(item?.title_ar), fields: entryFields };
            built.push({
                site: { ...base, href: `/press-releases/${item.slug}` },
                admin: { ...base, href: `${ADMIN}/news/edit/${item._id}` },
            });
        }
    }

    // ---- services (hidden ones are left out of the website search, flagged in the CMS one)
    SERVICE_MODELS.forEach(({ type }, i) => {
        const item = serviceDocsByType[i];
        const slug = SERVICE_SLUG_BY_TYPE[type];
        const registry = SERVICE_REGISTRY.find((s) => s.slug === slug);
        if (!registry) return;
        const entryFields = fields(
            [item?.title, 1.35],
            [item?.title_ar, 1.35],
            [item?.pageTitle, 1.2],
            [item?.pageTitle_ar, 1.2],
            [item?.description, 0.4],
            [item?.description_ar, 0.4],
            [registry.name, 1.2]
        );
        const hidden = hiddenServiceSlugs.includes(slug);
        const base = { type: "service" as const, title: plain(item?.title) || registry.name, title_ar: plain(item?.title_ar), fields: entryFields };
        built.push({
            site: { ...base, href: serviceHref(slug), isHidden: hidden },
            admin: { ...base, href: registry.adminHref, isHidden: hidden },
        });
    });

    // ---- website pages: the header menu (what the site links to), plus Home; service pages are covered above
    const header = headerDoc ? normalizeHeader(headerDoc) : DEFAULT_HEADER;
    type MenuLink = { label: string; label_ar: string; href: string; parent?: string; parent_ar?: string };
    const menuLinks: MenuLink[] = [{ label: "Home", label_ar: "الرئيسية", href: "/" }];
    for (const item of header.menu) {
        if (item.href) menuLinks.push({ label: item.title, label_ar: item.title_ar, href: item.href });
        for (const sub of item.submenu) menuLinks.push({ ...sub, parent: item.title, parent_ar: item.title_ar });
    }
    // a generic sub-menu label ("Overview") reads better as its menu name ("About") in a results list
    const GENERIC_LABELS = ["overview", "main", "introduction"];
    const displayTitle = (label: string, parent?: string) =>
        parent && GENERIC_LABELS.includes(plain(label).toLowerCase()) ? plain(parent) : plain(label);
    const pageDocByPath = new Map(Object.keys(PAGE_SOURCES).map((path, i) => [path, pageDocs[i]]));
    const seenPaths = new Set<string>();
    for (const link of menuLinks) {
        const path = (link.href || "").replace(/\/+$/, "") || "/";
        if (!path.startsWith("/") || path.startsWith("/services/") || seenPaths.has(path)) continue;
        seenPaths.add(path);
        const doc = pageDocByPath.get(path);
        const entryFields = fields(
            [link.label, 1.4],
            [link.label_ar, 1.4],
            [link.parent, 1],
            [link.parent_ar, 1],
            // the URL words too, so short names like "hse" find "Health, Safety and Environment"
            [path.replace(/[\/-]+/g, " "), 1],
            [doc?.pageTitle, 1.2],
            [doc?.metaTitle, 1],
            [doc?.metaTitle_ar, 1],
            [doc?.metaDescription, 0.45],
            [doc?.metaDescription_ar, 0.45]
        );
        const base = { type: "page" as const, title: displayTitle(link.label, link.parent), title_ar: link.label_ar ? displayTitle(link.label_ar, link.parent_ar) : "", fields: entryFields };
        const admin = PAGE_SOURCES[path]?.admin;
        built.push({
            site: { ...base, href: path },
            // pages without their own CMS editor are only in the website search
            admin: admin ? { ...base, type: "section", href: admin } : { ...base, href: "" },
        });
    }

    return built;
}

// Website search: visible items only, linking to the live pages. Cached for 60s like the pages themselves, so
// searching never hits MongoDB per keystroke (or per visitor).
export const getSiteSearchIndex = unstable_cache(
    async (): Promise<SearchEntry[]> =>
        (await buildEntries())
            .map((item) => item.site)
            .filter((entry) => !entry.isHidden)
            .map(({ type, title, title_ar, href, fields }) => ({ type, title, title_ar, href, fields })),
    ["site-search-index-v1"],
    { revalidate: 60, tags: ["search-index"] }
);

// CMS palette: admin sections, every page editor, service, project and press release (hidden ones flagged),
// linking to their editors. Not cached, so new items show up straight away.
export async function getAdminSearchIndex(): Promise<SearchEntry[]> {
    const built = await buildEntries();
    const sections: SearchEntry[] = ADMIN_SECTIONS.map((section) => ({
        type: "section",
        title: section.title,
        href: section.href,
        fields: fields([section.title, 1.4], [section.keywords, 0.6]),
    }));
    // section entries first, so on equal scores a CMS section wins over an item with the same name
    return [...sections, ...built.map((item) => item.admin).filter((entry) => entry.href)].sort(
        (a, b) => Number(b.type === "section") - Number(a.type === "section")
    );
}
