import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheck, FiX, FiMessageSquare, FiUser, FiBriefcase, FiMapPin, FiClock, FiSearch, FiFilter, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api, { associationsAPI } from '../../lib/api';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function Candidatures() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [candidatures, setCandidatures] = useState([]);
    const [fetching, setFetching] = useState(true);
    const [filter, setFilter] = useState('en_attente');

    useEffect(() => {
        if (!loading && !user) router.push('/login');
        if (user && user.type !== 'porteur') router.push('/dashboard');
        
        if (user) {
            fetchCandidatures();
        }
    }, [user, loading]);

    const fetchCandidatures = async () => {
        setFetching(true);
        try {
            const res = await associationsAPI.getAll('porteur');
            setCandidatures(res.data);
        } catch (err) {
            console.error('Erreur candidatures:', err);
            toast.error("Impossible de charger les candidatures.");
        } finally {
            setFetching(false);
        }
    };

    const handleAction = async (id, newStatut) => {
        try {
            await api.put(`/api/associations/${id}`, { statut: newStatut });
            let msg = "";
            if (newStatut === 'en_cours') msg = "Candidature acceptée ! Les discussions sont ouvertes.";
            else if (newStatut === 'refuse') msg = "Candidature refusée.";
            else if (newStatut === 'conclu') msg = "Félicitations ! L'association est marquée comme conclue.";
            
            toast.success(msg);
            fetchCandidatures();
        } catch (err) {
            toast.error("Une erreur est survenue.");
        }
    };

    const filteredCandidatures = candidatures.filter(c => {
        if (filter === 'all') return true;
        return c.statut === filter;
    });

    if (loading || !user) return null;

    return (
        <DashboardLayout activeTab="candidatures">
            <Head><title>Gestion des Candidatures | Assobis</title></Head>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-dark-900">Candidatures reçues 📥</h1>
                    <p className="text-dark-500 mt-1">Gérez les demandes de collaboration pour vos projets.</p>
                </div>
            </div>

            {/* Filtres */}
            <div className="flex flex-wrap gap-2 mb-8">
                {['all', 'en_attente', 'en_cours', 'refuse', 'conclu'].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                            filter === f 
                            ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' 
                            : 'bg-white text-dark-500 border border-dark-100 hover:border-primary-200'
                        }`}
                    >
                        {f === 'all' ? 'Toutes' : f.replace('_', ' ').charAt(0).toUpperCase() + f.replace('_', ' ').slice(1)}
                    </button>
                ))}
            </div>

            {fetching ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-64 bg-white rounded-3xl animate-pulse"></div>)}
                </div>
            ) : filteredCandidatures.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-dark-100">
                    <FiSearch size={48} className="mx-auto mb-4 text-dark-200" />
                    <h3 className="text-xl font-bold text-dark-900">Aucune candidature</h3>
                    <p className="text-dark-500 max-w-xs mx-auto text-sm mt-2">
                        {filter === 'all' ? "Vous n'avez pas encore reçu de candidatures." : `Aucune candidature avec le statut "${filter}".`}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredCandidatures.map(c => (
                        <motion.div 
                            layout
                            key={c.id} 
                            className="card p-6 bg-white border border-dark-100 rounded-3xl hover:shadow-xl transition-all"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-dark-100 overflow-hidden">
                                        {c.investisseur_avatar ? (
                                            <img src={c.investisseur_avatar} alt={c.investisseur_nom} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-dark-400 font-bold">
                                                {c.investisseur_nom?.charAt(0)}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-dark-900">{c.investisseur_nom}</h4>
                                        <p className="text-[10px] text-dark-400 flex items-center gap-1 uppercase font-bold tracking-widest">
                                            <FiClock /> {formatDistanceToNow(new Date(c.date_proposition), { addSuffix: true, locale: fr })}
                                        </p>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
                                    c.statut === 'en_attente' ? 'bg-yellow-100 text-yellow-700' :
                                    c.statut === 'en_cours' ? 'bg-green-100 text-green-700' :
                                    c.statut === 'refuse' ? 'bg-red-100 text-red-700' :
                                    'bg-dark-100 text-dark-600'
                                }`}>
                                    {c.statut.replace('_', ' ')}
                                </span>
                            </div>

                            <div className="mb-6">
                                <p className="text-xs font-bold text-dark-400 uppercase tracking-widest mb-1">Projet concerné</p>
                                <p className="text-sm font-bold text-primary-600">{c.projet_titre}</p>
                            </div>

                            <p className="text-sm text-dark-600 mb-6 line-clamp-3 bg-dark-50 p-4 rounded-2xl italic">
                                "{c.message_intro}"
                            </p>

                            <div className="flex items-center gap-3 mt-auto">
                                {c.statut === 'en_attente' && (
                                    <>
                                        <button 
                                            onClick={() => handleAction(c.id, 'en_cours')}
                                            className="flex-1 btn-primary py-2.5 text-xs justify-center gap-2"
                                        >
                                            <FiCheck /> Accepter
                                        </button>
                                        <button 
                                            onClick={() => handleAction(c.id, 'refuse')}
                                            className="btn-ghost text-red-500 hover:bg-red-50 p-2.5 rounded-xl transition-all"
                                            title="Refuser"
                                        >
                                            <FiX size={20} />
                                        </button>
                                    </>
                                )}
                                {c.statut === 'en_cours' && (
                                    <div className="flex flex-col gap-3 w-full">
                                        <Link 
                                            href={`/dashboard/messages?partnerId=${c.investisseur_id}`}
                                            className="w-full btn-secondary py-2.5 text-xs justify-center gap-2"
                                        >
                                            <FiMessageSquare /> Continuer la discussion
                                        </Link>
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => handleAction(c.id, 'conclu')}
                                                className="flex-1 bg-green-600 text-white py-2.5 rounded-xl text-xs font-bold hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                                            >
                                                <FiCheckCircle /> Conclure
                                            </button>
                                            <button 
                                                onClick={() => handleAction(c.id, 'refuse')}
                                                className="flex-1 bg-red-50 text-red-600 py-2.5 rounded-xl text-xs font-bold hover:bg-red-100 transition-all flex items-center justify-center gap-2"
                                            >
                                                <FiXCircle /> Refuser
                                            </button>
                                        </div>
                                    </div>
                                )}
                                <Link 
                                    href={`/profil/${c.investisseur_id}`}
                                    className="px-4 py-2.5 border border-dark-100 text-dark-600 rounded-xl hover:bg-dark-50 transition-all text-xs font-bold"
                                >
                                    Profil
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </DashboardLayout>
    );
}
