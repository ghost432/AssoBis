const express = require('express');
const axios = require('axios');
const https = require('https');
const { authMiddleware } = require('../middleware/auth');
const { sendSmartMatchEmail } = require('../utils/mailer');
const { createNotification } = require('../utils/notificationService');

const router = express.Router();

const OLLAMA_URL = process.env.OLLAMA_BASE_URL || 'https://ollama1.quantuminsightagency.com';
const MODEL = process.env.OLLAMA_MODEL || 'llama3.2';

// Agent HTTPS pour ignorer les erreurs SSL si nécessaire (problème de certificat sur l'instance Ollama)
// family: 4 force l'IPv4 pour éviter les timeouts DNS/IPv6 fréquents sur certains serveurs
const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
    family: 4
});

/**
 * Nettoyage des réponses IA (suppression des mentions de modèles)
 */
function cleanAIResponse(text) {
    if (!text) return "";
    return text
        .replace(/ollama/gi, '')
        .replace(/llama/gi, '')
        .replace(/ia assistant/gi, 'assistant AssoBis')
        .replace(/assistant ia/gi, 'assistant AssoBis')
        .replace(/en tant que modèle de langue/gi, 'pour votre projet')
        .replace(/\(via LLaMA\)/gi, '')
        .trim();
}

/**
 * Appel générique à Ollama
 */
async function callOllama(prompt) {
    const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
        model: MODEL,
        prompt,
        stream: false,
        options: { temperature: 0.7, top_p: 0.9, num_predict: 1024 }
    }, {
        httpsAgent: (OLLAMA_URL && OLLAMA_URL.startsWith('https')) ? httpsAgent : undefined,
        timeout: 60000 // 60s
    });
    return cleanAIResponse(response.data.response);
}

// POST /api/ai/pitch - Générer un pitch automatique pour un projet
router.post('/pitch', authMiddleware, async (req, res) => {
    const { titre, description, secteur, budget_recherche, localisation, technologies } = req.body;
    if (!titre || !description) return res.status(400).json({ error: 'Titre et description requis' });

    const prompt = `Tu es un expert en entrepreneuriat belge. Génère un pitch professionnel et convaincant pour ce projet en français (max 200 mots):

Projet: ${titre}
Secteur: ${secteur}
Description: ${description}
Budget recherché: ${budget_recherche ? budget_recherche + '€' : 'non précisé'}
Localisation: ${localisation || 'Belgique'}
Technologies: ${technologies || 'non précisé'}

Le pitch doit:
- Commencer par un accroche percutante
- Expliquer le problème résolu
- Présenter la solution de manière claire
- Mentionner l'opportunité de marché
- Terminer par un appel à l'action pour investisseurs/associés

Réponds directement avec le pitch, sans introduction ni conclusion explicative.`;

    try {
        const pitch = await callOllama(prompt);
        res.json({ pitch });
    } catch (err) {
        console.error('Ollama error:', err.message);
        res.status(503).json({ error: 'Service IA temporairement indisponible. Vérifiez qu\'Ollama est lancé.' });
    }
});

