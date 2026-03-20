import { useState, useEffect } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { FiLoader } from 'react-icons/fi';
import { FaEuroSign } from 'react-icons/fa';
import Header from '../components/Header';
import Footer from '../components/Footer';
import SearchFilters from '../components/SearchFilters';
import CardTalent from '../components/CardTalent';
import api from '../lib/api';

export default function Investisseurs() {
    const [investisseurs, setInvestisseurs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchInvestisseurs = async (filters = {}) => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams({ ...filters, type: 'investisseur' }).toString();
            const res = await api.get(`/api/users?${queryParams}`);
            setInvestisseurs(res.data.users || []);
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Erreur lors du chargement des investisseurs.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvestisseurs();
    }, []);

    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50">
            <Head>
                <title>Les Investisseurs | Assobis</title>
            </Head>

            <Header />

            <main className="flex-1 container-app py-12">
                <div className="mb-10 text-center md:text-left">
                    <h1 className="text-3xl md:text-4xl font-display font-bold text-dark-950 mb-4">
                        Trouvez le bon <span className="text-primary-600">Investisseur</span>
                    </h1>
                    <p className="text-lg text-dark-500 max-w-2xl">
                        Des business angels et fonds d'investissement prêts à propulser votre projet.
                    </p>
                </div>

                <SearchFilters onSearch={fetchInvestisseurs} type="investisseur" />

                {loading ? (
                    <div className="flex flex-col flex-1 items-center justify-center py-24">
                        <FiLoader className="animate-spin text-primary-500 mb-4" size={40} />
                        <p className="text-dark-500 font-medium tracking-wide">Recherche en cours...</p>
                    </div>
                ) : error ? (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl text-center shadow-sm">
                        {error}
                    </div>
                ) : investisseurs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl shadow-sm border border-dark-100">
                        <div className="w-16 h-16 bg-dark-100 text-dark-400 rounded-full flex items-center justify-center mb-4">
                            <FaEuroSign size={24} />
                        </div>
                        <h3 className="text-xl font-bold text-dark-900 mb-2">Aucun investisseur trouvé</h3>
                        <p className="text-dark-500 max-w-md">Modifiez vos critères pour trouver le bon partenaire financier.</p>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        {investisseurs.map((inv, idx) => (
                            <motion.div
                                key={inv.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.3, delay: idx * 0.05 }}
                            >
                                <CardTalent unTalent={inv} />
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </main>

            <Footer />
        </div>
    );
}
