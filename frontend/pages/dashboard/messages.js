import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSend, FiPaperclip, FiMoreVertical, FiSearch, FiUser, FiCheck, FiClock, FiPlus, FiX, FiPaperclip as FiFile, FiImage, FiMessageSquare, FiArrowLeft, FiSmile, FiChevronUp } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { messagesAPI, API_URL } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/DashboardLayout';
import AIRefine from '../../components/AIRefine';

export default function MessagesPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const { partnerId } = router.query;

    const [conversations, setConversations] = useState([]);
    const [activePartner, setActivePartner] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [attachedFile, setAttachedFile] = useState(null); // { url, name }
    const fileInputRef = useRef(null);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [isAtBottom, setIsAtBottom] = useState(true);

    // États pour la création de nouvelle conversation
    const [showUserSearch, setShowUserSearch] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);

    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);

    const scrollToBottom = (force = false) => {
        if (messagesContainerRef.current && (force || isAtBottom)) {
            messagesContainerRef.current.scrollTo({
                top: messagesContainerRef.current.scrollHeight,
                behavior: force ? "auto" : "smooth"
            });
        }
    };

    const handleScroll = () => {
        if (messagesContainerRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
            const atBottom = scrollHeight - scrollTop - clientHeight < 50;
            setIsAtBottom(atBottom);
        }
    };

    // Redirection si déjà connecté (on peut garder celle-ci si on veut)
    useEffect(() => {
        if (!authLoading && user) {
            // Optionnel: logic spécifique
        }
    }, [user, authLoading]);

    useEffect(() => {
        if (partnerId) {
            loadMessages(partnerId);
        }

        // Intervalle de rafraîchissement (toutes les 10 secondes)
        const interval = setInterval(() => {
            loadConversations();
            if (partnerId) {
                // Fetch latest messages including those already loaded
                const currentCount = messages.length || 50;
                messagesAPI.getWith(partnerId, { limit: Math.max(50, currentCount), offset: 0 }).then(res => setMessages(res.data));
            }
        }, 10000);

        return () => clearInterval(interval);
    }, [partnerId]);

    useEffect(() => {
        if (isAtBottom) {
            scrollToBottom();
        }
    }, [messages, isAtBottom]);

    const loadConversations = async () => {
        try {
            const res = await messagesAPI.getConversations();
            setConversations(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const loadMessages = async (id, currentOffset = 0) => {
        if (currentOffset === 0) setMessagesLoading(true);
        try {
            const res = await messagesAPI.getWith(id, { limit: 50, offset: currentOffset });
            if (currentOffset === 0) {
                setMessages(res.data);
                setOffset(0);
                setHasMore(res.data.length === 50);
                setTimeout(() => scrollToBottom(true), 100);
            } else {
                setMessages(prev => [...res.data, ...prev]);
                setHasMore(res.data.length === 50);
            }

            // Trouver les infos du partenaire dans la liste des conversations
            let partner = conversations.find(c => c.partner_id === parseInt(id));

            if (!partner) {
                try {
                    const userRes = await api.get(`/api/users/${id}`);
                    partner = {
                        partner_id: userRes.data.id,
                        partner_nom: userRes.data.nom,
                        partner_avatar: userRes.data.avatar_url,
                        partner_type: userRes.data.type
                    };
                } catch (err) {
                    console.error("Erreur lors de la récupération des infos partenaire", err);
                }
            }

            if (partner) setActivePartner(partner);
            setMessagesLoading(false);
            loadConversations();
        } catch (err) {
            setMessagesLoading(false);
        }
    };

    const loadMoreMessages = async () => {
        if (!hasMore || messagesLoading) return;
        const newOffset = offset + 50;
        setOffset(newOffset);
        
        const scrollContainer = messagesContainerRef.current;
        const oldScrollHeight = scrollContainer ? scrollContainer.scrollHeight : 0;
        
        await loadMessages(partnerId, newOffset);
        
        setTimeout(() => {
            if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight - oldScrollHeight;
            }
        }, 0);
    };

    const getFullUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        const cleanUrl = url.startsWith('/') ? url.substring(1) : url;
        const baseUrl = API_URL.endsWith('/') ? API_URL : `${API_URL}/`;
        return `${baseUrl}${cleanUrl}`;
    };

    const handleSendMessage = async (e) => {
        if (e) e.preventDefault();
        if (!newMessage.trim() && !attachedFile) return;
        if (!partnerId) return;

        const content = newMessage;
        const pjUrl = attachedFile?.url || null;
        setNewMessage('');
        setAttachedFile(null);

        try {
            const res = await messagesAPI.send({
                receiver_id: parseInt(partnerId),
                contenu: content || (pjUrl ? "Pièce jointe" : ""),
                pj_url: pjUrl
            });
            setMessages([...messages, {
                ...res.data,
                sender_nom: user.nom,
                sender_avatar: user.avatar_url
            }]);
            // Recharger les conversations pour mettre à jour le dernier message
            loadConversations();
        } catch (err) {
            console.error(err);
            toast.error("Erreur lors de l'envoi du message");
        }
    };

    const handleFileClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Limite 10Mo
        if (file.size > 10 * 1024 * 1024) {
            toast.error("Le fichier est trop volumineux (max 10Mo)");
            return;
        }

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await messagesAPI.upload(formData);
            setAttachedFile({
                url: res.data.pjUrl,
                name: file.name
            });
            toast.success("Fichier prêt à être envoyé");
        } catch (err) {
            console.error(err);
            toast.error("Erreur lors de l'upload du fichier");
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const searchUsers = async (query) => {
        if (!query.trim()) {
            setSearchResults([]);
            return;
        }
        setSearching(true);
        try {
            const res = await api.get(`/api/users?search=${query}`);
            // Filtrer soi-même (res.data est un objet { users, total, ... })
            setSearchResults(res.data.users.filter(u => u.id !== user.id));
            setSearching(false);
        } catch (err) {
            console.error(err);
            setSearching(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (searchQuery) searchUsers(searchQuery);
        }, 300);
        return () => clearTimeout(timeout);
    }, [searchQuery]);

    if (authLoading || !user) return null;

    return (
        <DashboardLayout activeTab="messages">
            <Head><title>Messagerie | Assobis</title></Head>

            <div className="flex flex-col h-[calc(100vh-200px)] lg:h-[700px] overflow-hidden bg-white border border-dark-100 rounded-3xl shadow-sm">
                <div className="flex-1 flex overflow-hidden">

                    {/* Liste des conversations */}
                    <div className={`w-full md:w-80 lg:w-[320px] border-r border-dark-100 flex flex-col overflow-hidden transition-all ${partnerId ? 'hidden md:flex' : 'flex'}`}>
                        <div className="p-4 border-b border-dark-100 bg-white sticky top-0 z-10">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold text-dark-900">Messages</h2>
                                <button
                                    onClick={() => setShowUserSearch(true)}
                                    className="p-2 bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
                                    title="Nouveau message"
                                >
                                    <FiPlus size={20} />
                                </button>
                            </div>
                            <div className="relative">
                                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                                <input
                                    type="text"
                                    placeholder="Rechercher..."
                                    className="input-field pl-10 py-2 text-sm bg-dark-50 border-none"
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto no-scrollbar">
                            {loading ? (
                                <div className="p-4 space-y-4">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="animate-pulse flex items-center gap-3">
                                            <div className="w-12 h-12 bg-dark-100 rounded-full" />
                                            <div className="flex-1">
                                                <div className="h-4 bg-dark-100 rounded w-1/3 mb-2" />
                                                <div className="h-3 bg-dark-100 rounded w-2/3" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : conversations.length === 0 ? (
                                <div className="text-center py-12 px-4">
                                    <FiMessageSquare size={48} className="mx-auto mb-4 text-dark-200" />
                                    <p className="text-dark-500 text-sm">Aucune conversation.</p>
                                </div>
                            ) : (
                                conversations.map(conv => (
                                    <button
                                        key={conv.partner_id}
                                        onClick={() => router.push(`/dashboard/messages?partnerId=${conv.partner_id}`, undefined, { shallow: true })}
                                        className={`w-full flex items-center gap-4 p-4 hover:bg-dark-50 transition-colors border-b border-dark-50 text-left ${parseInt(partnerId) === conv.partner_id ? 'bg-primary-50 border-l-4 border-l-primary-500' : ''}`}
                                    >
                                        <div className="relative">
                                            {conv.partner_avatar ? (
                                                <img src={conv.partner_avatar} alt={conv.partner_nom} className="w-12 h-12 rounded-full object-cover" />
                                            ) : (
                                                <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                                                    {conv.partner_nom?.charAt(0)}
                                                </div>
                                            )}
                                            {conv.non_lus > 0 && (
                                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                                                    {conv.non_lus}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-1">
                                                <h4 className="font-bold text-dark-900 truncate text-sm">{conv.partner_nom}</h4>
                                                <span className="text-[9px] text-dark-400 font-bold uppercase">{formatDistanceToNow(new Date(conv.date_envoi), { addSuffix: false, locale: fr })}</span>
                                            </div>
                                            <p className="text-xs text-dark-500 truncate">{conv.contenu}</p>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Fenêtre de chat */}
                    <div className={`flex-1 flex flex-col bg-white overflow-hidden transition-all ${partnerId ? 'flex' : 'hidden md:flex'}`}>
                        {partnerId ? (
                            <>
                                {/* Header Chat */}
                                <div className="p-4 border-b border-dark-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
                                    <div className="flex items-center gap-3">
                                        <button onClick={() => router.push('/dashboard/messages')} className="md:hidden p-2 -ml-2 text-dark-500">
                                            <FiArrowLeft size={20} />
                                        </button>
                                        <div className="w-10 h-10 rounded-full bg-dark-100 overflow-hidden">
                                            {activePartner?.partner_avatar ? (
                                                <img src={activePartner.partner_avatar} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-primary-50 text-primary-600 font-bold">
                                                    {activePartner?.partner_nom?.charAt(0) || '?'}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-dark-900 leading-tight text-sm">{activePartner?.partner_nom || 'Chargement...'}</h3>
                                            <p className="text-[10px] text-green-500 font-bold uppercase tracking-wider">En ligne</p>
                                        </div>
                                    </div>
                                    <button className="p-2 text-dark-400 hover:text-dark-900 transition-colors">
                                        <FiMoreVertical size={20} />
                                    </button>
                                </div>

                                <div
                                    ref={messagesContainerRef}
                                    onScroll={handleScroll}
                                    className="flex-1 overflow-y-auto p-6 space-y-4 bg-dark-50/20 no-scrollbar"
                                >
                                    {messagesLoading ? (
                                        <div className="flex justify-center py-10">
                                            <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
                                        </div>
                                    ) : (
                                        <>
                                            {messages.length >= 10 && (
                                                <div className="flex justify-center mb-6">
                                                    <button 
                                                        onClick={loadMoreMessages}
                                                        disabled={!hasMore}
                                                        className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-dark-800 border border-dark-100 dark:border-dark-700 rounded-full text-xs font-bold text-primary-600 hover:bg-primary-50 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <FiChevronUp size={14} />
                                                        {hasMore ? "Charger les messages précédents" : "Début de la conversation"}
                                                    </button>
                                                </div>
                                            )}
                                            {messages.map((msg, i) => {
                                            const isMe = msg.sender_id === user.id;
                                            return (
                                                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl shadow-sm ${isMe
                                                        ? 'bg-primary-600 text-white rounded-tr-none'
                                                        : 'bg-white text-dark-900 rounded-tl-none border border-dark-50'
                                                        }`}>
                                                        <p className="text-sm leading-relaxed">{msg.contenu}</p>
                                                        {msg.pj_url && (
                                                            <div className="mt-2">
                                                                {msg.pj_url.match(/\.(jpeg|jpg|png|gif|webp)$/i) ? (
                                                                    <a href={getFullUrl(msg.pj_url)} target="_blank" rel="noopener noreferrer">
                                                                        <img src={getFullUrl(msg.pj_url)} alt="Pièce jointe" className="max-w-full rounded-lg border border-white/20 shadow-sm hover:opacity-90 transition-opacity" />
                                                                    </a>
                                                                ) : (
                                                                    <a 
                                                                        href={getFullUrl(msg.pj_url)} 
                                                                        target="_blank" 
                                                                        rel="noopener noreferrer"
                                                                        className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium border ${isMe ? 'bg-white/10 border-white/20 text-white' : 'bg-dark-50 border-dark-100 text-dark-700'} hover:opacity-80 transition-opacity`}
                                                                    >
                                                                        <FiPaperclip />
                                                                        <span className="truncate">{msg.pj_url.split('-').pop() || "Document joint"}</span>
                                                                    </a>
                                                                )}
                                                            </div>
                                                        )}
                                                        <p className={`text-[9px] mt-2 font-bold uppercase opacity-60 flex items-center gap-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                            {formatDistanceToNow(new Date(msg.date_envoi), { addSuffix: true, locale: fr })}
                                                            {isMe && msg.lu && <span className="text-[8px]">●</span>}
                                                        </p>
                                                    </div>
                                                </div>
                                                );
                                            })}
                                        </>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Zone de saisie */}
                                <div className="p-4 bg-white border-t border-dark-100">
                                    <form onSubmit={handleSendMessage} className="flex flex-col gap-2 bg-dark-50 rounded-2xl p-2 pr-3">
                                        {attachedFile && (
                                            <div className="flex items-center justify-between bg-white mx-1 mt-1 p-2 rounded-xl border border-dark-100 shadow-sm">
                                                <div className="flex items-center gap-2 text-xs font-medium text-dark-700">
                                                    {attachedFile.name.match(/\.(jpeg|jpg|png|gif|webp)$/i) ? <FiImage className="text-primary-600" /> : <FiFile className="text-primary-600" />}
                                                    <span className="truncate max-w-[200px]">{attachedFile.name}</span>
                                                </div>
                                                <button 
                                                    type="button" 
                                                    onClick={() => setAttachedFile(null)}
                                                    className="p-1 text-dark-400 hover:text-red-500 transition-colors"
                                                >
                                                    <FiX size={14} />
                                                </button>
                                            </div>
                                        )}
                                        <div className="flex items-end gap-2">
                                            <input 
                                                type="file" 
                                                ref={fileInputRef} 
                                                onChange={handleFileChange} 
                                                className="hidden" 
                                            />
                                            <button 
                                                type="button" 
                                                onClick={handleFileClick}
                                                disabled={uploading}
                                                className="p-2 text-dark-400 hover:text-primary-600 transition-colors disabled:opacity-50"
                                            >
                                                {uploading ? (
                                                    <div className="w-5 h-5 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
                                                ) : (
                                                    <FiPaperclip size={18} />
                                                )}
                                            </button>
                                            <div className="flex-1 flex flex-col">
                                                <div className="flex justify-end mb-1">
                                                    <AIRefine 
                                                        value={newMessage} 
                                                        onRefine={(v) => setNewMessage(v)} 
                                                        context={`Message envoyé à ${activePartner?.partner_nom}. C'est une conversation professionnelle sur AssoBis.`}
                                                        label="IA"
                                                    />
                                                </div>
                                                <textarea
                                                    value={newMessage}
                                                    onChange={(e) => setNewMessage(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' && !e.shiftKey) {
                                                            e.preventDefault();
                                                            handleSendMessage(e);
                                                        }
                                                    }}
                                                    placeholder="Écrivez votre message..."
                                                    className="w-full bg-transparent border-none focus:ring-0 text-sm py-2 px-2 resize-none max-h-32 min-h-[40px]"
                                                    rows="1"
                                                />
                                            </div>
                                            <button
                                                type="submit"
                                                disabled={!newMessage.trim() && !attachedFile}
                                                className={`p-2 rounded-xl transition-all duration-200 ${(newMessage.trim() || attachedFile) ? 'bg-primary-600 text-white shadow-lg-primary scale-110' : 'bg-dark-100 text-dark-400'}`}
                                            >
                                                <FiSend size={18} />
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-dark-400 bg-white">
                                <div className="w-24 h-24 rounded-full bg-dark-50 flex items-center justify-center mb-6">
                                    <FiMessageSquare size={48} className="text-dark-200" />
                                </div>
                                <h3 className="text-xl font-bold text-dark-900 mb-2">Vos messages</h3>
                                <p className="max-w-xs text-sm">Sélectionnez une conversation pour commencer à échanger avec la communauté.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal de recherche d'utilisateur */}
            {showUserSearch && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-dark-900/50 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[80vh]"
                    >
                        <div className="p-4 border-b border-dark-100 flex justify-between items-center">
                            <h3 className="font-bold text-dark-900">Nouveau message</h3>
                            <button onClick={() => setShowUserSearch(false)} className="p-2 text-dark-400 hover:text-dark-900">
                                <FiX size={20} />
                            </button>
                        </div>
                        <div className="p-4">
                            <div className="relative">
                                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                                <input
                                    type="text"
                                    autoFocus
                                    placeholder="Rechercher un utilisateur (nom, email...)"
                                    className="input-field pl-10 bg-dark-50 border-none"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-2 min-h-[300px]">
                            {searching ? (
                                <div className="flex justify-center py-10">
                                    <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
                                </div>
                            ) : searchResults.length === 0 ? (
                                searchQuery && (
                                    <div className="text-center py-10 text-dark-400">
                                        Aucun utilisateur trouvé pour "{searchQuery}"
                                    </div>
                                )
                            ) : (
                                searchResults.map(u => (
                                    <button
                                        key={u.id}
                                        onClick={() => {
                                            router.push(`/dashboard/messages?partnerId=${u.id}`);
                                            setShowUserSearch(false);
                                            setSearchQuery('');
                                        }}
                                        className="w-full flex items-center gap-4 p-3 hover:bg-dark-50 rounded-xl transition-colors text-left"
                                    >
                                        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold shrink-0">
                                            {u.avatar_url ? (
                                                <img src={u.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                                            ) : u.nom?.charAt(0)}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-dark-900 text-sm">{u.nom}</h4>
                                            <p className="text-xs text-dark-500">{u.type}</p>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </DashboardLayout>
    );
}
