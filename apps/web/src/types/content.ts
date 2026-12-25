export interface NavLink {
  to: string;
  label: string;
}

export interface Feature {
  title: string;
  text: string;
}

export type Step = Feature;

export interface Question {
  question: string;
  answer: string;
}

export interface Result {
  measure: string;
  basic: string;
  shieldbot: string;
}
