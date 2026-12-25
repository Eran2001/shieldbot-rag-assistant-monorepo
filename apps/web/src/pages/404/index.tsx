import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/shared/logo";

import { SITE } from "@/constant/site-data";

const NotFoundPage = () => (
  <main className="missing grid justify-items-center content-center gap-4 py-16 px-6">
    <Logo />
    <h1 className="page-title m-0 mb-4">Page not found</h1>
    <p className="lead m-0 mb-6">The address may be wrong, or the page may have moved.</p>
    <Link to="/" className="button inline-flex items-center justify-center py-3 px-5 button-primary">Go to the home page</Link>
    <p className="footnote">© 2026 {SITE.name}. All rights reserved.</p>
  </main>
);

export default NotFoundPage;
