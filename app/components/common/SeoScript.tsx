import { parseSeoScript, pickSeoScript } from "@/lib/seoScript";

type Props = {
  data?: { script?: string | null; script_ar?: string | null } | null;
  lang?: "en" | "ar";
};

// Renders a page's admin SEO "Script" field as JSON-LD structured data (server-rendered, so crawlers see it).
// "<" is escaped so the payload cannot close the script tag (per the Next.js JSON-LD guide).
const SeoScript = ({ data, lang = "en" }: Props) => {
  const items = parseSeoScript(pickSeoScript(data, lang));
  if (!items.length) return null;

  return (
    <>
      {items.map((item, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, "\\u003c") }}
        />
      ))}
    </>
  );
};

export default SeoScript;
