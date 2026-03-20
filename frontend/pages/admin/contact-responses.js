import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiUser, FiClock, FiMessageSquare, FiChevronRight, FiCheck, FiFilter, FiTrash2, FiExternalLink, FiBarChart2, FiPhone, FiArrowRight, FiChevronLeft } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminContactResponses() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [messages, setMessages] = useState([]);
    const [stats, setStats] = useState({ total: 0, unread: 0 });
    const [loading, setLoading] = useState(true);
    const [selectedMsg, setSelectedMsg] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [showArchived, setShowArchived] = useState(false);

    useEffect(() => {
        if (!authLoading && (!user || user.type !== 'admin')) {
            toast.error('Accès non autorisé');
            router.push('/');
        } else if (user && user.type === 'admin') {
            fetchMessages();
        }
    }, [user, authLoading, router, page, showArchived]);

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/api/contact/admin/messages?page=${page}&archived=${showArchived}`);
            setMessages(res.data.messages);
            setStats({ total: res.data.total, unread: res.data.unread });
            setTotalPages(res.data.pages);
        } catch (err) {
            toast.error('Erreur lors du chargement des messages');
        } finally {
            setLoading(false);
        }
    };

    const markAsReadAndArchive = async (id) => {
        try {
            await api.patch(`/api/contact/admin/messages/${id}/read`);
            if (!showArchived) {
                setMessages(messages.filter(m => m.id !== id));
            }
            setStats(prev => ({ ...prev, unread: Math.max(0, prev.unread - 1) }));
            toast.success('Message archivé');
        } catch (err) {
            toast.error('Erreur lors de l\'archivage');
        }
    };

    const handleUnarchive = async (id) => {
        try {
            await api.patch(`/api/contact/admin/messages/${id}/unarchive`);
            setMessages(messages.filter(m => m.id !== id));
            toast.success('Message désarchivé');
        } catch (err) {
            toast.error('Erreur');
        }
    };

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleString('fr-BE', {
            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
        });
    };

    if (authLoading || !user || user.type !== 'admin') return null;

    return (
        <DashboardLayout activeTab="contact">
            <Head>
                <title>Admin - Réponses Contact | Assobis</title>
            </Head>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-3xl font-display font-bold text-dark-950 dark:text-white mb-2">Gestion des contacts</h1>
                    <p className="text-dark-500">Consultez et gérez les messages reçus via le formulaire de contact.</p>
                </div>
                    
                    <div className="flex gap-4">
                        <div className="bg-white dark:bg-dark-900 p-4 rounded-2xl border border-dark-100 dark:border-dark-800 flex items-center gap-4 shadow-sm">
                            <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center">
                                <FiBarChart2 size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-dark-400 font-bold uppercase tracking-wider">Total reçus</p>
                                <p className="text-xl font-bold text-dark-900 dark:text-white">{stats.total}</p>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-900 p-4 rounded-2xl border border-dark-100 dark:border-dark-800 flex items-center gap-4 shadow-sm">
                            <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/10 text-orange-600 flex items-center justify-center">
                                <FiMail size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-dark-400 font-bold uppercase tracking-wider">Non lus</p>
                                <p className="text-xl font-bold text-dark-900 dark:text-white">{stats.unread}</p>
                            </div>
                        </div>
                </div>
            </div>

            <div className="flex border-b border-dark-100 dark:border-dark-800 mb-8">
                    <button 
                        onClick={() => { setShowArchived(false); setPage(1); setSelectedMsg(null); }}
                        className={`px-8 py-4 font-bold transition-all border-b-2 ${!showArchived ? 'border-primary-600 text-primary-600' : 'border-transparent text-dark-400'}`}
                    >
                        Messages Actifs
                    </button>
                    <button 
                        onClick={() => { setShowArchived(true); setPage(1); setSelectedMsg(null); }}
                        className={`px-8 py-4 font-bold transition-all border-b-2 ${showArchived ? 'border-primary-600 text-primary-600' : 'border-transparent text-dark-400'}`}
                    >
                        Archives
                    </button>
                </div>

                <div className="grid lg:grid-cols-12 gap-8">
                    {/* Liste des messages */}
                    <div className="lg:col-span-5 space-y-4">
                        {loading ? (
                            [1, 2, 3].map(i => (
                                <div key={i} className="h-24 bg-dark-200 dark:bg-dark-800 animate-pulse rounded-2xl"></div>
                            ))
                        ) : messages.length === 0 ? (
                            <div className="bg-white dark:bg-dark-900 p-12 rounded-3xl border border-dark-100 dark:border-dark-800 text-center">
                                <FiMessageSquare size={40} className="mx-auto text-dark-300 mb-4" />
                                <p className="text-dark-500">Aucun message {showArchived ? 'dans les archives' : 'pour le moment'}.</p>
                            </div>
                        ) : (
                            <>
                                {messages.map((msg) => (
                                    <motion.div
                                        key={msg.id}
                                        layoutId={`msg-${msg.id}`}
                                        onClick={() => {
                                            setSelectedMsg(msg);
                                            if (!msg.is_read && !showArchived) markAsReadAndArchive(msg.id);
                                        }}
                                        className={`p-5 rounded-2xl border cursor-pointer transition-all duration-300 relative group ${
                                            selectedMsg?.id === msg.id 
                                                ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-800 ring-2 ring-primary-500/10' 
                                                : 'bg-white dark:bg-dark-900 border-dark-100 dark:border-dark-800 hover:border-primary-300'
                                        }`}
                                    >
                                        {!msg.is_read && !msg.is_archived && (
                                            <div className="absolute top-4 right-4 w-2 h-2 bg-primary-600 rounded-full"></div>
                                        )}
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-full bg-dark-100 dark:bg-dark-800 flex items-center justify-center shrink-0 text-dark-600">
                                                <FiUser />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start mb-1">
                                                    <h3 className="font-bold text-dark-900 dark:text-white truncate">
                                                        {msg.prenom} {msg.nom}
                                                    </h3>
                                                    <span className="text-[10px] text-dark-400 font-medium uppercase font-display border border-dark-100 dark:border-dark-800 px-2 py-0.5 rounded-full">
                                                        {formatDate(msg.created_at)}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-primary-600 font-bold mb-2 uppercase tracking-tight">
                                                    {msg.sujet === 'autre' ? msg.sujet_precision : msg.sujet}
                                                </p>
                                                <p className="text-sm text-dark-500 line-clamp-2 leading-relaxed">
                                                    {msg.message}
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}

                                {/* Pagination UI */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center gap-2 mt-8 pt-4">
                                        <button 
                                            disabled={page === 1}
                                            onClick={() => setPage(p => Math.max(1, p - 1))}
                                            className="w-10 h-10 rounded-xl border border-dark-100 dark:border-dark-800 flex items-center justify-center disabled:opacity-30 hover:bg-dark-50"
                                        >
                                            ←
                                        </button>
                                        <span className="text-sm font-bold text-dark-600">Page {page} sur {totalPages}</span>
                                        <button 
                                            disabled={page === totalPages}
                                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                            className="w-10 h-10 rounded-xl border border-dark-100 dark:border-dark-800 flex items-center justify-center disabled:opacity-30 hover:bg-dark-50"
                                        >
                                            →
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Détail du message sélectionné */}
                    <div className="lg:col-span-7 sticky top-32">
                        <AnimatePresence mode="wait">
                            {selectedMsg ? (
                                <motion.div
                                    key={selectedMsg.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 shadow-2xl overflow-hidden flex flex-col"
                                >
                                    {/* Header Détail */}
                                    <div className="p-8 border-b border-dark-100 dark:border-dark-800 bg-dark-50/50 dark:bg-dark-950/30">
                                        <div className="flex justify-between items-start gap-4 mb-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-600 to-accent-500 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                                                    {selectedMsg.prenom[0]}{selectedMsg.nom[0]}
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-display font-bold text-dark-950 dark:text-white">
                                                        {selectedMsg.prenom} {selectedMsg.nom}
                                                    </h2>
                                                    <p className="text-dark-500 flex items-center gap-2">
                                                        <FiMail /> {selectedMsg.email}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 text-dark-400 text-sm font-medium">
                                                <FiClock /> {formatDate(selectedMsg.created_at)}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-3">
                                            {selectedMsg.date_rdv && (
                                                <span className="px-4 py-1.5 bg-primary-50 dark:bg-primary-900/30 border border-primary-100 dark:border-primary-800 rounded-full text-sm font-bold text-primary-700 dark:text-primary-300 shadow-sm flex items-center gap-2">
                                                    <FiClock className="text-primary-600" /> RDV: {new Date(selectedMsg.date_rdv).toLocaleDateString('fr-FR')} {selectedMsg.heure_rdv ? `à ${selectedMsg.heure_rdv}` : ''}
                                                </span>
                                            )}
                                            {selectedMsg.telephone && (
                                                <span className="px-4 py-1.5 bg-white dark:bg-dark-800 border border-dark-100 dark:border-dark-700 rounded-full text-sm font-bold text-dark-700 dark:text-dark-300 shadow-sm flex items-center gap-2">
                                                    <FiPhone /> {selectedMsg.telephone}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Corps du message */}
                                    <div className="p-8 md:p-12 flex-1 bg-white dark:bg-dark-900 min-h-[300px]">
                                        <div className="flex items-start gap-4 mb-6 opacity-50">
                                            <FiMessageSquare size={20} className="mt-1" />
                                            <h4 className="font-bold text-sm uppercase tracking-widest">Message reçu</h4>
                                        </div>
                                        <p className="text-lg text-dark-700 dark:text-dark-300 leading-relaxed whitespace-pre-wrap">
                                            {selectedMsg.message}
                                        </p>
                                    </div>

                                    {/* Action Footer */}
                                    <div className="p-6 border-t border-dark-100 dark:border-dark-800 bg-dark-50/30 dark:bg-dark-950/30 flex justify-end gap-3">
                                        {showArchived && (
                                            <button 
                                                onClick={() => handleUnarchive(selectedMsg.id)}
                                                className="btn-ghost border-2 border-dark-100 dark:border-dark-800 h-12 px-6"
                                            >
                                                Restaurer
                                            </button>
                                        )}
                                        <a 
                                            href={`mailto:${selectedMsg.email}?subject=Re: ${selectedMsg.sujet}`}
                                            className="btn-primary flex items-center gap-2 h-12 px-6"
                                        >
                                            Répondre par email <FiArrowRight />
                                        </a>
                                    </div>
                                </motion.div>
                            ) : (
                                <div className="h-full min-h-[500px] border-2 border-dashed border-dark-200 dark:border-dark-800 rounded-[2.5rem] flex flex-col items-center justify-center text-dark-400 p-12 text-center">
                                    <div className="w-20 h-20 bg-dark-100 dark:bg-dark-800 rounded-full flex items-center justify-center mb-6">
                                        <FiMail size={40} />
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">Sélectionnez un message</h3>
                                    <p className="max-w-xs">Cliquez sur un message dans la liste pour afficher son contenu complet et y répondre.</p>
                                </div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
        </DashboardLayout>
    );
}
