import { useState, useEffect } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import { FiBriefcase, FiLayers, FiCheckCircle } from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { sectorsAPI } from '../lib/api';

export default function Competences() {
    const [sectors, setSectors] = useState([]);
    const [selectedSector, setSelectedSector] = useState(null);
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSectors = async () => {
            try {
                const res = await sectorsAPI.getAll();
                setSectors(res.data);
                if (res.data.length > 0) {
                    handleSectorSelect(res.data[0]);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchSectors();
    }, []);

    const handleSectorSelect = async (sector) => {
        setSelectedSector(sector);
        try {
            const res = await sectorsAPI.getSkills(sector.id);
            setSkills(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen bg-white dark:bg-dark-950 pt-20">
            <Head><title>Secteurs & Compétences | Assobis</title></Head>
            <Header />

            <main className="py-16 md:py-24">
                <div className="container-app">
                    <div className="text-center md:text-left mb-16">
                        <h1 className="text-4xl md:text-6xl font-display font-black italic uppercase tracking-tighter">
                            Nos <span className="text-primary-500">Compétences</span>
                        </h1>
                        <p className="text-lg text-dark-500 max-w-2xl mt-4">
                            Explorez les secteurs d'activité et les expertises disponibles sur la plateforme pour trouver le partenaire idéal.
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-10">
                        {/* Secteurs List */}
                        <div className="lg:col-span-4 space-y-4">
                            <h2 className="text-sm font-black uppercase text-dark-400 tracking-widest mb-6 flex items-center gap-2">
                                <FiLayers /> Secteurs d'activité
                            </h2>
                            <div className="space-y-2">
                                {sectors.map(sector => (
                                    <button
                                        key={sector.id}
                                        onClick={() => handleSectorSelect(sector)}
                                        className={`w-full text-left px-6 py-4 rounded-2xl font-bold transition-all border-2 ${
                                            selectedSector?.id === sector.id
                                                ? 'bg-primary-500 border-primary-500 text-white shadow-xl shadow-primary-500/20'
                                                : 'bg-dark-50 dark:bg-dark-900/50 border-transparent hover:border-dark-100 dark:hover:border-dark-800 text-dark-700 dark:text-dark-300'
                                        }`}
                                    >
                                        {sector.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Skills Display */}
                        <div className="lg:col-span-8">
                            {selectedSector ? (
                                <motion.div
                                    key={selectedSector.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="bg-dark-50 dark:bg-dark-900/30 rounded-[3rem] p-8 md:p-12 border border-dark-100 dark:border-dark-800"
                                >
                                    <div className="flex items-center gap-4 mb-10">
                                        <div className="w-16 h-16 rounded-3xl bg-primary-500 flex items-center justify-center text-white shadow-lg shadow-primary-500/30">
                                            <FiBriefcase size={32} />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl md:text-3xl font-display font-black uppercase italic italic">{selectedSector.name}</h3>
                                            <p className="text-dark-500 font-medium">Expertises recommandées dans ce domaine</p>
                                        </div>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {skills.map(skill => (
                                            <div
                                                key={skill.id}
                                                className="flex items-center gap-4 p-5 rounded-2xl bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 shadow-sm"
                                            >
                                                <div className="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-500">
                                                    <FiCheckCircle size={18} />
                                                </div>
                                                <span className="font-bold text-dark-800 dark:text-dark-200">{skill.name}</span>
                                            </div>
                                        ))}
                                        {skills.length === 0 && (
                                            <p className="col-span-full text-center py-10 text-dark-400 italic">Aucune compétence spécifique listée pour ce secteur pour le moment.</p>
                                        )}
                                    </div>
                                </motion.div>
                            ) : (
                                <div className="h-full flex items-center justify-center text-dark-400 italic py-24">
                                    Sélectionnez un secteur pour voir les compétences...
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
