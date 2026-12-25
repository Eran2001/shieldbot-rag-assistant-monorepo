-- +goose Up
CREATE TABLE chats (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id uuid NOT NULL REFERENCES accounts (id),
    title      text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chats_account ON chats (account_id, updated_at DESC);

-- `position` keeps the order: a question and its answer are saved at the same moment.
CREATE TABLE messages (
    id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    position   bigint GENERATED ALWAYS AS IDENTITY,
    chat_id    uuid NOT NULL REFERENCES chats (id),
    role       text NOT NULL CHECK (role IN ('user', 'assistant')),
    content    text NOT NULL,
    status     text NOT NULL DEFAULT '',
    citations  jsonb NOT NULL DEFAULT '[]',
    handoff    boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_chat ON messages (chat_id, position);

-- A chat that needs a person. One open request per chat at a time.
CREATE TABLE handoffs (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    chat_id     uuid NOT NULL REFERENCES chats (id),
    question    text NOT NULL,
    status      text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'RESOLVED')),
    note        text NOT NULL DEFAULT '',
    resolved_by uuid REFERENCES accounts (id),
    resolved_at timestamptz,
    created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX handoffs_one_open ON handoffs (chat_id) WHERE status = 'OPEN';
CREATE INDEX handoffs_status ON handoffs (status, created_at DESC);

-- +goose Down
DROP TABLE handoffs, messages, chats;
