import Head from 'next/head';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';

export default function MentionsLegales() {
    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50 dark:bg-dark-950">
            <Head>
                <title>Mentions Légales & Cookies | Assobis</title>
                <meta name="description" content="Mentions légales et politique des cookies de la plateforme Assobis - Dreambis SRL" />
            </Head>

            <Header />

            <main className="flex-1 container-app py-16 md:py-24">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-4xl mx-auto bg-white dark:bg-dark-900 rounded-[2.5rem] p-8 md:p-16 shadow-xl border border-dark-100 dark:border-dark-800"
                >
                    <h1 className="text-4xl md:text-5xl font-display font-bold text-dark-950 dark:text-white mb-8">
                        Mentions légales & Cookies
                    </h1>

                    <div className="prose prose-lg dark:prose-invert max-w-none space-y-10 text-dark-700 dark:text-dark-300 leading-relaxed">
                        
                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-6 flex items-center gap-3">
                                <span className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center text-sm font-bold">1</span>
                                Éditeur de la plateforme
                            </h2>
                            <div className="bg-dark-50 dark:bg-dark-950 p-8 rounded-3xl border border-dark-100 dark:border-dark-800 space-y-2">
                                <p className="text-xl font-bold text-dark-900 dark:text-white">Dreambis SRL</p>
                                <p>Rue d’Havré 9</p>
                                <p>7000 Mons – Belgique</p>
                                <p className="font-mono text-sm text-primary-600 font-bold pt-2">BCE : 0798.656.725</p>
                                <p className="pt-4 flex items-center gap-2">
                                    <span className="font-bold">Contact :</span> 
                                    <a href="mailto:support@assobis.be" className="text-primary-600 hover:underline">support@assobis.be</a>
                                </p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-6 flex items-center gap-3">
                                <span className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center text-sm font-bold">2</span>
                                Hébergement du site
                            </h2>
                            <p>
                                Le site <strong>assobis.be</strong> est hébergé par la société <strong>Hostinger International Ltd.</strong>, dont le siège social est situé :
                            </p>
                            <div className="bg-dark-50 dark:bg-dark-950 p-6 rounded-2xl mt-4 border border-dark-100 dark:border-dark-800 text-sm">
                                <p>61 Lordou Vironos Street</p>
                                <p>6023 Larnaca, Chypre</p>
                                <p className="pt-2"><a href="https://www.hostinger.fr" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">www.hostinger.fr</a></p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-6 flex items-center gap-3">
                                <span className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center text-sm font-bold">3</span>
                                Propriété intellectuelle
                            </h2>
                            <p>
                                Sauf mention contraire, tous les éléments accessibles sur le site (textes, images, graphismes, logo, icônes, sons, logiciels, etc.) restent la propriété exclusive de leurs auteurs, en ce qui concerne les droits de propriété intellectuelle ou les droits d'usage.
                            </p>
                            <p>
                                Toute reproduction, représentation, modification, publication, adaptation de tout ou partie des éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite, sauf autorisation écrite préalable de <strong>Dreambis SRL</strong>.
                            </p>
                        </section>

                        <section className="pt-10 border-t border-dark-100 dark:border-dark-800">
                            <h2 className="text-3xl font-display font-bold text-dark-900 dark:text-white mb-8">Politique relative aux Cookies</h2>
                            
                            <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-4">Qu'est-ce qu'un cookie ?</h3>
                            <p>
                                Un "cookie" est un petit fichier d'information envoyé sur le navigateur de l'Utilisateur et enregistré au sein du terminal de l'Utilisateur (PC, smartphone). Ce fichier comprend des informations telles que le nom de domaine de l'Utilisateur, le fournisseur d'accès Internet, le système d'exploitation, ainsi que la date et l'heure d'accès.
                            </p>

                            <h3 className="text-xl font-bold text-dark-900 dark:text-white mt-8 mb-4">Utilisation des cookies sur Assobis</h3>
                            <p>
                                Assobis utilise des cookies pour améliorer votre expérience de navigation et analyser l'utilisation du site :
                            </p>
                            <ul className="list-disc pl-5 space-y-3 mt-4">
                                <li><strong>Cookies techniques :</strong> Indispensables au bon fonctionnement du site (session, authentification).</li>
                                <li><strong>Cookies analytiques :</strong> Pour mesurer l'audience et les performances (Google Analytics de façon anonymisée).</li>
                                <li><strong>Cookies de préférences :</strong> Pour mémoriser vos choix (langue, mode sombre).</li>
                            </ul>

                            <h3 className="text-xl font-bold text-dark-900 dark:text-white mt-8 mb-4">Gestion de vos préférences</h3>
                            <p>
                                Vous pouvez à tout moment configurer votre navigateur pour qu'il rejette les cookies ou qu'il vous avertisse lorsqu'un cookie est enregistré.
                            </p>
                            <div className="bg-primary-50 dark:bg-primary-900/10 p-6 rounded-2xl border border-primary-100 dark:border-primary-800 mt-6 text-sm">
                                <p className="font-bold text-primary-700 dark:text-primary-400 mb-2 underline">Note importante :</p>
                                <p>Le refus d'installation d'un cookie peut entraîner l'impossibilité d'accéder à certains services ou fonctionnalités de la plateforme.</p>
                            </div>
                        </section>

                        <p className="text-sm text-dark-400 font-medium pt-10">
                            Dernière mise à jour : {new Date().toLocaleDateString('fr-BE')}
                        </p>
                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}
