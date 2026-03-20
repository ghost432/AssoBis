import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { FiEye, FiUser, FiArrowRight, FiClock, FiGrid } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';

export default function VisitesProjets() {
    const { user } = useAuth();
    const [visites, setVisites] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            api.get('/api/visits/projects/me')
                .then(res => setVisites(res.data))
                .catch(err => console.error(err))
                .finally(() => setLoading(false));
        }
    }, [user]);

    return (
        <DashboardLayout activeTab="visites-projets">
            <Head><title>Vues de mes projets | Assobis</title></Head>

            <div className="max-w-5xl mx-auto pb-20">
                <header className="mb-12">
                    <h1 className="text-4xl font-display font-bold text-dark-900 mb-2">Vues de mes Projets 👀</h1>
                    <p className="text-dark-500 text-lg">Découvrez les profils qui s'intéressent à vos initiatives.</p>
                </header>

                {loading ? (
                    <div className="grid gap-6">
                        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-white rounded-[2.5rem] animate-pulse shadow-sm"></div>)}
                    </div>
                ) : visites.length > 0 ? (
                    <div className="grid gap-6">
                        {visites.map((visite, idx) => (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                key={`${visite.id}-${visite.visited_at}`}
                                className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-dark-100 shadow-sm hover:shadow-xl hover:border-primary-200 transition-all group flex flex-col md:flex-row items-center gap-8"
                            >
                                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-50 to-accent-50 p-1 shrink-0 relative">
                                    {visite.visitor_avatar ? (
                                        <img src={visite.visitor_avatar} alt="Avatar" className="w-full h-full rounded-[1.25rem] object-cover border-4 border-white shadow-sm" />
                                    ) : (
                                        <div className="w-full h-full rounded-[1.25rem] bg-white flex items-center justify-center text-2xl font-black text-primary-500 shadow-sm">
                                            {visite.visitor_nom?.charAt(0)}
                                        </div>
                                    )}
                                    <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-white shadow-md flex items-center justify-center text-primary-600 border border-primary-50">
                                        <FiUser size={14} />
                                    </div>
                                </div>
                                
                                <div className="flex-1 text-center md:text-left min-w-0">
                                    <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                                        <h4 className="font-bold text-dark-900 text-xl group-hover:text-primary-600 transition-colors truncate">
                                            {visite.visitor_nom}
                                        </h4>
                                        <span className="inline-flex items-center px-3 py-1 bg-dark-50 text-[10px] font-black text-dark-400 rounded-full uppercase tracking-widest self-center md:self-auto">
                                            Visiteur
                                        </span>
                                    </div>
                                    <p className="text-sm text-dark-500 font-medium mb-4 truncate">{visite.visitor_titre || 'Membre Assobis'}</p>
                                    
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                                        <div className="flex items-center gap-2 text-xs font-bold text-dark-400 bg-dark-50/50 px-3 py-1.5 rounded-xl border border-dark-100">
                                            <FiClock className="text-primary-500" /> {formatDistanceToNow(new Date(visite.visited_at), { addSuffix: true, locale: fr })}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs font-bold text-primary-600 bg-primary-50 px-3 py-1.5 rounded-xl border border-primary-100">
                                            <FiGrid size={14} /> Sur : {visite.projet_titre}
                                        </div>
                                    </div>
                                </div>

                                <Link 
                                    href={`/profil/${visite.visitor_slug || visite.visitor_id}`}
                                    className="w-full md:w-auto px-8 py-4 bg-dark-900 text-white rounded-2xl font-bold text-sm hover:bg-primary-600 hover:shadow-lg hover:shadow-primary-200 transition-all flex items-center justify-center gap-2 group/btn"
                                >
                                    Consulter son profil
                                    <FiArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-32 bg-white rounded-[4rem] border border-dashed border-dark-200 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-dark-50 rounded-full -mr-32 -mt-32 blur-3xl opacity-50"></div>
                        <div className="relative z-10">
                            <div className="w-24 h-24 bg-dark-50 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 text-dark-300 shadow-inner">
                                <FiEye size={48} />
                            </div>
                            <h3 className="text-2xl font-bold text-dark-900 mb-3">Aucune visite pour le moment</h3>
                            <p className="text-dark-500 max-w-sm mx-auto leading-relaxed">
                                Lancez de nouveaux projets ou partagez les vôtres pour attirer l'attention des investisseurs et associés.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
