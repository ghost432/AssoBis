import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiCalendar, FiUser, FiTag, FiArrowRight, FiSearch } from 'react-icons/fi';
import axios from 'axios';
import api from '../lib/api';
import Header from '../components/Header';
import Footer from '../components/Footer';


export default function Presse() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('Tous');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

    useEffect(() => {
        const fetchArticles = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/api/blog?page=${page}&limit=15&category=${activeCategory}`);
                setArticles(res.data.articles);
                setPagination(res.data.pagination);
            } catch (err) {
                console.error('Erreur chargement articles:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchArticles();
    }, [page, activeCategory]);

    const handleCategoryChange = (cat) => {
        setActiveCategory(cat);
        setPage(1);
    };

    const filteredArticles = articles.filter(art => 
        art.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        art.excerpt.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen flex flex-col pt-20 bg-white dark:bg-dark-950">
            <Head>
                <title>Presse & Actualités | Assobis</title>
                <meta name="description" content="Découvrez les dernières actualités sur l'entrepreneuriat, le matching IA et l'écosystème startup en Belgique." />
            </Head>

            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="py-20 bg-dark-950 text-white relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary-600/10 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
                    <div className="container-app relative z-10">
                        <motion.h1 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-4xl md:text-6xl font-display font-black mb-6 italic"
                        >
                            Espace <span className="text-primary-500 text-glow">Presse</span>
                        </motion.h1>
                        <motion.p 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-xl text-white/60 max-w-2xl"
                        >
                            Dernières actualités, dossiers thématiques et conseils pour propulser votre aventure entrepreneuriale.
                        </motion.p>
                    </div>
                </section>

                {/* Filters & Search */}
                <section className="sticky top-20 z-30 bg-white/80 dark:bg-dark-950/80 backdrop-blur-md border-b border-dark-100 dark:border-dark-800 py-4 mb-12">
                    <div className="container-app flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto no-scrollbar">
                            <span className="text-sm font-bold mr-2 whitespace-nowrap">Catégories :</span>
                            {['Tous', 'Actualités', 'Conseils', 'Technologie', 'Juridique', 'Marché'].map(cat => (
                                <button 
                                    key={cat} 
                                    onClick={() => handleCategoryChange(cat)}
                                    className={`px-4 py-1.5 rounded-full border text-sm transition-colors whitespace-nowrap ${activeCategory === cat ? 'bg-primary-500 border-primary-500 text-white' : 'border-dark-100 dark:border-dark-800 hover:bg-dark-50 dark:hover:bg-dark-800'}`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                        <div className="relative w-full md:w-80">
                            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                            <input 
                                type="text"
                                placeholder="Rechercher un article..."
                                className="w-full pl-12 pr-4 h-12 rounded-full border border-dark-100 dark:border-dark-800 bg-white dark:bg-dark-900 focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </section>

                {/* Articles Grid */}
                <section className="pb-32 container-app">
                    {loading ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {[1,2,3].map(i => (
                                <div key={i} className="animate-pulse rounded-[2.5rem] bg-dark-50 dark:bg-dark-900 h-[450px]"></div>
                            ))}
                        </div>
                    ) : filteredArticles.length > 0 ? (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredArticles.map((art, i) => (
                                <motion.article
                                    key={art.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    className="group flex flex-col bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 overflow-hidden hover:shadow-2xl hover:shadow-primary-500/10 transition-all hover:border-primary-500/30"
                                >
                                    <Link href={`/presse/${art.slug}`} className="relative h-64 overflow-hidden">
                                        <img 
                                            src={art.image_url || '/images/matching_success_v2.png'} 
                                            alt={art.title}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                        <div className="absolute top-6 left-6 px-4 py-1.5 rounded-full bg-white/90 dark:bg-dark-950/90 backdrop-blur-md text-xs font-black uppercase tracking-wider text-primary-600 dark:text-primary-400 shadow-xl">
                                            {art.category}
                                        </div>
                                    </Link>
                                    <div className="p-8 flex-1 flex flex-col">
                                        <div className="flex items-center gap-4 text-xs text-dark-400 mb-4 font-bold border-b border-dark-100 dark:border-dark-800 pb-4">
                                            <span className="flex items-center gap-1.5"><FiCalendar className="text-primary-500" /> {new Date(art.published_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                            <span className="flex items-center gap-1.5"><FiUser className="text-primary-500" /> {art.author}</span>
                                        </div>
                                        <h2 className="text-2xl font-display font-bold mb-4 line-clamp-2 leading-tight group-hover:text-primary-500 transition-colors italic">
                                            <Link href={`/presse/${art.slug}`}>{art.title}</Link>
                                        </h2>
                                        <p className="text-dark-500 dark:text-dark-400 line-clamp-3 mb-8 leading-relaxed">
                                            {art.excerpt}
                                        </p>
                                        <div className="mt-auto flex items-center justify-between">
                                            <Link href={`/presse/${art.slug}`} className="text-primary-600 dark:text-primary-400 font-black text-sm uppercase tracking-widest flex items-center gap-2 group/link">
                                                Lire la suite 
                                                <FiArrowRight className="group-hover/link:translate-x-2 transition-transform h-5 w-5" />
                                            </Link>
                                        </div>
                                    </div>
                                </motion.article>
                            ))}
                        </div>
                    ) : (
                        <div className="py-20 text-center">
                            <h3 className="text-2xl font-bold mb-4">Aucun article trouvé</h3>
                            <button onClick={() => { setSearchTerm(''); setActiveCategory('Tous'); setPage(1); }} className="btn-primary px-8">Voir tous les articles</button>
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="mt-20 flex justify-center items-center gap-4">
                            <button 
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                                className="w-12 h-12 rounded-2xl bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-primary-500 transition-all font-black"
                            >
                                ←
                            </button>
                            <div className="flex gap-2">
                                {[...Array(pagination.totalPages)].map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setPage(i + 1)}
                                        className={`w-12 h-12 rounded-2xl font-black transition-all ${page === i + 1 ? 'bg-primary-500 text-white' : 'bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 hover:border-primary-500'}`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                            <button 
                                disabled={page === pagination.totalPages}
                                onClick={() => setPage(page + 1)}
                                className="w-12 h-12 rounded-2xl bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-primary-500 transition-all font-black"
                            >
                                →
                            </button>
                        </div>
                    )}
                </section>
            </main>

            <Footer />
        </div>
    );
}
