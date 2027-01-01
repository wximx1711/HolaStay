ALTER TABLE users ADD COLUMN email_verified boolean NOT NULL DEFAULT false;
UPDATE users u SET email_verified=true WHERE EXISTS (
 SELECT 1 FROM auth_challenges c WHERE c.user_id=u.id AND c.purpose='VERIFY_EMAIL' AND c.consumed_at IS NOT NULL
);