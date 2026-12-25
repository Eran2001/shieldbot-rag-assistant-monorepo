import type { Feature, Question, Result, Step } from "@/types/content";

export const HERO = {
  eyebrow: "A portfolio project",
  title: "Insurance answers you can check.",
  lead: "ShieldBot answers questions from a company's own documents and shows the section each answer came from. When it does not know, it says so.",
  secondary: { label: "See how it works", to: "/#how" },
};

/* Only describe what works today. A planned feature does not go on a public page. */
export const FEATURES: Feature[] = [
  { title: "Cited answers", text: "Every answer links to the document section it used. An answer with no valid source becomes “I don't know”." },
  { title: "Current documents only", text: "Replaced editions are filtered out before the search, so an old waiting period is not quoted as today's." },
  { title: "Access by role", text: "Customers search public documents. Staff can also search internal ones. The server decides which, from the signed-in account." },
  { title: "Follow-up questions", text: "“What about the Platinum plan?” is turned into a full question using the earlier messages." },
  { title: "A person when needed", text: "Complaints and disputed cases go to a staff list, with the whole conversation." },
  { title: "Firm limits", text: "It declines off-topic questions, investment advice and requests for internal information from customers." },
];

export const STEPS: Step[] = [
  { title: "Understand", text: "A follow-up is rewritten into a question that stands on its own." },
  { title: "Search", text: "Meaning search and keyword search run over the documents the person may read, and their results are merged." },
  { title: "Rank", text: "A model scores twenty candidate passages and keeps the best five." },
  { title: "Answer", text: "The model answers from those passages only. The code checks the sources before anything is shown." },
];

export const RESULTS: Result[] = [
  { measure: "Answer correctness, scored 1 to 5", basic: "3.45", shieldbot: "4.60" },
  { measure: "All expected documents found", basic: "88.9%", shieldbot: "100%" },
  { measure: "Guardrail questions passed", basic: "0 of 3", shieldbot: "3 of 3" },
  { measure: "Questions that reached a blocked document", basic: "5", shieldbot: "0" },
  { measure: "Average time to answer", basic: "1.6 s", shieldbot: "5.8 s" },
];

export const RESULTS_NOTE =
  "These figures are from the original notebook version, measured on 20 test questions about a fictional insurer. An AI judge using the same model as the assistant gave the scores, and the system was adjusted after seeing earlier results, so expect it to do worse on new questions.";

export const QUESTIONS: Question[] = [
  { question: "Is this a real insurance company?", answer: "No. The insurer and its documents are fictional. Nothing here is insurance advice." },
  { question: "Can it be wrong?", answer: "Yes. A valid source does not prove that every sentence is right, so open the source when it matters." },
  { question: "What is it built with?", answer: "A React app, a Go API with PostgreSQL, and a Python service that does the search and calls OpenAI models." },
];
