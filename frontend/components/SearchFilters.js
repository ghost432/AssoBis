import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FiSearch, FiMapPin, FiBriefcase, FiZap } from 'react-icons/fi';
import api from '../lib/api';

export default function SearchFilters({ onSearch, type = 'projet' }) {
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);
    useEffect(() => setIsClient(true), []);

    const [filters, setFilters] = useState({
        q: router.query.q || '',
        secteur: '',
        competence: '',
        localisation: '',
        budget_min: '',
        budget_max: '',
        type: '',
    });

    const [sectors, setSectors] = useState([]);
    const [skills, setSkills] = useState([]);
    const [loadingSectors, setLoadingSectors] = useState(false);
    const [loadingSkills, setLoadingSkills] = useState(false);

    useEffect(() => {
        if (router.isReady && router.query.q !== undefined) {
            setFilters(prev => ({ ...prev, q: router.query.q }));
        }
    }, [router.isReady, router.query.q]);

    // Charger les secteurs au montage
    useEffect(() => {
        setLoadingSectors(true);
        api.get('/api/sectors')
            .then(res => setSectors(res.data))
            .catch(err => console.error('Erreur secteurs:', err))
            .finally(() => setLoadingSectors(false));
    }, []);

    // Charger les compétences quand le secteur change
    useEffect(() => {
        if (filters.secteur) {
            setLoadingSkills(true);
            const selectedSector = sectors.find(s => s.name === filters.secteur);
            if (selectedSector) {
                api.get(`/api/sectors/${selectedSector.id}/skills`)
                    .then(res => setSkills(res.data))
                    .catch(err => console.error('Erreur skills:', err))
                    .finally(() => setLoadingSkills(false));
            }
        } else {
            setSkills([]);
            setFilters(prev => ({ ...prev, competence: '' }));
        }
    }, [filters.secteur, sectors]);

    // Filtrage automatique avec debounce pour la recherche textuelle
    useEffect(() => {
        // Ne pas déclencher au tout premier montage si on n'a pas encore chargé les secteurs
        // pour éviter les doubles appels inutiles
        if (sectors.length === 0) return;

        const timer = setTimeout(() => {
            onSearch(filters);
        }, filters.q ? 500 : 300); // Délai pour tous les changements pour plus de sécurité

        return () => clearTimeout(timer);
    }, [filters.q, filters.secteur, filters.competence, filters.localisation, onSearch, sectors.length]);


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleRetrieve = (event) => {
        const feature = event.features[0];
        if (feature) {
            setFilters(prev => ({
                ...prev,
                localisation: feature.properties.place || feature.properties.full_address || prev.localisation
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSearch(filters);
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-dark-100 p-4 mb-8">
            <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end">

                <div className="flex-1 w-full relative">
                    <label className="text-xs font-bold text-dark-500 uppercase tracking-wider mb-2 block">Mots-clés</label>
                    <div className="relative">
                        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                        <input
                            type="text"
                            name="q"
                            value={filters.q}
                            onChange={handleChange}
                            placeholder="Ex: Application mobile, FinTech..."
                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-dark-200 focus:ring-2 focus:ring-primary-500 text-sm outline-none"
                        />
                    </div>
                </div>

                <div className="w-full md:w-56 relative">
                    <label className="text-xs font-bold text-dark-500 uppercase tracking-wider mb-2 block">Secteur</label>
                    <div className="relative">
                        <FiBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                        <select
                            name="secteur"
                            value={filters.secteur}
                            onChange={handleChange}
                            className="w-full pl-11 pr-8 py-3 rounded-xl border border-dark-200 focus:ring-2 focus:ring-primary-500 text-sm outline-none appearance-none bg-white font-medium"
                        >
                            <option value="">Tous les secteurs</option>
                            {sectors.map(s => (
                                <option key={s.id} value={s.name}>{s.name}</option>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-dark-400">
                            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {filters.secteur && (
                    <div className="w-full md:w-56 relative animate-in fade-in slide-in-from-left-2 duration-300">
                        <label className="text-xs font-bold text-dark-500 uppercase tracking-wider mb-2 block">Compétence</label>
                        <div className="relative">
                            <FiZap className="absolute left-4 top-1/2 -translate-y-1/2 text-primary-400" />
                            <select
                                name="competence"
                                value={filters.competence}
                                onChange={handleChange}
                                className="w-full pl-11 pr-8 py-3 rounded-xl border border-primary-100 bg-primary-50/30 focus:ring-2 focus:ring-primary-500 text-sm outline-none appearance-none font-medium text-primary-900"
                            >
                                <option value="">Toutes les compétences</option>
                                {skills.map(s => (
                                    <option key={s.id} value={s.name}>{s.name}</option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-primary-400">
                                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                )}

                <div className="w-full md:w-56 relative">
                    <label className="text-xs font-bold text-dark-500 uppercase tracking-wider mb-2 block">Localisation</label>
                    <div className="relative">
                        <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                        <input
                            id="localisation-input-filter"
                            type="text"
                            name="localisation"
                            value={filters.localisation}
                            onChange={handleChange}
                            placeholder="Ville"
                            className="w-full pl-11 pr-4 py-3 rounded-xl border border-dark-200 focus:ring-2 focus:ring-primary-500 text-sm outline-none bg-white font-medium"
                        />
                    </div>
                </div>

                <div className="hidden">
                    <button type="submit">Rechercher</button>
                </div>

            </form>
        </div>
    );
}
