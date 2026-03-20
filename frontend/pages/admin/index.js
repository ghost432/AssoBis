import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../lib/api';
import DashboardLayout from '../../components/DashboardLayout';
import { FiUsers, FiGrid, FiTrash2, FiActivity, FiMail, FiCalendar, FiZap, FiEdit3, FiSettings, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        if (!loading && (!user || user.type !== 'admin')) {
            toast.error('Accès refusé.');
            router.push('/');
            return;
        }

        if (user && user.type === 'admin') {
            loadData();
        }
    }, [user, loading, router]);

    const loadData = async () => {
        try {
            const resStats = await adminAPI.getStats();
            setStats(resStats.data);
            const resUsers = await adminAPI.getUsers();
            setUsers(resUsers.data);
            const resProjects = await adminAPI.getProjects();
            setProjects(resProjects.data);
        } catch (err) {
            toast.error("Erreur de chargement des données admin.");
        }
    };

    if (loading || !user || user.type !== 'admin') return null;

    return (
        <DashboardLayout activeTab="overview">
            <Head>
                <title>Administration | Assobis</title>
            </Head>

            <div className="mb-10">
                <h1 className="text-3xl font-display font-bold text-dark-900 dark:text-white flex items-center gap-3">
                    <FiActivity className="text-red-500" /> Panneau d'Administration
                </h1>
                <p className="text-dark-500 dark:text-dark-400 mt-2">Bienvenue dans votre espace de gestion globale Assobis.</p>
            </div>

            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {/* Users Card */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        onClick={() => router.push('/admin/utilisateurs')}
                        className="bg-white dark:bg-dark-900 p-6 rounded-3xl shadow-sm border border-dark-100 dark:border-dark-800 cursor-pointer group"
                    >
                        <div className="w-12 h-12 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 mb-4 group-hover:scale-110 transition-transform">
                            <FiUsers size={24} />
                        </div>
                        <h3 className="text-sm font-bold text-dark-500 uppercase tracking-wider">Utilisateurs</h3>
                        <div className="text-3xl font-display font-bold text-dark-900 dark:text-white mt-1">{stats.users}</div>
                        <div className="mt-4 flex items-center text-xs font-bold text-primary-600">
                            Gérer <FiArrowRight className="ml-1" />
                        </div>
                    </motion.div>

                    {/* Projects Card */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        onClick={() => router.push('/admin/projets')}
                        className="bg-white dark:bg-dark-900 p-6 rounded-3xl shadow-sm border border-dark-100 dark:border-dark-800 cursor-pointer group"
                    >
                        <div className="w-12 h-12 rounded-2xl bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center text-accent-600 mb-4 group-hover:scale-110 transition-transform">
                            <FiActivity size={24} />
                        </div>
                        <h3 className="text-sm font-bold text-dark-500 uppercase tracking-wider">Projets</h3>
                        <div className="text-3xl font-display font-bold text-dark-900 dark:text-white mt-1">{stats.projects}</div>
                        <div className="mt-4 flex items-center text-xs font-bold text-accent-600">
                            Gérer <FiArrowRight className="ml-1" />
                        </div>
                    </motion.div>

                    {/* Presse/Blog Card */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        onClick={() => router.push('/admin/presse')}
                        className="bg-white dark:bg-dark-900 p-6 rounded-3xl shadow-sm border border-dark-100 dark:border-dark-800 cursor-pointer group"
                    >
                        <div className="w-12 h-12 rounded-2xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 mb-4 group-hover:scale-110 transition-transform">
                            <FiEdit3 size={24} />
                        </div>
                        <h3 className="text-sm font-bold text-dark-500 uppercase tracking-wider">Articles Presse</h3>
                        <div className="text-3xl font-display font-bold text-dark-900 dark:text-white mt-1">{stats.blog || 0}</div>
                        <div className="mt-4 flex items-center text-xs font-bold text-green-600">
                            Écrire <FiArrowRight className="ml-1" />
                        </div>
                    </motion.div>

                    {/* Settings Card */}
                    <motion.div
                        whileHover={{ y: -5 }}
                        onClick={() => router.push('/admin/parametres')}
                        className="bg-white dark:bg-dark-900 p-6 rounded-3xl shadow-sm border border-dark-100 dark:border-dark-800 cursor-pointer group"
                    >
                        <div className="w-12 h-12 rounded-2xl bg-dark-100 dark:bg-dark-800 flex items-center justify-center text-dark-600 mb-4 group-hover:scale-110 transition-transform">
                            <FiSettings size={24} />
                        </div>
                        <h3 className="text-sm font-bold text-dark-500 uppercase tracking-wider">Paramètres</h3>
                        <div className="text-lg font-bold text-dark-900 dark:text-white mt-1">Secteurs & Co</div>
                        <div className="mt-7 flex items-center text-xs font-bold text-dark-600">
                            Configurer <FiArrowRight className="ml-1" />
                        </div>
                    </motion.div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div
                    onClick={() => router.push('/admin/contact-responses')}
                    className="bg-orange-50 dark:bg-orange-900/10 p-8 rounded-3xl border border-orange-100 dark:border-orange-800/30 cursor-pointer hover:shadow-md transition-all group"
                >
                    <FiMail className="text-orange-500 mb-4" size={32} />
                    <h2 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">Messages de Contact</h2>
                    <p className="text-dark-600 dark:text-dark-400">Répondez aux demandes classiques et gérez les archives.</p>
                    <div className="mt-6 flex items-center font-bold text-orange-600">
                        Voir les messages <FiArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>

                <div
                    onClick={() => router.push('/admin/accompagnement')}
                    className="bg-indigo-50 dark:bg-indigo-900/10 p-8 rounded-3xl border border-indigo-100 dark:border-indigo-800/30 cursor-pointer hover:shadow-md transition-all group"
                >
                    <FiCalendar className="text-indigo-500 mb-4" size={32} />
                    <h2 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">Accompagnement</h2>
                    <p className="text-dark-600 dark:text-dark-400">Gérez les demandes de coaching et services premiums.</p>
                    <div className="mt-6 flex items-center font-bold text-indigo-600">
                        Gérer les demandes <FiArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
}
