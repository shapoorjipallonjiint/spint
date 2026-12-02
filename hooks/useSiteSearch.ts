"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { MAX_SEARCH_RESULTS, normalizeText, prepareEntries, searchEntries, type PreparedEntry, type SearchEntry } from "@/lib/searchScore";

type Status = "idle" | "loading" | "ready" | "error";

// One copy of each index per page load, shared by every search box (desktop, inner pages, mobile menu).
const store = new Map<string, { entries: PreparedEntry[] | null; promise: Promise<PreparedEntry[]> | null }>();
const listeners = new Set<() => void>();

const fetchIndex = (endpoint: string, refresh: boolean) => {
    const current = store.get(endpoint);
    if (current?.promise && !refresh) return current.promise;
    const promise = fetch(endpoint, { cache: refresh ? "no-store" : "default" })
        .then((res) => {
            if (!res.ok) throw new Error(`Search index ${res.status}`);
            return res.json() as Promise<SearchEntry[]>;
        })
        .then((items) => {
            const entries = prepareEntries(Array.isArray(items) ? items : []);
            store.set(endpoint, { entries, promise });
            listeners.forEach((notify) => notify());
            return entries;
        })
        .catch((error) => {
            // allow a retry on the next open; a refresh failure keeps the previous index
            store.set(endpoint, { entries: store.get(endpoint)?.entries ?? null, promise: null });
            listeners.forEach((notify) => notify());
            throw error;
        });
    store.set(endpoint, { entries: current?.entries ?? null, promise });
    listeners.forEach((notify) => notify());
    return promise;
};

/**
 * Instant site search. The index is fetched the first time `load()` is called (when a search box opens / gets
 * focus) or a query is typed, then every keystroke is scored in the browser (lib/searchScore).
 * `results` is null while the query is empty (nothing to show yet), otherwise the best matches.
 * `refresh: true` (CMS palette) refetches on every open so new items show up; old results stay visible meanwhile.
 */
export function useSiteSearch(query: string, { endpoint = "/api/search-index", limit = MAX_SEARCH_RESULTS } = {}) {
    const [, rerender] = useState(0);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const notify = () => rerender((n) => n + 1);
        listeners.add(notify);
        return () => {
            listeners.delete(notify);
        };
    }, []);

    const load = useCallback(
        (refresh = false) => {
            setFailed(false);
            fetchIndex(endpoint, refresh).catch(() => setFailed(true));
        },
        [endpoint]
    );

    const hasQuery = Boolean(normalizeText(query));
    const entry = store.get(endpoint);
    const entries = entry?.entries ?? null;

    // typing before the box was opened / focused still loads the index
    useEffect(() => {
        if (hasQuery && !store.get(endpoint)?.entries && !store.get(endpoint)?.promise && !failed) {
            fetchIndex(endpoint, false).catch(() => setFailed(true));
        }
    }, [hasQuery, endpoint, failed]);

    // keep typing smooth: scoring runs on the deferred query
    const deferredQuery = useDeferredValue(query);
    const results = useMemo(
        () => (entries && normalizeText(deferredQuery) ? searchEntries(entries, deferredQuery, limit) : null),
        [entries, deferredQuery, limit]
    );

    const status: Status = entries ? "ready" : entry?.promise ? "loading" : failed ? "error" : "idle";

    return { results: hasQuery ? results : null, status, loading: hasQuery && !entries && status !== "error", load };
}

// a website result's link for the current language (LangLink adds /ar the same way)
export const searchHref = (href: string, isArabic: boolean) => (isArabic && href.startsWith("/") ? `/ar${href === "/" ? "" : href}` : href);
