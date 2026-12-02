import { orderKeyForCountry } from "./countryCodes";

export type SavedProjectOrder = { key: string; projectIds?: string[] };

// The projects listing order, shared by the /projects page and the project page's "Next Project":
// with a saved country (or Africa) order, that key's projects come first in the order arranged in the CMS
// (projects not yet placed in it follow the placed ones), then every other project in the global order.
// No saved order for the key = the global order unchanged. `items` must already be in the global order.
export const applyProjectOrder = <T>(
    items: T[],
    order: SavedProjectOrder | undefined,
    getId: (item: T) => string,
    getCountryCode: (item: T) => string | null | undefined,
): T[] => {
    const key = order?.key || "";
    if (!key) return items;
    const rankById = new Map((order?.projectIds || []).map((id, i) => [String(id), i]));
    const rank = (item: T) => rankById.get(getId(item)) ?? Number.MAX_SAFE_INTEGER;
    const isPriority = (item: T) => orderKeyForCountry(getCountryCode(item)) === key;
    // Array.prototype.sort is stable, so unplaced priority projects keep their global order
    const priority = items.filter(isPriority).sort((a, b) => rank(a) - rank(b));
    return [...priority, ...items.filter((item) => !isPriority(item))];
};
