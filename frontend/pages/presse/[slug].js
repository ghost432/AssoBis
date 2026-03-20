import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { 
    FiCalendar, FiUser, FiTag, FiArrowLeft, 
    FiFacebook, FiTwitter, FiLinkedin, FiShare2,
    FiThumbsUp, FiThumbsDown, FiCheck, FiMail, FiArrowRight
} from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import axios from 'axios';
import api from '../../lib/api';
import Header from '../../components/Header';
import Footer from '../../components/Footer';


export default function ArticleDetail() {
    const router = useRouter();
    const { slug } = router.query;
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [feedbackSent, setFeedbackSent] = useState(false);
    const [similarArticles, setSimilarArticles] = useState([]);

    useEffect(() => {
        if (!slug) return;
        const fetchArticle = async () => {
            try {
                const res = await api.get(`/api/blog/${slug}`);
                setArticle(res.data);
                
                // Charger articles similaires
                const simRes = await api.get(`/api/blog/${res.data.id}/similar`);
                setSimilarArticles(simRes.data);
            } catch (err) {
                console.error('Erreur chargement article:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchArticle();
    }, [slug]);

    const handleFeedback = async (type) => {
        try {
            const res = await api.post(`/api/blog/${article.id}/feedback`, { type });
            setArticle(res.data.article);
            setFeedbackSent(true);
        } catch (err) {
            console.error('Erreur feedback:', err);
        }
    };

    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const shareText = article ? encodeURIComponent(article.title) : '';

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-dark-950">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary-500"></div>
        </div>
    );

    if (!article) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-dark-950">
            <h1 className="text-4xl font-display font-bold mb-8">Article non trouvé</h1>
            <Link href="/presse" className="btn-primary">Retour à la Presse</Link>
        </div>
    );

    return (
        <div className="min-h-screen flex flex-col pt-20 bg-white dark:bg-dark-950">
            <Head>
                <title>{article.title} | Presse | Assobis</title>
                <meta name="description" content={article.excerpt} />
            </Head>

            <Header />

            <main className="flex-1">
                {/* Article Hero */}
                <section className="relative h-[60vh] md:h-[70vh] w-full overflow-hidden">
                    <img 
                        src={article.image_url || '/images/matching_success_v2.png'} 
                        alt={article.title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/40 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 w-full py-20">
                        <div className="container-app">
                            <motion.div 
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="max-w-4xl"
                            >
                                <div className="inline-block px-4 py-1.5 rounded-full bg-primary-600/90 backdrop-blur-md text-white font-black text-xs uppercase tracking-widest mb-6">
                                    {article.category}
                                </div>
                                <h1 className="text-4xl md:text-7xl font-display font-black text-white mb-8 leading-tight italic">
                                    {article.title}
                                </h1>
                                <div className="flex flex-wrap items-center gap-8 text-white/70 font-bold text-sm">
                                    <span className="flex items-center gap-2"><FiUser className="text-primary-500" /> {article.author}</span>
                                    <span className="flex items-center gap-2"><FiCalendar className="text-primary-500" /> {new Date(article.published_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Article Content */}
                <section className="py-24 container-app">
                    <div className="flex flex-col lg:flex-row gap-20">
                        {/* Main Content */}
                        <div className="max-w-4xl mx-auto">
                            <Link href="/presse" className="inline-flex items-center gap-2 text-primary-500 font-bold mb-12 hover:-translate-x-2 transition-transform">
                                <FiArrowLeft /> Retour à tous les articles
                            </Link>
                            
                            <div 
                                className="prose prose-xl prose-indigo dark:prose-invert max-w-none leading-relaxed text-dark-800 dark:text-dark-200"
                                dangerouslySetInnerHTML={{ __html: article.content }}
                            />

                            {/* Share Section (Moved from sidebar) */}
                            <div className="mt-16 pt-16 border-t border-dark-100 dark:border-dark-800">
                                <h3 className="text-xl font-display font-bold mb-8 italic uppercase tracking-tight text-center">Partager sur les réseaux sociaux</h3>
                                <div className="flex flex-wrap justify-center gap-6">
                                    <a href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="w-14 h-14 rounded-2xl border border-dark-100 bg-white dark:bg-dark-900 flex items-center justify-center text-xl text-dark-400 hover:text-white hover:bg-blue-600 hover:border-blue-600 transition-all shadow-lg hover:scale-110">
                                        <FiFacebook />
                                    </a>
                                    <a href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`} target="_blank" rel="noopener noreferrer" className="w-14 h-14 rounded-2xl border border-dark-100 bg-white dark:bg-dark-900 flex items-center justify-center text-xl text-dark-400 hover:text-white hover:bg-sky-500 hover:border-sky-500 transition-all shadow-lg hover:scale-110">
                                        <FiTwitter />
                                    </a>
                                    <a href={`https://api.whatsapp.com/send?text=${shareText}%20${shareUrl}`} target="_blank" rel="noopener noreferrer" className="w-14 h-14 rounded-2xl border border-dark-100 bg-white dark:bg-dark-900 flex items-center justify-center text-xl text-dark-400 hover:text-white hover:bg-emerald-500 hover:border-emerald-500 transition-all shadow-lg hover:scale-110">
                                        <FaWhatsapp />
                                    </a>
                                    <a href={`mailto:?subject=${shareText}&body=${shareUrl}`} className="w-14 h-14 rounded-2xl border border-dark-100 bg-white dark:bg-dark-900 flex items-center justify-center text-xl text-dark-400 hover:text-white hover:bg-rose-500 hover:border-rose-500 transition-all shadow-lg hover:scale-110">
                                        <FiMail />
                                    </a>
                                    <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="w-14 h-14 rounded-2xl border border-dark-100 bg-white dark:bg-dark-900 flex items-center justify-center text-xl text-dark-400 hover:text-white hover:bg-indigo-700 hover:border-indigo-700 transition-all shadow-lg hover:scale-110">
                                        <FiLinkedin />
                                    </a>
                                </div>
                            </div>

                            {/* Useful Section */}
                            <div className="mt-32 p-12 rounded-[3rem] bg-dark-50 dark:bg-dark-900/50 border border-dark-100 dark:border-dark-800 text-center relative overflow-hidden group">
                                <div className="absolute inset-0 bg-primary-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                <div className="relative z-10">
                                    <h3 className="text-xl md:text-2xl font-display font-bold mb-6 italic uppercase tracking-tight">Cet article vous a été utile ?</h3>
                                    {!feedbackSent ? (
                                        <div className="flex justify-center gap-6">
                                            <button 
                                                onClick={() => handleFeedback('yes')}
                                                className="flex items-center gap-3 px-8 py-4 rounded-full bg-white dark:bg-dark-800 border-2 border-emerald-500/20 hover:border-emerald-500 hover:bg-emerald-500 hover:text-white transition-all font-bold shadow-xl"
                                            >
                                                <FiThumbsUp /> Oui
                                            </button>
                                            <button 
                                                onClick={() => handleFeedback('no')}
                                                className="flex items-center gap-3 px-8 py-4 rounded-full bg-white dark:bg-dark-800 border-2 border-rose-500/20 hover:border-rose-500 hover:bg-rose-500 hover:text-white transition-all font-bold shadow-xl"
                                            >
                                                <FiThumbsDown /> Non
                                            </button>
                                        </div>
                                    ) : (
                                        <motion.div 
                                            initial={{ scale: 0.8, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            className="flex flex-col items-center gap-4"
                                        >
                                            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-3xl text-emerald-500">
                                                <FiCheck />
                                            </div>
                                            <div>
                                                <p className="font-display font-bold text-xl uppercase tracking-widest text-emerald-500 mb-2">Merci pour votre contribution !</p>
                                                <div className="flex justify-center gap-8 text-sm font-bold text-dark-500">
                                                    <span className="flex items-center gap-2"><FiThumbsUp className="text-emerald-500" /> {article.useful_yes}</span>
                                                    <span className="flex items-center gap-2"><FiThumbsDown className="text-rose-500" /> {article.useful_no}</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Similar Articles Section */}
                {similarArticles.length > 0 && (
                    <section className="py-24 bg-dark-50 dark:bg-dark-900/30">
                        <div className="container-app">
                            <h2 className="text-3xl md:text-5xl font-display font-black mb-12 italic uppercase tracking-tighter">Articles <span className="text-primary-500">similaires</span></h2>
                            <div className="grid md:grid-cols-3 gap-8">
                                {similarArticles.map(art => (
                                    <Link key={art.id} href={`/presse/${art.slug}`} className="group bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 overflow-hidden hover:shadow-2xl transition-all">
                                        <div className="h-48 overflow-hidden">
                                            <img src={art.image_url || '/images/matching_success_v2.png'} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                        </div>
                                        <div className="p-8">
                                            <span className="text-[10px] font-black uppercase text-primary-500 tracking-widest mb-2 block">{art.category}</span>
                                            <h3 className="text-xl font-display font-bold mb-4 line-clamp-2 leading-tight group-hover:text-primary-500 transition-colors uppercase italic tracking-tighter">{art.title}</h3>
                                            <div className="flex items-center justify-between mt-auto">
                                                <span className="text-xs text-dark-400 font-bold">{new Date(art.published_at).toLocaleDateString()}</span>
                                                <FiArrowRight className="text-primary-500 group-hover:translate-x-2 transition-transform" />
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </section>
                )}
            </main>

            <Footer />
        </div>
    );
}
