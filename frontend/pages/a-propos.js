import Head from 'next/head';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';
import { FiTarget, FiHeart, FiShield, FiUsers, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { useRouter } from 'next/router';

export default function APropos() {
    const router = useRouter();

    const fadeIn = {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.6 }
    };

    const values = [
        {
            icon: <FiTarget size={30} />,
            title: "L'Audace",
            desc: "Nous soutenons ceux qui osent transformer des idées visionnaires en réalités concrètes.",
            color: "primary"
        },
        {
            icon: <FiUsers size={30} />,
            title: "La Synergie",
            desc: "La magie opère quand les compétences se complètent. Nous créons ces étincelles.",
            color: "accent"
        },
        {
            icon: <FiShield size={30} />,
            title: "La Confiance",
            desc: "Un environnement sécurisé et vérifié pour bâtir des partenariats durables.",
            color: "green"
        }
    ];

    return (
        <div className="min-h-screen flex flex-col pt-28 bg-white dark:bg-dark-950 font-body">
            <Head>
                <title>À propos | Assobis - La synergie entrepreneuriale</title>
                <meta name="description" content="Découvrez la mission d'Assobis : connecter les talents et les porteurs de projets en Belgique." />
            </Head>

            <Header />

            <main className="flex-1">
                {/* Hero Section - Split Layout */}
                <section className="relative min-h-[70vh] flex items-center overflow-hidden py-20 md:pt-12 md:pb-0">
                    <div className="container-app relative z-10">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            <motion.div
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8 }}
                                className="max-w-2xl"
                            >
                                <span className="inline-block px-4 py-2 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-full text-sm font-bold uppercase tracking-widest mb-6">
                                    Notre Histoire
                                </span>
                                <h1 className="text-4xl md:text-6xl font-display font-bold text-dark-950 dark:text-white leading-[1.2] mb-6">
                                    Connecter <br /> <span className="text-primary-600">l'entrepreneuriat</span> <br /> belge.
                                </h1>
                                <p className="text-xl text-dark-500 dark:text-dark-400 leading-relaxed mb-10">
                                    Assobis est née d'un constat simple : la Belgique regorge d'idées brillantes et de talents incroyables, mais ils manquaient d'un lieu unique pour fusionner. Nous avons créé ce pont.
                                </p>
                                <div className="flex flex-wrap gap-4">
                                    <button
                                        onClick={() => router.push('/choix-profil')}
                                        className="btn-primary flex items-center gap-2 px-8 h-14 text-lg"
                                    >
                                        Rejoindre l'aventure <FiArrowRight />
                                    </button>
                                    <button
                                        onClick={() => router.push('/contact')}
                                        className="btn-ghost border-2 border-dark-100 dark:border-dark-800 px-8 h-14 text-lg"
                                    >
                                        Nous contacter
                                    </button>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 1, delay: 0.2 }}
                                className="relative lg:block"
                            >
                                <div className="relative z-10 rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white dark:border-dark-900 bg-white dark:bg-dark-900">
                                    <img
                                        src="/images/about_hero.png"
                                        alt="Brainstorming entrepreneurial"
                                        className="w-full h-[600px] object-cover"
                                    />
                                </div>
                                {/* Decorative elements */}
                                <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent-500/10 rounded-full blur-3xl"></div>
                                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-primary-500/10 rounded-full blur-3xl"></div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Mission Statement */}
                <section className="py-24 bg-dark-50 dark:bg-dark-950/50">
                    <div className="container-app">
                        <div className="max-w-4xl mx-auto text-center">
                            <motion.h2 {...fadeIn} className="text-3xl md:text-5xl font-display font-bold text-dark-950 dark:text-white mb-8">
                                Plus qu'une plateforme, un écosystème
                            </motion.h2>
                            <motion.p {...fadeIn} className="text-xl text-dark-600 dark:text-dark-400 leading-loose">
                                Notre vision est de devenir le catalyseur n°1 de la réussite collaborative en Belgique. Que vous soyez un porteur de projet cherchant son "bras droit" technique ou un expert souhaitant s'investir dans une idée porteuse, Assobis simplifie la rencontre grâce à une interface intuitive et un algorithme de mise en relation optimisé.
                            </motion.p>
                        </div>
                    </div>
                </section>

                {/* Our Values */}
                <section className="py-24 bg-white dark:bg-dark-950 px-4 md:px-0">
                    <div className="container-app">
                        <div className="grid md:grid-cols-3 gap-8">
                            {values.map((val, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: idx * 0.1 }}
                                    className="p-10 rounded-[2.5rem] bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all group"
                                >
                                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 mb-8 transition-transform group-hover:scale-110 shadow-lg ${val.color === 'primary' ? 'bg-primary-100 text-primary-600' :
                                        val.color === 'accent' ? 'bg-accent-100 text-accent-600' :
                                            'bg-green-100 text-green-600'
                                        }`}>
                                        {val.icon}
                                    </div>
                                    <h3 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">
                                        {val.title}
                                    </h3>
                                    <p className="text-dark-500 dark:text-dark-400 leading-relaxed text-lg">
                                        {val.desc}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Highlight Section */}
                <section className="py-24 relative overflow-hidden bg-dark-900 text-white rounded-[4rem] mx-4 md:mx-12 my-12">
                    <div className="absolute inset-0 opacity-10 bg-[url('/images/dots.png')] bg-repeat"></div>
                    <div className="container-app relative z-10">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            <div>
                                <h2 className="text-4xl md:text-5xl font-display font-bold mb-8">
                                    Pourquoi choisir Assobis ?
                                </h2>
                                <div className="space-y-6">
                                    {[
                                        "Validation rigoureuse des profils et des projets",
                                        "Outil de messagerie instantanée sécurisé",
                                        "Accompagnement personnalisé pour les porteurs",
                                        "Notifications intelligentes en temps réel"
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center shrink-0 shadow-lg shadow-primary-500/20">
                                                <FiCheckCircle size={18} />
                                            </div>
                                            <p className="text-xl font-medium text-dark-100">{item}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="bg-white/5 backdrop-blur-xl p-8 rounded-[2rem] border border-white/10 shadow-3xl">
                                <div className="text-center">
                                    <div className="text-6xl font-display font-bold text-primary-500 mb-2">+2,000</div>
                                    <div className="text-dark-400 uppercase tracking-widest text-sm font-bold">Membres Actifs</div>
                                </div>
                                <div className="grid grid-cols-2 gap-8 mt-12">
                                    <div className="text-center">
                                        <div className="text-3xl font-bold text-white mb-1">450+</div>
                                        <p className="text-dark-400 text-sm">Projets Lancés</p>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-3xl font-bold text-white mb-1">120+</div>
                                        <p className="text-dark-400 text-sm">Associations Réussies</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Final */}
                <section className="py-32 text-center">
                    <div className="container-app max-w-4xl">
                        <motion.h2 {...fadeIn} className="text-4xl md:text-6xl font-display font-bold text-dark-950 dark:text-white mb-8">
                            Prêt à lancer votre prochain grand projet ?
                        </motion.h2>
                        <motion.p {...fadeIn} className="text-xl text-dark-500 dark:text-dark-400 mb-12">
                            La réussite ne se construit pas seul. Trouvez dès aujourd'hui les partenaires qui partagent votre ambition.
                        </motion.p>
                        <motion.div {...fadeIn} className="flex flex-wrap justify-center gap-6">
                            <button
                                onClick={() => router.push('/choix-profil')}
                                className="btn-primary px-10 h-16 text-xl rounded-2xl"
                            >
                                Créer un compte gratuit
                            </button>
                            <button
                                onClick={() => router.push('/contact')}
                                className="btn-ghost border-2 border-primary-600 text-primary-600 px-10 h-16 text-xl rounded-2xl"
                            >
                                Discuter avec nous
                            </button>
                        </motion.div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