// POST /api/ai/match - Scoring matching investisseur/projet
router.post('/match', authMiddleware, async (req, res) => {
    const { projet, investisseur } = req.body;
    if (!projet || !investisseur) return res.status(400).json({ error: 'projet et investisseur requis' });

    const prompt = `Tu es un expert en matching entre porteurs de projets et investisseurs/associés belges.
Évalue la compatibilité entre cet investisseur/associé et ce projet. Donne un score de 0 à 100 et une explication.

PROJET:
- Titre: ${projet.titre}
- Secteur: ${projet.secteur}
- Description: ${projet.description}
- Budget recherché: ${projet.budget_recherche}€
- Technologies: ${projet.technologies || 'non précisé'}
- Localisation: ${projet.localisation}

INVESTISSEUR/ASSOCIÉ:
- Nom: ${investisseur.nom}
- Type: ${investisseur.type}
- Secteur d'expertise: ${investisseur.secteur}
- Compétences: ${investisseur.competences}
- Budget disponible: ${investisseur.budget}€
- Localisation: ${investisseur.localisation}
- Bio: ${investisseur.bio}

Réponds UNIQUEMENT en JSON avec ce format exact:
{
  "score": [nombre entier 0-100],
  "compatibilite": "[Excellente|Bonne|Moyenne|Faible]",
  "points_forts": ["point 1", "point 2", "point 3"],
  "points_attention": ["point 1", "point 2"],
  "recommandation": "[texte court d'explication]"
}`;

    try {
        const rawResponse = await callOllama(prompt);
        // Extraire le JSON de la réponse
        const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error('Format JSON invalide');
        const matchResult = JSON.parse(jsonMatch[0]);

        // Si score élevé, envoyer une notification et un email
        if (matchResult.score >= 80) {
            const isTopProject = projet.mis_en_avant === true;
            const notificationTitle = isTopProject 
                ? `🔥 Top Projet Match : ${matchResult.score}% !`
                : `Top Recommandation : ${matchResult.score}% ! 🤖`;
            
            await createNotification({
                userId: req.user.id,
                type: 'recommandation',
                titre: notificationTitle,
                contenu: `L'IA a détecté une excellente compatibilité avec le projet "${projet.titre}".`,
                lien: `/dashboard/recommandations`
            });
            sendSmartMatchEmail(req.user.email, req.user.prenom || req.user.nom, projet.titre, matchResult.score)
                .catch(err => console.error('Erreur email smart match:', err));
            
            // Alerte Administrateur / Monitoring
            const monitorEmail = 'ulrichthierry47@gmail.com';
            const alertSubject = isTopProject ? `🔥 MATCH TOP PROJET : ${matchResult.score}%` : `🤖 Match IA : ${matchResult.score}%`;
            const adminMailOptions = {
                from: `"AssoBis IA Alert" <${process.env.SMTP_USER}>`,
                to: monitorEmail,
                subject: alertSubject,
                html: `<p>Un match de <strong>${matchResult.score}%</strong> a été détecté pour <strong>${req.user.nom}</strong> avec le projet <strong>"${projet.titre}"</strong>${isTopProject ? ' (Projet mis en avant)' : ''}.</p>`
            };
            const { transporter } = require('../utils/mailer');
            if (transporter && monitorEmail) {
                transporter.sendMail(adminMailOptions).catch(e => console.error('Error monitor IA email:', e));
            }
        }

        res.json(matchResult);
    } catch (err) {
        console.error('Ollama match error:', err.message);
        res.status(503).json({ error: 'Service IA temporairement indisponible' });
    }
});

// POST /api/ai/summary - Résumé automatique d'un projet ou profil
router.post('/summary', authMiddleware, async (req, res) => {
    const { type, data } = req.body; // type: 'projet' | 'profil'
    if (!type || !data) return res.status(400).json({ error: 'type et data requis' });

    let prompt;
    if (type === 'projet') {
        prompt = `Génère un résumé professionnel et attractif en 3 phrases maximum pour ce projet belge:

Titre: ${data.titre}
Secteur: ${data.secteur}
Description: ${data.description}
Technologies: ${data.technologies || ''}
Budget: ${data.budget_recherche || 0}€

Sois concis, percutant et axé sur la valeur pour les investisseurs potentiels. Réponds directement en français.`;
    } else {
        prompt = `Génère un résumé professionnel et convaincant en 3 phrases maximum pour ce profil:

Nom: ${data.nom}
Type: ${data.type === 'investisseur' ? 'Investisseur' : 'Associé/Talent'}
Secteur: ${data.secteur}
Compétences: ${data.competences}
Bio: ${data.bio}
Budget disponible: ${data.budget || 0}€

Sois concis et mets en avant les atouts principaux. Réponds directement en français.`;
    }

    try {
        const summary = await callOllama(prompt);
        res.json({ summary });
    } catch (err) {
        console.error('Ollama summary error:', err.message);
        res.status(503).json({ error: 'Service IA temporairement indisponible' });
    }
});

