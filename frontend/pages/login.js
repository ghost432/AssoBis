import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { login, user } = useAuth();
    const router = useRouter();

    // Redirection si déjà connecté
    useEffect(() => {
        if (user) router.push('/dashboard');
    }, [user, router]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await login(email, password);
            if (data.otp_required) {
                toast.success('Veuillez vérifier votre email');
                router.push(`/auth/otp?email=${encodeURIComponent(email)}`);
                return;
            }
            toast.success('Connexion réussie !');
            router.push('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.error || 'Erreur de connexion');
        }
    };

    return (
        <div className="min-h-screen flex bg-dark-50 dark:bg-dark-950">
            <Head><title>Connexion | Assobis</title></Head>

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
                    <Link href="/" className="inline-flex items-center group">
                        <img 
                            src="/logo-white.png" 
                            alt="Assobis" 
                            className="w-56 h-56 object-contain group-hover:scale-105 transition-transform" 
                        />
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

                {/* Bouton Retour Accueil (Mobile & Desktop) */}
                <div className="absolute top-8 right-8">
                    <Link href="/" className="text-sm font-medium text-dark-500 hover:text-primary-600 dark:text-dark-400 dark:hover:text-primary-400 transition-colors">
                        Retour à l'accueil
                    </Link>
                </div>

                <div className="mx-auto w-full max-w-lg">
                    {/* Logo Mobile Uniquement */}
                    <div className="lg:hidden mb-10 flex justify-center">
                        <Link href="/" className="flex items-center group">
                            <img 
                                src="/logo-color.png" 
                                alt="Assobis" 
                                className="w-40 h-40 object-contain group-hover:scale-105 transition-transform" 
                            />
                        </Link>
                    </div>

                    <h2 className="text-3xl lg:text-4xl font-display font-bold text-dark-900 dark:text-white text-center lg:text-left">
                        Bon retour ! 👋
                    </h2>
                    <p className="mt-2 text-dark-500 dark:text-dark-400 text-center lg:text-left">
                        Entrez vos identifiants pour vous connecter à votre compte.
                    </p>

                    <div className="mt-8">
                        <div className="bg-white dark:bg-dark-900 py-8 px-6 sm:px-10 shadow-2xl dark:shadow-none sm:rounded-3xl border border-dark-100 dark:border-dark-800">
                            <form className="space-y-6" onSubmit={handleSubmit}>
                                <div className="input-group">
                                    <label className="label">Adresse e-mail</label>
                                    <input type="email" required className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} />
                                </div>

                                <div className="input-group">
                                    <label className="label flex justify-between items-center">
                                        <span>Mot de passe</span>
                                        <Link href="/mot-de-passe-oublie" className="text-xs font-medium text-primary-600 hover:text-primary-500">Mot de passe oublié ?</Link>
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            required
                                            className="input-field pr-10"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-dark-400 hover:text-dark-600 focus:outline-none"
                                        >
                                            {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <button type="submit" className="btn-primary w-full justify-center text-lg h-12 shadow-lg hover:shadow-primary-500/25 mt-4">
                                    Se connecter
                                </button>
                            </form>

                            <div className="mt-8">
                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-dark-100 dark:border-dark-800" />
                                    </div>
                                    <div className="relative flex justify-center text-sm">
                                        <span className="px-3 bg-white dark:bg-dark-900 text-dark-500 dark:text-dark-400">Nouveau sur Assobis ?</span>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <Link href="/choix-profil" className="btn-ghost w-full justify-center border-2 border-dark-100 dark:border-dark-800 h-12">
                                        Créer mon compte
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
