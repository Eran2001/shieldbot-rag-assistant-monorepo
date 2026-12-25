import { createFileRoute } from "@tanstack/react-router";

import { buildSeo } from "@/lib/seo";
import HomePage from "@/pages/home";
import { SITE } from "@/constant/site-data";

export const Route = createFileRoute("/")({
  head: () =>
    buildSeo({
      title: SITE.seoTitle,
      description: SITE.seoDescription,
      path: "/",
    }),
  component: HomePage,
});
