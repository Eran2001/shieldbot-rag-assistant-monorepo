import { Link } from "@tanstack/react-router";

import { Eyebrow } from "@/components/shared/eyebrow";

import { HERO } from "@/constant/home-data";
import { PORTAL_URL } from "@/constant/site-data";

export const Hero = () => (
  <section className="hero pt-28 pb-24 px-0 max-lg:pt-16 max-lg:pb-14 max-lg:px-0 lg:[@media(height<50rem)]:pt-18 lg:[@media(height<50rem)]:pb-16 lg:[@media(height<50rem)]:px-0">
    <div className="page-width mx-auto py-0 px-6 box-border hero-inner">
      <Eyebrow>{HERO.eyebrow}</Eyebrow>
      <h1 className="hero-title m-0 mb-5">{HERO.title}</h1>
      <p className="lead m-0 mb-6">{HERO.lead}</p>
      <div className="flex flex-wrap gap-3">
        {PORTAL_URL && <a href={PORTAL_URL} className="button inline-flex items-center justify-center py-3 px-5 button-primary">Open the app</a>}
        <Link to={HERO.secondary.to} className="button inline-flex items-center justify-center py-3 px-5 button-quiet">{HERO.secondary.label}</Link>
      </div>
    </div>
  </section>
);
