import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { FiEye, FiUser, FiArrowRight, FiClock } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Visites() {
    const { user } = useAuth();
    const [visites, setVisites] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            api.get('/api/visits/me')
                .then(res => setVisites(res.data))
                .catch(err => console.error(err))
                .finally(() => setLoading(false));
        }
    }, [user]);

    return (
        <DashboardLayout activeTab="mon-compte">
            <Head><title>Qui a vu mon profil | Assobis</title></Head>

            <div className="max-w-4xl mx-auto">
                <div className="mb-10">
                    <h1 className="text-3xl font-display font-bold text-dark-900 mb-2">Visites du profil 👁️</h1>
                    <p className="text-dark-500">Découvrez qui s'intéresse à votre profil et vos compétences.</p>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white rounded-3xl animate-pulse"></div>)}
                    </div>
                ) : visites.length > 0 ? (
                    <div className="grid gap-4">
                        {visites.map((visite, idx) => (
                            <Link 
                                href={`/profil/${visite.visitor_slug || visite.visitor_id}`}
                                key={idx}
                                className="bg-white rounded-[2rem] p-6 border border-dark-100 shadow-sm hover:shadow-md hover:border-primary-200 transition-all group flex items-center gap-6"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-50 to-accent-50 p-0.5 shrink-0">
                                    {visite.visitor_avatar ? (
                                        <img src={visite.visitor_avatar} alt="Avatar" className="w-full h-full rounded-2xl object-cover border-2 border-white" />
                                    ) : (
                                        <div className="w-full h-full rounded-2xl bg-white flex items-center justify-center text-xl font-bold text-primary-500">
                                            {visite.visitor_nom?.charAt(0)}
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h4 className="font-bold text-dark-900 text-lg group-hover:text-primary-600 transition-colors">
                                            {visite.visitor_nom}
                                        </h4>
                                        <span className="text-[10px] font-bold text-dark-400 bg-dark-50 px-2 py-0.5 rounded-full uppercase">
                                            Visiteur
                                        </span>
                                    </div>
                                    <p className="text-sm text-dark-500 mb-1">{visite.visitor_titre || 'Membre Assobis'}</p>
                                    <div className="flex items-center gap-2 text-[11px] text-dark-400 font-medium">
                                        <FiClock /> {formatDistanceToNow(new Date(visite.visited_at), { addSuffix: true, locale: fr })}
                                    </div>
                                </div>
                                <div className="hidden sm:flex w-10 h-10 rounded-xl items-center justify-center text-dark-300 group-hover:bg-primary-50 group-hover:text-primary-500 transition-all">
                                    <FiArrowRight size={20} />
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-24 bg-white rounded-[3rem] border border-dashed border-dark-200">
                        <div className="w-20 h-20 bg-dark-50 rounded-full flex items-center justify-center mx-auto mb-6 text-dark-300">
                            <FiEye size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-dark-900 mb-2">Aucune visite pour le moment</h3>
                        <p className="text-dark-500 max-w-sm mx-auto">
                            Optimisez votre profil et soyez actif sur la plateforme pour augmenter votre visibilité.
                        </p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