// POST /api/ai/suggestions - Suggestions de profils pour un projet
router.post('/suggestions', authMiddleware, async (req, res) => {
    const { projet, profils } = req.body;
    if (!projet || !profils || !Array.isArray(profils)) {
        return res.status(400).json({ error: 'projet et profils (array) requis' });
    }

    const profilsList = profils.slice(0, 10).map((p, i) =>
        `${i + 1}. ${p.nom} (${p.type}) - Secteur: ${p.secteur} - Compétences: ${p.competences} - Budget: ${p.budget}€`
    ).join('\n');

    const prompt = `Pour le projet "${projet.titre}" dans le secteur ${projet.secteur}, classe ces profils du plus au moins compatible.
Retourne UNIQUEMENT un JSON array des IDs dans l'ordre de compatibilité:

Projet: ${projet.description}
Budget recherché: ${projet.budget_recherche}€

Profils disponibles:
${profilsList}

IDs des profils: ${profils.slice(0, 10).map(p => p.id).join(', ')}

Réponds UNIQUEMENT avec: {"ranked_ids": [id1, id2, ...], "top_reason": "raison courte"}`;

    try {
        const rawResponse = await callOllama(prompt);
        const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
        if (!jsonMatch) throw new Error('Format JSON invalide');
        const result = JSON.parse(jsonMatch[0]);
        res.json(result);
    } catch (err) {
        console.error('Ollama suggestions error:', err.message);
        res.status(503).json({ error: 'Service IA temporairement indisponible' });
    }
});

// POST /api/ai/proposal - Générer une proposition personnalisée pour un talent
router.post('/proposal', authMiddleware, async (req, res) => {
    const { projet, talent } = req.body;
    if (!projet || !talent) return res.status(400).json({ error: 'projet et talent requis' });

    const prompt = `Tu es un assistant spécialisé dans le networking entrepreneurial. 
Rédige un message de motivation court (max 120 mots), professionnel et chaleureux pour un talent qui souhaite postuler à ce projet.

INFORMATIONS SUR LE TALENT (L'EXPÉDITEUR):
- Nom: ${talent.nom}
- Titre: ${talent.titre_professionnel || 'Entrepreneur'}
- Compétences: ${talent.competences || 'non précisées'}
- Bio: ${talent.bio || 'non précisée'}

INFORMATIONS SUR LE PROJET:
- Titre: ${projet.titre}
- Secteur: ${projet.secteur}
- Description: ${projet.description}
- Porteur du projet (Destinataire): ${projet.porteur_nom || 'le porteur du projet'}

Le message doit:
1. Commencer par saluer poliment ${projet.porteur_nom ? 'spécifiquement ' + projet.porteur_nom : 'le porteur du projet'}. (Exemple: "Bonjour ${projet.porteur_nom || ''},")
2. Exprimer un intérêt sincère pour le projet en citant un élément de la description.
3. Expliquer brièvement comment les compétences du talent peuvent aider le projet.
4. Proposer une rencontre ou un call pour échanger.
5. Terminer par une formule de politesse et signer avec le nom du talent: "${talent.nom}".

Réponds UNIQUEMENT avec le contenu du message, en français, sans introduction ni conclusion de ta part.`;

    try {
        const proposal = await callOllama(prompt);
        res.json({ proposal: proposal.trim().replace(/^"/, '').replace(/"$/, '') });
    } catch (err) {
        console.error('Ollama proposal error:', err.message);
        res.status(503).json({ error: 'Service IA temporairement indisponible' });
    }
});

// POST /api/ai/refine - Reformuler un texte (ton professionnel, court, impactant)
router.post('/refine', authMiddleware, async (req, res) => {
    const { text, context } = req.body;
    if (!text) return res.status(400).json({ error: 'Texte requis' });

    const prompt = `Tu es un assistant IA spécialisé dans l'entrepreneuriat professionnel. 
Reformule le texte suivant pour le rendre plus percutant, professionnel et clair en français.
Garde le même sens mais améliore le style.

CONTEXTE (si disponible): ${context || "Général"}
TEXTE À REFORMULER: "${text}"

Réponds UNIQUEMENT avec le texte reformulé, sans introduction ni conclusion.`;

    try {
        const refined = await callOllama(prompt);
        res.json({ refined: refined.trim().replace(/^"/, '').replace(/"$/, '') });
    } catch (err) {
        console.error('Ollama refine error:', err.message);
        res.status(503).json({ error: 'Service IA temporairement indisponible' });
    }
});

module.exports = router;
