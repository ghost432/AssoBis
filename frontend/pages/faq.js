import Head from 'next/head';
import { motion } from 'framer-motion';
import { FiHelpCircle, FiChevronDown, FiSearch, FiMessageCircle, FiShield, FiZap, FiTarget } from 'react-icons/fi';
import { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

const faqData = [
    {
        category: "Général",
        icon: FiHelpCircle,
        questions: [
            { q: "Qu'est-ce qu'Assobis ?", a: "Assobis est la plateforme n°1 en Belgique dédiée à la mise en relation entre porteurs de projets et talents (associés). Notre mission est de faciliter la création d'équipes fondatrices solides pour dynamiser l'entrepreneuriat local." },
            { q: "À qui s'adresse la plateforme ?", a: "À toute personne souhaitant entreprendre en Belgique : porteurs de projets cherchant des compétences complémentaires, ou talents souhaitant rejoindre une aventure entrepreneuriale existante." },
            { q: "Comment fonctionne le système de matching ?", a: "Nous utilisons une IA avancée (basée sur Claude) qui analyse vos compétences, votre vision et vos valeurs pour vous proposer les profils les plus compatibles avec vos objectifs." }
        ]
    },
    {
        category: "Compte & Profil",
        icon: FiShield,
        questions: [
            { q: "L'inscription est-elle gratuite ?", a: "L'inscription et la création de votre profil (porteur ou talent) sont entièrement gratuites. Vous pouvez également consulter les projets et profils sans frais." },
            { q: "Mes données sont-elles protégées ?", a: "Oui, la sécurité est notre priorité. Vos données sont hébergées en Europe et nous respectons strictement le RGPD. Aucune information sensible n'est partagée sans votre consentement." },
            { q: "Comment supprimer mon compte ?", a: "Vous pouvez demander la suppression de votre compte et de toutes vos données associées à tout moment depuis vos paramètres de profil ou en nous contactant." }
        ]
    },
    {
        category: "Projets & Accompagnement",
        icon: FiZap,
        questions: [
            { q: "Comment publier un projet ?", a: "Une fois inscrit en tant que 'Porteur de projet', vous disposez d'un bouton 'Créer un projet' dans votre tableau de bord. Un formulaire simple vous guidera pour présenter votre vision." },
            { q: "Qu'est-ce que l'accompagnement GestionPro ?", a: "Il s'agit d'un partenariat exclusif pour vous aider dans les démarches administratives, la rédaction de votre plan d'affaires ou le dépôt de vos statuts en Belgique." },
            { q: "Combien d'associés puis-je trouver ?", a: "Il n'y a pas de limite théorique. Nos plans Premium et Elite vous permettent de gérer plusieurs processus de recherche simultanément pour bâtir une équipe complète." }
        ]
    }
];

function FAQItem({ question, answer }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b border-dark-100 dark:border-dark-800 last:border-0">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full py-6 flex items-center justify-between text-left hover:text-primary-600 transition-colors"
            >
                <span className="text-lg font-bold pr-8">{question}</span>
                <FiChevronDown className={`shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180 text-primary-600' : 'text-dark-300'}`} size={20} />
            </button>
            <motion.div
                initial={false}
                animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
            >
                <p className="pb-6 text-dark-500 leading-relaxed text-balance">
                    {answer}
                </p>
            </motion.div>
        </div>
    );
}

export default function FAQ() {
    return (
        <div className="min-h-screen flex flex-col pt-28 bg-white dark:bg-dark-950 font-body">
            <Head>
                <title>FAQ | Questions Fréquentes | Assobis</title>
                <meta name="description" content="Toutes les réponses à vos questions sur Assobis : matching, profil, accompagnement et tarifs." />
            </Head>

            <Header />

            <main className="flex-1 pb-24">
                {/* Header Section */}
                <section className="py-20 bg-dark-50 dark:bg-dark-900/50">
                    <div className="container-app text-center">
                        <motion.h1 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-4xl md:text-6xl font-display font-bold mb-6 italic"
                        >
                            Comment pouvons-nous <span className="text-primary-600">vous aider ?</span>
                        </motion.h1>
                        <p className="text-xl text-dark-500 max-w-2xl mx-auto">
                            Trouvez rapidement les réponses à vos questions sur la plateforme Assobis.
                        </p>
                    </div>
                </section>

                {/* FAQ Content */}
                <section className="container-app mt-20">
                    <div className="max-w-4xl mx-auto space-y-20">
                        {faqData.map((section, idx) => (
                            <div key={idx}>
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 rounded-2xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center text-xl">
                                        <section.icon />
                                    </div>
                                    <h2 className="text-2xl font-display font-bold uppercase tracking-widest text-dark-400">{section.category}</h2>
                                </div>
                                <div className="bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 px-8 md:px-12 shadow-xl shadow-dark-200/5">
                                    {section.questions.map((item, i) => (
                                        <FAQItem key={i} question={item.q} answer={item.a} />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* CTA Corner */}
                <section className="container-app mt-32">
                    <div className="bg-dark-950 rounded-[3rem] p-12 text-center text-white relative overflow-hidden">
                        <div className="relative z-10">
                            <h2 className="text-3xl font-display font-bold mb-4 italic">Toujours pas de réponse ?</h2>
                            <p className="opacity-70 mb-8">Notre équipe est à votre disposition pour toute demande spécifique.</p>
                            <a href="/contact" className="btn-primary">Contacter le support</a>
                        </div>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/20 blur-[100px] rounded-full"></div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
