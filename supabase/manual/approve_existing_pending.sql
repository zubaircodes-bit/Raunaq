-- Raunaq: approve existing pending events
-- Run this only if you want to approve events currently stuck in 'pending' status.
-- This does NOT change the default for new events (that is handled by migration 20261220030008).

UPDATE events
SET status = 'approved', updated_at = NOW()
WHERE status = 'pending';
