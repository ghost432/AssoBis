import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { FiLoader, FiTerminal } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import SearchFilters from '../../components/SearchFilters';
import CardProjet from '../../components/CardProjet';
import Pagination from '../../components/Pagination';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function TopProjets() {
    const { user } = useAuth();
    const [projets, setProjets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({ page: 1, pages: 1 });
    const [currentFilters, setCurrentFilters] = useState({});

    const isPorteur = user?.type === 'porteur';

    const fetchProjets = useCallback(async (filters = {}, page = 1) => {
        setLoading(true);
        setCurrentFilters(filters);
        try {
            const queryParams = new URLSearchParams({
                ...filters,
                mis_en_avant: 'true',
                page
            });
            
            if (isPorteur && user?.id) {
                queryParams.append('porteur_id', user.id);
            }

            const res = await api.get(`/api/projects?${queryParams.toString()}`);
            setProjets(res.data.projects || []);
            setPagination({
                page: res.data.page || 1,
                pages: res.data.pages || 1
            });
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Erreur lors du chargement des top projets.');
        } finally {
            setLoading(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, [isPorteur, user?.id]);

    useEffect(() => {
        if (user) {
            fetchProjets();
        }
    }, [fetchProjets, user]);

    return (
        <DashboardLayout activeTab="top-projets">
            <Head>
                <title>Top Projets | Assobis</title>
            </Head>

            <div className="mb-10 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                    <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center text-yellow-600">
                        <img src="/booster.png" alt="Booster" className="w-6 h-6 object-contain" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-display font-bold text-dark-950">
                        {isPorteur ? 'Mes Top ' : 'Top '} <span className="gradient-text">Projets</span>
                    </h1>
                </div>
                <p className="text-lg text-dark-500 max-w-2xl">
                    {isPorteur 
                        ? 'Retrouvez ici vos projets qui bénéficient d\'une mise en avant exclusive sur la plateforme.'
                        : 'Une sélection exclusive des projets les plus innovants et prometteurs de notre communauté, validés et mis en avant par l\'équipe Assobis.'
                    }
                </p>
            </div>

            {!isPorteur && <SearchFilters onSearch={fetchProjets} type="projet" />}

            {loading ? (
                <div className="flex flex-col items-center justify-center py-24">
                    <FiLoader className="animate-spin text-primary-500 mb-4" size={40} />
                    <p className="text-dark-500 font-medium tracking-wide animate-pulse">Recherche des pépites...</p>
                </div>
            ) : error ? (
                <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-center shadow-sm">
                    {error}
                </div>
            ) : projets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl border border-dark-100 shadow-sm px-4">
                    <div className="w-16 h-16 bg-dark-100 text-dark-400 rounded-full flex items-center justify-center mb-4">
                        <FiTerminal size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-dark-900 mb-2">Aucun top projet trouvé</h3>
                    <p className="text-dark-500 max-w-md">Modifiez vos critères de recherche ou revenez plus tard !</p>
                </div>
            ) : (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6"
                >
                    {projets.map((projet, idx) => (
                        <motion.div
                            key={projet.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: idx * 0.05 }}
                        >
                            <CardProjet projet={projet} isTop={true} />
                        </motion.div>
                    ))}
                </motion.div>
            )}

            <Pagination 
                currentPage={pagination.page} 
                totalPages={pagination.pages} 
                onPageChange={(page) => fetchProjets(currentFilters, page)} 
            />
        </DashboardLayout>
    );
}
