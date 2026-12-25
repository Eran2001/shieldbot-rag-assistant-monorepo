import { Eyebrow } from "@/components/shared/eyebrow";

import { QUESTIONS } from "@/constant/home-data";

/** Native <details> boxes: they open without any script, and search engines read the answers. */
export const Faq = () => (
  <section id="questions" className="py-20 px-0 max-lg:py-14 max-lg:px-0 section-alt">
    <div className="page-width mx-auto py-0 px-6 box-border page-width-narrow">
      <Eyebrow>Questions</Eyebrow>
      <h2 className="section-title m-0 mb-4">Common questions</h2>
      <div className="grid gap-3 mt-6">
        {QUESTIONS.map((item) => (
          <details key={item.question} className="faq-item py-4 px-5">
            <summary>{item.question}</summary>
            <p className="muted m-0">{item.answer}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);
