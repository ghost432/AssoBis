import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Simulation API for now until SMTP is fully set up
            await axios.post(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/auth/forgot-password`, { email });
            setSuccess(true);
            toast.success('Lien envoyé ! Vérifiez votre boîte mail.');
        } catch (err) {
            toast.error(err.response?.data?.error || "Erreur lors de l'envoi de l'e-mail");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-dark-50 dark:bg-dark-950">
            <Head><title>Mot de passe oublié | Assobis</title></Head>

            {/* Colonne Gauche - Image & Marketing (Cachée sur Mobile) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-dark-950 overflow-hidden text-white flex-col justify-between p-12 xl:p-16">
                {/* Background Image avec un joli overlay */}
                <div
                    className="absolute inset-0 w-full h-full bg-cover bg-center opacity-40 mix-blend-overlay"
                    style={{ backgroundImage: "url('/images/auth-bg.jpg')" }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-900/60 to-transparent" />

                {/* Top: Logo */}
                <div className="relative z-10 mt-4">
                    <Link href="/" className="inline-flex items-center gap-2 group">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600 to-accent-500 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                            <span className="text-white font-bold text-xl">AB</span>
                        </div>
                        <span className="font-display font-bold text-3xl text-white">
                            Asso<span className="text-primary-400">bis</span>
                        </span>
                    </Link>
                </div>

                {/* Bottom: Text & Social Proof */}
                <div className="relative z-10 max-w-xl mb-8">
                    <div className="inline-block px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium mb-6">
                        🚀 La plateforme n°1 en Belgique
                    </div>
                    <h1 className="text-4xl xl:text-5xl font-display font-bold leading-tight mb-6">
                        Rejoignez le réseau des porteurs de projets et investisseurs.
                    </h1>
                    <p className="text-dark-200 text-lg mb-10 leading-relaxed">
                        Connectez-vous pour découvrir de nouvelles opportunités, partager vos idées et trouver les partenaires idéaux pour concrétiser vos ambitions professionnelles.
                    </p>

                    {/* Membres inscrits (Avatars) */}
                    <div className="flex items-center gap-4 bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 w-fit">
                        <div className="flex -space-x-4">
                            <img className="w-12 h-12 rounded-full border-2 border-dark-950 object-cover" src="/images/avatar-1.jpg" alt="Utilisateur" />
                            <img className="w-12 h-12 rounded-full border-2 border-dark-950 object-cover" src="/images/avatar-2.jpg" alt="Utilisateur" />
                            <img className="w-12 h-12 rounded-full border-2 border-dark-950 object-cover" src="/images/avatar-3.jpg" alt="Utilisateur" />
                            <img className="w-12 h-12 rounded-full border-2 border-dark-950 object-cover" src="/images/avatar-4.jpg" alt="Utilisateur" />
                            <div className="w-12 h-12 rounded-full border-2 border-dark-950 bg-gradient-to-br from-dark-800 to-dark-900 flex items-center justify-center text-xs font-bold text-white relative z-10 shadow-inner">
                                +2k
                            </div>
                        </div>
                        <div className="text-sm">
                            <span className="block font-bold text-white text-base">Plus de 2000 membres</span>
                            <span className="text-dark-300">nous font déjà confiance</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Colonne Droite - Formulaire */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center py-12 px-6 sm:px-12 lg:px-20 xl:px-32 bg-dark-50 dark:bg-dark-950 relative">

                {/* Bouton Retour Accueil */}
                <div className="absolute top-8 right-8">
                    <Link href="/" className="text-sm font-medium text-dark-500 hover:text-primary-600 dark:text-dark-400 dark:hover:text-primary-400 transition-colors">
                        Retour à l'accueil
                    </Link>
                </div>

                <div className="mx-auto w-full max-w-lg">
                    {/* Logo Mobile Uniquement */}
                    <div className="lg:hidden mb-10 flex justify-center">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-accent-500 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                                <span className="text-white font-bold text-lg">AB</span>
                            </div>
                            <span className="font-display font-bold text-2xl text-dark-900 dark:text-white">
                                Asso<span className="gradient-text">bis</span>
                            </span>
                        </Link>
                    </div>

                    <h2 className="text-3xl lg:text-4xl font-display font-bold text-dark-900 dark:text-white text-center lg:text-left">
                        Mot de passe oublié
                    </h2>
                    <p className="mt-2 text-dark-500 dark:text-dark-400 text-center lg:text-left">
                        Entrez votre adresse e-mail. Nous vous enverrons un lien pour réinitialiser votre mot de passe.
                    </p>

                    <div className="mt-8">
                        <div className="bg-white dark:bg-dark-900 py-8 px-6 sm:px-10 shadow-2xl dark:shadow-none sm:rounded-3xl border border-dark-100 dark:border-dark-800">
                            {success ? (
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-2">E-mail envoyé</h3>
                                    <p className="text-dark-500 dark:text-dark-400 text-sm mb-6">
                                        Si un compte existe avec l'adresse <strong>{email}</strong>, un e-mail avec les instructions a été envoyé.
                                    </p>
                                    <Link href="/login" className="btn-primary w-full justify-center text-lg h-12 shadow-lg hover:shadow-primary-500/25">
                                        Retour à la connexion
                                    </Link>
                                </div>
                            ) : (
                                <form className="space-y-6" onSubmit={handleSubmit}>
                                    <div className="input-group">
                                        <label className="label">Adresse e-mail</label>
                                        <input
                                            type="email"
                                            required
                                            className="input-field"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="vous@exemple.com"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn-primary w-full justify-center text-lg h-12 shadow-md hover:shadow-primary-500/25 mt-4"
                                        disabled={loading}
                                    >
                                        {loading ? 'Envoi en cours...' : 'Envoyer le lien'}
                                    </button>

                                    <div className="mt-8">
                                        <div className="relative">
                                            <div className="absolute inset-0 flex items-center">
                                                <div className="w-full border-t border-dark-100 dark:border-dark-800" />
                                            </div>
                                            <div className="relative flex justify-center text-sm">
                                                <span className="px-3 bg-white dark:bg-dark-900 text-dark-500 dark:text-dark-400">Je me souviens de mon mot de passe</span>
                                            </div>
                                        </div>

                                        <div className="mt-6 flex justify-center">
                                            <Link href="/login" className="btn-ghost w-full justify-center border-2 border-dark-100 dark:border-dark-800 h-12">
                                                Retour à la connexion
                                            </Link>
                                        </div>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
