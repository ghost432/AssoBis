import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCalendar, FiUser, FiClock, FiMessageSquare, FiChevronRight, FiCheck, FiFilter, FiTrash2, FiExternalLink, FiPhone, FiArrowRight, FiMail, FiChevronLeft } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminAccompagnement() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [requests, setRequests] = useState([]);
    const [stats, setStats] = useState({ total: 0, unread: 0 });
    const [loading, setLoading] = useState(true);
    const [selectedReq, setSelectedReq] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [showArchived, setShowArchived] = useState(false);

    useEffect(() => {
        if (!authLoading && (!user || user.type !== 'admin')) {
            toast.error('Accès non autorisé');
            router.push('/');
        } else if (user && user.type === 'admin') {
            fetchRequests();
        }
    }, [user, authLoading, router, page, showArchived]);

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/api/accompagnement/admin/requests?page=${page}&archived=${showArchived}`);
            setRequests(res.data.requests);
            setStats({ total: res.data.total, unread: res.data.unread });
            setTotalPages(res.data.pages);
        } catch (err) {
            toast.error('Erreur lors du chargement des demandes');
        } finally {
            setLoading(false);
        }
    };

    const markAsReadAndArchive = async (id) => {
        try {
            await api.patch(`/api/accompagnement/admin/requests/${id}/read`);
            if (!showArchived) {
                setRequests(requests.filter(r => r.id !== id));
            }
            setStats(prev => ({ ...prev, unread: Math.max(0, prev.unread - 1) }));
            toast.success('Demande archivée');
        } catch (err) {
            toast.error('Erreur');
        }
    };

    const handleUnarchive = async (id) => {
        try {
            await api.patch(`/api/accompagnement/admin/requests/${id}/unarchive`);
            setRequests(requests.filter(r => r.id !== id));
            toast.success('Demande désarchivée');
        } catch (err) {
            toast.error('Erreur');
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('fr-BE', {
            day: 'numeric', month: 'short'
        });
    };

    if (authLoading || !user || user.type !== 'admin') return null;

    return (
        <DashboardLayout activeTab="accompagnement">
            <Head>
                <title>Admin - Accompagnement | Assobis</title>
            </Head>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-3xl font-display font-bold text-dark-950 dark:text-white mb-2">Accompagnement GestionPro</h1>
                    <p className="text-dark-500">Gérez les demandes d'accompagnement administratif et rédactionnel.</p>
                </div>
                    
                    <div className="flex gap-4">
                        <div className="bg-white dark:bg-dark-900 px-6 py-4 rounded-2xl border border-dark-100 dark:border-dark-800 shadow-sm">
                            <p className="text-xs text-dark-400 font-bold uppercase tracking-wider mb-1">Total demandes</p>
                            <p className="text-2xl font-bold text-dark-900 dark:text-white">{stats.total}</p>
                        </div>
                        <div className="bg-primary-600 px-6 py-4 rounded-2xl shadow-lg shadow-primary-500/20 text-white">
                            <p className="text-xs opacity-80 font-bold uppercase tracking-wider mb-1">À traiter</p>
                            <p className="text-2xl font-bold">{stats.unread}</p>
                        </div>
                </div>
            </div>

            <div className="flex border-b border-dark-100 dark:border-dark-800 mb-8">
                    <button 
                        onClick={() => { setShowArchived(false); setPage(1); setSelectedReq(null); }}
                        className={`px-8 py-4 font-bold transition-all border-b-2 ${!showArchived ? 'border-primary-600 text-primary-600' : 'border-transparent text-dark-400'}`}
                    >
                        Nouvelles Demandes
                    </button>
                    <button 
                        onClick={() => { setShowArchived(true); setPage(1); setSelectedReq(null); }}
                        className={`px-8 py-4 font-bold transition-all border-b-2 ${showArchived ? 'border-primary-600 text-primary-600' : 'border-transparent text-dark-400'}`}
                    >
                        Archives
                    </button>
                </div>

                <div className="grid lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-4 space-y-4">
                        {loading ? (
                            [1, 2, 3].map(i => <div key={i} className="h-24 bg-white dark:bg-dark-900 rounded-2xl animate-pulse"></div>)
                        ) : requests.length === 0 ? (
                            <div className="p-12 text-center text-dark-400">Aucune demande.</div>
                        ) : (
                            requests.map((req) => (
                                <div
                                    key={req.id}
                                    onClick={() => {
                                        setSelectedReq(req);
                                        if (!req.is_read && !showArchived) markAsReadAndArchive(req.id);
                                    }}
                                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                                        selectedReq?.id === req.id 
                                            ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-500' 
                                            : 'bg-white dark:bg-dark-900 border-dark-100 dark:border-dark-800'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-bold text-dark-950 dark:text-white">{req.prenom} {req.nom}</h3>
                                        <span className="text-[10px] font-bold text-dark-400 uppercase">{formatDate(req.created_at)}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-primary-600 text-xs font-bold">
                                        <FiCalendar /> {new Date(req.date_rdv).toLocaleDateString('fr-FR')} à {req.heure_rdv.slice(0, 5)}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="lg:col-span-8">
                        <AnimatePresence mode="wait">
                            {selectedReq ? (
                                <motion.div
                                    key={selectedReq.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 shadow-xl overflow-hidden"
                                >
                                    <div className="p-8 border-b border-dark-100 dark:border-dark-800 bg-dark-50/50">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 rounded-2xl bg-primary-600 text-white flex items-center justify-center text-xl font-bold">
                                                    {selectedReq.prenom[0]}{selectedReq.nom[0]}
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-bold dark:text-white">{selectedReq.prenom} {selectedReq.nom}</h2>
                                                    <p className="text-dark-500">{selectedReq.email}</p>
                                                </div>
                                            </div>
                                            <div className="bg-primary-100 dark:bg-primary-900/30 text-primary-600 px-4 py-2 rounded-xl font-bold flex items-center gap-2">
                                                <FiClock /> RDV: {new Date(selectedReq.date_rdv).toLocaleDateString('fr-FR')} à {selectedReq.heure_rdv.slice(0, 5)}
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            {selectedReq.telephone && (
                                                <span className="bg-white dark:bg-dark-800 px-3 py-1 rounded-full text-sm font-medium border dark:border-dark-700">
                                                    📞 {selectedReq.telephone}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="p-8 md:p-12">
                                        <h4 className="text-xs font-bold text-dark-400 uppercase tracking-widest mb-4">Message</h4>
                                        <p className="text-lg text-dark-700 dark:text-dark-300 leading-relaxed whitespace-pre-wrap">
                                            {selectedReq.message}
                                        </p>
                                    </div>
                                    <div className="p-6 bg-dark-50/50 border-t dark:border-dark-800 flex justify-end gap-3">
                                        {showArchived && (
                                            <button onClick={() => handleUnarchive(selectedReq.id)} className="btn-ghost px-6 shadow-sm">Restaurer</button>
                                        )}
                                        <a 
                                            href={`mailto:${selectedReq.email}?subject=Assobis x GestionPro - Votre demande d'accompagnement`}
                                            className="btn-primary px-8 flex items-center gap-2"
                                        >
                                            <FiMail /> Contacter par email
                                        </a>
                                    </div>
                                </motion.div>
                            ) : (
                                <div className="h-full min-h-[400px] border-2 border-dashed border-dark-200 dark:border-dark-800 rounded-[2.5rem] flex flex-col items-center justify-center text-dark-400">
                                    <FiMessageSquare size={48} className="mb-4 opacity-20" />
                                    <p>Sélectionnez une demande pour voir les détails.</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
        </DashboardLayout>
    );
}
