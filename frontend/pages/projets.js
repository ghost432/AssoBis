import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { FiLoader, FiTerminal } from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SearchFilters from '../components/SearchFilters';
import CardProjet from '../components/CardProjet';
import Pagination from '../components/Pagination';
import api from '../lib/api';

export default function Projets() {
    const [projets, setProjets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({ page: 1, pages: 1 });
    const [currentFilters, setCurrentFilters] = useState({});

    const fetchProjets = useCallback(async (filters = {}, page = 1) => {
        setLoading(true);
        setCurrentFilters(filters);
        try {
            const queryParams = new URLSearchParams({
                ...filters,
                page
            }).toString();
            const res = await api.get(`/api/projects?${queryParams}`);
            setProjets(res.data.projects || []);
            setPagination({
                page: res.data.page || 1,
                pages: res.data.pages || 1
            });
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Erreur lors du chargement des projets.');
        } finally {
            setLoading(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, []);

    // Plus besoin de fetch initial ici car SearchFilters s'en charge au montage via onSearch
    useEffect(() => {
        // fetchProjets(); 
    }, []);

    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50">
            <Head>
                <title>Les Projets | Assobis</title>
            </Head>

            <Header />

            <main className="flex-1 container-app py-12">
                <div className="mb-10 text-center md:text-left">
                    <h1 className="text-3xl md:text-4xl font-display font-bold text-dark-950 mb-4">
                        Découvrez nos <span className="gradient-text">pépites belges</span>
                    </h1>
                    <p className="text-lg text-dark-500 max-w-2xl">
                        Explorez les projets ambitieux qui cherchent leurs futurs associés ou investisseurs.
                        Utilisez les filtres pour affiner votre recherche.
                    </p>
                </div>

                <SearchFilters onSearch={fetchProjets} type="projet" />

                {loading ? (
                    <div className="flex flex-col flex-1 items-center justify-center py-24">
                        <FiLoader className="animate-spin text-primary-500 mb-4" size={40} />
                        <p className="text-dark-500 font-medium tracking-wide animate-pulse">Recherche en cours...</p>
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
                        <h3 className="text-xl font-bold text-dark-900 mb-2">Aucun projet trouvé</h3>
                        <p className="text-dark-500 max-w-md">Modifiez vos critères de recherche ou revenez plus tard, de nouveaux projets sont ajoutés chaque jour !</p>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        {projets.map((projet, idx) => (
                            <motion.div
                                key={projet.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: idx * 0.05 }}
                            >
                                <CardProjet projet={projet} isRecommended={projet.mis_en_avant} />
                            </motion.div>
                        ))}
                    </motion.div>
                )}

                <Pagination 
                    currentPage={pagination.page} 
                    totalPages={pagination.pages} 
                    onPageChange={(page) => fetchProjets(currentFilters, page)} 
                />
            </main>

            <Footer />
        </div>
    );
}
