import Head from 'next/head';
import Link from 'next/link';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';
import { FiHome, FiSearch, FiAlertCircle } from 'react-icons/fi';

export default function Custom404() {
    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50 dark:bg-dark-950 font-body">
            <Head>
                <title>Page non trouvée | Assobis</title>
                <meta name="description" content="Désolé, la page que vous recherchez n'existe pas ou a été déplacée." />
            </Head>

            <Header />

            <main className="flex-1 flex items-center justify-center py-20 px-4">
                <div className="max-w-2xl w-full text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        className="mb-12 relative inline-block"
                    >
                        <div className="text-[12rem] md:text-[15rem] font-display font-black text-primary-600/10 leading-none select-none">
                            404
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-24 h-24 md:w-32 md:h-32 bg-white dark:bg-dark-900 rounded-3xl shadow-xl flex items-center justify-center border border-dark-100 dark:border-dark-800 transform rotate-12">
                                <FiAlertCircle size={60} className="text-primary-600 -rotate-12" />
                            </div>
                        </div>
                    </motion.div>

                    <motion.h1 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-3xl md:text-5xl font-display font-bold text-dark-900 dark:text-white mb-6"
                    >
                        Oups ! Cette page est introuvable.
                    </motion.h1>

                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        className="text-xl text-dark-500 dark:text-dark-400 mb-12 max-w-lg mx-auto leading-relaxed"
                    >
                        Désolé, le lien que vous avez suivi est peut-être rompu ou la page a été supprimée définitivement.
                    </motion.p>

                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.4 }}
                        className="flex flex-wrap items-center justify-center gap-4"
                    >
                        <Link href="/" className="btn-primary flex items-center gap-2 px-8 h-14 rounded-2xl text-lg shadow-lg shadow-primary-500/20">
                            <FiHome size={20} /> Retour à l'accueil
                        </Link>
                        <Link href="/projets" className="btn-ghost border-2 border-dark-200 dark:border-dark-700 hover:bg-white dark:hover:bg-dark-900 px-8 h-14 rounded-2xl text-lg">
                            <FiSearch size={20} /> Parcourir les projets
                        </Link>
                    </motion.div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
