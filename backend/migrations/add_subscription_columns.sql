-- Migration: Add subscription columns to utilisateurs table
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS current_plan VARCHAR(50) DEFAULT 'Gratuit';
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS subscription_expiry TIMESTAMP;

-- Update existing users who have NULL current_plan
UPDATE utilisateurs SET current_plan = 'Gratuit' WHERE current_plan IS NULL;
