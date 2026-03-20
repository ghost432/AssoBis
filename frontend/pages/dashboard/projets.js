import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { FiGrid, FiMessageSquare, FiFolderPlus, FiBell, FiPlus, FiUser, FiCheckCircle, FiArrowRight, FiSettings, FiTrendingUp, FiXCircle, FiTrash2 } from 'react-icons/fi';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api, { projectsAPI, associationsAPI, messagesAPI } from '../../lib/api';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import toast from 'react-hot-toast';

export default function DashboardProjets() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [activeSubTab, setActiveSubTab] = useState('projets');
    const [data, setData] = useState({ projets: [], propositions: [] });
    const [boostModal, setBoostModal] = useState({ open: false, project: null, weeks: 1 });

    useEffect(() => {
        if (!loading && !user) router.push('/login');
        if (user) {
            Promise.all([
                projectsAPI.getByUser(user.id).catch(() => ({ data: [] })),
                associationsAPI.getAll(user.type === 'porteur' ? 'porteur' : 'investisseur').catch(() => ({ data: [] }))
            ]).then(([projRes, ascRes]) => {
                setData({
                    projets: projRes.data,
                    propositions: ascRes.data
                });
            });
        }
    }, [user, loading, router]);

    const urlTab = router.query.tab;
    useEffect(() => {
        if (urlTab === 'propositions') setActiveSubTab('propositions');
    }, [urlTab]);

    const handleCloseProject = async (e, id) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        console.log('Attempting to close project:', id);
        
        const confirmation = window.confirm("Êtes-vous sûr de vouloir fermer ce projet ? Il ne sera plus visible publiquement.");
        if (!confirmation) return;
        
        try {
            await api.put(`/api/projects/${id}`, { statut: 'ferme' });
            toast.success("Projet fermé avec succès.");
            router.reload();
        } catch (err) {
            console.error('Error closing project:', err);
            toast.error("Une erreur est survenue.");
        }
    };

    if (loading || !user) return null;

    return (
        <DashboardLayout activeTab="projets">
            <Head><title>Mes Projets | Assobis</title></Head>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-dark-900">
                        {user.type === 'porteur' ? 'Mes Projets' : 'Mes Candidatures'}
                    </h1>
                    <p className="text-dark-500 mt-1">
                        {user.type === 'porteur' ? 'Gérez vos initiatives et vos collaborations.' : 'Suivez l\'état de vos demandes de collaboration.'}
                    </p>
                </div>
                {user.type === 'porteur' && (
                    <Link href="/projet/nouveau" className="btn-primary flex items-center gap-2">
                        <FiPlus /> Créer un projet
                    </Link>
                )}
            </div>

            <div className="card border-none bg-white p-2 shadow-sm rounded-3xl mb-8">
                <div className="flex p-1 bg-dark-50 rounded-2xl">
                    <button
                        onClick={() => setActiveSubTab('projets')}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${activeSubTab === 'projets' ? 'bg-white text-primary-600 shadow-sm' : 'text-dark-400 hover:text-dark-600'}`}
                    >
                        <FiGrid size={18} />
                        {user.type === 'porteur' ? 'Mes projets' : 'Projets actifs'} ({data.projets.length})
                    </button>
                    <button
                        onClick={() => setActiveSubTab('propositions')}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${activeSubTab === 'propositions' ? 'bg-white text-primary-600 shadow-sm' : 'text-dark-400 hover:text-dark-600'}`}
                    >
                        <FiFolderPlus size={18} />
                        {user.type === 'porteur' ? 'Propositions reçues' : 'Mes candidatures'} ({data.propositions.length})
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeSubTab === 'projets' ? (
                    data.projets.length === 0 ? (
                        <div className="col-span-full text-center py-20 bg-white rounded-3xl border-2 border-dashed border-dark-100">
                            <FiGrid size={48} className="mx-auto mb-4 text-dark-200" />
                            <h3 className="text-xl font-bold text-dark-900">
                                {user.type === 'porteur' ? 'Aucun projet' : 'Aucune candidature'}
                            </h3>
                            <p className="text-dark-500 max-w-xs mx-auto text-sm mt-2">
                                {user.type === 'porteur' 
                                    ? "Vous n'avez pas encore créé de projet. Lancez-vous dès maintenant !" 
                                    : "Vous n'avez pas encore de projet en cours ou de candidature acceptée."}
                            </p>
                        </div>
                    ) : (
                        data.projets.map(p => (
                            <div key={p.id} className="card p-6 bg-white border border-dark-100 rounded-3xl hover:border-primary-300 hover:shadow-xl transition-all group">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <FiGrid size={28} />
                                    </div>
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] ${p.statut === 'actif' ? 'bg-green-100 text-green-700' : 'bg-dark-100 text-dark-600'}`}>
                                        Statut: {p.statut}
                                    </span>
                                </div>
                                <h4 className="text-xl font-bold text-dark-900 mb-3 group-hover:text-primary-600 transition-colors uppercase tracking-tight">{p.titre}</h4>
                                <div className="flex items-center gap-6 mt-8 pt-6 border-t border-dark-50">
                                    <Link href={`/projet/${p.slug || p.id}`} className="text-xs font-bold text-primary-600 underline underline-offset-4 hover:text-primary-700">Gérer le projet</Link>
                                    <Link href={`/projet/${p.slug || p.id}/editer`} className="text-xs font-bold text-dark-400 hover:text-dark-900">Modifier</Link>
                                    {p.statut !== 'ferme' && (
                                        <button 
                                            onClick={(e) => handleCloseProject(e, p.id)}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-700 transition-all border border-red-100"
                                            title="Fermer le projet"
                                        >
                                            <FiXCircle size={14} /> Fermer
                                        </button>
                                    )}
                                    
                                    <button 
                                        onClick={() => setBoostModal({ open: true, project: p, weeks: 1 })}
                                        className={`ml-auto text-[10px] font-bold px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1 ${
                                            (p.mis_en_avant || (p.boost_expires_at && new Date(p.boost_expires_at) > new Date())) 
                                            ? 'bg-yellow-50 text-yellow-700 border-yellow-200' 
                                            : 'bg-white text-dark-400 border-dark-100 hover:border-primary-200 hover:text-primary-600'
                                        }`}
                                    >
                                        <FiTrendingUp className={(p.mis_en_avant || (p.boost_expires_at && new Date(p.boost_expires_at) > new Date())) ? 'text-yellow-500' : ''} />
                                        {(p.mis_en_avant || (p.boost_expires_at && new Date(p.boost_expires_at) > new Date())) ? 'Boost Actif' : 'Booster'}
                                    </button>
                                </div>
                                {p.boost_expires_at && new Date(p.boost_expires_at) > new Date() && (
                                    <div className="mt-3 px-3 py-1.5 bg-yellow-50/50 rounded-xl border border-yellow-100">
                                        <p className="text-[10px] font-medium text-yellow-800 flex items-center gap-2">
                                            <FiBell size={12} />
                                            Mise en avant jusqu'au {new Date(p.boost_expires_at).toLocaleDateString('fr-FR')}
                                        </p>
                                    </div>
                                )}

                                {user.type === 'porteur' && data.propositions.filter(a => a.id_projet === p.id && a.statut === 'en_cours').length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-dark-50">
                                        <p className="text-[10px] font-bold text-dark-400 uppercase tracking-widest mb-3">Discussions en cours ({data.propositions.filter(a => a.id_projet === p.id && a.statut === 'en_cours').length})</p>
                                        <div className="flex -space-x-2">
                                            {data.propositions.filter(a => a.id_projet === p.id && a.statut === 'en_cours').map(a => (
                                                <Link 
                                                    key={a.id} 
                                                    href={`/dashboard/messages?partnerId=${a.investisseur_id}`}
                                                    className="w-8 h-8 rounded-full border-2 border-white overflow-hidden bg-dark-100 hover:scale-110 transition-transform relative group"
                                                    title={a.investisseur_nom}
                                                >
                                                    {a.investisseur_avatar ? <img src={a.investisseur_avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px] font-bold">{a.investisseur_nom?.charAt(0)}</div>}
                                                    <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 border border-white rounded-full"></span>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )
                ) : (
                    data.propositions.length === 0 ? (
                        <div className="col-span-full text-center py-20 bg-white rounded-3xl border-2 border-dashed border-dark-100">
                            <FiFolderPlus size={48} className="mx-auto mb-4 text-dark-200" />
                            <h3 className="text-xl font-bold text-dark-900">Aucune candidature</h3>
                            <p className="text-dark-500 max-w-xs mx-auto text-sm mt-2">Vous n'avez aucune proposition ou demande de collaboration active.</p>
                        </div>
                    ) : (
                        data.propositions.filter(p => p.statut !== 'ferme').map(p => (
                            <div key={p.id} className="card p-6 bg-white border border-dark-100 rounded-3xl hover:border-blue-300 hover:shadow-xl transition-all">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                                        p.statut === 'accepte' || p.statut === 'en_cours' ? 'bg-green-100 text-green-700' : 
                                        p.statut === 'refuse' ? 'bg-red-100 text-red-700' : 
                                        p.statut === 'conclu' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {p.statut.replace('_', ' ')}
                                    </div>
                                    <span className="text-[10px] font-bold text-dark-400 uppercase">
                                        {(() => {
                                            const date = p.created_at || p.date_creation || p.date_proposition;
                                            if (!date) return 'Récent';
                                            try {
                                                return formatDistanceToNow(new Date(date), { addSuffix: true, locale: fr });
                                            } catch (e) {
                                                return 'Récent';
                                            }
                                        })()}
                                    </span>
                                </div>
                                <h4 className="text-lg font-bold text-dark-900 mb-2">{p.projet_titre}</h4>
                                {p.message_intro && (
                                    <p className="text-sm text-dark-600 italic mb-4 line-clamp-2 bg-dark-50/50 p-3 rounded-xl">
                                        "{p.message_intro}"
                                    </p>
                                )}
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-8 h-8 rounded-full bg-dark-100 overflow-hidden shrink-0 border border-white shadow-sm">
                                        {user.type === 'porteur' ? (
                                             p.investisseur_avatar ? <img src={p.investisseur_avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px] font-bold">{p.investisseur_nom?.charAt(0)}</div>
                                        ) : (
                                             p.porteur_avatar ? <img src={p.porteur_avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-[10px] font-bold">{p.porteur_nom?.charAt(0)}</div>
                                        )}
                                    </div>
                                    <p className="text-sm text-dark-500 font-medium truncate">
                                        {user.type === 'porteur' ? p.investisseur_nom : p.porteur_nom}
                                    </p>
                                </div>

                                {/* Actions Spécifiques Talent */}
                                {user.type === 'associe' && (
                                    <div className="mt-4 pt-4 border-t border-dark-50 flex flex-wrap gap-2">
                                        {p.statut === 'en_cours' && (
                                            <button 
                                                onClick={async () => {
                                                    try {
                                                        await api.put(`/api/associations/${p.id}`, { statut: 'conclu' });
                                                        toast.success("Félicitations ! L'association est marquée comme conclue.");
                                                        router.reload();
                                                    } catch (err) { toast.error("Erreur mise à jour"); }
                                                }}
                                                className="btn-primary py-2 px-3 text-[10px] h-8"
                                            >
                                                Marquer Conclu
                                            </button>
                                        )}
                                        {p.statut === 'conclu' && (
                                            <button 
                                                onClick={async () => {
                                                    if(!confirm("Fermer cette proposition ? Elle ne sera plus affichée.")) return;
                                                    try {
                                                        await api.put(`/api/associations/${p.id}`, { statut: 'ferme' });
                                                        toast.success("Dossier fermé.");
                                                        router.reload();
                                                    } catch (err) { toast.error("Erreur mise à jour"); }
                                                }}
                                                className="bg-dark-900 text-white hover:bg-black p-2 rounded-lg text-[10px] font-bold transition-all"
                                            >
                                                Fermer le dossier
                                            </button>
                                        )}
                                    </div>
                                )}

                                <div className="mt-6 flex items-center justify-between">
                                    <Link href={`/dashboard/messages?partnerId=${user.type === 'porteur' ? p.investisseur_id : p.porteur_id}`} className="text-xs font-bold text-primary-600 hover:underline flex items-center gap-1">
                                        <FiMessageSquare size={14} /> Contacter
                                    </Link>
                                    <Link href={`/projet/${p.projet_slug || p.projet_id}`} className="text-xs font-bold text-dark-400 hover:text-dark-900">Voir le projet</Link>
                                </div>
                            </div>
                        ))
                    )
                )}
            </div>

            {/* Modal de Boost */}
            <AnimatePresence>
                {boostModal.open && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setBoostModal({ ...boostModal, open: false })}
                            className="absolute inset-0 bg-dark-950/60 backdrop-blur-sm"
                        />
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-md bg-white dark:bg-dark-900 rounded-[32px] p-8 shadow-2xl border border-dark-100 dark:border-dark-800"
                        >
                            <div className="w-16 h-16 bg-yellow-100 rounded-2xl flex items-center justify-center text-yellow-600 mb-6 mx-auto">
                                <FiTrendingUp size={32} />
                            </div>

                            <h3 className="text-2xl font-bold text-dark-900 dark:text-white text-center mb-2">Propulser votre projet</h3>
                            <p className="text-dark-500 text-center text-sm mb-8">
                                Ce boost va être affiché dans la page top projet et l'accueil. 
                                <span className="block mt-1 font-bold text-primary-600">1 crédit = 1 semaine de visibilité.</span>
                            </p>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold text-dark-400 uppercase tracking-widest mb-3 px-1">Durée du boost (semaines)</label>
                                    <div className="flex items-center gap-4 bg-dark-50 dark:bg-dark-800 p-2 rounded-2xl border border-dark-100 dark:border-dark-700">
                                        <button 
                                            onClick={() => setBoostModal(prev => ({ ...prev, weeks: Math.max(1, prev.weeks - 1) }))}
                                            className="w-10 h-10 rounded-xl bg-white dark:bg-dark-700 flex items-center justify-center font-bold text-lg shadow-sm"
                                        >-</button>
                                        <div className="flex-1 text-center font-black text-xl">{boostModal.weeks}</div>
                                        <button 
                                            onClick={() => setBoostModal(prev => ({ ...prev, weeks: prev.weeks + 1 }))}
                                            className="w-10 h-10 rounded-xl bg-white dark:bg-dark-700 flex items-center justify-center font-bold text-lg shadow-sm"
                                        >+</button>
                                    </div>
                                </div>

                                <div className="p-4 bg-primary-50 rounded-2xl border border-primary-100 text-center">
                                    <p className="text-xs text-primary-600 font-bold uppercase mb-1">Total à déduire</p>
                                    <p className="text-2xl font-black text-primary-700">{boostModal.weeks} Crédits</p>
                                    <p className="text-[10px] text-primary-400 mt-1">Vous avez {user.credits || 0} crédits disponibles</p>
                                </div>

                                <div className="flex flex-col gap-3">
                                    <button 
                                        onClick={async () => {
                                            if (user.credits < boostModal.weeks) {
                                                toast.error(`Désolé ce projet ne peut être boosté (crédits insuffisants).`);
                                                return;
                                            }
                                            try {
                                                const res = await api.post(`/api/projects/${boostModal.project.id}/boost-with-credits`, { weeks: boostModal.weeks });
                                                toast.success(res.data.message);
                                                setBoostModal({ open: false, project: null, weeks: 1 });
                                                // Refresh data
                                                projectsAPI.getByUser(user.id).then(r => setData(prev => ({ ...prev, projets: r.data })));
                                            } catch (err) {
                                                toast.error(err.response?.data?.message || "Erreur lors du boost");
                                            }
                                        }}
                                        className="btn-primary w-full py-4 rounded-2xl font-bold shadow-lg shadow-primary-200"
                                    >
                                        Confirmer le Boost
                                    </button>
                                    <button 
                                        onClick={() => setBoostModal({ ...boostModal, open: false })}
                                        className="btn-ghost w-full py-4 text-dark-500 font-bold"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </DashboardLayout>
    );
}

