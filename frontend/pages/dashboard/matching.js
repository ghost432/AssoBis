import { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import CardProjet from '../../components/CardProjet';
import { FiZap, FiUser, FiInfo, FiLayers, FiLoader } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function MatchingPage() {
    const { user } = useAuth();
    const router = useRouter();
    const { newProjectId } = router.query;

    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [magicLoading, setMagicLoading] = useState(false);
    const [activeProject, setActiveProject] = useState(null); // Pour les porteurs
    const [userProjects, setUserProjects] = useState([]);

    const isPorteur = user?.type === 'porteur';

    useEffect(() => {
        if (!user) return;

        if (isPorteur) {
            // Check for magic loading trigger
            if (newProjectId && !magicLoading) {
                setMagicLoading(true);
                // Retirer le query param de l'URL proprement après un délai
                setTimeout(() => {
                    setMagicLoading(false);
                    router.replace('/dashboard/matching', undefined, { shallow: true });
                }, 4000);
            }

            // Charger les projets du porteur
            api.get(`/api/projects?porteur_id=${user.id}`)
                .then(res => {
                    const projects = res.data.projects || [];
                    setUserProjects(projects);

                    if (projects.length > 0) {
                        // Si on vient de créer un projet, on le sélectionne
                        let targetProject = projects[0];
                        if (newProjectId) {
                            const found = projects.find(p => p.id == newProjectId || p.slug === newProjectId);
                            if (found) targetProject = found;
                        }
                        setActiveProject(targetProject);
                        fetchTalentMatches(targetProject.id);
                    } else {
                        setLoading(false);
                    }
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        } else {
            // Charger les projets matchant le talent (Recommandations triées par score)
            api.get('/api/projects/recommandes/me')
                .then(res => {
                    // Pour l'instant on utilise les recommandations, mais on pourrait avoir 
                    // un endpoint dédié /api/projects/matching/me
                    setMatches(res.data.projects || []);
                    setLoading(false);
                })
                .catch(err => {
                    console.error(err);
                    setLoading(false);
                });
        }
    }, [user, isPorteur]);

    const fetchTalentMatches = (projectId) => {
        setLoading(true);
        api.get(`/api/users/match/project/${projectId}`)
            .then(res => {
                setMatches(res.data || []);
            })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    };

    const handleProjectChange = (project) => {
        setActiveProject(project);
        fetchTalentMatches(project.id);
    };

    return (
        <DashboardLayout activeTab="matching">
            <Head>
                <title>Matching Intelligent | Assobis</title>
            </Head>
            <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-display font-black text-dark-900 mb-2">Matching Intelligent</h1>
                    <p className="text-dark-500">
                        {isPorteur
                            ? "Découvrez les talents dont le profil correspond le mieux à vos projets."
                            : "Voici les projets qui correspondent le mieux à vos compétences et vos secteurs de prédilection."}
                    </p>
                </div>
                <div className="bg-primary-50 px-4 py-2 rounded-2xl border border-primary-100 flex items-center gap-2 text-primary-700 font-bold text-sm">
                    <FiZap className="fill-current" />
                    Algorithme AssoBis v1
                </div>
            </div>

            {isPorteur && userProjects.length > 0 && (
                <div className="mb-8 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {userProjects.map(p => (
                        <button
                            key={p.id}
                            onClick={() => handleProjectChange(p)}
                            className={`px-4 py-2 rounded-xl border-2 transition-all whitespace-nowrap font-bold text-sm ${activeProject?.id === p.id
                                    ? 'bg-primary-600 border-primary-600 text-white shadow-lg'
                                    : 'bg-white border-dark-100 text-dark-500 hover:border-primary-200'
                                }`}
                        >
                            {p.titre}
                        </button>
                    ))}
                </div>
            )}

            {magicLoading && isPorteur ? (
                <div className="flex flex-col items-center justify-center py-32 bg-white rounded-3xl border border-primary-100 shadow-sm relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary-50/50 backdrop-blur-sm z-0"></div>
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="relative z-10 flex flex-col items-center"
                    >
                        <div className="w-24 h-24 bg-gradient-to-br from-primary-400 to-accent-500 rounded-full flex items-center justify-center mb-6 shadow-xl shadow-primary-500/30 relative">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                                className="absolute inset-0 rounded-full border-t-4 border-white opacity-50"
                            />
                            <FiZap className="text-white fill-current" size={40} />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-display font-bold text-dark-900 mb-3 italic text-center px-4">
                            Veuillez patienter...
                        </h2>
                        <motion.p
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="text-lg text-primary-600 font-medium text-center px-4"
                        >
                            La magie du matching opère ✨
                        </motion.p>
                    </motion.div>
                </div>
            ) : loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-64 bg-white rounded-3xl animate-pulse border border-dark-100" />
                    ))}
                </div>
            ) : matches.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {matches.map((item, idx) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                        >
                            {isPorteur ? (
                                // Card Talent pour le porteur
                                <div className="card h-full p-6 flex flex-col hover:border-primary-300">
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-dark-100 border-2 border-primary-100 shrink-0">
                                            {item.avatar_url ? (
                                                <img src={item.avatar_url} alt={item.nom} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-primary-300">{item.nom.charAt(0)}</div>
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg text-dark-900 line-clamp-1">{item.nom}</h3>
                                            <div className="flex items-center gap-2 text-primary-600 font-bold text-sm">
                                                <FiZap size={14} fill="currentColor" />
                                                <span>Match {item.match_score}%</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-primary-50/50 rounded-xl p-3 mb-4">
                                        <p className="text-[11px] font-bold text-primary-700 uppercase tracking-wider mb-1">Cible : {activeProject?.titre}</p>
                                        <p className="text-sm text-dark-600 leading-relaxed italic">
                                            "{item.match_description}"
                                        </p>
                                    </div>

                                    <div className="mt-auto pt-4 border-t border-dark-50 flex items-center justify-between">
                                        <Link href={`/profil/${item.slug || item.id}`} className="text-primary-600 font-bold text-sm hover:underline">
                                            Voir le profil
                                        </Link>
                                        <Link href={`/dashboard/messages?partnerId=${item.id}`} className="btn-primary py-1.5 px-4 text-xs">
                                            Contacter
                                        </Link>
                                    </div>
                                </div>
                            ) : (
                                // Card Projet pour le talent
                                <div className="relative group">
                                    <CardProjet projet={item} isRecommended={item.match_score >= 80} />
                                    {item.match_score && (
                                        <div className="absolute top-2 left-2 z-20">
                                            <div className="bg-white/90 backdrop-blur shadow-sm px-2 py-1 rounded-lg border border-primary-100 flex items-center gap-1.5 text-[10px] font-bold text-primary-700">
                                                <FiZap className="fill-current text-primary-500" size={12} />
                                                Score IA: {item.match_score}%
                                            </div>
                                        </div>
                                    )}
                                    <div className="mt-2 px-1">
                                        <p className="text-[10px] text-dark-400 italic line-clamp-1">
                                            {item.match_description}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white rounded-[40px] border border-dark-100 shadow-sm">
                    <div className="w-20 h-20 bg-dark-50 rounded-full flex items-center justify-center mx-auto mb-6 text-dark-300">
                        <FiLayers size={40} />
                    </div>
                    <h3 className="text-2xl font-display font-bold text-dark-900 mb-2">Aucun matching pour le moment</h3>
                    <p className="text-dark-500 max-w-md mx-auto mb-8">
                        {isPorteur
                            ? "Assurez-vous que vos projets sont bien remplis avec des compétences et un secteur précis."
                            : "Complétez votre profil avec vos compétences et secteurs favoris pour booster votre matching !"}
                    </p>
                    <Link href={isPorteur ? "/projets/nouveau" : "/profil/editer"} className="btn-primary px-8">
                        {isPorteur ? "Mettre à jour mes projets" : "Compléter mon profil"}
                    </Link>
                </div>
            )}
        </DashboardLayout>
    );
}
