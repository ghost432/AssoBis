import { useState, useEffect } from 'react';
import Head from 'next/head';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { FiSend, FiMessageCircle, FiClock, FiCheckCircle, FiHelpCircle, FiArrowLeft, FiUser, FiPlus } from 'react-icons/fi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Assistance() {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sujet, setSujet] = useState('');
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);
    
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [reply, setReply] = useState('');
    const [showNewForm, setShowNewForm] = useState(false);

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            const res = await api.get('/api/support/me');
            setTickets(res.data);
        } catch (err) {
            console.error(err);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSending(true);
        try {
            await api.post('/api/support', { sujet, message });
            toast.success('Votre demande a bien été envoyée.');
            setSujet('');
            setMessage('');
            fetchTickets();
            setShowNewForm(false);
        } catch (err) {
            toast.error("Erreur lors de l'envoi.");
        } finally {
            setSending(false);
        }
    };

    const handleReply = async (e) => {
        e.preventDefault();
        if (!reply.trim()) return;
        setSending(true);
        try {
            const res = await api.post(`/api/support/${selectedTicket.id}/messages`, { message: reply });
            setMessages([...messages, { ...res.data, sender_nom: user.nom, sender_avatar: user.avatar_url }]);
            setReply('');
            toast.success("Message envoyé");
            // Mettre à jour le statut dans la liste locale
            setTickets(tickets.map(t => t.id === selectedTicket.id ? { ...t, status: 'en_attente' } : t));
        } catch (err) {
            toast.error("Erreur envoi message");
        } finally {
            setSending(false);
        }
    };

    return (
        <DashboardLayout activeTab="assistance">
            <Head><title>Assistances | Assobis</title></Head>

            <div className="max-w-4xl mx-auto">
                {!selectedTicket ? (
                    <>
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
                            <div>
                                <h1 className="text-3xl font-display font-bold text-dark-900 mb-2">Historique de vos demandes 🛠️</h1>
                                <p className="text-dark-500">Consultez et suivez vos échanges avec notre équipe.</p>
                            </div>
                            {!showNewForm && (
                                <button 
                                    onClick={() => setShowNewForm(true)} 
                                    className="btn-primary shrink-0"
                                >
                                    <FiPlus /> Nouvelle demande
                                </button>
                            )}
                        </div>

                        {showNewForm ? (
                            <div className="mb-12 animate-in fade-in slide-in-from-top-4 duration-500">
                                <div className="flex items-center justify-between mb-6">
                                    <button 
                                        onClick={() => setShowNewForm(false)}
                                        className="flex items-center gap-2 text-dark-500 hover:text-primary-600 font-bold transition-colors"
                                    >
                                        <FiArrowLeft /> Annuler
                                    </button>
                                </div>
                                <div className="grid md:grid-cols-3 gap-8">
                                    {/* Formulaire */}
                                    <div className="md:col-span-2">
                                        <div className="bg-white rounded-3xl p-8 border border-dark-100 shadow-sm ring-2 ring-primary-500/10">
                                            <h3 className="text-lg font-bold text-dark-900 mb-6 flex items-center gap-2">
                                                <FiMessageCircle className="text-primary-500" /> Nouvelle demande
                                            </h3>
                                            <form onSubmit={handleSubmit} className="space-y-6">
                                                <div>
                                                    <label className="block text-sm font-bold text-dark-700 mb-2 uppercase tracking-wider">Sujet</label>
                                                    <input
                                                        type="text"
                                                        required
                                                        className="input-field"
                                                        placeholder="Ex: Problème d'affichage sur mon profil"
                                                        value={sujet}
                                                        onChange={(e) => setSujet(e.target.value)}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-bold text-dark-700 mb-2 uppercase tracking-wider">Message détaillé</label>
                                                    <textarea
                                                        required
                                                        rows="6"
                                                        className="input-field resize-none"
                                                        placeholder="Décrivez votre demande avec le plus de détails possible..."
                                                        value={message}
                                                        onChange={(e) => setMessage(e.target.value)}
                                                    />
                                                </div>
                                                <button type="submit" disabled={sending} className="btn-primary w-full justify-center">
                                                    <FiSend /> {sending ? 'Envoi en cours...' : 'Envoyer ma demande'}
                                                </button>
                                            </form>
                                        </div>
                                    </div>

                                    {/* FAQ Rapide */}
                                    <div className="md:col-span-1">
                                        <div className="bg-primary-50 rounded-3xl p-6 border border-primary-100">
                                            <h3 className="font-bold text-primary-900 mb-4 flex items-center gap-2">
                                                <FiHelpCircle /> Aide rapide
                                            </h3>
                                            <p className="text-xs text-primary-700 mb-4">Ces ressources pourraient vous aider immédiatement :</p>
                                            <ul className="space-y-4 text-sm text-primary-800">
                                                <li className="font-medium hover:underline cursor-pointer">Comment modifier mon email ?</li>
                                                <li className="font-medium hover:underline cursor-pointer">Pourquoi mon projet est-il en attente ?</li>
                                                <li className="font-medium hover:underline cursor-pointer">Comment contacter un associé ?</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {loading ? (
                                    <div className="space-y-4">
                                        {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white rounded-3xl animate-pulse border border-dark-100 shadow-sm"></div>)}
                                    </div>
                                ) : tickets.length > 0 ? (
                                    <div className="grid gap-4">
                                        {tickets.map(ticket => (
                                            <div 
                                                key={ticket.id} 
                                                onClick={() => handleSelectTicket(ticket)}
                                                className="bg-white rounded-3xl p-6 border border-dark-100 shadow-sm hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group flex flex-col md:flex-row md:items-center justify-between gap-4"
                                            >
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                                            ticket.status === 'resolu' ? 'bg-green-100 text-green-700' : 
                                                            ticket.status === 'en_attente' ? 'bg-orange-100 text-orange-700' : 
                                                            'bg-blue-100 text-blue-700'
                                                        }`}>
                                                            {ticket.status === 'en_attente' ? 'En attente' : ticket.status}
                                                        </span>
                                                        <span className="text-[10px] font-bold text-dark-400 uppercase">
                                                            {format(new Date(ticket.date_creation), 'dd MMM yyyy', { locale: fr })}
                                                        </span>
                                                    </div>
                                                    <h4 className="font-bold text-dark-950 text-lg group-hover:text-primary-600 transition-colors truncate">{ticket.sujet}</h4>
                                                    <p className="text-dark-600 text-sm line-clamp-1 italic mt-1">"{ticket.message}"</p>
                                                </div>
                                                <div className="flex items-center gap-2 text-primary-500 font-bold text-sm shrink-0 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                                    Voir la conversation <FiArrowLeft className="rotate-180" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-dark-200">
                                        <div className="w-16 h-16 bg-dark-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <FiMessageCircle className="text-dark-300 text-2xl" />
                                        </div>
                                        <p className="text-dark-500 font-medium mb-6">Vous n'avez pas encore envoyé de demande d'assistance.</p>
                                        <button 
                                            onClick={() => setShowNewForm(true)}
                                            className="btn-primary px-8 mx-auto"
                                        >
                                            <FiPlus /> Créer ma première demande
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                ) : (
                    /* Vue Conversation */
                    <div className="pb-20">
                        <button 
                            onClick={() => setSelectedTicket(null)}
                            className="flex items-center gap-2 text-dark-500 hover:text-primary-600 font-bold mb-8 transition-colors"
                        >
                            <FiArrowLeft /> Retour à mes demandes
                        </button>

                        <div className="bg-white rounded-3xl border border-dark-100 shadow-sm overflow-hidden">
                            <div className="p-8 border-b border-dark-50 bg-dark-50/30">
                                <div className="flex justify-between items-start">
                                    <h2 className="text-2xl font-bold text-dark-900">{selectedTicket.sujet}</h2>
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                        selectedTicket.status === 'resolu' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                                    }`}>
                                        {selectedTicket.status === 'en_attente' ? 'En attente' : selectedTicket.status}
                                    </span>
                                </div>
                            </div>

                            <div className="p-8 space-y-8 min-h-[400px]">
                                {loadingMessages ? (
                                    <div className="flex justify-center p-20 text-dark-300 animate-pulse">Chargement de la conversation...</div>
                                ) : (
                                    messages.map((msg, idx) => {
                                        const isMe = msg.sender_id === user.id;
                                        return (
                                            <div key={msg.id || idx} className={`flex gap-4 ${isMe ? 'flex-row-reverse' : ''}`}>
                                                <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-bold text-xs ${
                                                    isMe ? 'bg-primary-100 text-primary-600' : 'bg-dark-100 text-dark-600'
                                                }`}>
                                                    {msg.sender_type === 'admin' ? <FiHelpCircle size={20} /> : <FiUser size={18} />}
                                                </div>
                                                <div className={`max-w-[80%] ${isMe ? 'text-right' : ''}`}>
                                                    <div className={`flex items-center gap-2 mb-1 ${isMe ? 'justify-end' : ''}`}>
                                                        <span className="font-bold text-sm text-dark-900">
                                                            {msg.sender_type === 'admin' ? 'Support Assobis' : 'Moi'}
                                                        </span>
                                                        <span className="text-[10px] text-dark-400 font-bold uppercase">
                                                            {format(new Date(msg.created_at || new Date()), 'dd/MM HH:mm')}
                                                        </span>
                                                    </div>
                                                    <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                                                        isMe ? 'bg-primary-600 text-white rounded-tr-none' : 'bg-dark-50 text-dark-800 rounded-tl-none'
                                                    }`}>
                                                        {msg.message}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            <div className="p-8 border-t border-dark-50 bg-dark-50/10">
                                <form onSubmit={handleReply} className="flex gap-4">
                                    <textarea 
                                        rows="2"
                                        className="input-field resize-none bg-white"
                                        placeholder="Votre réponse..."
                                        value={reply}
                                        onChange={(e) => setReply(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleReply(e);
                                            }
                                        }}
                                    />
                                    <button 
                                        type="submit" 
                                        disabled={sending || !reply.trim()}
                                        className="btn-primary self-end h-12 w-12 !p-0 justify-center shrink-0"
                                    >
                                        <FiSend />
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
