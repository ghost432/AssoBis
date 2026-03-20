-- Migration pour ajouter le support des conversations (threads) dans les tickets de support

-- 1. Création de la table support_messages
CREATE TABLE IF NOT EXISTS support_messages (
    id SERIAL PRIMARY KEY,
    ticket_id INT REFERENCES support_tickets(id) ON DELETE CASCADE,
    sender_id INT REFERENCES utilisateurs(id) ON DELETE SET NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Index pour les performances
CREATE INDEX IF NOT EXISTS idx_support_messages_ticket ON support_messages(ticket_id);

-- 3. Migration des données existantes (optionnel mais recommandé pour la cohérence)
-- On insère le message initial de chaque ticket dans support_messages
INSERT INTO support_messages (ticket_id, sender_id, message, created_at)
SELECT id, user_id, message, date_creation FROM support_tickets
ON CONFLICT DO NOTHING;

-- On insère la réponse admin existante si elle existe
INSERT INTO support_messages (ticket_id, sender_id, message, created_at)
SELECT s.id, u.id, s.reponse_admin, s.date_reponse 
FROM support_tickets s
JOIN utilisateurs u ON u.type = 'admin' OR u.email = 'thierry@assobis.be' -- On prend un admin par défaut
WHERE s.reponse_admin IS NOT NULL AND s.date_reponse IS NOT NULL
LIMIT 1 -- On ne peut pas facilement deviner quel admin a répondu, on en prend un
ON CONFLICT DO NOTHING;

-- Note: On garde les colonnes message et reponse_admin dans support_tickets pour la compatibilité lecture seule 
-- ou on pourra les supprimer plus tard.
