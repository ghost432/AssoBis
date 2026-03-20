import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCheckCircle, FiTarget, FiZap, FiUsers, FiStar, FiHeart, FiShield, FiBriefcase, FiCalendar, FiSearch, FiTrendingUp, FiUser } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CardTalent from '../components/CardTalent';
import CardProjet from '../components/CardProjet';
import api from '../lib/api';

export default function Home() {
    const { user } = useAuth();
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchSector, setSearchSector] = useState('');
    const [sectors, setSectors] = useState([]);
    const [articles, setArticles] = useState([]);
    const [featuredTalents, setFeaturedTalents] = useState([]);
    const [topProjects, setTopProjects] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0);
    const scrollRef = useRef(null);
    const scrollTalentsRef = useRef(null);
    const scrollProjectsRef = useRef(null);

    useEffect(() => {
        api.get('/api/blog?limit=4')
            .then(res => setArticles(res.data.articles || []))
            .catch(err => console.error('Erreur chargement articles home:', err));
        
        // Fetch featured talents
        api.get('/api/users?type=associe&limit=10')
            .then(res => setFeaturedTalents(res.data.users || []))
            .catch(err => console.error('Erreur chargement talents home:', err));

        // Fetch top projects
        api.get('/api/projects?mis_en_avant=true&limit=10')
            .then(res => setTopProjects(res.data.projects || []))
            .catch(err => console.error('Erreur chargement projets home:', err));

        // Fetch sectors for the search form
        api.get('/api/sectors')
            .then(res => setSectors(res.data))
            .catch(err => console.error('Erreur chargement secteurs home:', err));
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            if (scrollRef.current) {
                const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
                const maxScroll = scrollWidth - clientWidth;
                if (scrollLeft >= maxScroll - 50) {
                    scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    const cardWidth = scrollRef.current.querySelector('div').offsetWidth + 24;
                    scrollRef.current.scrollBy({ left: cardWidth, behavior: 'smooth' });
                }
            }
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    // Auto-scroll for featured projects
    useEffect(() => {
        const interval = setInterval(() => {
            if (scrollProjectsRef.current) {
                const { scrollLeft, scrollWidth, clientWidth } = scrollProjectsRef.current;
                const maxScroll = scrollWidth - clientWidth;
                if (scrollLeft >= maxScroll - 50) {
                    scrollProjectsRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    const firstChild = scrollProjectsRef.current.querySelector('div');
                    if (firstChild) {
                        const cardWidth = firstChild.offsetWidth + 24; // 24 is the gap
                        const scrollAmount = clientWidth > 800 ? cardWidth * 4 : cardWidth;
                        scrollProjectsRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
                    }
                }
            }
        }, 4500);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            if (scrollTalentsRef.current && scrollTalentsRef.current.querySelector('div')) {
                const { scrollLeft, scrollWidth, clientWidth } = scrollTalentsRef.current;
                const maxScroll = scrollWidth - clientWidth;
                if (scrollLeft >= maxScroll - 50) {
                    scrollTalentsRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    const cardWidth = scrollTalentsRef.current.querySelector('div').offsetWidth + 24;
                    const scrollAmount = clientWidth > 800 ? cardWidth * 4 : cardWidth;
                    scrollTalentsRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
                }
            }
        }, 3500);
        return () => clearInterval(interval);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.append('q', searchQuery.trim());
        if (searchSector) params.append('secteur', searchSector);
        
        router.push(`/projets?${params.toString()}`);
    };

    const handleScroll = () => {
        if (scrollRef.current) {
            const { scrollLeft, clientWidth } = scrollRef.current;
            const index = Math.round(scrollLeft / clientWidth);
            setActiveIndex(index);
        }
    };

    return (
        <div className="min-h-screen flex flex-col pt-20">
            <Head>
                <title>Assobis | Trouvez votre associé ou projet en Belgique</title>
                <meta name="description" content="Plateforme belge de mise en relation entre porteurs de projets et talents / associés." />
            </Head>

            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="relative overflow-hidden bg-white pt-10 pb-4 md:pt-20 md:pb-8">
                    <div className="container-app relative z-10">
                        <div className="flex flex-col md:flex-row items-center gap-12 md:gap-4">
                            <div className="flex-1 text-center md:text-left">
                                <h1 className="text-4xl md:text-5xl lg:text-[3.25rem] font-display font-extrabold text-dark-950 tracking-tight leading-tight mb-6">
                                    Trouvez l'associé qui fera décoller votre projet.
                                </h1>
                                <p className="text-xl text-dark-500 mb-10 max-w-2xl leading-relaxed">
                                    <span className="font-bold text-primary-600 italic">Assobis</span> connecte les entrepreneurs en Belgique qui souhaitent créer ou rejoindre des projets ambitieux grâce à notre système de matching intelligent.
                                </p>

                                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                                    <Link href="/choix-profil" className="btn-primary text-lg px-8 py-4 h-16 shadow-xl shadow-primary-200">
                                        Démarrer mon projet
                                    </Link>
                                    <Link href="/talents" className="btn-secondary text-lg px-8 py-4 h-16">
                                        Devenir associé
                                    </Link>
                                </div>
                                
                                {/* Search Bar */}
                                <div className="mt-8 flex justify-center md:justify-start w-full">
                                    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row w-full max-w-3xl bg-white p-2 rounded-2xl shadow-xl border-2 border-dark-100">
                                        <div className="relative flex-1">
                                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400">
                                                <FiSearch size={22} />
                                            </div>
                                            <input 
                                                type="text" 
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                placeholder="Mots-clés..." 
                                                className="w-full pl-12 pr-4 py-3 h-14 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all text-dark-900 text-lg"
                                            />
                                        </div>
                                        <div className="w-px bg-dark-200 mx-2 hidden sm:block"></div>
                                        <div className="relative flex-1 mt-2 sm:mt-0">
                                            <select 
                                                value={searchSector}
                                                onChange={(e) => setSearchSector(e.target.value)}
                                                className="w-full pl-4 pr-10 py-3 h-14 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all text-dark-900 text-base appearance-none bg-transparent font-medium"
                                            >
                                                <option value="">Tous les secteurs</option>
                                                {sectors.map(s => (
                                                    <option key={s.id} value={s.name}>{s.name}</option>
                                                ))}
                                            </select>
                                            <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-dark-400">
                                                <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                                            </div>
                                        </div>
                                        <button 
                                            type="submit" 
                                            className="px-8 h-14 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition-colors shadow-md border-none flex items-center justify-center sm:ml-2 mt-2 sm:mt-0 text-lg"
                                        >
                                            Rechercher
                                        </button>
                                    </form>
                                </div>
                                
                                <div className="hidden md:flex mt-6 flex-wrap items-center justify-start gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                                    <div className="flex flex-col">
                                        <span className="text-2xl font-black text-dark-950">500+</span>
                                        <span className="text-[10px] uppercase font-bold tracking-widest text-dark-400">Projets lancés</span>
                                    </div>
                                    <div className="h-8 w-px bg-dark-200"></div>
                                    <div className="flex flex-col">
                                        <span className="text-2xl font-black text-dark-950">1.2k</span>
                                        <span className="text-[10px] uppercase font-bold tracking-widest text-dark-400">Talents actifs</span>
                                    </div>
                                    <div className="h-8 w-px bg-dark-200"></div>
                                    <div className="flex flex-col">
                                        <span className="text-2xl font-black text-dark-950">98%</span>
                                        <span className="text-[10px] uppercase font-bold tracking-widest text-dark-400">Satisfaction</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 relative w-full max-w-[600px] mt-2 md:mt-0 lg:ml-10">
                                {/* Circular Glow Backdrop */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] sm:w-[500px] sm:h-[500px] bg-gradient-to-tr from-primary-500/20 to-accent-500/20 rounded-full blur-3xl z-0"></div>
                                {/* Solid Circular shape for emphasis */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] bg-primary-500/5 rounded-full z-0 border border-white/40 shadow-2xl"></div>
                                
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ duration: 0.8 }}
                                    className="relative z-10 flex justify-center"
                                >
                                    <img src="/hero_entrepreneur.png" alt="Entrepreneur Assobis" className="w-[85%] h-auto drop-shadow-[0_20px_40px_rgba(0,0,0,0.15)] hero-float relative z-10" />
                                </motion.div>

                                {/* Floating Items Container - 6 Items */}
                                <div className="absolute inset-0 z-20 pointer-events-none">
                                    
                                    {/* 1. Top Left - Profile 1 */}
                                    <motion.div 
                                        initial={{ opacity: 0, x: -30, y: -20 }}
                                        animate={{ opacity: 1, x: 0, y: 0 }}
                                        transition={{ delay: 0.5, duration: 0.8 }}
                                        className="absolute top-10 -left-6 sm:-left-12 bg-white/95 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/50 pointer-events-auto hover:scale-105 transition-transform"
                                    >
                                        <div className="flex items-center gap-3">
                                            <img src="/avatar1.png" alt="Profil" className="w-10 h-10 rounded-full border-2 border-primary-100 object-cover" />
                                            <div>
                                                <p className="font-bold text-xs text-dark-900">Sarah. M</p>
                                                <p className="text-[10px] text-primary-600 font-bold uppercase tracking-wider">Investisseuse</p>
                                            </div>
                                        </div>
                                    </motion.div>

                                    {/* 2. Top Right - Profile 2 */}
                                    <motion.div 
                                        initial={{ opacity: 0, x: 30, y: -20 }}
                                        animate={{ opacity: 1, x: 0, y: 0 }}
                                        transition={{ delay: 0.6, duration: 0.8 }}
                                        className="absolute top-20 -right-4 sm:-right-8 bg-white/95 backdrop-blur-md p-2.5 rounded-2xl shadow-xl border border-white/50 pointer-events-auto hover:scale-105 transition-transform"
                                    >
                                        <div className="flex items-center gap-3">
                                            <img src="/avatar2.png" alt="Profil" className="w-9 h-9 rounded-full border-2 border-accent-100 object-cover" />
                                            <div>
                                                <p className="font-bold text-[11px] text-dark-900">Thomas. D</p>
                                                <p className="text-[9px] text-accent-600 font-bold uppercase tracking-wider">Expert Marketing</p>
                                            </div>
                                        </div>
                                    </motion.div>

                                    {/* 3. Middle Left - Bubble */}
                                    <motion.div 
                                        initial={{ opacity: 0, scale: 0 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.8, type: 'spring' }}
                                        className="absolute top-[45%] -left-8 sm:-left-16 bg-white p-1 rounded-full shadow-lg pointer-events-auto hover:scale-110 transition-transform cursor-pointer"
                                    >
                                        <img src="/avatar4.png" alt="Profil" className="w-12 h-12 rounded-full object-cover" />
                                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                                    </motion.div>

                                    {/* 4. Middle Right - Text Badge */}
                                    <motion.div 
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.9, duration: 0.6 }}
                                        className="absolute top-1/2 -right-4 sm:-right-12 bg-dark-900 text-white px-4 py-2.5 rounded-xl shadow-2xl pointer-events-auto rotate-3 hover:rotate-0 transition-transform"
                                    >
                                        <p className="text-[10px] font-bold tracking-widest uppercase flex items-center gap-2">
                                            <FiZap className="text-yellow-400" size={14} /> Startup en vue
                                        </p>
                                    </motion.div>

                                    {/* 5. Bottom Left - Need Tech */}
                                    <motion.div 
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 1.0, duration: 0.6 }}
                                        className="absolute bottom-24 -left-4 sm:-left-10 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border border-white/50 pointer-events-auto -rotate-3 hover:rotate-0 transition-transform"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                                                <FiSearch size={14} />
                                            </div>
                                            <p className="text-xs font-bold text-dark-800">Cherche associé Tech</p>
                                        </div>
                                    </motion.div>

                                    {/* 6. Bottom Right - Success Badge */}
                                    <motion.div 
                                        initial={{ opacity: 0, x: 30, y: 20 }}
                                        animate={{ opacity: 1, x: 0, y: 0 }}
                                        transition={{ delay: 0.7, duration: 0.8 }}
                                        className="absolute bottom-8 -right-4 sm:-right-8 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-green-100 pointer-events-auto hover:translate-y-[-5px] transition-transform"
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0">
                                                <FiCheckCircle size={20} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-bold text-green-600 uppercase tracking-widest mb-1">Match Parfait ! 🎉</p>
                                                <p className="text-sm font-bold text-dark-900 leading-tight">Projet "EcoMarket"<br/>lancé avec succès</p>
                                            </div>
                                        </div>
                                    </motion.div>
                                </div>
                            </div>
                        </div>

                        {/* Mobile Stats (Below Image) */}
                        <div className="md:hidden mt-8 flex flex-wrap items-center justify-center gap-6 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                            <div className="flex flex-col items-center">
                                <span className="text-3xl font-black text-dark-950">500+</span>
                                <span className="text-[11px] uppercase font-bold tracking-widest text-dark-400">Projets lancés</span>
                            </div>
                            <div className="h-8 w-px bg-dark-200"></div>
                            <div className="flex flex-col items-center">
                                <span className="text-3xl font-black text-dark-950">1.2k</span>
                                <span className="text-[11px] uppercase font-bold tracking-widest text-dark-400">Talents actifs</span>
                            </div>
                            <div className="h-8 w-px bg-dark-200"></div>
                            <div className="flex flex-col items-center">
                                <span className="text-3xl font-black text-dark-950">98%</span>
                                <span className="text-[11px] uppercase font-bold tracking-widest text-dark-400">Satisfaction</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Top Projects Slider Section */}
                {topProjects.length > 0 && (
                    <section className="pt-6 pb-10 md:pt-8 md:pb-12 bg-dark-50/50 dark:bg-dark-900/10 overflow-hidden">
                        <div className="container-app mb-12">
                            <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-6 text-center md:text-left">
                                <div>
                                    <h2 className="text-3xl md:text-5xl font-display font-bold mb-4 italic">Projets <span className="text-primary-600 text-glow">à la Une</span></h2>
                                    <p className="text-dark-500 max-w-xl">Les pépites de la communauté prêtes à décoller.</p>
                                </div>
                                <Link href="/projets/top" className="btn-secondary group flex items-center gap-3">
                                    Voir tous les tops <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>

                        <div className="container-app">
                            <div ref={scrollProjectsRef} className="flex gap-6 md:gap-8 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 md:px-4">
                                {topProjects.slice(0, 12).map((p) => (
                                    <div key={p.id} className="w-full flex-shrink-0 md:w-[calc(25%-1.5rem)] snap-center md:snap-start">
                                        <CardProjet projet={p} isTop={true} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {/* IA Matching Section (Redesigned) */}
                <section className="py-10 md:py-12 bg-white dark:bg-dark-950 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary-500/5 blur-[120px] rounded-full pointer-events-none"></div>
                    <div className="container-app relative z-10">
                        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
                            <motion.div 
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="flex-1 relative order-2 lg:order-1"
                            >
                                <div className="absolute inset-0 bg-gradient-to-tr from-primary-500/20 to-accent-500/20 blur-[80px] rounded-full"></div>
                                <div className="relative rounded-[2.5rem] p-2 bg-white/50 dark:bg-dark-900/50 backdrop-blur-sm border border-white/40 dark:border-dark-700 shadow-2xl">
                                    <img 
                                        src="/images/ia_success_people.png?v=3" 
                                        alt="Entrepreneurs à succès via Matching IA" 
                                        className="w-full rounded-[2rem] object-cover"
                                    />
                                    <div className="absolute -bottom-6 -right-6 bg-white dark:bg-dark-800 p-4 rounded-2xl shadow-xl border border-dark-100 dark:border-dark-700 flex items-center gap-4 animate-bounce-slow">
                                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                            <FiZap size={24} className="fill-current" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-dark-500">Score de compatibilité</p>
                                            <p className="text-2xl font-display font-black tracking-tight text-green-500">98%</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                            <motion.div 
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className="flex-1 order-1 lg:order-2 text-center lg:text-left"
                            >
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-bold text-sm mb-6 border border-primary-100 dark:border-primary-800/30">
                                    <FiZap /> Technologie exclusive
                                </div>
                                <h2 className="text-3xl md:text-5xl font-display font-bold mb-6 italic leading-tight">
                                    Découvrez notre <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-accent-500">IA de matching</span> avancé
                                </h2>
                                <p className="text-lg text-dark-600 dark:text-dark-400 mb-8 leading-relaxed">
                                    Ne laissez plus le hasard décider de l'avenir de votre entreprise. 
                                    Notre intelligence artificielle analyse vos besoins, vos compétences et vos 
                                    critères de personnalité pour vous proposer les profils les plus complémentaires. 
                                    Une approche data-driven pour des associations qui durent.
                                </p>
                                <ul className="space-y-4 mb-8 text-left max-w-md mx-auto lg:mx-0">
                                    {['Analyse sémantique des projets', 'Vérification de la complémentarité des soft-skills', 'Recommandations prédictives de succès'].map((item, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <div className="mt-1 sticky">
                                                <div className="w-5 h-5 rounded-full bg-primary-100 flex items-center justify-center text-primary-600">
                                                    <FiCheckCircle size={12} />
                                                </div>
                                            </div>
                                            <span className="font-medium text-dark-700 dark:text-dark-300">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link href="/ia-matching" className="btn-primary inline-flex items-center gap-3">
                                    Tester le matching <FiArrowRight />
                                </Link>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Accompagnement Section (Redesigned) */}
                <section className="py-10 md:py-12 bg-dark-50 dark:bg-dark-900/50">
                    <div className="container-app">
                        <div className="bg-gradient-to-br from-dark-900 to-primary-950 rounded-[3rem] p-10 md:p-16 lg:p-20 shadow-2xl overflow-hidden relative flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
                            {/* Décoration d'arrière plan */}
                            <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at right top, white, transparent 50%)' }}></div>
                            
                            <div className="flex-1 relative z-10 text-center lg:text-left">
                                <div className="inline-block px-4 py-2 rounded-xl bg-primary-500/20 border border-primary-500/30 text-primary-300 font-bold text-xs tracking-widest uppercase mb-6">
                                    Partenariat Exclusif
                                </div>
                                <h2 className="text-3xl md:text-5xl font-display font-bold mb-6 italic text-white leading-tight">
                                    Besoin d'un coup de main pour <span className="text-primary-400">vous lancer ?</span>
                                </h2>
                                <p className="text-lg text-dark-300 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                                    Parce que trouver le bon associé n'est que la première étape. Avec notre partenaire expert <strong>GestionPro</strong>, nous sécurisons et accélérons le lancement de votre activité.
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 text-left max-w-2xl mx-auto lg:mx-0">
                                    {['Business Plan sur mesure', 'Création d\'entreprise (BCE)', 'Rédaction des statuts', 'Contrats d\'association'].map((item, i) => (
                                        <div key={i} className="flex items-center gap-3 bg-white/5 rounded-xl p-3 border border-white/10">
                                            <FiCheckCircle className="text-primary-400 shrink-0" size={20} />
                                            <span className="text-white text-sm font-medium">{item}</span>
                                        </div>
                                    ))}
                                </div>
                                <Link 
                                    href="https://gestionpro.be" 
                                    target="_blank" 
                                    className="inline-flex items-center gap-3 px-8 py-4 bg-white text-dark-900 hover:bg-primary-50 rounded-2xl font-bold text-lg transition-all hover:shadow-xl hover:shadow-white/10 group"
                                >
                                    Découvrir l'accompagnement <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>

                            <div className="lg:w-[400px] shrink-0 relative z-10 hidden md:block">
                                <div className="bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-md border border-white/20 rounded-[2rem] p-8 transform rotate-3 hover:rotate-0 transition-transform duration-500">
                                    <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-primary-500/30">
                                        <FiTrendingUp className="text-white" size={32} />
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-2">GestionPro</h3>
                                    <p className="text-dark-300 text-sm mb-6">Le guichet d'entreprise de référence pour les startups de la communauté AssoBis.</p>
                                    <div className="space-y-3">
                                        <div className="h-2 bg-white/10 rounded-full w-full"></div>
                                        <div className="h-2 bg-white/10 rounded-full w-4/5"></div>
                                        <div className="h-2 bg-white/10 rounded-full w-5/6"></div>
                                    </div>
                                    <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between text-white">
                                        <span className="text-sm font-medium">Offre spéciale membres</span>
                                        <span className="font-bold text-primary-400">-15%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                {/* Comment ça marche : Redesigned Section */}
                <section className="py-10 md:py-12 bg-dark-50/30 dark:bg-dark-900/10 relative overflow-hidden">
                    {/* Background decorations */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-500/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent-500/5 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2"></div>
                    
                    <div className="container-app relative z-10 text-center">
                        <h2 className="text-3xl md:text-5xl font-display font-bold mb-4 italic">Comment ça <span className="text-primary-600">marche ?</span></h2>
                        <p className="text-dark-500 max-w-2xl mx-auto mb-16 text-lg">Trouvez la bonne personne ou le bon projet en trois étapes simples et laissez la magie opérer.</p>
                        
                        <div className="grid md:grid-cols-3 gap-8 relative">
                            {/* Connecting Line */}
                            <div className="hidden md:block absolute top-[50px] left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-transparent via-dark-200 dark:via-dark-700 to-transparent z-0"></div>

                            {[
                                { 
                                    step: "01", title: "Créez votre profil", 
                                    desc: "Détaillez vos compétences, vos ambitions ou le projet que vous portez en quelques clics.",
                                    icon: <FiUsers className="text-primary-600" size={28} />,
                                    color: "bg-primary-50 text-primary-600 border-primary-100"
                                },
                                { 
                                    step: "02", title: "L'IA vous connecte", 
                                    desc: "Notre algorithme analyse les données pour vous proposer les associations les plus pertinentes.",
                                    icon: <FiTarget className="text-accent-600" size={28} />,
                                    color: "bg-accent-50 text-accent-600 border-accent-100"
                                },
                                { 
                                    step: "03", title: "Lancez votre projet", 
                                    desc: "Discutez avec vos matchs, trouvez un accord et propulsez votre startup ensemble.",
                                    icon: <FiBriefcase className="text-green-600" size={28} />,
                                    color: "bg-green-50 text-green-600 border-green-100"
                                }
                            ].map((s, i) => (
                                <motion.div 
                                    key={i} 
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.2 }}
                                    className="relative z-10 flex flex-col items-center bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 rounded-3xl p-8 shadow-xl hover:-translate-y-2 transition-transform duration-300"
                                >
                                    <div className={`w-20 h-20 rounded-2xl ${s.color} border flex items-center justify-center shadow-inner mb-6 relative group-hover:scale-110 transition-transform`}>
                                        {s.icon}
                                        <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-dark-900 text-white flex items-center justify-center font-black text-xs shadow-lg">{s.step}</div>
                                    </div>
                                    <h4 className="text-2xl font-bold mb-4 text-dark-900 dark:text-white">{s.title}</h4>
                                    <p className="text-dark-500 leading-relaxed">{s.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                        <div className="mt-16">
                            <Link href="/choix-profil" className="btn-primary shadow-xl shadow-primary-200 px-10 py-4 text-lg">
                                Plonger dans l'aventure
                            </Link>
                        </div>
                    </div>
                </section>

                {featuredTalents.length > 0 && (
                    <section className="py-10 md:py-12 bg-white dark:bg-dark-950 overflow-hidden">
                        <div className="container-app mb-12">
                            <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-6 text-center md:text-left">
                                <div>
                                    <h2 className="text-3xl md:text-5xl font-display font-bold mb-4 italic">Nos Talents <span className="text-accent-500 text-glow">Vedettes</span></h2>
                                    <p className="text-dark-500 max-w-xl">Découvrez les profils les plus actifs et passionnés de la communauté.</p>
                                </div>
                                <Link href="/talents" className="btn-secondary group flex items-center gap-3">
                                    Parcourir les talents <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </div>
                        </div>

                        <div ref={scrollTalentsRef} className="flex gap-6 md:gap-8 overflow-x-auto no-scrollbar py-8 px-4 md:px-10 snap-x snap-mandatory">
                            {featuredTalents
                                .filter(t => t.current_plan?.toLowerCase() === 'standard' || t.current_plan?.toLowerCase() === 'premium')
                                .slice(0, 12)
                                .map((talent) => (
                                    <div key={talent.id} className="w-full flex-shrink-0 md:w-[calc(25%-1.5rem)] snap-center md:snap-start">
                                        <CardTalent unTalent={talent} />
                                    </div>
                                ))}
                        </div>
                    </section>
                )}
                
                {/* Testimonials Section */}
                <section className="py-10 md:py-12 bg-primary-600 text-white overflow-hidden relative">
                    <div className="container-app">
                        <h2 className="text-3xl md:text-5xl font-display font-bold mb-12 text-center italic">Ils ont trouvé leur associé sur Assobis</h2>
                        
                        <div className="relative group px-0 md:px-4">
                            <motion.div 
                                ref={scrollRef}
                                onScroll={handleScroll}
                                className="flex gap-6 overflow-x-auto pb-12 snap-x snap-mandatory scrollbar-hide no-scrollbar px-4"
                                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                            >
                                {[
                                    { name: "Sarah & Thomas", role: "Co-fondateurs de TechVibe", text: "Assobis nous a permis de nous trouver en seulement 2 semaines. L'IA avait vu juste !", img: "/avatar4.png" },
                                    { name: "Marc & Antoine", role: "Projet BioFood", text: "Une rencontre humaine incroyable avant tout. Merci à l'équipe d'Assobis.", img: "/avatar2.png" },
                                    { name: "Julie & Pierre", role: "App Mobile Health", text: "Le kit Assobis nous a aidé à poser les bases juridiques de notre association.", img: "/avatar1.png" },
                                    { name: "Elena & Lucas", role: "EcoStore Brussels", text: "Nous cherchions quelqu'un avec les mêmes valeurs écologiques. Trouvé !", img: "/avatar4.png" },
                                    { name: "Sophie & David", role: "FinTech Solution", text: "La complémentarité technique était parfaite. Le matching IA est bluffant.", img: "/images/avatar-1.jpg" },
                                    { name: "Nicolas & Amélie", role: "EduTech Hub", text: "On ne pensait pas trouver un associé si vite. Une plateforme indispensable.", img: "/images/avatar-2.jpg" },
                                    { name: "Hugo & Clara", role: "ArtSpace Studio", text: "L'accompagnement GestionPro nous a vraiment débloqués pour le lancement.", img: "/images/avatar-3.jpg" },
                                    { name: "Maxime & Léa", role: "GreenEnergy Lab", text: "Des profils de très haute qualité. On recommande à 100% !", img: "/images/avatar-4.jpg" },
                                    { name: "Julien & Sofia", role: "Foodie Marketplace", text: "Enfin un site sérieux pour entreprendre en Belgique. Merci Assobis !", img: "/avatar3.png" }
                                ].map((t, i) => (
                                    <motion.div 
                                        key={i} 
                                        className="w-[calc(100%-2rem)] md:w-[calc(33.333%-1rem)] flex-shrink-0 snap-center bg-white/10 backdrop-blur-md rounded-[2.5rem] p-8 border border-white/20 flex flex-col justify-between"
                                        whileHover={{ y: -5 }}
                                    >
                                        <div>
                                            <div className="flex items-center gap-4 mb-6">
                                                <img src={t.img} alt={t.name} className="w-16 h-16 rounded-2xl object-cover border-2 border-primary-400" />
                                                <div>
                                                    <p className="font-bold text-lg">{t.name}</p>
                                                    <p className="text-sm opacity-60 uppercase tracking-widest leading-tight">{t.role}</p>
                                                </div>
                                            </div>
                                            <p className="text-lg italic opacity-90 leading-relaxed mb-6">"{t.text}"</p>
                                        </div>
                                        <div className="flex gap-1 text-yellow-400"><FiStar /><FiStar /><FiStar /><FiStar /><FiStar /></div>
                                    </motion.div>
                                ))}
                            </motion.div>

                            {/* Indications visuelles de scroll */}
                            <div className="flex justify-center gap-2 mt-4">
                                {[...Array(9)].map((_, dot) => (
                                    <div 
                                        key={dot} 
                                        className={`w-2 h-2 rounded-full transition-all duration-300 ${activeIndex === dot ? 'bg-white w-6' : 'bg-white/30'}`} 
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* About Us Summary */}
                <section className="py-10 md:py-12 bg-white dark:bg-dark-950">
                    <div className="container-app flex flex-col lg:flex-row items-center gap-20">
                        <div className="flex-1">
                            <h2 className="text-3xl md:text-5xl font-display font-bold mb-8 italic">À propos d'Assobis</h2>
                            <p className="text-xl text-dark-500 mb-8 leading-relaxed">
                                Plus qu'une plateforme, Assobis est un catalyseur d'entrepreneuriat en Belgique. Nous croyons que la réussite d'un projet repose à 90% sur l'humain. 
                                Notre mission est de briser les barrières et de créer des ponts entre les idées et les talents.
                            </p>
                            <div className="grid grid-cols-2 gap-8 mb-10">
                                <div className="flex items-center gap-4 text-dark-900 dark:text-white font-bold text-lg">
                                    <FiHeart className="text-primary-600" /> Passion Humaine
                                </div>
                                <div className="flex items-center gap-4 text-dark-900 dark:text-white font-bold text-lg">
                                    <FiShield className="text-primary-600" /> Sécurité & Confiance
                                </div>
                            </div>
                            <Link href="/a-propos" className="btn-primary">Découvrir notre histoire</Link>
                        </div>
                        <div className="flex-1 w-full h-[400px] bg-dark-100 dark:bg-dark-900 rounded-[3rem] overflow-hidden relative group">
                            <img src="/images/about_hero.png" alt="Equipe Assobis" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                        </div>
                    </div>
                </section>

                {/* Press / Blog Section */}
                <section className="py-10 md:py-12 bg-dark-50 dark:bg-dark-900/30">
                    <div className="container-app">
                        <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-16 gap-6 text-center md:text-left">
                            <div>
                                <h2 className="text-3xl md:text-5xl font-display font-bold mb-4 italic">Espace <span className="text-primary-600 text-glow">Presse</span></h2>
                                <p className="text-dark-500 max-w-xl">Suivez toute l'actualité d'Assobis et découvrez nos conseils pour réussir votre association.</p>
                            </div>
                            <Link href="/presse" className="btn-primary group flex items-center gap-3">
                                Voir tous les articles <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {articles.map((art, i) => (
                                <motion.div 
                                    key={art.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    className="group bg-white dark:bg-dark-900 rounded-[2rem] overflow-hidden border border-dark-100 dark:border-dark-800 flex flex-col hover:shadow-2xl transition-all"
                                >
                                    <Link href={`/presse/${art.slug}`} className="h-48 overflow-hidden">
                                        <img src={art.image_url || '/images/matching_success_v2.png'} alt={art.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                    </Link>
                                    <div className="p-6 flex-1 flex flex-col">
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary-500 mb-3">
                                            <FiCalendar size={12} /> {new Date(art.published_at).toLocaleDateString()}
                                        </div>
                                        <h3 className="font-display font-bold text-lg mb-3 line-clamp-2 italic group-hover:text-primary-500 transition-colors uppercase">
                                            <Link href={`/presse/${art.slug}`}>{art.title}</Link>
                                        </h3>
                                        <p className="text-sm text-dark-500 line-clamp-2 mb-6">
                                            {art.excerpt}
                                        </p>
                                        <Link href={`/presse/${art.slug}`} className="mt-auto text-xs font-black uppercase tracking-widest flex items-center gap-1 group/btn">
                                            Lire plus <FiArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
                                        </Link>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Section Final */}
                <section className="py-10 md:py-12 bg-white dark:bg-dark-950">
                    <div className="container-app">
                        <div className="relative rounded-[4rem] overflow-hidden bg-gradient-to-br from-primary-600 to-accent-600 p-12 md:p-20 text-center text-white shadow-2xl transition-transform hover:scale-[1.01] duration-700">
                            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('/images/auth-bg.jpg')] bg-cover bg-center"></div>
                            <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
                            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-accent-400/20 rounded-full blur-3xl"></div>
                            
                            <div className="relative z-10">
                                <motion.h2 
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    className="text-4xl md:text-6xl font-display font-black mb-8 italic drop-shadow-lg leading-tight"
                                >
                                    Plus qu'un clic pour changer <br/> votre destin d'entrepreneur.
                                </motion.h2>
                                <motion.p 
                                    initial={{ opacity: 0 }}
                                    whileInView={{ opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                    viewport={{ once: true }}
                                    className="text-xl text-primary-50 mb-12 max-w-2xl mx-auto font-medium"
                                >
                                    Rejoignez la plus grande communauté d'associés et porteurs de projets en Belgique.
                                </motion.p>
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.4 }}
                                    viewport={{ once: true }}
                                    className="flex flex-col sm:flex-row items-center justify-center gap-6"
                                >
                                    <Link href="/choix-profil" className="w-full sm:w-auto px-12 py-5 bg-white text-primary-600 rounded-2xl font-black text-xl hover:shadow-2xl hover:shadow-white/20 transition-all">
                                        Commencer gratuitement
                                    </Link>
                                    <Link href="/projets" className="w-full sm:w-auto px-12 py-5 bg-primary-700/30 backdrop-blur-md border-2 border-white/30 text-white rounded-2xl font-bold text-xl hover:bg-white/10 transition-all">
                                        Explorer les projets
                                    </Link>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
