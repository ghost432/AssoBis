import Link from 'next/link';
import { useRouter } from 'next/router';
import { FiGrid, FiMessageSquare, FiBell, FiUser, FiArrowLeft, FiSettings, FiZap, FiHeart, FiLifeBuoy, FiStar, FiEye, FiFileText, FiFolderPlus } from 'react-icons/fi';
import Header from './Header';
import Footer from './Footer';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import LoginPopup from './LoginPopup';

import { useState } from 'react';

export default function DashboardLayout({ children, activeTab, isPublic = false }) {
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const router = useRouter();
    const { user, loading } = useAuth();
    const isPorteur = user?.type === 'porteur';
    const isAssocie = user?.type === 'associe';
    const isAdmin = user?.type === 'admin';

    const MenuItem = ({ item, activeTab }) => {
        const isActive = activeTab === item.id;
        return (
            <Link 
                href={item.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold transition-all ${
                    isActive 
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-200' 
                    : 'text-dark-500 hover:bg-white hover:text-primary-600 dark:text-dark-400 dark:hover:bg-dark-800'
                }`}
            >
                <item.icon size={18} />
                <span className="text-sm">{item.label}</span>
            </Link>
        );
    };

    const activityItems = isAdmin ? [
        { id: 'overview', label: 'Tableau de bord', icon: FiGrid, href: '/admin' },
        { id: 'utilisateurs', label: 'Utilisateurs', icon: FiUser, href: '/admin/utilisateurs' },
        { id: 'projets', label: 'Projets', icon: FiGrid, href: '/admin/projets' },
    ] : [
        { id: 'overview', label: 'Vue d\'ensemble', icon: FiGrid, href: '/dashboard' },
        { id: 'matching', label: 'Matching Intelligent', icon: FiZap, href: '/dashboard/matching' },
        { id: 'messages', label: 'Messages', icon: FiMessageSquare, href: '/dashboard/messages' },
        { id: 'notifications', label: 'Notifications', icon: FiBell, href: '/dashboard/notifications' },
    ];

    const supportItems = isAdmin ? [
        { id: 'accompagnement', label: 'Accompagnement', icon: FiZap, href: '/admin/accompagnement' },
        { id: 'assistance', label: 'Assistance', icon: FiLifeBuoy, href: '/admin/assistance' },
        { id: 'contact', label: 'Messages Contact', icon: FiMessageSquare, href: '/admin/contact-responses' },
    ] : [
        { id: 'assistance', label: 'Assistances', icon: FiLifeBuoy, href: '/dashboard/assistance' },
        { id: 'mon-abonnement', label: 'Mon Abonnement', icon: FiStar, href: '/dashboard/abonnement' },
        { id: 'proforma', label: 'Mes Factures', icon: FiFileText, href: '/dashboard/proforma' }
    ];

    const projectItems = isAdmin ? [
        { id: 'presse', label: 'Presse', icon: FiFileText, href: '/admin/presse' },
        { id: 'tarifs', label: 'Tarifs', icon: FiStar, href: '/admin/tarifs' },
        { id: 'parametres', label: 'Paramètres', icon: FiSettings, href: '/admin/parametres' },
    ] : [
        { id: 'projets', label: isPorteur ? 'Mes Projets' : 'Mes Candidatures', icon: FiGrid, href: '/dashboard/projets' },
        ...(isPorteur ? [
            { id: 'candidatures', label: 'Candidatures', icon: FiFolderPlus, href: '/dashboard/candidatures' },
            { id: 'visites-projets', label: 'Vues Projets', icon: FiEye, href: '/dashboard/visites-projets' },
        ] : []),
        ...(isAssocie ? [
            { id: 'decouvrir', label: 'Recommandés', icon: FiZap, href: '/dashboard/projets/recommandes' },
            { id: 'mes-likes', label: 'Mes Likes', icon: FiHeart, href: '/dashboard/projets/likes' },
            { id: 'top-projets', label: 'Top Projets', icon: FiStar, href: '/projets/top' }
        ] : [
            { id: 'top-projets', label: 'Top Projets', icon: FiStar, href: '/projets/top' }
        ])
    ];

    const profileItems = isAdmin ? [] : [
        { id: 'profil', label: 'Profil Public', icon: FiUser, href: user ? `/profil/${user?.slug || user?.id}` : '/login' },
        { id: 'visites', label: 'Visites Profil', icon: FiEye, href: '/dashboard/visites' },
        { id: 'editer', label: 'Modifier Profil', icon: FiSettings, href: '/profil/editer' },
        { id: 'settings', label: 'Paramètres', icon: FiSettings, href: '/dashboard/parametres' },
    ];

    return (
        <div className="min-h-screen bg-dark-50 flex flex-col">
            <Header />
            
            <main className={`flex-1 pt-32 pb-20 md:pb-10 transition-all duration-500 ${!user && !loading && !isPublic ? 'blur-sm pointer-events-none' : ''}`}>
                <div className="container-app">
                    <div className="flex flex-col lg:flex-row gap-8">
                        
                        {/* Sidebar Desktop */}
                        <aside className={`${!user && isPublic ? 'hidden' : 'hidden lg:block'} w-64 flex-shrink-0`}>
                            <div className="sticky top-28 space-y-8">
                                
                                {/* Activités principales */}
                                <div className="space-y-1.5">
                                    <h4 className="px-4 text-[10px] font-bold text-dark-400 uppercase tracking-widest mb-3">
                                        {isAdmin ? 'Administration' : 'Activités'}
                                    </h4>
                                    {activityItems.map((item) => (
                                        <MenuItem key={item.id} item={item} activeTab={activeTab} />
                                    ))}
                                </div>

                                {/* Support & Compte */}
                                <div className="space-y-1.5 pt-4">
                                    <h4 className="px-4 text-[10px] font-bold text-dark-400 uppercase tracking-widest mb-3">
                                        {isAdmin ? 'Gestion' : 'Menu'}
                                    </h4>
                                    {supportItems.map((item) => (
                                        <MenuItem key={item.id} item={item} activeTab={activeTab} />
                                    ))}
                                </div>

                                {/* Section Projets / Configuration */}
                                <div className="space-y-1.5 pt-4">
                                    <h4 className="px-4 text-[10px] font-bold text-dark-400 uppercase tracking-widest mb-3">
                                        {isAdmin ? 'Configuration' : 'Gestion Projets'}
                                    </h4>
                                    {projectItems.map((item) => (
                                        <MenuItem key={item.id} item={item} activeTab={activeTab} />
                                    ))}
                                </div>

                                {/* Section Profil (Only for non-admins) */}
                                {!isAdmin && (
                                    <div className="space-y-1.5 pt-4">
                                        <h4 className="px-4 text-[10px] font-bold text-dark-400 uppercase tracking-widest mb-3">Mon Compte</h4>
                                        {profileItems.map((item) => (
                                            <MenuItem key={item.id} item={item} activeTab={activeTab} />
                                        ))}
                                    </div>
                                )}

                            </div>
                        </aside>

                        {/* Content Area */}
                        <div className="flex-1 min-w-0">
                            {children}
                        </div>
                    </div>
                </div>
            </main>

            <AnimatePresence>
                {!user && !loading && !isPublic && <LoginPopup />}
            </AnimatePresence>

            {/* Mobile Bottom Navigation (Persistent Floating) */}
            {!(!user && isPublic) && (
                <nav className="lg:hidden fixed bottom-4 left-4 right-4 bg-white border border-dark-100 px-4 py-3 flex justify-between items-center z-[100] shadow-[0_8px_30px_rgba(0,0,0,0.12)] rounded-[25px]">
                    {[...activityItems.slice(0, 2), ...projectItems.slice(0, 2)].map((item) => {
                        const isActive = activeTab === item.id;
                        return (
                            <Link 
                                key={item.id} 
                                href={item.href}
                                className={`flex flex-col items-center gap-1 ${isActive ? 'text-primary-600' : 'text-dark-400'}`}
                            >
                                <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-primary-50' : ''}`}>
                                    <item.icon size={18} />
                                </div>
                                <span className="text-[9px] font-bold">{item.label.split(' ')[0]}</span>
                            </Link>
                        );
                    })}
                    <button 
                        onClick={() => setShowMobileMenu(!showMobileMenu)}
                        className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'profil' || showMobileMenu ? 'text-primary-600' : 'text-dark-400'}`}
                    >
                        <div className={`p-2 rounded-xl transition-all ${activeTab === 'profil' || showMobileMenu ? 'bg-primary-50' : ''}`}>
                            <FiUser size={20} />
                        </div>
                        <span className="text-[10px] font-bold">Moi</span>
                    </button>
                </nav>
            )}

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {showMobileMenu && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowMobileMenu(false)}
                            className="lg:hidden fixed inset-0 bg-dark-950/60 backdrop-blur-sm z-[150]"
                        />
                        <motion.div 
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-dark-950 rounded-t-[32px] z-[160] pb-24 max-h-[85vh] overflow-y-auto border-t border-dark-100 dark:border-dark-800 shadow-2xl"
                        >
                            <div className="w-12 h-1 bg-dark-200 dark:bg-dark-700 rounded-full mx-auto mt-4 mb-6" />
                            
                            <div className="container-app space-y-8">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-lg font-bold shadow-lg overflow-hidden">
                                        {user?.avatar_url ? (
                                            <img src={user.avatar_url} alt={user.nom} className="w-full h-full object-cover" />
                                        ) : (
                                            user?.nom?.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div>
                                        <p className="font-bold text-dark-900 dark:text-white">{user?.nom}</p>
                                        <p className="text-xs text-dark-500">{user?.email}</p>
                                    </div>
                                </div>

                                {/* Activités principales */}
                                <div className="grid grid-cols-1 gap-2">
                                    <h4 className="text-[10px] font-black text-dark-400 uppercase tracking-widest px-2">Activités</h4>
                                    {activityItems.map((item) => (
                                        <Link 
                                            key={item.id}
                                            href={item.href}
                                            onClick={() => setShowMobileMenu(false)}
                                            className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all ${
                                                activeTab === item.id ? 'bg-primary-50 text-primary-600' : 'text-dark-600 dark:text-dark-300 active:bg-dark-50'
                                            }`}
                                        >
                                            <item.icon size={20} />
                                            <span>{item.label}</span>
                                        </Link>
                                    ))}
                                </div>

                                {/* Section Projets */}
                                <div className="grid grid-cols-1 gap-2">
                                    <h4 className="text-[10px] font-black text-dark-400 uppercase tracking-widest px-2">Gestion Projets</h4>
                                    {projectItems.map((item) => (
                                        <Link 
                                            key={item.id}
                                            href={item.href}
                                            onClick={() => setShowMobileMenu(false)}
                                            className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all ${
                                                activeTab === item.id ? 'bg-primary-50 text-primary-600' : 'text-dark-600 dark:text-dark-300 active:bg-dark-50'
                                            }`}
                                        >
                                            <item.icon size={20} />
                                            <span>{item.label}</span>
                                        </Link>
                                    ))}
                                </div>

                                {/* Section Mon Compte */}
                                <div className="grid grid-cols-1 gap-2">
                                    <h4 className="text-[10px] font-black text-dark-400 uppercase tracking-widest px-2">Mon Compte</h4>
                                    {profileItems.map((item) => (
                                        <Link 
                                            key={item.id}
                                            href={item.href}
                                            onClick={() => setShowMobileMenu(false)}
                                            className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all ${
                                                activeTab === item.id ? 'bg-primary-50 text-primary-600' : 'text-dark-600 dark:text-dark-300 active:bg-dark-50'
                                            }`}
                                        >
                                            <item.icon size={20} />
                                            <span>{item.label}</span>
                                        </Link>
                                    ))}
                                </div>

                                {/* Menu assistance & factures */}
                                <div className="grid grid-cols-1 gap-2">
                                    <h4 className="text-[10px] font-black text-dark-400 uppercase tracking-widest px-2">Menu</h4>
                                    {supportItems.map((item) => (
                                        <Link 
                                            key={item.id}
                                            href={item.href}
                                            onClick={() => setShowMobileMenu(false)}
                                            className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all ${
                                                activeTab === item.id ? 'bg-primary-50 text-primary-600' : 'text-dark-600 dark:text-dark-300 active:bg-dark-50'
                                            }`}
                                        >
                                            <item.icon size={20} />
                                            <span>{item.label}</span>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <Footer />
        </div>
    );
}
