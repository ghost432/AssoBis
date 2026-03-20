import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { FiLoader, FiTerminal, FiSearch } from 'react-icons/fi';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import SearchFilters from '../../../components/SearchFilters';
import CardProjet from '../../../components/CardProjet';
import Pagination from '../../../components/Pagination';
import api from '../../../lib/api';
import DashboardLayout from '../../../components/DashboardLayout';
import { useAuth } from '../../../context/AuthContext';

export default function Recommandations() {
    const { user } = useAuth();
    const [projets, setProjets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSearching, setIsSearching] = useState(false);
    const [pagination, setPagination] = useState({ page: 1, pages: 1 });
    const [currentFilters, setCurrentFilters] = useState({});

    const fetchRecommandations = useCallback(async (page = 1) => {
        setLoading(true);
        setIsSearching(false);
        try {
            const res = await api.get(`/api/projects/recommandes/me?page=${page}`);
            setProjets(res.data.projects || []);
            setPagination({
                page: res.data.page || 1,
                pages: res.data.pages || 1
            });
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Erreur lors du chargement des recommandations.');
        } finally {
            setLoading(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, []);

    const handleSearch = useCallback(async (filters, page = 1) => {
        setLoading(true);
        setIsSearching(true);
        setCurrentFilters(filters);
        try {
            const queryParams = new URLSearchParams({ ...filters, page }).toString();
            const res = await api.get(`/api/projects?${queryParams}`);
            setProjets(res.data.projects || []);
            setPagination({
                page: res.data.page || 1,
                pages: res.data.pages || 1
            });
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Erreur lors de la recherche.');
        } finally {
            setLoading(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, []);

    useEffect(() => {
        if (user) {
            fetchRecommandations();
        }
    }, [user, fetchRecommandations]);

    return (
        <DashboardLayout activeTab="decouvrir">
            <Head>
                <title>Recommandations | Assobis</title>
            </Head>

            <div className="mb-10 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                    <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-600">
                        <img src="/verification-du-badge-alt.png" alt="Badge" className="w-6 h-6 object-contain" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-display font-bold text-dark-950">
                        Projets <span className="gradient-text">Recommandés</span>
                    </h1>
                </div>
                <p className="text-lg text-dark-500 max-w-2xl">
                    {isSearching 
                        ? "Résultats de votre recherche personnalisée." 
                        : "Basé sur votre profil, voici les projets qui pourraient vous intéresser."}
                </p>
            </div>

            <SearchFilters onSearch={handleSearch} type="projet" />

            {loading ? (
                <div className="flex flex-col items-center justify-center py-24">
                    <FiLoader className="animate-spin text-primary-500 mb-4" size={40} />
                    <p className="text-dark-500 font-medium tracking-wide animate-pulse">Analyse des opportunités...</p>
                </div>
            ) : error ? (
                <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-[2rem] text-center shadow-sm">
                    {error}
                </div>
            ) : projets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-[2rem] border border-dark-100 shadow-sm px-4">
                    <div className="w-16 h-16 bg-dark-100 text-dark-400 rounded-full flex items-center justify-center mb-4">
                        <FiTerminal size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-dark-900 mb-2">Aucun projet trouvé</h3>
                    <p className="text-dark-500 max-w-md">
                        {isSearching 
                            ? "Essayez d'autres filtres pour trouver votre bonheur." 
                            : "Complétez votre profil pour obtenir des recommandations ciblées !"}
                    </p>
                    {!isSearching && (
                        <a href="/profil/editer" className="btn-primary mt-6">Compléter mon profil</a>
                    )}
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
                                <CardProjet projet={projet} isRecommended={true} />
                            </motion.div>
                        ))}
                </motion.div>
            )}

            <Pagination 
                currentPage={pagination.page} 
                totalPages={pagination.pages} 
                onPageChange={(page) => isSearching ? handleSearch(currentFilters, page) : fetchRecommandations(page)} 
            />
        </DashboardLayout>
    );
}
