-- Migration for Subscription System (Talents & Porteurs)

-- 1. Update pricing_plans table
ALTER TABLE pricing_plans ADD COLUMN IF NOT EXISTS type character varying(20) DEFAULT 'porteur';

-- 2. Update utilisateurs table
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS subscription_expiry timestamp with time zone;
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS credits integer DEFAULT 0;

-- 3. Clear existing plans to redefine them with roles (Optional: depends on usage, but safer to update)
-- UPDATE pricing_plans SET type = 'porteur';

-- 4. Insert Talent Plans
INSERT INTO pricing_plans (name, price, period, description, features, is_popular, button_text, order_index, type)
VALUES 
('Gratuit', 0.00, 'mois', 'Découvrez la plateforme et commencez à réseautez.', 
'[
  {"name": "Recherche de projets", "included": true},
  {"name": "Matching IA limité", "included": true},
  {"name": "Discussion limitée", "value": "3/mois", "included": true}
]', false, 'Commencer', 0, 'talent'),

('Standard', 19.00, 'mois', 'Boostez votre visibilité et accédez à plus d''opportunités.', 
'[
  {"name": "Like en illimité", "included": true},
  {"name": "Discussion en illimité", "included": true},
  {"name": "Score de matching illimité", "included": true},
  {"name": "Badge Standard", "included": true},
  {"name": "Réponses illimitées", "included": true},
  {"name": "5 crédits offerts", "included": true},
  {"name": "Coordonnées visibles (partiel)", "included": true}
]', true, 'Choisir Standard', 1, 'talent'),

('Premium', 39.00, 'mois', 'L''expérience ultime pour trouver l''association parfaite.', 
'[
  {"name": "Tout du pack Standard", "included": true},
  {"name": "Badge Premium", "included": true},
  {"name": "Coordonnées des porteurs visibles", "included": true},
  {"name": "Tes coordonnées visibles aux porteurs", "included": true},
  {"name": "Accès prioritaire aux projets", "included": true},
  {"name": "Support VIP", "included": true}
]', false, 'Choisir Premium', 2, 'talent');
