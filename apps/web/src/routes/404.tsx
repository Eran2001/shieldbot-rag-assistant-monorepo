import { createFileRoute } from "@tanstack/react-router";

import { SITE } from "@/constant/site-data";
import NotFoundPage from "@/pages/404";

export const Route = createFileRoute("/404")({
  head: () => ({
    meta: [{ title: `Page not found | ${SITE.name}` }, { name: "robots", content: "noindex" }],
  }),
  component: NotFoundPage,
});
