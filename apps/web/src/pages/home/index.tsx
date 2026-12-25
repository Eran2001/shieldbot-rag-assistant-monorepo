import { PageFrame } from "@/components/partials/page-frame";

import { Faq } from "./components/faq";
import { Features } from "./components/features";
import { Hero } from "./components/hero";
import { How } from "./components/how";
import { Results } from "./components/results";

const HomePage = () => (
  <PageFrame>
    <Hero />
    <Features />
    <How />
    <Results />
    <Faq />
  </PageFrame>
);

export default HomePage;
