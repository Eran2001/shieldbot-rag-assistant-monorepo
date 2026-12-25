import { PageFrame } from "@/components/partials/page-frame";
import { Eyebrow } from "@/components/shared/eyebrow";

import { ABOUT } from "@/constant/about-data";

const AboutPage = () => (
  <PageFrame>
    <section className="py-20 px-0 max-lg:py-14 max-lg:px-0">
      <div className="page-width mx-auto py-0 px-6 box-border page-width-narrow">
        <Eyebrow>About</Eyebrow>
        <h1 className="page-title m-0 mb-4">{ABOUT.title}</h1>
        <p className="lead m-0 mb-6">{ABOUT.lead}</p>
        {ABOUT.paragraphs.map((text) => <p key={text} className="body-text m-0 mb-4">{text}</p>)}
      </div>
    </section>
  </PageFrame>
);

export default AboutPage;
