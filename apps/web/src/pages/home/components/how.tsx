import { Eyebrow } from "@/components/shared/eyebrow";

import { STEPS } from "@/constant/home-data";

export const How = () => (
  <section id="how" className="py-20 px-0 max-lg:py-14 max-lg:px-0 section-alt">
    <div className="page-width mx-auto py-0 px-6 box-border">
      <Eyebrow>How it works</Eyebrow>
      <h2 className="section-title m-0 mb-4">From question to cited answer</h2>
      <ol className="card-grid grid grid-cols-4 gap-6 p-0 m-0 mt-8 max-lg:grid-cols-1">
        {STEPS.map((step, index) => (
          <li key={step.title} className="card p-6">
            <span className="step-number inline-grid place-items-center mb-4">{index + 1}</span>
            <h3 className="card-title m-0 mb-2">{step.title}</h3>
            <p className="muted m-0">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
