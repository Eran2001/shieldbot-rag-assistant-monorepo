export const ABOUT = {
  title: "About ShieldBot",
  lead: "A portfolio project about retrieval-augmented generation that shows its work.",
  paragraphs: [
    "ShieldBot started as a course project in AI engineering: a notebook that answers customer questions for a fictional insurer. It is now a full product with a website, an app for customers and staff, an API and an AI service.",
    "The React apps talk only to the Go API, which holds the accounts, chats and hand-offs. The API is the only caller of the Python service, and it decides from the signed-in account which documents that service may read.",
    "It is a demonstration, not a service you can buy, and it does not give advice about any real policy.",
  ],
};
