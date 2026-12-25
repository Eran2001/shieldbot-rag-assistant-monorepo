# ShieldBot

An assistant for an insurance company that answers from the company's own documents and shows its sources.
When it can't help, such as with a complaint, it hands the chat to a person.

It is a portfolio project. It started as a retrieval-augmented (RAG) course project in a single notebook and is
now a product with a customer portal, a staff hand-off queue, an API and a public website. The company and
documents in this repository are made up.

## What it does

- **Customers** sign up, ask questions, follow up in the same chat and open the passage behind each answer.
- **Staff** see the hand-off queue, read the whole conversation and mark it resolved. Staff answers can also use
  internal documents.
- **Guardrails:** outdated documents are never searched, customers never get internal ones, and an answer without
  a valid source becomes "I don't know".

## How it fits together

```mermaid
flowchart LR
    W["Website<br/>apps/web"] --> P["Portal<br/>apps/portal"]
    P -->|session cookie| A["API<br/>apps/api"]
    A --> D[("PostgreSQL")]
    A -->|internal key| S["AI service<br/>apps/ai"]
    S --> O["OpenAI"]
```

The browser never calls the AI service. The API decides from the signed-in account whether an answer may use
internal documents.

| Part | Built with |
| --- | --- |
| [apps/ai](apps/ai) | Python, FastAPI, Chroma, BM25, reciprocal rank fusion, LLM reranking |
| [apps/api](apps/api) | Go, chi, PostgreSQL, goose |
| [apps/portal](apps/portal) | React, TypeScript, Vite, TanStack Router and Query, Zustand |
| [apps/web](apps/web) | TanStack Start, prerendered |

## Run with Docker

You need Docker and an OpenAI API key.

```bash
cp .env.example .env   # set OPENAI_API_KEY, and INTERNAL_API_KEY (openssl rand -hex 32)
npm run docker:up
```

Portal: <http://localhost:5174>. Website: <http://localhost:5176>. Sign up in the portal to ask questions.

To make a staff account, in a second terminal:

```bash
npm run docker:staff -- staff@example.com "Staff Name"
```

This set-up is for one machine. Password reset emails are printed in the API log.

## Run for development

You need Python 3.12 with [uv](https://docs.astral.sh/uv/), Go 1.27, Node 22 or later and PostgreSQL.

```bash
cp .env.example .env   # as above, plus VITE_API_URL=http://localhost:8080
npm run install:all
createdb shieldbot_dev && createdb shieldbot_test
npm run api:migrate
```

Then start all four (Ctrl+C stops them):

```bash
npm run dev
```

Or one terminal each:

```bash
npm run dev:ai       # http://127.0.0.1:8000
npm run dev:api      # http://localhost:8080
npm run dev:portal   # http://localhost:5174
npm run dev:web      # http://localhost:5176
```

With `VITE_API_URL` empty, the portal runs on sample data and needs no server.

## Tests

```bash
npm run ai:test      # lint and tests, no model calls
npm run api:test     # needs the shieldbot_test database
npm run portal:test
npm run typecheck
```

## Your own documents

The sample documents are in [apps/ai/sample_kb](apps/ai/sample_kb). Point `KB_DIR` at another folder with its
own `company.yaml` (with Docker: `DOCKER_KB_DIR`). The format is in [apps/ai/README.md](apps/ai/README.md).
The portal's name and example questions are part of its code.

## Evaluation

`npm run ai:eval` scores answers with an LLM judge and makes paid model calls.

The original notebook was compared with a basic RAG baseline on the course's private set of 20 questions, which
is not in this repository:

| Metric | Basic RAG | ShieldBot |
| --- | --- | --- |
| All expected documents found @ 5 | 88.9% | 100% |
| MRR | 0.972 | 1.000 |
| Answer correctness, LLM judge (1-5) | 3.45 | 4.60 |
| Guardrail questions passed | 0 of 3 | 3 of 3 |
| Questions that retrieved a blocked document | 5 | 0 |
| Average response time | 1.6 s | 5.8 s |

Read these with care: the set is small, the system was changed after looking at its results, the judge is the
same model that writes the answers, and scores move between runs. A valid citation does not prove that every
sentence in an answer is correct.
