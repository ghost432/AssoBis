import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiPhone, FiMapPin, FiCheckCircle, FiSend, FiArrowRight } from 'react-icons/fi';
import Header from '../components/Header';
import Footer from '../components/Footer';
import api from '../lib/api';
import toast from 'react-hot-toast';
import { countries, getFlagEmoji } from '../utils/countries';

export default function Contact() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState(countries[0]); // Belgique
    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        sujet: '',
        sujet_precision: '',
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
            telephone: `+${selectedCountry.phone} ${formData.telephone}`
        };
        try {
            await api.post('/api/contact', finalData);
            toast.success('Votre message a bien été envoyé ! Redirection...');
            setTimeout(() => {
                router.push('/');
            }, 2000);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Erreur lors de l\'envoi du message');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50 dark:bg-dark-950 font-body">
            <Head>
                <title>Contactez-nous | Assobis</title>
                <meta name="description" content="Une question ? Contactez l'équipe Assobis pour toute demande d'assistance ou de partenariat." />
            </Head>

            <Header />

            <main className="flex-1 flex flex-col">
                {/* Hero Section */}
                <section className="bg-white dark:bg-dark-900 py-16 md:py-24 border-b border-dark-100 dark:border-dark-800">
                    <div className="container-app text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            <h1 className="text-4xl md:text-6xl font-display font-bold text-dark-950 dark:text-white mb-6">
                                Parlons de votre <span className="gradient-text">ambition</span>.
                            </h1>
                            <p className="text-xl text-dark-600 dark:text-dark-400 max-w-2xl mx-auto leading-relaxed">
                                Que vous soyez un porteur de projet en quête d'associés ou un investisseur chevronné, notre équipe est là pour vous accompagner.
                            </p>
                        </motion.div>
                    </div>
                </section>

                {/* Main Content: Split Layout */}
                <section className="container-app py-16 md:py-24">
                    <div className="flex flex-col lg:flex-row gap-16 items-start">
                        
                        {/* Left: Info & Image */}
                        <div className="w-full lg:w-1/2 space-y-12">
                            <motion.div 
                                initial={{ opacity: 0, x: -30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                className="relative rounded-3xl overflow-hidden shadow-2xl aspect-[4/3]"
                            >
                                <img 
                                    src="/images/contact_greeting.png" 
                                    alt="Porteurs de projets et associés se saluant" 
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent"></div>
                                <div className="absolute bottom-8 left-8 right-8 text-white">
                                    <p className="text-lg font-medium italic">"L'union fait la force. Ensemble, batissons le futur de l'entrepreneuriat belge."</p>
                                </div>
                            </motion.div>

                            <div className="grid sm:grid-cols-2 gap-8 pt-8">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center shrink-0">
                                        <FiMail size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-dark-900 dark:text-white">Email</h3>
                                        <p className="text-dark-500">support@assobis.be</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center shrink-0">
                                        <FiMapPin size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-dark-900 dark:text-white">Bureaux</h3>
                                        <p className="text-dark-500">Rue d’Havré 9<br/>7000 Mons – Belgique</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right: Form */}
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
                                            name="prenom" 
                                            type="text" 
                                            required 
                                            className="input-field" 
                                            placeholder="Jean"
                                            value={formData.prenom}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Nom</label>
                                        <input 
                                            name="nom" 
                                            type="text" 
                                            required 
                                            className="input-field" 
                                            placeholder="Dupont"
                                            value={formData.nom}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="input-group">
                                        <label className="label">Email</label>
                                        <input 
                                            name="email" 
                                            type="email" 
                                            required 
                                            className="input-field" 
                                            placeholder="jean@exemple.com"
                                            value={formData.email}
                                            onChange={handleChange}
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
                                                name="telephone" 
                                                type="tel" 
                                                className="input-field flex-1" 
                                                placeholder="470 12 34 56"
                                                value={formData.telephone}
                                                onChange={handleChange}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="input-group">
                                    <label className="label">Sujet de votre demande</label>
                                    <select 
                                        name="sujet" 
                                        required 
                                        className="input-field bg-white dark:bg-dark-800"
                                        value={formData.sujet}
                                        onChange={handleChange}
                                    >
                                        <option value="">Sélectionnez un sujet</option>
                                        <option value="support">Support technique</option>
                                        <option value="partenariat">Partenariat</option>
                                        <option value="investissement">Information investissement</option>
                                        <option value="autre">Autre</option>
                                    </select>
                                </div>

                                <AnimatePresence>
                                    {formData.sujet === 'autre' && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="input-group pt-2">
                                                <label className="label">Précisez votre sujet</label>
                                                <input 
                                                    name="sujet_precision" 
                                                    type="text" 
                                                    required 
                                                    className="input-field" 
                                                    placeholder="Dites-nous en plus..."
                                                    value={formData.sujet_precision}
                                                    onChange={handleChange}
                                                />
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="input-group">
                                    <label className="label">Message</label>
                                    <textarea 
                                        name="message" 
                                        required 
                                        rows="5" 
                                        className="input-field resize-none pt-4" 
                                        placeholder="Comment pouvons-nous vous aider ?"
                                        value={formData.message}
                                        onChange={handleChange}
                                    ></textarea>
                                </div>

                                <button 
                                    type="submit" 
                                    disabled={loading} 
                                    className="w-full btn-primary h-14 justify-center text-lg shadow-lg active:scale-95 transition-transform"
                                >
                                    {loading ? (
                                        <div className="flex items-center gap-2">
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Envoi...
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            Envoyer le message <FiSend />
                                        </div>
                                    )}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
