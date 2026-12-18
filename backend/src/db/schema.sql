CREATE TABLE IF NOT EXISTS public.users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    full_name VARCHAR(100) NOT NULL,

    email VARCHAR(254) NOT NULL,

    password_hash TEXT NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT users_full_name_not_blank
        CHECK (char_length(btrim(full_name)) > 0),

    CONSTRAINT users_email_normalized
        CHECK (char_length(email) > 0 AND email = lower(btrim(email))),

    CONSTRAINT users_password_hash_not_blank
        CHECK (char_length(password_hash) > 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique_idx
ON public.users (email);
