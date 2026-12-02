// The admin SEO "Script" field holds structured data (JSON-LD). Admins may paste raw JSON or one or more
// <script type="application/ld+json"> blocks. Only valid JSON is kept; anything else (e.g. plain JavaScript or
// tracking snippets) is dropped so it never runs on the site.
export const parseSeoScript = (script?: string | null): unknown[] => {
  const raw = script?.trim();
  if (!raw) return [];

  const blocks = /<script[\s>]/i.test(raw)
    ? Array.from(raw.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi), (m) => m[1])
    : [raw];

  const out: unknown[] = [];
  for (const block of blocks) {
    try {
      out.push(JSON.parse(block.trim()));
    } catch {
      // not JSON-LD, skip
    }
  }
  return out;
};

// Arabic pages use script_ar, falling back to the English script when it is empty (same rule as the meta fields).
export const pickSeoScript = (
  data: { script?: string | null; script_ar?: string | null } | null | undefined,
  lang: "en" | "ar" = "en",
): string => ((lang === "ar" ? data?.script_ar?.trim() : "") || data?.script?.trim() || "");
