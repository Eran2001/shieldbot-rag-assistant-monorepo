import { APP_NAME } from "@/constant/app-data";

/** The dark panel beside the sign-in form (from 64rem). */
export const BrandPanel = () => (
  <section className="brand-panel hidden relative flex-col gap-5 overflow-hidden py-[clamp(1.25rem,4.5vh,2.5rem)] px-10 m-2 min-w-0 lg:flex" aria-label={`About ${APP_NAME}`}>
    <div className="mt-auto grid gap-2.5">
      <h2 className="brand-panel-title">Insurance answers you can check.</h2>
      <p className="brand-panel-text">Ask in plain words. Every answer shows the document section it came from.</p>
    </div>
  </section>
);
