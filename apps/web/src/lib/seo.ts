import { SITE } from "@/constant/site-data";

interface SeoInput {
  title: string;
  description: string;
  path: string;
}

const PUBLIC_URL = (import.meta.env.VITE_PUBLIC_URL ?? "").replace(/\/$/, "");

/* The picture people see when the link is shared: 1200 x 630, saved as public/share.png. */
const shareImage = (url: string) => [
  { property: "og:image", content: url },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { property: "og:image:alt", content: SITE.tagline },
];

/** The title, description, share card and canonical address of one page. Every route calls it. */
export const buildSeo = ({ title, description, path }: SeoInput) => {
  const meta = [
    { title },
    { name: "description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { name: "twitter:card", content: PUBLIC_URL ? "summary_large_image" : "summary" },
    ...(PUBLIC_URL ? shareImage(`${PUBLIC_URL}/share.png`) : []),
  ];
  // A canonical address needs the real domain, so it is left out until one is set.
  const links = PUBLIC_URL ? [{ rel: "canonical", href: `${PUBLIC_URL}${path}` }] : [];

  return { meta, links };
};
