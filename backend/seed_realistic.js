const pool = require('./config/db');
const crypto = require('crypto');

const hashPassword = (password) => {
    return crypto.createHash('sha256').update(password).digest('hex'); // Mock hash for seeding
};

const talents = [
    { nom: 'Alice Dupont', email: 'alice@realistic.com', type: 'associe', plan: 'premium', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', bio: 'Expert technique Fullstack, passionnée par l\'IA.' },
    { nom: 'Marc Leroy', email: 'marc@realistic.com', type: 'associe', plan: 'standard', avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=150', bio: 'Specialiste Marketing B2B.' },
    { nom: 'Sophie Martin', email: 'sophie@realistic.com', type: 'associe', plan: 'premium', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150', bio: 'Directrice Financière expérimentée, recherche projet Fintech.' },
    { nom: 'Lucas Bernard', email: 'lucas@realistic.com', type: 'associe', plan: 'standard', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', bio: 'Développeur React & Node.js.' },
    { nom: 'Emma Petit', email: 'emma@realistic.com', type: 'associe', plan: 'premium', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', bio: 'Product Owner certifiée Agile.' }
];

const porteurs = [
    { nom: 'Jean Moulin', email: 'jean@realistic.com', type: 'porteur', plan: 'premium', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', bio: 'Serial entrepreneur dans la FoodTech.' },
    { nom: 'Claire Dubois', email: 'claire@realistic.com', type: 'porteur', plan: 'standard', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', bio: 'Fondatrice de solutions GreenTech.' },
    { nom: 'Thomas Richard', email: 'thomas@realistic.com', type: 'porteur', plan: 'premium', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', bio: 'Ingénieur en robotique, CEO.' },
    { nom: 'Julie Moreau', email: 'julie@realistic.com', type: 'porteur', plan: 'standard', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', bio: 'Créatrice de marketplace B2C.' },
    { nom: 'Antoine Simon', email: 'antoine@realistic.com', type: 'porteur', plan: 'premium', avatar: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150', bio: 'Visionnaire dans le web3.' }
];

const projects = [
    { titre: 'EcoDelivery AI', desc: 'Solution IA pour optimiser les livraisons écologiques du dernier kilomètre. 25% de Co2 en moins garantis.', secteur: 'Logistique', image: 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=400', top: true },
    { titre: 'Fin-Connect', desc: 'Plateforme de micro-crédit décentralisée P2P.', secteur: 'Fintech', image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400', top: true },
    { titre: 'HealthTrack Pro', desc: 'SAAS pour le suivi clinique à distance des patients chroniques.', secteur: 'Santé', image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=400', top: true },
    { titre: 'Green AI Data', desc: 'Centres de données climatisés par IA. Recherche CTO.', secteur: 'Technologie', image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400', top: true },
    { titre: 'AgriDrone Solutions', desc: 'Surveillance agricole par essaims de drones autonomes.', secteur: 'Agriculture', image: 'https://images.unsplash.com/photo-1581404179785-05572620a2aa?w=400', top: true },
    { titre: 'BioPack', desc: 'Emballages 100% compostables à base d\\algues.', secteur: 'Environnement', image: 'https://images.unsplash.com/photo-1605600659873-d808a1d85834?w=400', top: true },
    { titre: 'CyberShield 360', desc: 'Assurance cyber pour TPE/PME automatisée.', secteur: 'Assurance', image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400', top: true },
    { titre: 'EduVR', desc: 'Apprentissage des sciences en VR pour collégiens.', secteur: 'Education', image: 'https://images.unsplash.com/photo-1622979135225-ee4b31cadd7d?w=400', top: true },
    { titre: 'LocalMakers', desc: 'Marketplace pour artisans locaux sans commission.', secteur: 'E-commerce', image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=400', top: false },
    { titre: 'PetSitter Pro', desc: 'Uber pour la garde d\\animaux avec assurance pro.', secteur: 'Services', image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400', top: false }
];

async function seed() {
    try {
        console.log("Seeding started...");
        const pwd = hashPassword('Test1234!');
        let porteurIds = [];

        for (const port of porteurs) {
            const res = await pool.query(
                `INSERT INTO utilisateurs (nom, email, mot_de_passe, type, localisation, bio, avatar_url, current_plan) 
                VALUES ($1, $2, $3, $4, 'Bruxelles, Belgique', $5, $6, $7) RETURNING id`,
                [port.nom, port.email, pwd, port.type, port.bio, port.avatar, port.plan]
            );
            porteurIds.push(res.rows[0].id);
        }

        for (const tal of talents) {
            await pool.query(
                `INSERT INTO utilisateurs (nom, email, mot_de_passe, type, localisation, bio, avatar_url, current_plan) 
                VALUES ($1, $2, $3, $4, 'Bruxelles, Belgique', $5, $6, $7)`,
                [tal.nom, tal.email, pwd, tal.type, tal.bio, tal.avatar, tal.plan]
            );
        }

        for (let i = 0; i < projects.length; i++) {
            const p = projects[i];
            const porteur_id = porteurIds[i % porteurIds.length];
            // Simulate future date for boost expiration if top project
            const boostDate = p.top ? "NOW() + INTERVAL '30 days'" : 'NULL'; 
            
            await pool.query(`
                INSERT INTO projets (titre, description, secteur, localisation, budget_recherche, porteur_id, slug, image_en_avant, mis_en_avant, boost_expires_at)
                VALUES ($1, $2, $3, 'Bruxelles, BE', 50000, $4, $5, $6, $7, ${boostDate})`,
                [p.titre, p.desc, p.secteur, porteur_id, 'projet-' + Date.now() + i, p.image, p.top]
            );
        }

        console.log("Seeding completed successfully!");
    } catch (err) {
        console.error("Seeding error:", err);
    } finally {
        pool.end();
    }
}

seed();
