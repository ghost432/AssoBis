import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import { authAPI, usersAPI } from '../../lib/api';
import { toast } from 'react-hot-toast';
import { 
    FiSettings, FiLock, FiBell, FiTrash2, FiClock, 
    FiCheckCircle, FiAlertTriangle, FiArrowLeft, FiMail, FiMessageSquare
} from 'react-icons/fi';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import DashboardLayout from '../../components/DashboardLayout';

export default function Parametres() {
    const { user, logout, loading: authLoading } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    
    // State pour le changement de mot de passe
    const [passwords, setPasswords] = useState({
        current_password: '',
        new_password: '',
        confirm_password: ''
    });

    // State pour les préférences de notifications
    const [settings, setSettings] = useState({
        email_notifs_enabled: true,
        push_notifs_enabled: true,
        recommandations_activees: true
    });

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
        }
        if (user) {
            setSettings({
                email_notifs_enabled: user.email_notifs_enabled ?? true,
                push_notifs_enabled: user.push_notifs_enabled ?? true,
                recommandations_activees: user.recommandations_activees ?? true
            });
        }
    }, [user, authLoading]);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwords.new_password !== passwords.confirm_password) {
            return toast.error('Les nouveaux mots de passe ne correspondent pas');
        }
        
        setLoading(true);
        try {
            await authAPI.changePassword({
                current_password: passwords.current_password,
                new_password: passwords.new_password
            });
            toast.success('Mot de passe mis à jour !');
            setPasswords({ current_password: '', new_password: '', confirm_password: '' });
        } catch (err) {
            toast.error(err.response?.data?.error || 'Erreur lors du changement de mot de passe');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleSetting = async (key) => {
        const newValue = !settings[key];
        setSettings(prev => ({ ...prev, [key]: newValue }));
        
        try {
            await usersAPI.updateSettings({ [key]: newValue });
            toast.success('Préférence mise à jour');
        } catch (err) {
            toast.error('Erreur de sauvegarde');
            setSettings(prev => ({ ...prev, [key]: !newValue })); // Rollback
        }
    };

    const handleDeleteAccount = async () => {
        if (window.confirm('Êtes-vous sûr de vouloir désactiver votre compte ? Cette action est réversible en contactant le support, mais vous ne pourrez plus vous connecter.')) {
            try {
                await usersAPI.deleteAccount();
                toast.success('Compte désactivé. Au revoir !');
                logout();
                router.push('/');
            } catch (err) {
                toast.error('Erreur lors de la désactivation');
            }
        }
    };

    if (authLoading || !user) return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;

    return (
        <div className="min-h-screen flex flex-col bg-dark-50">
            <Head>
                <title>Paramètres et Sécurité | AssoBis</title>
            </Head>

            <Header />

            <main className="flex-1 pt-32 pb-24 px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl mx-auto">
                    {/* Header */}
                    <div className="flex items-center gap-4 mb-8">
                        <button 
                            onClick={() => router.back()}
                            className="p-2 hover:bg-white rounded-full transition-colors text-dark-400"
                        >
                            <FiArrowLeft size={24} />
                        </button>
                        <div>
                            <h1 className="text-3xl font-display font-bold text-dark-900">Paramètres</h1>
                            <p className="text-dark-500">Gérez votre sécurité et vos préférences</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* Section Sécurité */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-3xl p-8 shadow-sm border border-dark-100"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center font-bold">
                                    <FiLock />
                                </div>
                                <h2 className="text-xl font-bold text-dark-900">Sécurité</h2>
                            </div>

                            <form onSubmit={handlePasswordChange} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-dark-700 mb-1.5">Mot de passe actuel</label>
                                    <input 
                                        type="password"
                                        required
                                        className="input-field"
                                        value={passwords.current_password}
                                        onChange={(e) => setPasswords({...passwords, current_password: e.target.value})}
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-dark-700 mb-1.5">Nouveau mot de passe</label>
                                        <input 
                                            type="password"
                                            required
                                            className="input-field"
                                            value={passwords.new_password}
                                            onChange={(e) => setPasswords({...passwords, new_password: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-dark-700 mb-1.5">Confirmer le nouveau mot de passe</label>
                                        <input 
                                            type="password"
                                            required
                                            className="input-field"
                                            value={passwords.confirm_password}
                                            onChange={(e) => setPasswords({...passwords, confirm_password: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <button 
                                    type="submit" 
                                    disabled={loading}
                                    className="btn-primary w-full md:w-auto px-8 py-3 rounded-xl font-bold"
                                >
                                    {loading ? 'Mise à jour...' : 'Mettre à jour le mot de passe'}
                                </button>
                            </form>
                        </motion.div>

                        {/* Section Notifications */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-white rounded-3xl p-8 shadow-sm border border-dark-100"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center font-bold">
                                    <FiBell />
                                </div>
                                <h2 className="text-xl font-bold text-dark-900">Notifications</h2>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 rounded-2xl bg-dark-50 hover:bg-dark-100 transition-colors cursor-pointer" onClick={() => handleToggleSetting('email_notifs_enabled')}>
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-dark-400">
                                            <FiMail />
                                        </div>
                                        <div>
                                            <p className="font-bold text-dark-900">Notifications par Email</p>
                                            <p className="text-xs text-dark-500">Alertes, nouveaux messages, invitations</p>
                                        </div>
                                    </div>
                                    <div className={`w-12 h-6 rounded-full relative transition-colors ${settings.email_notifs_enabled ? 'bg-primary-500' : 'bg-dark-300'}`}>
                                        <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.email_notifs_enabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between p-4 rounded-2xl bg-dark-50 hover:bg-dark-100 transition-colors cursor-pointer" onClick={() => handleToggleSetting('recommandations_activees')}>
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-dark-400">
                                            <FiMessageSquare />
                                        </div>
                                        <div>
                                            <p className="font-bold text-dark-900">Matching & Recommandations</p>
                                            <p className="text-xs text-dark-500">Recevoir des suggestions basées sur votre profil</p>
                                        </div>
                                    </div>
                                    <div className={`w-12 h-6 rounded-full relative transition-colors ${settings.recommandations_activees ? 'bg-primary-500' : 'bg-dark-300'}`}>
                                        <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.recommandations_activees ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        {/* Section Infos Compte */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-white rounded-3xl p-8 shadow-sm border border-dark-100"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-10 h-10 rounded-xl bg-dark-50 text-dark-600 flex items-center justify-center font-bold">
                                    <FiClock />
                                </div>
                                <h2 className="text-xl font-bold text-dark-900">Informations de compte</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 rounded-2xl border border-dark-100 text-center">
                                    <p className="text-xs text-dark-400 uppercase tracking-widest font-bold mb-1">Inscrit depuis le</p>
                                    <p className="font-bold text-dark-900">
                                        {format(new Date(user.date_inscription), 'dd MMMM yyyy', { locale: fr })}
                                    </p>
                                </div>
                                <div className="p-4 rounded-2xl border border-dark-100 text-center">
                                    <p className="text-xs text-dark-400 uppercase tracking-widest font-bold mb-1">Dernière connexion</p>
                                    <p className="font-bold text-dark-900">
                                        {user.last_login ? format(new Date(user.last_login), 'dd/MM/yyyy à HH:mm', { locale: fr }) : 'Inconnue'}
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Section Zone de Danger */}
                        <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-red-50 rounded-3xl p-8 border border-red-100"
                        >
                            <div className="flex items-center gap-3 mb-6 text-red-700">
                                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center font-bold">
                                    <FiTrash2 />
                                </div>
                                <h2 className="text-xl font-bold">Zone de danger</h2>
                            </div>

                            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                <div className="flex-1 text-center md:text-left">
                                    <p className="font-bold text-red-900 mb-1">Désactiver votre compte</p>
                                    <p className="text-sm text-red-700 opacity-80 leading-relaxed">
                                        Une fois désactivé, votre profil n'apparaîtra plus dans les recherches et vous serez déconnecté. Vos données seront conservées 30 jours avant suppression définitive.
                                    </p>
                                </div>
                                <button 
                                    onClick={handleDeleteAccount}
                                    className="px-6 py-3 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 transition-colors"
                                >
                                    Désactiver le compte
                                </button>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
