import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import {
    FiBell, FiCheckCircle, FiMessageSquare,
    FiFolderPlus, FiInfo, FiTrash2, FiClock
} from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { messagesAPI } from '../lib/api';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function NotificationsPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) router.push('/login');
        if (user) loadNotifications();
    }, [user, authLoading]);

    const loadNotifications = async () => {
        try {
            const res = await messagesAPI.getNotifications();
            setNotifications(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await messagesAPI.markRead(id);
            setNotifications(notifications.map(n => n.id === id ? { ...n, lue: true } : n));
        } catch (err) {
            console.error(err);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'nouveau_message': return <FiMessageSquare className="text-blue-500" />;
            case 'proposition': return <FiFolderPlus className="text-primary-500" />;
            case 'systeme': return <FiInfo className="text-dark-500" />;
            default: return <FiBell className="text-primary-500" />;
        }
    };

    if (authLoading || !user) return null;

    return (
        <div className="min-h-screen bg-dark-50 flex flex-col">
            <Head><title>Notifications | Assobis</title></Head>
            <Header />

            <main className="flex-1 container-app py-10 mt-20">
                <div className="max-w-5xl mx-auto">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-dark-900">Notifications</h1>
                            <p className="text-dark-500 mt-1">Gérez vos alertes et interactions.</p>
                        </div>
                        <button className="text-sm font-semibold text-primary-600 hover:underline">
                            Tout marquer comme lu
                        </button>
                    </div>

                    <div className="card border-none bg-white p-2">
                        {loading ? (
                            <div className="p-8 space-y-6">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="animate-pulse flex items-start gap-4">
                                        <div className="w-10 h-10 bg-dark-100 rounded-full shrink-0" />
                                        <div className="flex-1">
                                            <div className="h-4 bg-dark-100 rounded w-1/4 mb-2" />
                                            <div className="h-3 bg-dark-100 rounded w-3/4" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="w-20 h-20 bg-dark-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <FiBell size={32} className="text-dark-200" />
                                </div>
                                <h3 className="text-xl font-bold text-dark-900 mb-2">Tout est à jour !</h3>
                                <p className="text-dark-500 max-w-xs mx-auto text-sm">Vous n'avez aucune notification non lue. Revenez plus tard pour voir les nouveautés.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-dark-50">
                                {notifications.map(n => (
                                    <div
                                        key={n.id}
                                        className={`group flex items-start gap-4 p-4 transition-all hover:bg-dark-50/50 ${!n.lue ? 'bg-primary-50/30' : ''}`}
                                    >
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 ${!n.lue ? 'bg-white border-primary-200' : 'bg-dark-50 border-transparent'}`}>
                                            {getIcon(n.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <h4 className={`text-sm mb-0.5 leading-tight ${!n.lue ? 'font-bold text-dark-900' : 'font-medium text-dark-700'}`}>
                                                    {n.titre}
                                                </h4>
                                                <span className="text-[10px] text-dark-400 whitespace-nowrap ml-2 flex items-center gap-1">
                                                    <FiClock size={10} /> {formatDistanceToNow(new Date(n.date_creation || n.created_at), { addSuffix: true, locale: fr })}
                                                </span>
                                            </div>
                                            <p className="text-xs text-dark-500 line-clamp-2 mt-1">{n.contenu}</p>

                                            <div className="mt-3 flex items-center gap-4">
                                                {n.lien && (
                                                    <button
                                                        onClick={() => {
                                                            markAsRead(n.id);
                                                            router.push(n.lien);
                                                        }}
                                                        className="text-[10px] font-bold text-primary-600 uppercase tracking-wider hover:underline"
                                                    >
                                                        Voir le détail
                                                    </button>
                                                )}
                                                {!n.lue && (
                                                    <button
                                                        onClick={() => markAsRead(n.id)}
                                                        className="text-[10px] font-bold text-dark-400 uppercase tracking-wider hover:text-dark-900"
                                                    >
                                                        Marquer comme lu
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
