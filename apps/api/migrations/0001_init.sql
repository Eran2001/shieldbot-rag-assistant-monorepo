-- +goose Up
-- Everyone who can sign in: customers who register, and staff added on the server.
CREATE TABLE accounts (
    id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    side                 text NOT NULL CHECK (side IN ('PORTAL')),
    email                text NOT NULL,
    name                 text NOT NULL,
    phone                text NOT NULL DEFAULT '',
    role                 text NOT NULL,
    status               text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')),
    password_hash        text,
    must_change_password boolean NOT NULL DEFAULT false,
    temporary_until      timestamptz,
    last_sign_in_at      timestamptz,
    created_at           timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT accounts_role_known CHECK (role IN ('CUSTOMER', 'STAFF'))
);
CREATE UNIQUE INDEX accounts_email_key ON accounts (lower(email));

CREATE TABLE sessions (
    token_hash   text PRIMARY KEY,
    account_id   uuid NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
    remember     boolean NOT NULL DEFAULT false,
    created_at   timestamptz NOT NULL DEFAULT now(),
    last_seen_at timestamptz NOT NULL DEFAULT now(),
    expires_at   timestamptz NOT NULL
);
CREATE INDEX sessions_account ON sessions (account_id);

-- One-time links to reset a password. Only the hash is kept.
CREATE TABLE auth_tokens (
    token_hash text PRIMARY KEY,
    account_id uuid NOT NULL REFERENCES accounts (id) ON DELETE CASCADE,
    purpose    text NOT NULL CHECK (purpose IN ('RESET')),
    expires_at timestamptz NOT NULL,
    used_at    timestamptz,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_tokens_account ON auth_tokens (account_id, purpose);

-- Counts tries at anything people may repeat (sign in, reset), so each can be limited.
CREATE TABLE sign_in_attempts (
    key text NOT NULL,
    at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sign_in_attempts_key ON sign_in_attempts (key, at);

-- Who did what. Written in the same transaction as the change.
CREATE TABLE activity_log (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_id uuid REFERENCES accounts (id),
    action     text NOT NULL,
    detail     jsonb NOT NULL DEFAULT '{}',
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX activity_log_created ON activity_log (created_at DESC);

-- +goose Down
DROP TABLE activity_log, sign_in_attempts, auth_tokens, sessions, accounts;
