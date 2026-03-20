import { useEffect } from 'react';
import { useRouter } from 'next/router';
import api from '../../lib/api';

export default function ProjetRedirect() {
    const router = useRouter();
    const { id } = router.query;

    useEffect(() => {
        if (id) {
            // Tentative de redirection vers le slug si on a un ID numérique
            api.get(`/api/projects/${id}`)
                .then(res => {
                    if (res.data.slug) {
                        router.replace(`/projet/${res.data.slug}`);
                    } else {
                        // Fallback au cas où
                        router.replace(`/projet/${id}`);
                    }
                })
                .catch(() => {
                    // Si erreur, on tente le fallback ID direct
                    router.replace(`/projet/${id}`);
                });
        } else {
            // Si pas d'ID, retour aux projets
            router.replace('/projet/index'); // Ou l'endroit où la liste des projets se trouve
        }
    }, [id]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-dark-50 dark:bg-dark-950">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                <p className="text-dark-600 dark:text-dark-400 font-medium italic">Redirection vers le projet...</p>
            </div>
        </div>
    );
}
