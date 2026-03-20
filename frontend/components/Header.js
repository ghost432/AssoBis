import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
    FiMenu, FiX, FiBell, FiUser, FiLogOut, FiGrid,
    FiChevronDown, FiMoon, FiSun, FiSettings, FiZap, FiArrowRight
} from 'react-icons/fi';
import { useTheme } from 'next-themes';
import { messagesAPI } from '../lib/api';
import { useSocket } from '../context/SocketContext';

const navLinks = [
    { href: '/porteur', label: 'Porteurs' },
    { href: '/projets', label: 'Projets' },
    { href: '/talents', label: 'Talents' },
    { href: '/fonctionnalites', label: 'Fonctionnalités' },
    { href: '/presse', label: 'Presse' },
    { href: '/accompagnement', label: 'Accompagnement' },
];

export default function Header() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [dropOpen, setDropOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const { notifications, unreadCount, setUnreadCount } = useSocket() || { notifications: [], unreadCount: 0, setUnreadCount: () => {} };

    const [mounted, setMounted] = useState(false);
    const { theme, setTheme, resolvedTheme } = useTheme();

    useEffect(() => { setMounted(true); }, []);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => { setMenuOpen(false); }, [router.pathname]);

    const handleLogout = () => { logout(); router.push('/'); };

    const markAllRead = async () => {
        try {
            await messagesAPI.markAllNotificationsRead();
            setUnreadCount(0);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <header className={`fixed z-50 transition-all duration-300 left-1/2 -translate-x-1/2 w-full ${(scrolled && !menuOpen)
            ? 'top-2 md:top-4 max-w-[1280px] w-[calc(100%-1rem)] md:w-[calc(100%-2rem)] bg-white/95 dark:bg-dark-950/95 backdrop-blur-md shadow-lg border border-dark-100 dark:border-dark-800 rounded-[25px]'
            : menuOpen
                ? 'top-0 bg-white dark:bg-dark-950 border-b border-dark-100 dark:border-dark-800'
                : 'top-0 bg-transparent'
            }`}>
            <div className="container-app">
                <div className={`flex items-center justify-between transition-all duration-300 ${scrolled ? 'h-16 md:h-20' : 'h-24 md:h-32'}`}>
                    {/* Logo */}
                    <Link href="/" className="flex items-center group relative">
                        <div className={`relative transition-all duration-500 group-hover:scale-105 ${
                            scrolled 
                            ? 'w-32 h-32 -my-8 drop-shadow-2xl' 
                            : 'w-28 h-28 md:w-44 md:h-44'
                        }`}>
                            {mounted && (
                                <img 
                                    src={resolvedTheme === 'dark' ? '/logo-white.png' : '/logo-color.png'} 
                                    alt="Assobis Logo" 
                                    className="w-full h-full object-contain filter drop-shadow-sm"
                                />
                            )}
                        </div>
                    </Link>

                    {/* Navigation Desktop */}
                    <nav className="hidden md:flex items-center gap-1 mx-auto">
                        {navLinks.map(link => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${router.pathname === link.href
                                    ? 'text-primary-600 bg-primary-50'
                                    : 'text-dark-600 hover:text-dark-900 hover:bg-dark-50'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Actions Right (Desktop & Mobile) */}
                    <div className="flex items-center gap-2 md:gap-3">
                        {mounted && (
                            <button
                                onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                                className="flex p-2 rounded-full md:rounded-xl text-dark-500 hover:bg-dark-50 hover:text-dark-900 transition-colors"
                                aria-label="Toggle Dark Mode"
                            >
                                {resolvedTheme === 'dark' ? <FiSun size={20} /> : <FiMoon size={20} />}
                            </button>
                        )}

                        {user ? (
                            <div className="flex items-center gap-2">
                                { (user.type === 'associe' || user.type === 'porteur') && (
                                    <Link href="/dashboard/abonnement" className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 text-primary-600 rounded-full text-xs font-bold hover:bg-primary-100 transition-colors">
                                        <FiZap className="text-primary-500" />
                                        <span>{user.credits || 0} Crédits</span>
                                    </Link>
                                )}

                                {/* Notifications Bell */}
                                <div className="relative">
                                    <button
                                        onClick={() => {
                                            setNotifOpen(!notifOpen);
                                            setDropOpen(false);
                                            if (!notifOpen && unreadCount > 0) markAllRead();
                                        }}
                                        className="relative p-2 rounded-xl text-dark-500 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors"
                                    >
                                        <FiBell size={20} />
                                        {unreadCount > 0 && (
                                            <span className="absolute top-1 right-1 w-4 h-4 bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                                                {unreadCount}
                                            </span>
                                        )}
                                    </button>

                                    <AnimatePresence>
                                        {notifOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                className="absolute right-0 mt-3 w-80 bg-white dark:bg-dark-900 rounded-2xl shadow-2xl border border-dark-100 dark:border-dark-800 py-4 z-50 overflow-hidden"
                                                onMouseLeave={() => setNotifOpen(false)}
                                            >
                                                <div className="px-6 pb-3 border-b border-dark-100 dark:border-dark-800 flex justify-between items-center">
                                                    <h3 className="text-sm font-bold">Notifications</h3>
                                                    {unreadCount > 0 && (
                                                        <button onClick={markAllRead} className="text-[10px] text-primary-500 hover:underline">Tout marquer lu</button>
                                                    )}
                                                </div>
                                                <div className="max-h-[400px] overflow-y-auto no-scrollbar">
                                                    {notifications.length > 0 ? (
                                                        notifications.map(notif => (
                                                            <div key={notif.id} className="px-6 py-4 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors border-b border-dark-50 dark:border-dark-800/50 last:border-0 cursor-pointer" onClick={() => notif.lien && router.push(notif.lien)}>
                                                                <p className="text-xs font-bold text-dark-900 dark:text-white mb-1">{notif.titre}</p>
                                                                <p className="text-[11px] text-dark-500 line-clamp-2">{notif.contenu}</p>
                                                                <p className="text-[9px] text-dark-400 mt-2">{new Date(notif.date_creation).toLocaleString()}</p>
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="py-10 text-center text-dark-400 italic text-xs">
                                                            Aucune notification pour le moment.
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                                <div className="relative">
                                    <button
                                        onClick={() => setDropOpen(!dropOpen)}
                                        className="flex items-center gap-2 p-1 pr-2 md:px-3 md:py-2 rounded-full md:rounded-xl hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors border border-transparent hover:border-dark-100 dark:hover:border-dark-700"
                                    >
                                        <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold shadow-sm overflow-hidden">
                                            {user.avatar_url ? (
                                                <img src={user.avatar_url} alt={user.nom} className="w-full h-full object-cover" />
                                            ) : (
                                                user.nom?.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <span className="hidden md:block text-sm font-medium text-dark-700 dark:text-dark-200">{user.nom?.split(' ')[0]}</span>
                                        <FiChevronDown size={14} className={`text-dark-400 transition-transform ${dropOpen ? 'rotate-180' : ''}`} />
                                    </button>
                                    <AnimatePresence>
                                        {dropOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                                transition={{ duration: 0.15 }}
                                                className="absolute right-0 mt-2 w-56 bg-white dark:bg-dark-900 rounded-2xl shadow-xl border border-dark-100 dark:border-dark-800 py-2 z-50 origin-top-right"
                                                onMouseLeave={() => setDropOpen(false)}
                                            >
                                                <div className="md:hidden px-4 py-3 border-b border-dark-100 dark:border-dark-800 mb-1">
                                                    <p className="text-sm font-bold text-dark-900 dark:text-white">{user.nom}</p>
                                                    <p className="text-xs text-dark-500 truncate">{user.email}</p>
                                                </div>
                                                <Link href="/dashboard" className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-700 dark:text-dark-200 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors">
                                                    <FiGrid size={16} /> Tableau de bord
                                                </Link>
                                                <Link href={`/profil/${user.slug || user.id}`} className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-700 dark:text-dark-200 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors">
                                                    {user.type === 'porteur' ? <FiArrowRight size={16} className="text-primary-500" /> : <FiUser size={16} className="text-accent-500" />}
                                                    <span>Mon profil {user.type === 'porteur' ? 'Porteur' : 'Talent/Associé'}</span>
                                                </Link>
                                                <Link href="/profil/editer" className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-700 dark:text-dark-200 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors">
                                                    <FiSettings size={16} /> Modifier mon profil
                                                </Link>
                                                <Link href="/dashboard/parametres" className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-700 dark:text-dark-200 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors">
                                                    <FiSettings size={16} /> Paramètres
                                                </Link>
                                                {(user.type === 'porteur' || user.type === 'admin') && (
                                                    <Link href="/projet/nouveau" className="flex items-center gap-3 px-4 py-2.5 text-sm text-dark-700 dark:text-dark-200 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors">
                                                        <FiGrid size={16} /> Créer un projet
                                                    </Link>
                                                )}
                                                {user.type === 'admin' && (
                                                    <Link href="/admin" className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                                                        <FiUser size={16} /> Administration
                                                    </Link>
                                                )}
                                                <div className="border-t border-dark-100 dark:border-dark-800 my-1" />
                                                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-accent-600 hover:bg-accent-50 dark:hover:bg-accent-900/20 transition-colors">
                                                    <FiLogOut size={16} /> Déconnexion
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        ) : (
                            <div className="hidden md:flex items-center gap-2">
                                <Link href="/login" className="btn-ghost btn-sm">Connexion</Link>
                                <Link href="/choix-profil" className="btn-primary btn-sm">Rejoindre</Link>
                            </div>
                        )}

                        {/* Nouveau style Burger Mobile (3 tirets inégaux) */}
                        <button
                            className="md:hidden flex items-center justify-center w-10 h-10 rounded-full bg-dark-50 hover:bg-dark-100 dark:bg-dark-800 dark:hover:bg-dark-700 text-dark-700 dark:text-white transition-all duration-200 shadow-sm border border-transparent dark:border-dark-700 outline-none"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label="Menu"
                        >
                            {menuOpen ? (
                                <FiX size={20} />
                            ) : (
                                <div className="flex flex-col items-end gap-[4px] w-[18px]">
                                    <span className="block w-[18px] h-[2px] bg-current rounded-full transition-transform" />
                                    <span className="block w-[14px] h-[2px] bg-current rounded-full transition-transform" />
                                    <span className="block w-[10px] h-[2px] bg-current rounded-full transition-transform" />
                                </div>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Menu mobile */}
            <AnimatePresence>
                {menuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-white dark:bg-dark-950 border-t border-dark-100 dark:border-dark-800 overflow-hidden"
                    >
                        <div className="container-app py-4 flex flex-col gap-1">
                            {navLinks.map(link => (
                                <Link key={link.href} href={link.href}
                                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${router.pathname === link.href ? 'text-primary-600 bg-primary-50' : 'text-dark-600 hover:bg-dark-50'
                                        }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <div className="border-t border-dark-100 mt-2 pt-3 flex flex-col gap-2">
                                {!user && (
                                    <>
                                        <Link href="/login" className="btn-secondary w-full justify-center">Connexion</Link>
                                        <Link href="/choix-profil" className="btn-primary w-full justify-center">Rejoindre</Link>
                                    </>
                                )}

                                {mounted && (
                                    <button
                                        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                                        className="btn-ghost w-full justify-center flex items-center gap-2 mt-2"
                                    >
                                        {resolvedTheme === 'dark' ? <><FiSun size={16} /> Mode Clair</> : <><FiMoon size={16} /> Mode Sombre</>}
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
