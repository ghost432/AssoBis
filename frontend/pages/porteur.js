import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { FiLoader, FiUserX } from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SearchFilters from '../components/SearchFilters';
import CardTalent from '../components/CardTalent';
import Pagination from '../components/Pagination';
import api from '../lib/api';

export default function Porteurs() {
    const [porteurs, setPorteurs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({ page: 1, pages: 1 });
    const [currentFilters, setCurrentFilters] = useState({});

    const fetchPorteurs = useCallback(async (filters = {}, page = 1) => {
        setLoading(true);
        setCurrentFilters(filters);
        try {
            const queryParams = new URLSearchParams({ 
                ...filters, 
                type: 'porteur',
                page 
            }).toString();
            const res = await api.get(`/api/users?${queryParams}`);
            setPorteurs(res.data.users || []);
            setPagination({
                page: res.data.page || 1,
                pages: res.data.pages || 1
            });
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Erreur lors du chargement des porteurs.');
        } finally {
            setLoading(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }, []);

    useEffect(() => {
        fetchPorteurs();
    }, [fetchPorteurs]);

    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50">
            <Head>
                <title>Les Porteurs | Assobis</title>
            </Head>

            <Header />

            <main className="flex-1 container-app py-12">
                <div className="mb-10 text-center md:text-left">
                    <h1 className="text-3xl md:text-4xl font-display font-bold text-dark-950 mb-4">
                        Trouvez les <span className="gradient-text">porteurs</span> de projets
                    </h1>
                    <p className="text-lg text-dark-500 max-w-2xl">
                        Découvrez les entrepreneurs et visionnaires belges qui cherchent des partenaires pour propulser leurs idées.
                    </p>
                </div>

                <SearchFilters onSearch={fetchPorteurs} type="porteur" />

                {loading ? (
                    <div className="flex flex-col flex-1 items-center justify-center py-24">
                        <FiLoader className="animate-spin text-primary-500 mb-4" size={40} />
                        <p className="text-dark-500 font-medium tracking-wide">Chargement des porteurs...</p>
                    </div>
                ) : error ? (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-center shadow-sm">
                        {error}
                    </div>
                ) : porteurs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl shadow-sm border border-dark-100">
                        <div className="w-16 h-16 bg-dark-100 text-dark-400 rounded-full flex items-center justify-center mb-4">
                            <FiUserX size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-dark-900 mb-2">Aucun porteur trouvé</h3>
                        <p className="text-dark-500 max-w-md">Modifiez vos critères pour affiner la recherche.</p>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        {porteurs.map((porteur, idx) => (
                            <motion.div
                                key={porteur.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.3, delay: idx * 0.05 }}
                            >
                                <CardTalent unTalent={porteur} />
                            </motion.div>
                        ))}
                    </motion.div>
                )}

                <Pagination 
                    currentPage={pagination.page} 
                    totalPages={pagination.pages} 
                    onPageChange={(page) => fetchPorteurs(currentFilters, page)} 
                />
            </main>

            <Footer />
        </div>
    );
}
