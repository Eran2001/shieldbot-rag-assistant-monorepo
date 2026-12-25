# ShieldBot AI service

Retrieval and answering over the knowledge base. It began as a single notebook. FastAPI, internal only.
It has no database: the search index is built in memory when the service starts.

## Run

From the repo root, with the keys from `.env.example` in `.env`:

```bash
npm run dev:ai     # http://127.0.0.1:8000
npm run ai:test    # lint and tests, no model calls
npm run ai:eval    # the evaluation questions, real paid model calls
```

## Knowledge base

`sample_kb/` is a made-up insurer and is used unless `KB_DIR` names another folder. A knowledge base is a folder with:

- `company.yaml`: the company's name, hotline and hand-off text, used in the prompts and fixed messages.
- Markdown files with front matter: `doc_id`, `title`, `audience` (`public` or `internal`) and `status`
  (`active` or anything else). They are chunked at `##` and `###` headings. `README.md` is skipped.

Restart the service after changing a document.

## Endpoints

| Route | Header | Does |
| --- | --- | --- |
| `GET /health` | none | Answers when the index is ready |
| `POST /answer` | `X-Internal-Key` | Answers one question |

Request:

```json
{ "question": "What about the Platinum plan?", "history": [{ "role": "user", "content": "..." }], "mode": "customer" }
```

Response: `status`, `answer`, `citations` (`doc_id`, `title`, `section`, `text`), `handoff`, `search_query`.
`status` is one of `answered`, `not_found`, `out_of_scope`, `financial_advice`, `restricted`, `complaint`.

`mode` is `customer` (default) or `staff`. Staff can read internal documents, so the Go API must set it from the
signed-in user and never pass on a value from the browser.

Errors: `{ "error": { "code", "message" } }` with `UNAUTHORIZED`, `INVALID_REQUEST` or `LLM_ERROR`.

## Layout

```
src/api/        routes, request and response models, the internal-key check
src/core/       documents, chunking, access rules, search, model calls, config
src/services/   rewrite, rerank, generate, answer (the pipeline)
src/prompts/    every prompt and fixed message
eval/           the evaluation script
tests/          pytest with fake models
```
