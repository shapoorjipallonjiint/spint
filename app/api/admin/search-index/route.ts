import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/verifyAdmin";
import { getAdminSearchIndex } from "@/lib/searchIndex";

// CMS search palette index: includes hidden items and links to their editors, so it is admin-only.
export async function GET(request: NextRequest) {
    try {
        if (!(await verifyAdmin(request))) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }
        const items = await getAdminSearchIndex();
        return NextResponse.json(items, { headers: { "Cache-Control": "no-store" } });
    } catch {
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}
