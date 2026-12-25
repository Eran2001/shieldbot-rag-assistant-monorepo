import type { ReactNode } from "react";

export interface Fact {
  label: string;
  /** Text, or a badge in its place. */
  value: ReactNode;
}

/** Labelled figures in a grid that fits as many across as there is room for. */
export const Facts = ({ facts }: { facts: Fact[] }) => (
  <div className="facts grid">
    {facts.map((fact) => (
      <div key={fact.label}>
        <span className="fact-label block">{fact.label}</span>
        <span className="fact-value block">{fact.value}</span>
      </div>
    ))}
  </div>
);
