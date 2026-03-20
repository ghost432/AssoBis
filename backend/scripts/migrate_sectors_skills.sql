-- Création de la table des secteurs
CREATE TABLE IF NOT EXISTS sectors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    slug VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table des compétences liées aux secteurs
CREATE TABLE IF NOT EXISTS skills (
    id SERIAL PRIMARY KEY,
    sector_id INTEGER REFERENCES sectors(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(sector_id, name)
);

-- Insertion des secteurs initiaux
INSERT INTO sectors (name, slug) VALUES 
('Tech / Digital', 'tech-digital'),
('Immobilier', 'immobilier'),
('Horeca / Restauration', 'horeca-restauration'),
('GreenTech / Écologie', 'greentech-ecologie'),
('FinTech / Finance', 'fintech-finance'),
('Santé / Bien-être', 'sante-bien-etre'),
('Artisanat', 'artisanat'),
('Autre', 'autre')
ON CONFLICT (name) DO NOTHING;

-- Insertion des compétences initiales pour Tech / Digital
DO $$
DECLARE tech_id INT;
BEGIN
    SELECT id INTO tech_id FROM sectors WHERE slug = 'tech-digital';
    INSERT INTO skills (sector_id, name) VALUES 
    (tech_id, 'Développement Web'),
    (tech_id, 'Intelligence Artificielle'),
    (tech_id, 'Cyber-sécurité'),
    (tech_id, 'Design UI/UX'),
    (tech_id, 'Data Science'),
    (tech_id, 'Mobile Apps')
    ON CONFLICT DO NOTHING;
END $$;

-- Insertion des compétences initiales pour Immobilier
DO $$
DECLARE immo_id INT;
BEGIN
    SELECT id INTO immo_id FROM sectors WHERE slug = 'immobilier';
    INSERT INTO skills (sector_id, name) VALUES 
    (immo_id, 'Gestion Locative'),
    (immo_id, 'Promotion Immobilière'),
    (immo_id, 'Investissement'),
    (immo_id, 'Architecture'),
    (immo_id, 'Expertise Immobilière')
    ON CONFLICT DO NOTHING;
END $$;

-- Insertion des compétences initiales pour Horeca
DO $$
DECLARE horeca_id INT;
BEGIN
    SELECT id INTO horeca_id FROM sectors WHERE slug = 'horeca-restauration';
    INSERT INTO skills (sector_id, name) VALUES 
    (horeca_id, 'Cuisine Professionnelle'),
    (horeca_id, 'Service en Salle'),
    (horeca_id, 'Gestion de Restaurant'),
    (horeca_id, 'Oenologie'),
    (horeca_id, 'Logistique F&B')
    ON CONFLICT DO NOTHING;
END $$;
