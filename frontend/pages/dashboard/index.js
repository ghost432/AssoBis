import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { FiGrid, FiMessageSquare, FiFolderPlus, FiBell, FiPlus, FiUser, FiCheckCircle, FiArrowRight, FiSettings, FiTrendingUp, FiStar } from 'react-icons/fi';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import api, { projectsAPI, associationsAPI, messagesAPI } from '../../lib/api';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function Dashboard() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('projets');
    const [data, setData] = useState({ projets: [], propositions: [], messages: [], notifications: [] });
    const [visitCount, setVisitCount] = useState(0);

    useEffect(() => {
        // Redirection gérée par DashboardLayout
        if (user) {
            // Vérifier si retour de paiement Stripe
            const { status, session_id } = router.query;
            if (status === 'success' && session_id) {
                api.get(`/api/pricing/verify-session/${session_id}`)
                    .then(res => {
                        if (res.data.status === 'success') {
                            toast.success(`Paiement réussi ! Votre plan ${res.data.plan} est maintenant actif.`);
                            // Nettoyer l'URL
                            router.replace('/dashboard', undefined, { shallow: true });
                        }
                    })
                    .catch(err => {
                        console.error('Erreur verification session:', err);
                        toast.error("Erreur lors de la vérification du paiement.");
                    });
            }

            // Charger les données du dashboard
            Promise.all([
                projectsAPI.getByUser(user.id).catch(() => ({ data: [] })),
                associationsAPI.getAll(user.type === 'porteur' ? 'porteur' : 'investisseur').catch(() => ({ data: [] })),
                messagesAPI.getConversations().catch(() => ({ data: [] })),
                messagesAPI.getNotifications().catch(() => ({ data: [] })),
                api.get('/api/visits/count').catch(() => ({ data: { count: 0 } })),
                api.get('/api/visits/projects/me').catch(() => ({ data: [] }))
            ]).then(([projRes, ascRes, msgRes, notifRes, visitRes, projectVisitsRes]) => {
                setData({
                    projets: projRes.data,
                    propositions: ascRes.data,
                    messages: msgRes.data,
                    notifications: notifRes.data,
                    projectVisits: projectVisitsRes.data
                });
                setVisitCount(visitRes.data.count || 0);
            });
        }
    }, [user, loading, router.query, router]);

    if (loading || !user) return <div className="min-h-screen bg-dark-50 pt-20"></div>;

    const isPorteur = user.type === 'porteur';

    const calculateProfileCompletion = (u) => {
        const commonFields = ['prenom', 'nom', 'localisation', 'bio', 'competences', 'avatar_url', 'telephone'];
        const associeFields = ['titre_professionnel', 'experience_annees', 'niveau_diplome', 'formation_experience', 'type_association_recherche', 'participation_max', 'competences_manageriales', 'motivations_entreprendre'];
        const porteurFields = ['description_projet', 'besoins'];

        let fields = [...commonFields];
        if (u.type === 'associe') fields = [...fields, ...associeFields];
        if (u.type === 'porteur') fields = [...fields, ...porteurFields];

        const filledFields = fields.filter(f => {
            const val = u[f];
            if (val === null || val === undefined || val === '') return false;
            if (typeof val === 'number' && val <= 0 && f !== 'participation_max') return false;
            return true;
        });

        return Math.round((filledFields.length / fields.length) * 100);
    };

    const completion = calculateProfileCompletion(user);

    return (
        <DashboardLayout activeTab="overview">
            <Head><title>Vue d'ensemble | Assobis</title></Head>

            {/* En-tête Dashboard */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                    <h1 className="text-3xl font-display font-bold text-dark-900">Bonjour, {user.nom.split(' ')[0]} 👋</h1>
                    <p className="text-dark-500 mt-2">Bienvenue sur votre espace personnel Assobis.</p>
                </div>
                {isPorteur && (
                    <Link href="/projet/nouveau" className="btn-primary w-full md:w-auto justify-center">
                        <FiPlus /> Créer un projet
                    </Link>
                )}
            </div>

            {/* Carte de Complétion du Profil */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mb-10 p-8 rounded-[2rem] text-white shadow-xl relative overflow-hidden ${
                    completion === 100 
                    ? 'bg-gradient-to-br from-green-500 to-emerald-700 shadow-green-100' 
                    : 'bg-gradient-to-br from-primary-600 to-indigo-700 shadow-primary-200'
                }`}
            >
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="w-20 h-20 rounded-[1.5rem] bg-white/20 backdrop-blur-md flex items-center justify-center text-4xl shrink-0 border border-white/30 shadow-inner">
                            {completion === 100 ? '✅' : '🚀'}
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold mb-1">
                                {completion === 100 ? 'Profil 100% complété !' : 'Boostez votre matching'}
                            </h3>
                            <p className="text-white/80 text-sm opacity-90 max-w-sm">
                                {completion === 100 
                                    ? 'Félicitations ! Votre profil est parfaitement optimisé pour le matching.' 
                                    : 'Complétez votre profil pour attirer 3x plus d\'opportunités.'}
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-8 w-full md:w-auto">
                        <div className="flex-1 md:w-64">
                            <div className="flex justify-between text-[11px] font-bold mb-3 uppercase tracking-widest text-white/80">
                                <span>{completion === 100 ? 'Statut' : 'Complétion'}</span>
                                <span>{completion}%</span>
                            </div>
                            <div className="h-2.5 w-full bg-white/20 rounded-full overflow-hidden shadow-inner">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${completion}%` }}
                                    transition={{ duration: 1.2, ease: "easeOut" }}
                                    className="h-full bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.6)]"
                                ></motion.div>
                            </div>
                        </div>
                        {completion < 100 ? (
                            <Link 
                                href="/profil/editer" 
                                className="px-8 py-4 bg-white text-primary-700 rounded-2xl font-bold text-sm hover:bg-primary-50 transition-all flex items-center gap-2 shrink-0 shadow-2xl scale-105 active:scale-95"
                            >
                                Compléter <FiArrowRight />
                            </Link>
                        ) : (
                            <div className="px-8 py-4 bg-white/20 backdrop-blur-md text-white rounded-2xl font-bold text-sm flex items-center gap-2 shrink-0 border border-white/30">
                                <FiCheckCircle /> Optimal
                            </div>
                        )}
                    </div>
                </div>
                
                {/* Décoration de fond */}
                <div className="absolute top-[-50px] right-[-50px] w-80 h-80 bg-white/10 rounded-full blur-[80px]"></div>
                <div className="absolute bottom-[-20px] left-[-20px] w-48 h-48 bg-white/5 rounded-full blur-[40px]"></div>
            </motion.div>

            {/* Statistiques Rapides (Interactive Links) */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
                {[
                    { label: 'Mes Projets', val: data.projets.length, icon: FiGrid, color: 'text-primary-600', bg: 'bg-primary-50', href: '/dashboard/projets' },
                    { label: 'En attente', val: data.propositions.length, icon: FiFolderPlus, color: 'text-blue-600', bg: 'bg-blue-50', href: '/dashboard/projets?tab=propositions' },
                    { label: 'Messages', val: data.messages.filter(m => m.non_lus > 0).length, icon: FiMessageSquare, color: 'text-green-600', bg: 'bg-green-50', href: '/dashboard/messages' },
                    { label: 'Notifications', val: data.notifications.filter(n => !n.lue).length, icon: FiBell, color: 'text-orange-600', bg: 'bg-orange-50', href: '/dashboard/notifications' },
                    { label: isPorteur ? 'Visites Projets' : 'Visites Profil', val: visitCount, icon: FiTrendingUp, color: 'text-purple-600', bg: 'bg-purple-50', href: isPorteur ? '/dashboard/visites-projets' : '/dashboard/visites' },
                    { label: 'Configuration', val: '⚙️', icon: FiSettings, color: 'text-slate-600', bg: 'bg-slate-50', href: '/dashboard/parametres' },
                ].map((stat, i) => (
                    <Link
                        href={stat.href}
                        key={i}
                        className="card p-5 border-none flex flex-col items-center text-center hover:shadow-xl hover:-translate-y-1 transition-all group bg-white rounded-[2rem] shadow-sm"
                    >
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${stat.bg} ${stat.color}`}>
                            <stat.icon size={20} />
                        </div>
                        <div className="text-xl font-bold text-dark-900 leading-tight">{stat.val}</div>
                        <div className="text-[10px] text-dark-400 font-bold uppercase tracking-wider mt-1">{stat.label}</div>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                {/* Raccourcis Profil */}
                <div className="space-y-4">
                    <h3 className="text-xl font-bold text-dark-900 mb-6 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-dark-100 flex items-center justify-center text-dark-600">
                            <FiUser size={18} />
                        </div>
                        Mon Profil
                    </h3>
                    <Link href={`/profil/${user.slug || user.id}`} className="flex items-center gap-5 p-5 bg-white rounded-3xl border border-dark-100 hover:border-primary-300 hover:shadow-lg transition-all group">
                        <div className="w-14 h-14 rounded-2xl bg-primary-100 text-primary-600 flex items-center justify-center group-hover:scale-110 transition-all shadow-sm">
                            <FiUser size={28} />
                        </div>
                        <div>
                            <h4 className="font-bold text-dark-900 text-lg">Voir mon profil public</h4>
                            <p className="text-sm text-dark-500">Aperçu de ce que les membres voient.</p>
                        </div>
                        <div className="ml-auto w-10 h-10 rounded-xl flex items-center justify-center text-dark-300 group-hover:text-primary-500 group-hover:bg-primary-50 transition-all">
                            <FiArrowRight size={20} />
                        </div>
                    </Link>
                    <Link href="/profil/editer" className="flex items-center gap-5 p-5 bg-white rounded-3xl border border-dark-100 hover:border-accent-300 hover:shadow-lg transition-all group">
                        <div className="w-14 h-14 rounded-2xl bg-accent-100 text-accent-600 flex items-center justify-center group-hover:scale-110 transition-all shadow-sm">
                            <FiSettings size={28} />
                        </div>
                        <div>
                            <h4 className="font-bold text-dark-900 text-lg">Gérer mon compte</h4>
                            <p className="text-sm text-dark-500">Modifier vos expertises et préférences.</p>
                        </div>
                        <div className="ml-auto w-10 h-10 rounded-xl flex items-center justify-center text-dark-300 group-hover:text-accent-500 group-hover:bg-accent-50 transition-all">
                            <FiArrowRight size={20} />
                        </div>
                    </Link>
                </div>

                {/* Dernières Activités */}
                <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-dark-50">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xl font-bold text-dark-900">Activités récentes</h3>
                        <Link href="/dashboard/notifications" className="text-xs font-bold text-primary-600 hover:underline uppercase tracking-widest">Voir tout</Link>
                    </div>
                    
                    <div className="space-y-6">
                        {data.notifications.length === 0 ? (
                            <div className="text-center py-10 text-dark-400">
                                <FiBell size={32} className="mx-auto mb-4 opacity-20" />
                                <p className="text-sm">Aucune nouvelle notification.</p>
                            </div>
                        ) : (
                            data.notifications.slice(0, 3).map(n => (
                                <div key={n.id} className="flex gap-4 group">
                                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${!n.lue ? 'bg-primary-500' : 'bg-dark-200'}`} />
                                    <div>
                                        <h4 className="text-sm font-bold text-dark-800 line-clamp-1 group-hover:text-primary-600 transition-colors">{n.titre}</h4>
                                        <p className="text-xs text-dark-500 mt-1 line-clamp-2 leading-relaxed">{n.contenu}</p>
                                        <p className="text-[10px] text-dark-400 font-bold uppercase mt-2">{formatDistanceToNow(new Date(n.date_creation || n.created_at), { addSuffix: true, locale: fr })}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Section Projets Rapide */}
            <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-dark-50 mb-10 overflow-hidden relative">
                <div className="flex justify-between items-center mb-8 relative z-10">
                    <div>
                        <h3 className="text-2xl font-bold text-dark-900">
                            {user.type === 'porteur' ? 'Mes Projets' : 'Mes Candidatures'}
                        </h3>
                        <p className="text-dark-500 text-sm mt-1">
                            {user.type === 'porteur' ? 'Gérez vos initiatives en cours.' : 'Suivez l\'état de vos demandes.'}
                        </p>
                    </div>
                    <Link href="/dashboard/projets" className="btn-secondary btn-sm px-6 rounded-xl">Voir tout</Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                    {!isPorteur ? (
                        data.propositions.length === 0 ? (
                            <div className="col-span-full text-center py-16 bg-dark-50/50 rounded-3xl border-2 border-dashed border-dark-100">
                                <FiFolderPlus size={48} className="mx-auto mb-4 text-dark-200" />
                                <h4 className="text-dark-900 font-bold mb-1">Aucune candidature</h4>
                                <p className="text-dark-500 text-sm max-w-xs mx-auto">Vous n'avez pas encore postulé à des projets. Découvrez les opportunités !</p>
                                <Link href="/projets" className="mt-6 inline-flex items-center gap-2 text-primary-600 font-bold hover:underline">
                                    Découvrir les projets <FiArrowRight />
                                </Link>
                            </div>
                        ) : (
                            data.propositions.slice(0, 3).map(p => (
                                <Link key={p.id} href={`/projet/${p.projet_slug || p.projet_id}`} className="group relative bg-dark-50 p-6 rounded-3xl hover:bg-white hover:ring-2 hover:ring-primary-500/20 transition-all hover:shadow-xl">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-primary-600 shadow-sm transition-transform group-hover:scale-110">
                                            <FiFolderPlus size={24} />
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                            p.statut === 'accepte' ? 'bg-green-100 text-green-700' : 
                                            p.statut === 'refuse' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                            {p.statut}
                                        </span>
                                    </div>
                                    <h4 className="font-bold text-dark-900 group-hover:text-primary-600 transition-colors mb-2 line-clamp-1">{p.projet_titre}</h4>
                                    <div className="flex items-center gap-2 mt-4 pt-4 border-t border-dark-100/50">
                                        <span className="text-[10px] font-bold text-dark-400 uppercase">Projet de {p.porteur_nom}</span>
                                    </div>
                                </Link>
                            ))
                        )
                    ) : (
                        data.projets.length === 0 ? (
                            <div className="col-span-full text-center py-16 bg-dark-50/50 rounded-3xl border-2 border-dashed border-dark-100">
                                <FiGrid size={48} className="mx-auto mb-4 text-dark-200" />
                                <h4 className="text-dark-900 font-bold mb-1">Aucun projet actif</h4>
                                <p className="text-dark-500 text-sm max-w-xs mx-auto">Lancez votre premier projet pour commencer à attirer des associés.</p>
                                <Link href="/projet/nouveau" className="mt-6 inline-flex items-center gap-2 text-primary-600 font-bold hover:underline">
                                    Créer maintenant <FiArrowRight />
                                </Link>
                            </div>
                        ) : (
                            data.projets.slice(0, 3).map(p => (
                                <Link key={p.id} href={`/projet/${p.slug || p.id}`} className="group relative bg-dark-50 p-6 rounded-3xl hover:bg-white hover:ring-2 hover:ring-primary-500/20 transition-all hover:shadow-xl">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-primary-600 shadow-sm transition-transform group-hover:scale-110">
                                            <FiGrid size={24} />
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${p.statut === 'actif' ? 'bg-green-100 text-green-700' : 'bg-dark-200 text-dark-700'}`}>
                                            {p.statut}
                                        </span>
                                    </div>
                                    <h4 className="font-bold text-dark-900 group-hover:text-primary-600 transition-colors mb-2">{p.titre}</h4>
                                    <div className="flex items-center gap-4 mt-6 pt-4 border-t border-dark-100/50">
                                        <div className="flex -space-x-2">
                                            {[1, 2].map(i => <div key={i} className="w-6 h-6 rounded-full bg-dark-200 border-2 border-white" />)}
                                        </div>
                                        <span className="text-[10px] font-bold text-dark-400 uppercase">Demandes actives</span>
                                    </div>
                                </Link>
                            ))
                        )
                    )}
                </div>
                {/* Section Top Projets (Dynamique) */}
                <div className="bg-gradient-to-br from-primary-600 to-indigo-700 rounded-[2.5rem] p-8 shadow-xl mb-10 overflow-hidden relative text-white">
                    <div className="flex justify-between items-center mb-8 relative z-10">
                        <div>
                            <h3 className="text-2xl font-bold">{isPorteur ? 'Performance de mes Projets 🔥' : 'Top Projets 🔥'}</h3>
                            <p className="text-white/70 text-sm mt-1">
                                {isPorteur 
                                    ? 'Aperçu des vues sur vos initiatives.' 
                                    : 'Découvrez les projets les plus en vue.'}
                            </p>
                        </div>
                        <Link href={isPorteur ? "/dashboard/visites-projets" : "/projets/top"} className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white px-6 py-2 rounded-xl font-bold transition-all">
                            {isPorteur ? "Détails" : "Découvrir"}
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                        {isPorteur ? (
                            data.projets.length === 0 ? (
                                <div className="col-span-full py-8 text-center bg-white/10 backdrop-blur-sm rounded-3xl border border-white/20">
                                    <p className="text-white/80">Créez votre premier projet pour voir ses statistiques.</p>
                                </div>
                            ) : (
                                data.projets.slice(0, 3).map(p => {
                                    // Compter les visites pour ce projet spécifique
                                    const vCount = data.projectVisits ? data.projectVisits.filter(v => v.projet_id === p.id).length : 0;
                                    return (
                                        <div key={p.id} className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 hover:bg-white/15 transition-all">
                                            <div className="flex justify-between items-center mb-4">
                                                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl">
                                                    📊
                                                </div>
                                                <span className="text-2xl font-black">{vCount}</span>
                                            </div>
                                            <h4 className="font-bold text-white truncate mb-1">{p.titre}</h4>
                                            <p className="text-[10px] text-white/60 font-medium uppercase tracking-widest">Vues totales</p>
                                        </div>
                                    );
                                })
                            )
                        ) : (
                            <div className="col-span-full py-8 text-center bg-white/10 backdrop-blur-sm rounded-3xl border border-white/20">
                                <FiStar size={40} className="mx-auto mb-4 text-yellow-400" />
                                <p className="max-w-md mx-auto text-white/90 font-medium">
                                    Les projets "Top" sont sélectionnés pour leur innovation et leur potentiel. 
                                    Ne manquez pas l'opportunité de devenir leur futur associé.
                                </p>
                                <Link href="/projets/top" className="mt-6 inline-flex items-center gap-2 text-white font-bold hover:underline">
                                    Voir la sélection <FiArrowRight />
                                </Link>
                            </div>
                        )}
                    </div>
                    
                    <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none text-white">
                        <FiStar size={200} />
                    </div>
                </div>
            </div>

        </DashboardLayout>
    );
}

import DashboardLayout from '../../components/DashboardLayout';
