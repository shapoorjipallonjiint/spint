"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { Briefcase, EyeOff, FileText, LayoutGrid, Newspaper, Search, Workflow, type LucideIcon } from "lucide-react";
import { useSiteSearch } from "@/hooks/useSiteSearch";
import type { SearchType } from "@/lib/searchScore";

const TYPE_META: Record<SearchType, { label: string; icon: LucideIcon }> = {
    section: { label: "CMS", icon: LayoutGrid },
    page: { label: "Page", icon: FileText },
    project: { label: "Project", icon: Workflow },
    service: { label: "Service", icon: Briefcase },
    news: { label: "Press Release", icon: Newspaper },
};

// CMS search palette: Ctrl / ⌘ + K (or the top bar button) to jump to any CMS section, page editor, service, project
// or press release, hidden ones included. Same ranking as the website search (lib/searchScore); the index is
// refetched on every open so newly added items show up.
const AdminSearch = () => {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    // shortcut label: ⌘K on Apple devices, Ctrl K elsewhere (server render assumes Mac)
    const isMac = useSyncExternalStore(
        () => () => {},
        () => /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent),
        () => true
    );
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLUListElement>(null);
    const { results, status, load } = useSiteSearch(query, { endpoint: "/api/admin/search-index", limit: 30 });

    const openPalette = () => {
        setOpen(true);
        load(true);
    };
    const closePalette = () => {
        setOpen(false);
        setQuery("");
        setActive(0);
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setOpen((prev) => {
                    if (!prev) load(true);
                    return !prev;
                });
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [load]);

    useEffect(() => {
        if (open) requestAnimationFrame(() => inputRef.current?.focus());
    }, [open]);

    // keep the highlighted row in view while using the arrow keys
    useEffect(() => {
        listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
    }, [active]);

    const go = (href: string) => {
        closePalette();
        router.push(href);
    };

    const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const count = results?.length ?? 0;
        if (e.key === "Escape") closePalette();
        else if (e.key === "ArrowDown" && count) {
            e.preventDefault();
            setActive((i) => (i + 1) % count);
        } else if (e.key === "ArrowUp" && count) {
            e.preventDefault();
            setActive((i) => (i - 1 + count) % count);
        } else if (e.key === "Enter" && results?.[active]) {
            e.preventDefault();
            go(results[active].href);
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={openPalette}
                title="Search the CMS"
                className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 pl-3 pr-2 text-[13px] text-slate-500 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-primary/30 hover:text-primary"
            >
                <Search className="h-3.5 w-3.5" />
                <span>Search</span>
                <kbd className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-px font-sans text-[11px] text-slate-400">
                    {isMac ? "⌘K" : "Ctrl K"}
                </kbd>
            </button>

            {open &&
                createPortal(
                    <div className="fixed inset-0 z-[1000] flex items-start justify-center bg-slate-900/40 px-4 pt-[12vh] backdrop-blur-[2px]" onMouseDown={closePalette}>
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-label="Search the CMS"
                            className="w-full max-w-[640px] overflow-hidden rounded-2xl bg-white shadow-[0_30px_80px_-20px_rgba(15,23,42,0.45)] ring-1 ring-slate-200"
                            onMouseDown={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center gap-3 border-b border-slate-100 px-4">
                                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                                <input
                                    ref={inputRef}
                                    value={query}
                                    onChange={(e) => {
                                        setQuery(e.target.value);
                                        // new results: highlight the best match
                                        setActive(0);
                                    }}
                                    onKeyDown={onInputKey}
                                    placeholder="Search sections, pages, projects, services, press releases…"
                                    className="h-14 w-full bg-transparent text-[15px] text-slate-800 outline-none placeholder:text-slate-400"
                                />
                                <kbd className="shrink-0 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-px text-[11px] text-slate-400">Esc</kbd>
                            </div>

                            <div className="max-h-[56vh] overflow-y-auto p-2">
                                {status === "error" && !results ? (
                                    <p className="px-3 py-6 text-center text-sm text-red-500">Could not load the search index. Close and try again.</p>
                                ) : !query.trim() ? (
                                    <p className="px-3 py-6 text-center text-sm text-slate-400">Type to search. Use ↑ ↓ to move and Enter to open.</p>
                                ) : !results ? (
                                    <p className="px-3 py-6 text-center text-sm text-slate-400">Loading…</p>
                                ) : results.length === 0 ? (
                                    <p className="px-3 py-6 text-center text-sm text-slate-400">No results for “{query.trim()}”</p>
                                ) : (
                                    <ul ref={listRef} role="listbox">
                                        {results.map((item, index) => {
                                            const meta = TYPE_META[item.type];
                                            const Icon = meta.icon;
                                            const selected = index === active;
                                            return (
                                                <li key={`${item.type}-${item.href}`} data-index={index} role="option" aria-selected={selected}>
                                                    <button
                                                        type="button"
                                                        onMouseMove={() => setActive(index)}
                                                        onClick={() => go(item.href)}
                                                        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                                                            selected ? "bg-primary/[0.07]" : ""
                                                        }`}
                                                    >
                                                        <span
                                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                                                selected ? "bg-primary text-white" : "bg-slate-100 text-slate-500"
                                                            }`}
                                                        >
                                                            <Icon className="h-4 w-4" />
                                                        </span>
                                                        <span className="min-w-0 flex-1">
                                                            <span className={`block truncate text-[14px] ${item.isHidden ? "text-slate-400" : "text-slate-800"}`}>
                                                                {item.title}
                                                            </span>
                                                            <span className="block truncate text-[11px] text-slate-400">{item.href}</span>
                                                        </span>
                                                        {item.isHidden && (
                                                            <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                                                                <EyeOff className="h-3 w-3" />
                                                                Hidden
                                                            </span>
                                                        )}
                                                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                                                            {meta.label}
                                                        </span>
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
};

export default AdminSearch;
