import { createFileRoute } from "@tanstack/react-router";

import { buildSeo } from "@/lib/seo";
import AboutPage from "@/pages/about";
import { SITE } from "@/constant/site-data";

export const Route = createFileRoute("/about")({
  head: () =>
    buildSeo({
      title: `About | ${SITE.name}`,
      description: "Who is behind it and why it exists.",
      path: "/about",
    }),
  component: AboutPage,
});
