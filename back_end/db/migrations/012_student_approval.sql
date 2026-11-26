ALTER TABLE users
  ADD COLUMN account_status text NOT NULL DEFAULT 'ACTIVE'
    CHECK (account_status IN ('PENDING_EMAIL', 'PENDING_APPROVAL', 'ACTIVE', 'REJECTED', 'SUSPENDED')),
  ADD COLUMN email_verified_at timestamptz,
  ADD COLUMN email_verification_token_hash text,
  ADD COLUMN email_verification_expires_at timestamptz;

CREATE UNIQUE INDEX users_email_verification_token_hash_idx
  ON users (email_verification_token_hash) WHERE email_verification_token_hash IS NOT NULL;
CREATE INDEX users_pending_approval_idx ON users (created_at) WHERE role = 'student' AND account_status = 'PENDING_APPROVAL';

-- Existing students were already able to use the application; preserve their access.
UPDATE users SET email_verified_at = created_at WHERE role = 'student' AND account_status = 'ACTIVE';
