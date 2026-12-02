import { NextResponse } from "next/server";
import { getSiteSearchIndex } from "@/lib/searchIndex";

// Website search index: fetched by the header search the first time it is opened, then searched in the browser.
// Built from the CMS and cached for 60s (lib/searchIndex), so this does not query MongoDB per request.
export async function GET() {
    try {
        const items = await getSiteSearchIndex();
        return NextResponse.json(items, {
            headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
        });
    } catch {
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}
