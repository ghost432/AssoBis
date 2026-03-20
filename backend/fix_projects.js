const pool = require('./config/db');

async function fixProjects() {
    try {
        const { rows: projects } = await pool.query("SELECT id, slug, description FROM projets WHERE slug LIKE 'projet-177%'");
        
        const localImages = [
            '/images/illustration-web3.jpg',
            '/images/auth-bg.jpg',
            '/images/about_hero.png',
            '/images/how_it_works.png',
            '/images/matching_ia.png',
            '/images/ai_visual.png'
        ];

        let imgIndex = 0;

        for (const p of projects) {
            // Agrandir la description :
            let newDesc = p.description || '';
            
            // Remove the backslash if it exists:
            newDesc = newDesc.replace(/\\/g, '');

            if (newDesc.length < 150) {
                if (newDesc.includes('Uber pour la garde')) {
                    newDesc += " Notre plateforme connecte les propriétaires avec des professionnels certifiés. Chaque garde inclut une assurance responsabilité civile et un suivi GPS. Nous prévoyons un lancement national d'ici la fin de l'année.";
                } else if (newDesc.includes('Marketplace pour artisans')) {
                    newDesc += " Nous offrons une visibilité maximale aux créateurs sans prendre de frais sur les ventes directes. Le modèle économique repose sur des abonnements premium et des services de mise en avant. Rejoignez l'aventure pour révolutionner le commerce de proximité.";
                } else if (newDesc.includes('VR pour collégiens')) {
                    newDesc += " L'immersion totale permet de simuler des laboratoires de chimie et de physique en toute sécurité. Le programme est déjà testé dans 5 établissements francophones. Nous cherchons des partenaires pour étendre la librairie de contenus interactifs.";
                } else if (newDesc.includes('Assurance cyber')) {
                    newDesc += " Grâce à l'IA, nous analysons la surface d'attaque en temps réel pour adapter les primes. La plateforme propose aussi des formations de sensibilisation pour les employés. Objectif : devenir le leader européen de l'insurtech.";
                } else if (newDesc.includes('Emballages 100% compostables')) {
                    newDesc += " Cette innovation remplace le plastique à usage unique dans la restauration rapide. Le matériau se dégrade en 45 jours dans un composteur domestique. Nous sommes en phase de pré-industrialisation et cherchons des investisseurs.";
                } else if (newDesc.includes('Surveillance agricole')) {
                    newDesc += " Les drones identifient les zones nécessitant de l'irrigation ou des traitements ciblés. Cela permet de réduire l'utilisation de pesticides de 40%. Une solution écologique et économique pour l'agriculture de demain.";
                } else if (newDesc.includes('Centres de données climatisés')) {
                    newDesc += " Notre algorithme prédictif régule le refroidissement en fonction de la charge des serveurs. La réduction énergétique atteint jusqu'à 30% comparé aux systèmes traditionnels. Le profil recherché doit avoir une solide expérience en architecture système.";
                } else if (newDesc.includes('suivi clinique à distance')) {
                    newDesc += " Le dispositif connecté alerte les médecins en cas d'anomalie des constantes vitales. Il améliore la qualité de vie des patients tout en désengorgeant les hôpitaux. Déjà certifié CE médical de classe IIb.";
                } else if (newDesc.includes('micro-crédit décentralisée')) {
                    newDesc += " Basée sur la blockchain, cette solution supprime les intermédiaires bancaires. Les emprunteurs bénéficient de taux justes et les prêteurs d'un rendement transparent. Le smart contract gère automatiquement les remboursements.";
                } else if (newDesc.includes('optimiser les livraisons')) {
                    newDesc += " Notre routeur intelligent calcule les trajets en intégrant le trafic en temps réel et les fenêtres horaires. L'application chauffeur est intuitive et adopte une démarche d'éco-conduite. Rejoignez la révolution logistique.";
                } else {
                    newDesc += " Ce projet a pour vocation de transformer son marché en apportant une solution innovante. Forts d'une étude de marché solide, nous sommes prêts à accélérer notre développement. Rejoignez notre équipe ambitieuse pour franchir la prochaine étape.";
                }
            }

            const chosenImage = localImages[imgIndex % localImages.length];
            imgIndex++;

            await pool.query(
                "UPDATE projets SET description = $1, image_en_avant = $2, image_url = $3 WHERE id = $4",
                [newDesc, chosenImage, chosenImage, p.id]
            );
        }

        console.log("Projects fixed successfully!");
    } catch (err) {
        console.error("Error fixing projects:", err);
    } finally {
        pool.end();
    }
}

fixProjects();
