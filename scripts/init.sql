-- Assobis - Script d'initialisation de la base de données PostgreSQL
-- Usage: psql -U postgres -f scripts/init.sql

-- Création de la base de données
CREATE DATABASE assosbis
    WITH
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'fr_BE.UTF-8'
    LC_CTYPE = 'fr_BE.UTF-8'
    TEMPLATE = template0;

\c assosbis;

-- Extension pour UUID (optionnel)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table utilisateurs
CREATE TABLE IF NOT EXISTS utilisateurs (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(500) NOT NULL,
    type VARCHAR(50) CHECK (type IN ('porteur', 'investisseur', 'associe')) NOT NULL,
    budget INT,
    localisation VARCHAR(255),
    competences TEXT,
    bio TEXT,
    avatar_url VARCHAR(500),
    linkedin_url VARCHAR(500),
    website_url VARCHAR(500),
    secteur VARCHAR(255),
    disponibilite VARCHAR(100),
    date_inscription TIMESTAMP DEFAULT NOW(),
    actif BOOLEAN DEFAULT TRUE
);

-- Table projets
CREATE TABLE IF NOT EXISTS projets (
    id SERIAL PRIMARY KEY,
    titre VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    secteur VARCHAR(255) NOT NULL,
    budget INT,
    budget_recherche INT,
    localisation VARCHAR(255),
    technologies TEXT,
    statut VARCHAR(50) DEFAULT 'actif' CHECK (statut IN ('actif', 'complet', 'suspendu', 'archive')),
    porteur_id INT REFERENCES utilisateurs(id) ON DELETE CASCADE,
    image_url VARCHAR(500),
    site_url VARCHAR(500),
    score_ia INT DEFAULT 0,
    pitch_genere TEXT,
    date_creation TIMESTAMP DEFAULT NOW(),
    date_mise_a_jour TIMESTAMP DEFAULT NOW()
);

-- Table associations (propositions d'investissement / association)
CREATE TABLE IF NOT EXISTS associations (
    id SERIAL PRIMARY KEY,
    id_projet INT REFERENCES projets(id) ON DELETE CASCADE,
    id_investisseur INT REFERENCES utilisateurs(id) ON DELETE CASCADE,
    statut VARCHAR(50) DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'accepte', 'refuse', 'en_discussion')),
    message_intro TEXT,
    score_matching INT DEFAULT 0,
    date_proposition TIMESTAMP DEFAULT NOW(),
    date_mise_a_jour TIMESTAMP DEFAULT NOW(),
    UNIQUE(id_projet, id_investisseur)
);

-- Table messages
CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    sender_id INT REFERENCES utilisateurs(id) ON DELETE SET NULL,
    receiver_id INT REFERENCES utilisateurs(id) ON DELETE SET NULL,
    contenu TEXT NOT NULL,
    lu BOOLEAN DEFAULT FALSE,
    date_envoi TIMESTAMP DEFAULT NOW()
);

-- Table notifications
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES utilisateurs(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,
    titre VARCHAR(500),
    contenu TEXT,
    lue BOOLEAN DEFAULT FALSE,
    lien VARCHAR(500),
    date_creation TIMESTAMP DEFAULT NOW()
);

-- Index pour performances
CREATE INDEX IF NOT EXISTS idx_projets_secteur ON projets(secteur);
CREATE INDEX IF NOT EXISTS idx_projets_porteur ON projets(porteur_id);
CREATE INDEX IF NOT EXISTS idx_projets_statut ON projets(statut);
CREATE INDEX IF NOT EXISTS idx_utilisateurs_type ON utilisateurs(type);
CREATE INDEX IF NOT EXISTS idx_utilisateurs_localisation ON utilisateurs(localisation);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_associations_projet ON associations(id_projet);
CREATE INDEX IF NOT EXISTS idx_associations_investisseur ON associations(id_investisseur);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

-- Données de démonstration
INSERT INTO utilisateurs (nom, email, mot_de_passe, type, budget, localisation, competences, bio, secteur) VALUES
('Alice Dupont', 'alice@assobis.be', '$2b$10$placeholder_hash', 'porteur', 50000, 'Bruxelles', 'Product Management, Marketing Digital', 'Porteur de projet passionné par les FinTech. Ex-consultant McKinsey.', 'FinTech'),
('Bob Martin', 'bob@assobis.be', '$2b$10$placeholder_hash', 'investisseur', 200000, 'Liège', 'Investissement, Immobilier, Startups', 'Business angel avec 15 ans d''expérience en Belgique.', 'Investissement'),
('Claire Lecomte', 'claire@assobis.be', '$2b$10$placeholder_hash', 'associe', 0, 'Gand', 'React, Node.js, PostgreSQL, DevOps', 'Développeuse full-stack cherchant un projet ambitieux à co-fonder.', 'Tech'),
('David Renard', 'david@assobis.be', '$2b$10$placeholder_hash', 'porteur', 80000, 'Bruxelles', 'UX Design, Mobile, HealthTech', 'Entrepreneur dans la santé numérique avec une première app lancée.', 'HealthTech'),
('Emilie Pichon', 'emilie@assobis.be', '$2b$10$placeholder_hash', 'investisseur', 150000, 'Namur', 'Impact investing, GreenTech, ESG', 'Investisseuse impact focalisée sur la transition énergétique.', 'GreenTech');

INSERT INTO projets (titre, description, secteur, budget, budget_recherche, localisation, technologies, porteur_id) VALUES
('PayEasy - Solution FinTech B2B', 'Application de gestion des paiements inter-entreprises avec IA pour détecter les fraudes et optimiser les flux de trésorerie. MVP validé, 5 clients pilotes.', 'FinTech', 50000, 80000, 'Bruxelles', 'React, Node.js, Stripe, Python/AI', 1),
('HealthTrack - App bien-être', 'Application mobile de suivi santé intégrant IA pour des recommandations personnalisées. Partenariat avec 3 hôpitaux belges en cours.', 'HealthTech', 80000, 120000, 'Bruxelles', 'React Native, Python, TensorFlow', 4),
('GreenEnergy Dashboard', 'Plateforme de monitoring énergétique pour PME. Aide les entreprises à réduire leur empreinte carbone et optimiser leur consommation.', 'GreenTech', 60000, 100000, 'Liège', 'React, IoT, Node.js, PostgreSQL', 1);

INSERT INTO associations (id_projet, id_investisseur, statut, message_intro, score_matching) VALUES
(1, 2, 'en_attente', 'Votre projet FinTech m''intéresse beaucoup. J''ai investi dans 3 projets similaires.', 85),
(2, 5, 'en_discussion', 'Notre focus impact investing correspond parfaitement à votre vision HealthTech.', 92),
(1, 5, 'en_attente', 'Je serais intéressée par votre projet PayEasy pour son impact social.', 78);
