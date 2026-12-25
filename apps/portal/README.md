# ShieldBot portal

The app customers and staff use. React, Vite, TypeScript, Kumo, Tailwind v4, Zustand, TanStack Router and Query,
built from the standard kit and following its rules.

## Run

From the repo root:

```bash
npm run dev:portal     # http://localhost:5174
npm run typecheck
npm run portal:test
```

With `VITE_API_URL` empty it runs on made-up sample data. Set `VITE_API_URL=http://localhost:8080` in the root `.env`
and restart to use the API (which needs the AI service).

## Pages

| Address | Who | What |
| --- | --- | --- |
| `/sign-in`, `/register`, `/forgot-password`, `/reset-password` | anyone | Accounts |
| `/chat`, `/chat/$chatId` | signed in | Ask questions, open the sources, continue earlier chats |
| `/handoffs`, `/handoffs/$handoffId` | staff | Chats that need a person, and resolving them |

Hiding a page or button protects nothing: the API checks the same rules.
