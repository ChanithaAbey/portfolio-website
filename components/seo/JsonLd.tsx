import type { SeoGraph } from "@/lib/seo";

export function JsonLd({ data }: { data: SeoGraph }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
