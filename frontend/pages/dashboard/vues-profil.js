import { useState, useEffect } from 'react';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { FiUser, FiMapPin, FiCalendar, FiLock, FiChevronRight, FiEye } from 'react-icons/fi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';

export default function ProfileViews() {
    const { user } = useAuth();
    const [visitors, setVisitors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (user) {
            fetchVisitors();
        }
    }, [user]);

    const fetchVisitors = async () => {
        setLoading(true);
        try {
            const res = await api.get('/api/users/me/profile-views');
            setVisitors(res.data);
            setError(null);
        } catch (err) {
            console.error('Error fetching visitors:', err);
            if (err.response?.data?.error === 'feature_locked') {
                setError('locked');
            } else {
                setError('error');
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <DashboardLayout activeTab="vues-profil">
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                </div>
            </DashboardLayout>
        );
    }

    if (error === 'locked') {
        return (
            <DashboardLayout activeTab="vues-profil">
                <Head><title>Qui a vu votre profil ? | Assobis</title></Head>
                <div className="max-w-2xl mx-auto py-20 text-center">
                    <div className="w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-8 text-3xl text-primary-600">
                        <FiLock />
                    </div>
                    <h1 className="text-3xl font-display font-bold text-dark-900 mb-4">Découvrez qui s'intéresse à vous ! 👀</h1>
                    <p className="text-dark-500 mb-10 leading-relaxed">
                        Savoir qui consulte votre profil est un excellent moyen de détecter des opportunités. 
                        Cette fonctionnalité est réservée aux membres ayant un plan supérieur.
                    </p>
                    <Link href="/dashboard/abonnement" className="btn-primary inline-flex items-center gap-2 px-10 py-4 text-lg">
                        Changer de forfait <FiChevronRight />
                    </Link>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout activeTab="vues-profil">
            <Head><title>Vues de mon Profil | Assobis</title></Head>

            <div className="max-w-5xl mx-auto pb-20">
                <header className="mb-12">
                    <h1 className="text-4xl font-display font-bold text-dark-900 mb-2">Vues de mon Profil 👀</h1>
                    <p className="text-dark-500 text-lg">Retrouvez les personnes qui ont consulté votre profil au cours des derniers jours.</p>
                </header>

                {visitors.length === 0 ? (
                    <div className="bg-white rounded-[2.5rem] border border-dark-100 p-20 text-center shadow-sm">
                        <div className="w-20 h-20 bg-dark-50 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl text-dark-300">
                            <FiEye />
                        </div>
                        <h2 className="text-xl font-bold text-dark-900 mb-2">Pas encore de visites récentes</h2>
                        <p className="text-dark-500 max-w-md mx-auto">
                            Participez à des discussions ou complétez votre profil pour attirer l'attention des porteurs de projets !
                        </p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-6">
                        {visitors.map((visitor, idx) => (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                key={`${visitor.id}-${visitor.visited_at}`}
                                className="bg-white p-6 rounded-[2rem] border border-dark-100 hover:border-primary-200 transition-all flex items-center gap-6 shadow-sm hover:shadow-md group"
                            >
                                <div className="relative w-20 h-20 shrink-0">
                                    {visitor.avatar_url ? (
                                        <Image 
                                            src={visitor.avatar_url} 
                                            alt={visitor.prenom} 
                                            fill 
                                            className="rounded-2xl object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-primary-50 rounded-2xl flex items-center justify-center text-primary-300 text-2xl font-bold uppercase">
                                            {visitor.prenom?.[0] || visitor.nom?.[0] || 'U'}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-lg text-dark-900 truncate group-hover:text-primary-600 transition-colors">
                                        {visitor.prenom} {visitor.nom}
                                    </h3>
                                    <p className="text-sm text-dark-500 truncate mb-1">{visitor.titre_professionnel || 'Membre AssoBis'}</p>
                                    <div className="flex items-center gap-3 text-xs text-dark-400">
                                        <span className="flex items-center gap-1"><FiMapPin /> {visitor.localisation || 'Non spécifié'}</span>
                                        <span className="flex items-center gap-1 font-medium bg-dark-50 px-2 py-0.5 rounded-full">
                                            il y a {format(new Date(visitor.visited_at), 'HH:mm', { locale: fr })}
                                        </span>
                                    </div>
                                </div>
                                <Link 
                                    href={`/talent/${visitor.slug || visitor.id}`}
                                    className="p-3 bg-dark-50 text-dark-400 rounded-xl group-hover:bg-primary-500 group-hover:text-white transition-all transform group-hover:translate-x-1"
                                >
                                    <FiUser />
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                )}

                <div className="mt-12 p-8 bg-gradient-to-r from-primary-600 to-primary-700 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
                    <div>
                        <h3 className="text-xl font-bold mb-2">Besoin de plus de visibilité ? 🚀</h3>
                        <p className="text-white/80">Utilisez vos crédits pour mettre votre profil en avant sur la page d'accueil !</p>
                    </div>
                    <Link href="/dashboard/abonnement" className="px-8 py-3 bg-white text-primary-600 rounded-full font-bold hover:bg-opacity-90 transition-all shrink-0">
                        Booster mon profil
                    </Link>
                </div>
            </div>
        </DashboardLayout>
    );
}
