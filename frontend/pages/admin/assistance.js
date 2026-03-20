import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import DashboardLayout from '../../components/DashboardLayout';
import toast from 'react-hot-toast';

export default function AdminAssistance() {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [reponse, setReponse] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        if (user && (user.role === 'admin' || user.type === 'admin')) {
            fetchTickets();
        }
    }, [user]);

    const fetchTickets = async () => {
        try {
            const res = await api.get('/api/support/admin');
            setTickets(res.data);
        } catch (err) {
            toast.error("Erreur chargement tickets");
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async (ticketId) => {
        setLoadingMessages(true);
        try {
            const res = await api.get(`/api/support/${ticketId}/messages`);
            setMessages(res.data);
        } catch (err) {
            toast.error("Erreur chargement conversation");
        } finally {
            setLoadingMessages(false);
        }
    };

    const handleSelectTicket = (ticket) => {
        setSelectedTicket(ticket);
        fetchMessages(ticket.id);
    };

    const handleReply = async (e) => {
        e.preventDefault();
        if (!reponse.trim()) return;
        setSending(true);
        try {
            const res = await api.post(`/api/support/${selectedTicket.id}/messages`, {
                message: reponse
            });
            setMessages([...messages, { ...res.data, sender_nom: user.nom, sender_type: 'admin' }]);
            toast.success("Réponse envoyée");
            setReponse('');
            fetchTickets(); // Mettre à jour la liste pour le statut
        } catch (err) {
            toast.error("Erreur lors de l'envoi");
        } finally {
            setSending(false);
        }
    };

    const handleUpdateStatus = async (status) => {
        try {
            await api.put(`/api/support/admin/${selectedTicket.id}`, { status });
            toast.success(`Statut mis à jour : ${status}`);
            setSelectedTicket({ ...selectedTicket, status });
            fetchTickets();
        } catch (err) {
            toast.error("Erreur mise à jour statut");
        }
    };

    if (!user || (user.type !== 'admin')) return null;

    return (
        <DashboardLayout activeTab="assistance">
            <Head><title>Gestion Assistance | Assobis Admin</title></Head>

            <div className="mb-8">
                <h1 className="text-3xl font-display font-bold text-dark-900 dark:text-white">Gestion des Assistances 🎧</h1>
                <p className="text-dark-500">Répondez aux demandes des utilisateurs.</p>
            </div>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Liste des tickets */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-dark-800 uppercase tracking-widest text-xs mb-4">Tickets ({tickets.length})</h3>
                        {loading ? (
                            <div className="p-10 text-center">Chargement...</div>
                        ) : tickets.length > 0 ? (
                            tickets.map(t => (
                                <div 
                                    key={t.id} 
                                    onClick={() => handleSelectTicket(t)}
                                    className={`bg-white p-6 rounded-3xl border transition-all cursor-pointer hover:shadow-md ${
                                        selectedTicket?.id === t.id ? 'border-primary-500 ring-4 ring-primary-50' : 'border-dark-100'
                                    }`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex gap-2">
                                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                                                t.status === 'en_attente' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                                            }`}>
                                                {t.status}
                                            </span>
                                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase bg-blue-100 text-blue-700">
                                                {t.user_type}
                                            </span>
                                        </div>
                                        <span className="text-[10px] text-dark-400 font-bold">{format(new Date(t.date_creation), 'dd/MM/yyyy HH:mm')}</span>
                                    </div>
                                    <h4 className="font-bold text-dark-900 mb-1">{t.sujet}</h4>
                                    <div className="flex items-center gap-2 text-xs text-dark-500">
                                        <FiUser size={12} /> {t.user_prenom} {t.user_nom} ({t.user_email})
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-10 text-center bg-white rounded-3xl">Aucun ticket.</div>
                        )}
                    </div>

                    {/* Zone de réponse */}
                    <div>
                        {selectedTicket ? (
                            <div className="bg-white rounded-3xl border border-dark-100 shadow-sm sticky top-28 overflow-hidden">
                                <div className="p-6 border-b border-dark-50 bg-dark-50/50 flex justify-between items-center">
                                    <div>
                                        <h3 className="text-lg font-bold text-dark-950">{selectedTicket.sujet}</h3>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-dark-500 font-medium">{selectedTicket.user_prenom} {selectedTicket.user_nom}</span>
                                            <span className="text-[10px] text-dark-400">•</span>
                                            <span className="text-xs text-primary-600 font-bold uppercase">{selectedTicket.user_type}</span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        {selectedTicket.status !== 'resolu' && (
                                            <button 
                                                onClick={() => handleUpdateStatus('resolu')}
                                                className="text-[10px] font-bold uppercase text-green-600 border border-green-200 px-3 py-1 rounded-full hover:bg-green-50"
                                            >
                                                Marquer résolu
                                            </button>
                                        )}
                                        {selectedTicket.status === 'resolu' && (
                                            <button 
                                                onClick={() => handleUpdateStatus('en_attente')}
                                                className="text-[10px] font-bold uppercase text-orange-600 border border-orange-200 px-3 py-1 rounded-full hover:bg-orange-50"
                                            >
                                                Réouvrir
                                            </button>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="p-6 space-y-6 max-h-[500px] overflow-y-auto">
                                    {loadingMessages ? (
                                        <div className="text-center py-10 text-dark-300">Chargement...</div>
                                    ) : (
                                        messages.map((msg, idx) => {
                                            const isAdmin = msg.sender_type === 'admin';
                                            return (
                                                <div key={msg.id || idx} className={`flex gap-3 ${isAdmin ? 'flex-row-reverse' : ''}`}>
                                                    <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center font-bold text-[10px] ${
                                                        isAdmin ? 'bg-primary-100 text-primary-600' : 'bg-dark-100 text-dark-600'
                                                    }`}>
                                                        {isAdmin ? <FiHelpCircle size={14} /> : <FiUser size={14} />}
                                                    </div>
                                                    <div className={`max-w-[85%] ${isAdmin ? 'text-right' : ''}`}>
                                                        <div className={`flex items-center gap-2 mb-1 ${isAdmin ? 'justify-end' : ''}`}>
                                                            <span className="font-bold text-xs text-dark-900">
                                                                {isAdmin ? 'Moi (Admin)' : msg.sender_nom}
                                                            </span>
                                                            <span className="text-[9px] text-dark-400 font-bold">
                                                                {format(new Date(msg.created_at || new Date()), 'dd/MM HH:mm')}
                                                            </span>
                                                        </div>
                                                        <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                                            isAdmin ? 'bg-primary-600 text-white rounded-tr-none text-left' : 'bg-dark-50 text-dark-800 rounded-tl-none'
                                                        }`}>
                                                            {msg.message}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                <div className="p-6 border-t border-dark-50">
                                    <form onSubmit={handleReply} className="space-y-4">
                                        <textarea
                                            required
                                            rows="3"
                                            className="input-field resize-none bg-dark-50/50 text-sm"
                                            placeholder="Tapez votre réponse ici..."
                                            value={reponse}
                                            onChange={(e) => setReponse(e.target.value)}
                                        ></textarea>
                                        <button type="submit" disabled={sending || !reponse.trim()} className="btn-primary w-full justify-center h-10 text-sm">
                                            <FiSend /> {sending ? 'Envoi...' : 'Envoyer la réponse'}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-dark-50/50 rounded-3xl p-20 border-2 border-dashed border-dark-100 text-center sticky top-28">
                                <FiMessageCircle size={48} className="mx-auto mb-4 text-dark-200" />
                                <p className="text-dark-500">Sélectionnez un ticket pour voir les détails et répondre.</p>
                            </div>
                        )}
                    </div>
                </div>
        </DashboardLayout>
    );
}
