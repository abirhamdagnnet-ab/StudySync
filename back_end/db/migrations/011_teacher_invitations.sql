ALTER TABLE users
  ADD COLUMN full_name text,
  ADD COLUMN activation_token_hash text,
  ADD COLUMN activation_expires_at timestamptz,
  ADD COLUMN activated_at timestamptz;

CREATE UNIQUE INDEX users_activation_token_hash_idx
  ON users (activation_token_hash)
  WHERE activation_token_hash IS NOT NULL;

ALTER TABLE users ADD CONSTRAINT users_activation_state_check CHECK (
  role <> 'teacher'
  OR (activated_at IS NOT NULL AND activation_token_hash IS NULL AND activation_expires_at IS NULL)
  OR (activated_at IS NULL AND activation_token_hash IS NOT NULL AND activation_expires_at IS NOT NULL)
  OR (activated_at IS NULL AND activation_token_hash IS NULL AND activation_expires_at IS NULL)
);
