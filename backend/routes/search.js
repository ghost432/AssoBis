const express = require('express');
const algoliasearch = require('algoliasearch');

const router = express.Router();

const client = algoliasearch(
    process.env.ALGOLIA_APP_ID,
    process.env.ALGOLIA_API_KEY
);

const projetsIndex = client.initIndex(process.env.ALGOLIA_INDEX_PROJETS || 'assobis_projets');
const talentsIndex = client.initIndex(process.env.ALGOLIA_INDEX_TALENTS || 'assobis_talents');

// GET /api/search/projects?q=query&secteur=FinTech&localisation=Bruxelles
router.get('/projects', async (req, res) => {
    const { q = '', secteur, localisation, budget_min, budget_max, page = 0 } = req.query;
    let filters = [];
    if (secteur) filters.push(`secteur:"${secteur}"`);
    if (localisation) filters.push(`localisation:"${localisation}"`);
    if (budget_min) filters.push(`budget_recherche >= ${budget_min}`);
    if (budget_max) filters.push(`budget_recherche <= ${budget_max}`);

    try {
        const result = await projetsIndex.search(q, {
            filters: filters.join(' AND '),
            page: parseInt(page),
            hitsPerPage: 12,
            attributesToHighlight: ['titre', 'description'],
        });
        res.json(result);
    } catch (err) {
        console.error('Algolia error:', err);
        res.status(500).json({ error: 'Erreur de recherche Algolia' });
    }
});

// GET /api/search/talents?q=query
router.get('/talents', async (req, res) => {
    const { q = '', type, localisation, secteur, page = 0 } = req.query;
    let filters = [];
    if (type) filters.push(`type:"${type}"`);
    if (localisation) filters.push(`localisation:"${localisation}"`);
    if (secteur) filters.push(`secteur:"${secteur}"`);

    try {
        const result = await talentsIndex.search(q, {
            filters: filters.join(' AND '),
            page: parseInt(page),
            hitsPerPage: 12,
            attributesToHighlight: ['nom', 'bio', 'competences'],
        });
        res.json(result);
    } catch (err) {
        console.error('Algolia error:', err);
        res.status(500).json({ error: 'Erreur de recherche Algolia' });
    }
});

// POST /api/search/index-project - Indexer un projet dans Algolia
router.post('/index-project', async (req, res) => {
    const { projet } = req.body;
    try {
        await projetsIndex.saveObject({ ...projet, objectID: `projet_${projet.id}` });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Erreur indexation Algolia' });
    }
});

// POST /api/search/index-talent - Indexer un talent
router.post('/index-talent', async (req, res) => {
    const { user } = req.body;
    try {
        const { mot_de_passe, ...safeUser } = user;
        await talentsIndex.saveObject({ ...safeUser, objectID: `user_${user.id}` });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: 'Erreur indexation Algolia' });
    }
});

module.exports = router;
