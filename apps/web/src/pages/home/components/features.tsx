import { Eyebrow } from "@/components/shared/eyebrow";

import { FEATURES } from "@/constant/home-data";

export const Features = () => (
  <section id="features" className="py-20 px-0 max-lg:py-14 max-lg:px-0">
    <div className="page-width mx-auto py-0 px-6 box-border">
      <Eyebrow>Features</Eyebrow>
      <h2 className="section-title m-0 mb-4">What it does</h2>
      <ul className="card-grid grid grid-cols-3 gap-6 p-0 m-0 mt-8 max-lg:grid-cols-1">
        {FEATURES.map((feature) => (
          <li key={feature.title} className="card p-6">
            <h3 className="card-title m-0 mb-2">{feature.title}</h3>
            <p className="muted m-0">{feature.text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);
