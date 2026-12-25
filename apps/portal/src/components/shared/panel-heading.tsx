/** The title bar of a card that holds a form. */
export const PanelHeading = ({ title, description }: { title: string; description: string }) => (
  <div className="panel-head flex-wrap items-center gap-2.5 py-3.5 px-5 block">
    <h2 className="t-section">{title}</h2>
    <p className="t-small">{description}</p>
  </div>
);
