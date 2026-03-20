import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FiEye, FiEyeOff, FiLock, FiMail, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

export default function LoginPopup() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await login(email, password);
            toast.success('Bon retour parmi nous !');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Erreur de connexion');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            {/* Overlay flouté premium */}
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-dark-950/60 backdrop-blur-md"
            />

            {/* Modal */}
            <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="relative w-full max-w-lg bg-white dark:bg-dark-900 rounded-[32px] shadow-2xl overflow-hidden border border-white/20 dark:border-dark-800"
            >
                {/* Accent design */}
                <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-primary-600 to-accent-500" />

                <div className="p-8 md:p-12">
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 mb-6 shadow-inner">
                            <FiLock size={32} />
                        </div>
                        <h2 className="text-3xl font-display font-bold text-dark-900 dark:text-white mb-3">
                            Session expirée
                        </h2>
                        <p className="text-dark-500 dark:text-dark-400">
                            Veuillez vous reconnecter pour accéder au tableau de bord.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-dark-700 dark:text-dark-300 ml-1">Adresse e-mail</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-dark-400 group-focus-within:text-primary-600 transition-colors">
                                    <FiMail size={18} />
                                </div>
                                <input 
                                    type="email" 
                                    required 
                                    className="w-full pl-11 pr-4 py-4 rounded-2xl border border-dark-100 dark:border-dark-800 bg-dark-50/50 dark:bg-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-dark-700 transition-all" 
                                    placeholder="exemple@email.com"
                                    value={email} 
                                    onChange={(e) => setEmail(e.target.value)} 
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-sm font-bold text-dark-700 dark:text-dark-300">Mot de passe</label>
                                <Link href="/mot-de-passe-oublie" className="text-xs font-bold text-primary-600 hover:text-primary-700">Oublié ?</Link>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-dark-400 group-focus-within:text-primary-600 transition-colors">
                                    <FiLock size={18} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="w-full pl-11 pr-12 py-4 rounded-2xl border border-dark-100 dark:border-dark-800 bg-dark-50/50 dark:bg-dark-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-dark-700 transition-all font-medium"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-dark-400 hover:text-dark-600 dark:hover:text-dark-200 transition-colors"
                                >
                                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button 
                            type="submit" 
                            disabled={isLoading}
                            className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary-500/30 flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed group h-14"
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Se connecter</span>
                                    <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-dark-100 dark:border-dark-800 text-center text-sm">
                        <span className="text-dark-500 dark:text-dark-400">Pas encore de compte ?</span>{' '}
                        <Link href="/choix-profil" className="font-bold text-primary-600 hover:text-primary-700 underline underline-offset-4">
                            Créer un compte
                        </Link>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
