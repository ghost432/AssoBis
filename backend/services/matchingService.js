/**
 * Service de matching intelligent pour AssoBis
 * Calcule un score de compatibilité entre un utilisateur et un projet
 */

const calculateMatchScore = (user, project) => {
    let score = 0;
    const details = {
        secteur: 0,
        competences: 0,
        localisation: 0
    };
    const matchedItems = {
        secteurs: [],
        skills: []
    };

    // 1. Secteur (40%)
    if (user.secteur && project.secteur) {
        const userSectors = user.secteur.toLowerCase().split(/[,\/]/).map(s => s.trim());
        const projectSector = project.secteur.toLowerCase().trim();
        
        const matchedSectors = userSectors.filter(s => projectSector.includes(s) || s.includes(projectSector));
        if (matchedSectors.length > 0) {
            details.secteur = 40;
            score += 40;
            matchedItems.secteurs = matchedSectors.map(s => s.charAt(0).toUpperCase() + s.slice(1));
        }
    }

    // 2. Compétences / Technologies (40%)
    if (user.competences && project.technologies) {
        const userSkills = user.competences.toLowerCase().split(/[,\/]/).map(s => s.trim()).filter(s => s.length > 0);
        const projectSkills = project.technologies.toLowerCase().split(/[,\/]/).map(s => s.trim()).filter(s => s.length > 0);
        
        if (userSkills.length > 0 && projectSkills.length > 0) {
            const matches = userSkills.filter(skill => 
                projectSkills.some(pSkill => pSkill.includes(skill) || skill.includes(pSkill))
            );
            
            if (matches.length > 0) {
                // Score basé sur le ratio de compétences matchées (max 40)
                const ratio = matches.length / Math.min(projectSkills.length, 5); 
                details.competences = Math.min(Math.round(ratio * 40), 40);
                score += details.competences;
                matchedItems.skills = matches.map(s => s.charAt(0).toUpperCase() + s.slice(1));
            }
        }
    }

    // 3. Localisation (20%)
    if (user.ville && project.localisation) {
        if (user.ville.toLowerCase().trim() === project.localisation.toLowerCase().trim()) {
            details.localisation = 20;
            score += 20;
        } else if (user.localisation && project.localisation && user.localisation.toLowerCase().includes(project.localisation.toLowerCase())) {
            details.localisation = 10;
            score += 10;
        }
    }

    return {
        score: Math.min(score, 100),
        details,
        matchedItems,
        description: generateMatchDescription(score, matchedItems)
    };
};

const generateMatchDescription = (score, matchedItems) => {
    let reasons = [];
    if (matchedItems.secteurs.length > 0) reasons.push(`le secteur ${matchedItems.secteurs[0]}`);
    if (matchedItems.skills.length > 0) reasons.push(`expertises en ${matchedItems.skills.slice(0, 2).join(', ')}`);

    let justification = reasons.length > 0 ? ` grâce à votre affinité avec ${reasons.join(' et ')}` : "";

    if (score >= 80) return `Excellente compatibilité ! Ce projet correspond parfaitement à votre profil${justification}.`;
    if (score >= 60) return `Très bonne opportunité identificié${justification}.`;
    if (score >= 40) return `Matching intéressant. Vous pourriez grandement aider ce projet via ${reasons[0] || 'vos compétences'}.`;
    if (score >= 20) return `Quelques points communs identifiés. À explorer si l'idée vous plaît !`;
    return "Faible matching direct, mais l'idée peut vous intéresser !";
};

module.exports = {
    calculateMatchScore
};
