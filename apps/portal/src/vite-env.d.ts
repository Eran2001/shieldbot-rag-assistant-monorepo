/// <reference types="vite/client" />

/* Every key the app reads from the root `.env`. Anything starting with VITE_ is public: it goes into the browser,
   so never put a secret here. Add a new key here, in `.env.example` and in `docs/env-guide.md`. */
interface ImportMetaEnv {
  /** The API address, such as http://localhost:8080. Empty runs the app on sample data. */
  readonly VITE_API_URL?: string;
  readonly VITE_SUPPORT_EMAIL?: string;
  readonly VITE_SUPPORT_PHONE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
