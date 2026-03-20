import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCalendar, FiClock, FiFileText, FiLink, FiArrowRight, FiCheckCircle, FiSend, FiLayout } from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { countries, getFlagEmoji } from '../utils/countries';

export default function Accompagnement() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState(countries[0]); // Belgique
    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        date_rdv: '',
        heure_rdv: '',
        message: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const finalData = {
            ...formData,
            sujet: 'Demande d\'accompagnement GestionPro',
            telephone: `+${selectedCountry.phone} ${formData.telephone}`,
        };
        
        try {
            await api.post('/api/accompagnement', finalData);
            toast.success('🎉 Votre demande d\'accompagnement a bien été envoyée ! Un expert vous recontactera prochainement.', {
                duration: 5000,
                position: 'top-center',
                style: {
                    borderRadius: '16px',
                    background: '#333',
                    color: '#fff',
                    padding: '16px',
                }
            });
            setLoading(false);
            setTimeout(() => {
                router.push('/');
            }, 1500);
        } catch (err) {
            const errorMsg = err.response?.data?.error || 
                             (err.response?.data?.errors ? err.response.data.errors.map(e => e.msg).join(', ') : null) || 
                             'Erreur lors de l\'envoi de la demande';
            toast.error(errorMsg);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col pt-28 bg-white dark:bg-dark-950 font-body">
            <Head>
                <title>Accompagnement & Partenariat | Assobis</title>
                <meta name="description" content="Découvrez notre service d'accompagnement avec GestionPro : lancez et rédigez votre projet en toute simplicité." />
            </Head>

            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="py-20 relative overflow-hidden bg-primary-50 dark:bg-primary-950/20">
                    <div className="container-app relative z-10">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            <motion.div
                                initial={{ opacity: 0, x: -30 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8 }}
                            >
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-dark-800 text-primary-600 rounded-full text-sm font-bold shadow-sm mb-6">
                                    <FiCheckCircle /> Partenariat Officiel
                                </div>
                                <h1 className="text-4xl md:text-6xl font-display font-bold text-dark-950 dark:text-white leading-tight mb-8">
                                    Donnez vie à votre projet avec <span className="text-primary-600">GestionPro</span>.
                                </h1>
                                <p className="text-xl text-dark-600 dark:text-dark-400 mb-8 leading-relaxed">
                                    Besoin d'un coup de pouce administratif ou rédactionnel ? Assobis s'associe à GestionPro pour vous offrir un accompagnement sur-mesure dans le lancement de votre activité.
                                </p>
                                <a 
                                    href="https://gestionpro.be" 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-3 text-primary-600 font-bold hover:underline group text-lg"
                                >
                                    Visiter gestionpro.be <FiLink className="group-hover:translate-x-1 transition-transform" />
                                </a>
                            </motion.div>
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className="relative rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white dark:border-dark-900"
                            >
                                <img 
                                    src="/images/about_hero.png" 
                                    alt="Accompagnement GestionPro" 
                                    className="w-full h-full object-cover grayscale-[20%]"
                                />
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Services Section */}
                <section className="py-24">
                    <div className="container-app">
                        <div className="text-center max-w-3xl mx-auto mb-20">
                            <h2 className="text-3xl md:text-5xl font-display font-bold text-dark-950 dark:text-white mb-6">Un accompagnement administratif complet</h2>
                            <p className="text-lg text-dark-500 dark:text-dark-400">Lancez-vous avec sérénité grâce à l'expertise de professionnels dédiés à la réussite de votre projet.</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                {
                                    icon: <FiFileText size={32} />,
                                    title: "Rédaction de projet",
                                    desc: "Structurez votre idée et rédigez vos documents clés pour convaincre vos futurs associés ou investisseurs."
                                },
                                {
                                    icon: <FiLayout size={32} />,
                                    title: "Formalités administratives",
                                    desc: "Bénéficiez d'une assistance précieuse pour toutes les démarches liées à la création de votre entreprise."
                                },
                                {
                                    icon: <FiClock size={32} />,
                                    title: "Gain de temps",
                                    desc: "Concentrez-vous sur votre cœur de métier pendant que GestionPro s'occupe de la structure de votre projet."
                                }
                            ].map((s, idx) => (
                                <motion.div 
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="p-10 rounded-[2.5rem] bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 shadow-sm"
                                >
                                    <div className="w-16 h-16 rounded-2xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 flex items-center justify-center mb-8">
                                        {s.icon}
                                    </div>
                                    <h3 className="text-2xl font-bold text-dark-950 dark:text-white mb-4">{s.title}</h3>
                                    <p className="text-dark-600 dark:text-dark-400 leading-relaxed text-lg">{s.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* RDV Form Section */}
                <section id="rdv" className="py-24 bg-dark-50 dark:bg-dark-950/50">
                    <div className="container-app">
                        <div className="flex flex-col lg:flex-row gap-16 items-center">
                            <div className="w-full lg:w-1/2">
                                <h2 className="text-3xl md:text-5xl font-display font-bold text-dark-950 dark:text-white mb-8">
                                    Prendre rendez-vous pour un accompagnement
                                </h2>
                                <p className="text-xl text-dark-600 dark:text-dark-400 mb-8 leading-relaxed">
                                    Remplissez ce formulaire pour être recontacté par un expert de <strong>GestionPro</strong> et discuter de votre projet gratuitement.
                                </p>
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4 text-dark-700 dark:text-dark-300">
                                        <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center shrink-0">
                                            <FiCalendar />
                                        </div>
                                        <p className="font-medium">Réponse sous 24h ouvrées</p>
                                    </div>
                                    <div className="flex items-center gap-4 text-dark-700 dark:text-dark-300">
                                        <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center shrink-0">
                                            <FiCheckCircle />
                                        </div>
                                        <p className="font-medium">Accompagnement personnalisé</p>
                                    </div>
                                </div>
                            </div>

                            <motion.div 
                                initial={{ opacity: 0, x: 30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="w-full lg:w-1/2 bg-white dark:bg-dark-900 p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-dark-100 dark:border-dark-800"
                            >
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="input-group">
                                            <label className="label">Prénom</label>
                                            <input 
                                                name="prenom" type="text" required className="input-field" placeholder="Jean"
                                                value={formData.prenom} onChange={handleChange}
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label className="label">Nom</label>
                                            <input 
                                                name="nom" type="text" required className="input-field" placeholder="Dupont"
                                                value={formData.nom} onChange={handleChange}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="input-group">
                                            <label className="label">Email</label>
                                            <input 
                                                name="email" type="email" required className="input-field" placeholder="jean@exemple.com"
                                                value={formData.email} onChange={handleChange}
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label className="label">Téléphone</label>
                                            <div className="flex gap-2">
                                                <select
                                                    className="input-field w-24 px-2 text-center bg-white dark:bg-dark-800"
                                                    value={selectedCountry.code}
                                                    onChange={(e) => setSelectedCountry(countries.find(c => c.code === e.target.value))}
                                                >
                                                    {countries.map(c => (
                                                        <option key={c.code} value={c.code}>
                                                            {getFlagEmoji(c.code)} +{c.phone}
                                                        </option>
                                                    ))}
                                                </select>
                                                <input 
                                                    name="telephone" type="tel" className="input-field flex-1" placeholder="470 12 34 56"
                                                    value={formData.telephone} onChange={handleChange}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="input-group">
                                            <label className="label">Date souhaitée</label>
                                            <input 
                                                name="date_rdv" type="date" required className="input-field"
                                                value={formData.date_rdv} onChange={handleChange}
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label className="label">Heure souhaitée</label>
                                            <input 
                                                name="heure_rdv" type="time" required className="input-field"
                                                value={formData.heure_rdv} onChange={handleChange}
                                            />
                                        </div>
                                    </div>

                                    <div className="input-group">
                                        <label className="label">Parlez-nous brièvement de votre projet</label>
                                        <textarea 
                                            name="message" required rows="4" className="input-field resize-none pt-4" placeholder="Votre message..."
                                            value={formData.message} onChange={handleChange}
                                        ></textarea>
                                    </div>

                                    <button 
                                        type="submit" disabled={loading} 
                                        className="w-full btn-primary h-14 justify-center text-lg shadow-lg"
                                    >
                                        {loading ? "Envoi..." : <span className="flex items-center gap-2">Demander un rendez-vous <FiSend /></span>}
                                    </button>
                                </form>
                            </motion.div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
