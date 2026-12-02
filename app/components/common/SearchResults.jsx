"use client";

import LangLink from "@/lib/LangLink";

// Groups the site search results (hooks/useSiteSearch) by type so users can tell pages, projects, services and press
// releases apart. Results keep their relevance order inside each group.
const GROUPS = [
    { key: "page", label: "Pages", label_ar: "الصفحات" },
    { key: "project", label: "Projects", label_ar: "المشاريع" },
    { key: "service", label: "Services", label_ar: "الخدمات" },
    { key: "news", label: "Press Releases", label_ar: "البيانات الصحفية" },
];

const pickTitle = (item, isArabic) => (isArabic && item.title_ar?.trim() ? item.title_ar : item.title);

/**
 * @param result    results from useSiteSearch, or null before anything is typed
 * @param error     the search index could not be loaded
 * @param onSelect  called when a result is clicked (close the panel, clear the query)
 * @param isArabic  shows Arabic labels/titles when true
 * @param columns   1 or 2 columns for the items inside each group
 */
const SearchResults = ({ result, error = false, onSelect, isArabic = false, columns = 1 }) => {
    if (error) {
        return <div className="text-sm">{isArabic ? "البحث غير متاح حاليًا" : "Search is unavailable right now. Please try again."}</div>;
    }
    if (!result) return null;

    if (result.length === 0) {
        return <div className="text-sm">{isArabic ? "لا توجد نتائج" : "No Results"}</div>;
    }

    const groups = GROUPS.map((group) => ({ ...group, items: result.filter((item) => item.type === group.key) })).filter(
        (group) => group.items.length > 0,
    );

    return (
        <div className="flex flex-col gap-6 h-full overflow-y-auto custom-scrollbar pb-5">
            {groups.map((group) => (
                <section key={group.key}>
                    <div className="text-md font-semibold mb-3">
                        {isArabic ? group.label_ar : group.label}{" "}
                        <span className="font-normal opacity-60">({group.items.length})</span>
                    </div>
                    <ul className={`grid ${columns === 2 ? "grid-cols-2" : "grid-cols-1"} list-disc gap-x-5 gap-y-3 text-sm px-4`}>
                        {group.items.map((item) => (
                            <li key={`${group.key}-${item.href}`}>
                                <LangLink href={item.href} className="cursor-pointer hover:underline" onClick={onSelect}>
                                    {pickTitle(item, isArabic)}
                                </LangLink>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
};

export default SearchResults;
