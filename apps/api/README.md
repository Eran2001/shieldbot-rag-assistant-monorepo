# ShieldBot API

Go (chi, pgx, goose, PostgreSQL), built from the standard kit. It owns users, sessions, chats and hand-offs, and is
the only caller of the AI service.

## Run

```bash
createdb shieldbot_dev && createdb shieldbot_test   # once
npm run api:migrate
npm run api:staff -- you@example.com "Your Name"    # asks for a password
npm run dev:ai                                      # in one terminal
npm run dev:api                                     # in another: http://localhost:8080
npm run api:test
```

## Calls

Every call that changes something needs the header `X-Requested-With: shieldbot-portal`. The session is a cookie.

| Call | Who | Does |
| --- | --- | --- |
| `POST /v1/auth/register` | anyone | `name`, `email`, `password`. Makes a customer and signs in |
| `POST /v1/auth/login`, `logout`, `forgot-password`, `reset-password` | anyone | |
| `GET`, `PATCH /v1/me`, `PATCH /v1/me/password`, `POST /v1/auth/logout-all` | signed in | |
| `GET /v1/chats`, `GET /v1/chats/{id}` | signed in | Own chats only |
| `POST /v1/chats`, `POST /v1/chats/{id}/messages` | signed in | `question`. Answers with `chatId` and `reply` |
| `GET /v1/handoffs`, `GET /v1/handoffs/{id}`, `POST /v1/handoffs/{id}/resolve` | staff | `resolve` takes a `note` |
| `GET /v1/health` | anyone | 200 when the database is reachable |

Answers are `{ code, data, errors, message, requestId }`. Lists are `?page=1&pageSize=20` and give `{ result, total }`.

## Rules

- The role decides what ShieldBot may read: staff get `staff` mode, everyone else `customer`. The browser cannot ask.
- Staff accounts are added on the server only.
- One account may ask 30 questions in 15 minutes.
- A question and its answer are saved together, or not at all.
- An answer that needs a person opens one hand-off for that chat. Staff read a customer's chat only through it.
