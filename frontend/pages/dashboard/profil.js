import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { FiGrid, FiMessageSquare, FiFolderPlus, FiBell, FiPlus, FiUser, FiCheckCircle, FiArrowRight, FiSettings, FiTrendingUp } from 'react-icons/fi';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import api, { projectsAPI, associationsAPI, messagesAPI } from '../../lib/api';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Dashboard() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('projets');
    const [data, setData] = useState({ projets: [], propositions: [], messages: [], notifications: [] });

    useEffect(() => {
        if (!loading && !user) router.push('/login');
        if (user) {
            // Charger les données du dashboard
            Promise.all([
                projectsAPI.getByUser(user.id).catch(() => ({ data: [] })),
                associationsAPI.getAll(user.type === 'porteur' ? 'porteur' : 'investisseur').catch(() => ({ data: [] })),
                messagesAPI.getConversations().catch(() => ({ data: [] })),
                messagesAPI.getNotifications().catch(() => ({ data: [] }))
            ]).then(([projRes, ascRes, msgRes, notifRes]) => {
                setData({
                    projets: projRes.data,
                    propositions: ascRes.data,
                    messages: msgRes.data,
                    notifications: notifRes.data
                });
            });
        }
    }, [user, loading, router]);

    if (loading || !user) return <div className="min-h-screen bg-dark-50 pt-20"></div>;

    const isPorteur = user.type === 'porteur';

    const calculateProfileCompletion = (u) => {
        const commonFields = ['prenom', 'nom', 'localisation', 'bio', 'competences', 'avatar_url', 'telephone', 'date_naissance', 'lien_rdv'];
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
        <DashboardLayout activeTab="profil">
            <Head><title>Mon Profil | Assobis</title></Head>

            <div className="mb-10">
                <h1 className="text-3xl font-bold text-dark-900">Mon Profil</h1>
                <p className="text-dark-500 mt-1">Gérez votre identité et vos paramètres de compte.</p>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-sm border border-dark-50">
                <div className="flex flex-col md:flex-row gap-10 items-center md:items-start text-center md:text-left">
                    <div className="relative group">
                        <div className="w-40 h-40 rounded-full overflow-hidden bg-dark-200 shrink-0 border-4 border-white shadow-xl relative z-10">
                            {user.avatar_url ? (
                                <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-5xl font-bold text-dark-400">
                                    {user.nom?.charAt(0)}
                                </div>
                            )}
                        </div>
                        <Link href="/profil/editer" className="absolute bottom-2 right-2 w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center shadow-lg z-20 hover:bg-primary-700 transition-colors border-2 border-white">
                            <FiSettings size={18} />
                        </Link>
                        {/* Decorative rings */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-primary-500/10 rounded-full animate-pulse"></div>
                    </div>

                    <div className="flex-1">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                            <div>
                                <h3 className="text-3xl font-bold text-dark-900 mb-1">{user.nom}</h3>
                                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                                    <span className="px-3 py-1 bg-primary-50 text-primary-600 text-[10px] font-bold uppercase tracking-wider rounded-full">
                                        {user.type === 'porteur' ? '🚀 Porteur de projet' : user.type === 'investisseur' ? '💼 Investisseur' : '🤝 Associé'}
                                    </span>
                                    {completion === 100 && (
                                        <span className="px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-wider rounded-full flex items-center gap-1">
                                            <FiCheckCircle size={10} /> Profil Vérifié
                                        </span>
                                    )}
                                </div>
                            </div>
                            <Link href="/profil/parametres" className="inline-flex items-center gap-2 p-2 bg-dark-50 text-dark-600 rounded-xl hover:bg-dark-100 transition-all text-sm font-medium">
                                <FiSettings size={16} /> Compte & Sécurité
                            </Link>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-6 mt-8">
                            <div className="bg-dark-50/50 p-6 rounded-3xl border border-dark-100/50">
                                <div className="flex items-center gap-3 mb-3 text-dark-400">
                                    <FiGrid size={16} />
                                    <p className="text-[10px] uppercase font-bold tracking-widest">Localisation</p>
                                </div>
                                <p className="text-lg font-bold text-dark-800">{user.localisation || 'Non renseignée'}</p>
                            </div>
                            <div className="bg-dark-50/50 p-6 rounded-3xl border border-dark-100/50">
                                <div className="flex items-center gap-3 mb-3 text-dark-400">
                                    <FiMessageSquare size={16} />
                                    <p className="text-[10px] uppercase font-bold tracking-widest">E-mail de contact</p>
                                </div>
                                <p className="text-lg font-bold text-dark-800 break-all">{user.email}</p>
                            </div>
                        </div>

                        <div className="mt-10 flex flex-wrap gap-4 justify-center md:justify-start">
                            <Link href="/profil/editer" className="btn-primary min-w-[200px] justify-center shadow-primary-200">
                                <FiUser /> Modifier mon profil
                            </Link>
                            <Link href={`/profil/${user.slug || user.id}`} className="btn-secondary min-w-[200px] justify-center">
                                Voir mon profil public
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistiques Profil */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <div className="card p-8 bg-white rounded-[2rem] border-none shadow-sm flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
                        <FiTrendingUp size={28} />
                    </div>
                    <div className="text-3xl font-bold text-dark-900">124</div>
                    <div className="text-[11px] text-dark-400 font-bold uppercase tracking-widest mt-2">Vues du profil</div>
                </div>
                <div className="card p-8 bg-white rounded-[2rem] border-none shadow-sm flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                        <FiCheckCircle size={28} />
                    </div>
                    <div className="text-3xl font-bold text-dark-900">{completion}%</div>
                    <div className="text-[11px] text-dark-400 font-bold uppercase tracking-widest mt-2">Complétion</div>
                </div>
                <div className="card p-8 bg-white rounded-[2rem] border-none shadow-sm flex flex-col items-center text-center">
                    <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mb-4">
                        <FiFolderPlus size={28} />
                    </div>
                    <div className="text-3xl font-bold text-dark-900">8</div>
                    <div className="text-[11px] text-dark-400 font-bold uppercase tracking-widest mt-2">Matchings suggérés</div>
                </div>
            </div>

        </DashboardLayout>
    );
}

import DashboardLayout from '../../components/DashboardLayout';
