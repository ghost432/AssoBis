import Head from 'next/head';
import Link from 'next/link';
import { FiArrowLeft, FiUser, FiBriefcase, FiCompass } from 'react-icons/fi';

export default function ProfileChoice() {
    return (
        <div className="min-h-screen flex bg-dark-50 dark:bg-dark-950">
            <Head><title>Choisir mon profil | Assobis</title></Head>

            {/* Colonne Gauche - Image & Marketing (Cachée sur Mobile) */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-dark-950 overflow-hidden text-white flex-col justify-between p-12 xl:p-16">
                <div
                    className="absolute inset-0 w-full h-full bg-cover bg-center opacity-30 mix-blend-overlay"
                    style={{ backgroundImage: "url('/images/auth-bg.jpg')" }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-900/60 to-transparent" />

                <div className="relative z-10 mt-4">
                    <Link href="/" className="inline-flex items-center group">
                        <img 
                            src="/logo-white.png" 
                            alt="Assobis" 
                            className="w-56 h-56 object-contain group-hover:scale-105 transition-transform" 
                        />
                    </Link>
                </div>

                <div className="relative z-10 max-w-xl mb-8">
                    <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center mb-8 shadow-2xl group">
                        <FiCompass className="w-8 h-8 text-primary-400 group-hover:rotate-45 transition-transform duration-500" />
                    </div>
                    <h1 className="text-4xl xl:text-5xl font-display font-bold leading-tight mb-6">
                        Quel est votre objectif sur Assobis ?
                    </h1>
                    <p className="text-dark-200 text-lg mb-10 leading-relaxed">
                        Choisissez le profil qui vous correspond le mieux pour commencer votre aventure. Vous pourrez toujours explorer l'autre facette de la plateforme plus tard.
                    </p>
                </div>
            </div>

            {/* Colonne Droite - Choix */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center py-12 px-6 sm:px-12 lg:px-20 xl:px-32 bg-dark-50 dark:bg-dark-950 relative">

                <div className="absolute top-8 right-8">
                    <Link href="/login" className="text-sm font-medium text-dark-500 hover:text-primary-600 dark:text-dark-400 dark:hover:text-primary-400 transition-colors">
                        Déjà un compte ? Se connecter
                    </Link>
                </div>

                <div className="mx-auto w-full max-w-2xl">
                    <div className="lg:hidden mb-10 flex justify-center">
                        <Link href="/" className="flex items-center group">
                            <img 
                                src="/logo-color.png" 
                                alt="Assobis" 
                                className="w-40 h-40 object-contain group-hover:scale-105 transition-transform" 
                            />
                        </Link>
                    </div>

                    <h2 className="text-3xl font-display font-bold text-dark-900 dark:text-white text-center lg:text-left mb-2">
                        Choisissez votre profil
                    </h2>
                    <p className="text-dark-500 dark:text-dark-400 text-center lg:text-left mb-10">
                        Sélectionnez le type de compte que vous souhaitez créer.
                    </p>

                    <div className="space-y-4">
                        {/* Option Porteur */}
                        <Link href="/inscription-porteur" className="group block">
                            <div className="relative p-6 bg-white dark:bg-dark-900 rounded-3xl border-2 border-transparent hover:border-primary-500 transition-all shadow-sm hover:shadow-xl dark:shadow-none group-hover:-translate-y-1">
                                <div className="flex items-start gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                                        <FiBriefcase size={28} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-1">Je suis un Porteur</h3>
                                        <p className="text-sm text-dark-500 dark:text-dark-400 leading-relaxed">
                                            J'ai une idée ou une entreprise et je cherche des associés ou des partenaires.
                                        </p>
                                    </div>
                                </div>
                                <div className="absolute top-6 right-6 text-dark-300 dark:text-dark-700 group-hover:text-primary-500 transition-colors">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </div>
                        </Link>

                        {/* Option Associé */}
                        <Link href="/inscription-associe" className="group block">
                            <div className="relative p-6 bg-white dark:bg-dark-900 rounded-3xl border-2 border-transparent hover:border-accent-500 transition-all shadow-sm hover:shadow-xl dark:shadow-none group-hover:-translate-y-1">
                                <div className="flex items-start gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-accent-100 dark:bg-accent-900/30 text-accent-600 dark:text-accent-400 flex items-center justify-center shrink-0 group-hover:bg-accent-500 group-hover:text-white transition-colors">
                                        <FiUser size={28} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-dark-900 dark:text-white mb-1">Je suis un Associé</h3>
                                        <p className="text-sm text-dark-500 dark:text-dark-400 leading-relaxed">
                                            Je souhaite mettre mes compétences au service d'un projet ambitieux.
                                        </p>
                                    </div>
                                </div>
                                <div className="absolute top-6 right-6 text-dark-300 dark:text-dark-700 group-hover:text-accent-500 transition-colors">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </div>
                        </Link>
                    </div>

                    <div className="mt-12">
                        <div className="text-center text-sm text-dark-500 dark:text-dark-400 mb-4">
                            Déjà inscrit ?{' '}
                            <Link href="/login" className="font-bold text-primary-600 dark:text-primary-400 hover:underline">
                                Se connecter
                            </Link>
                        </div>
                        <div className="flex justify-center">
                            <Link href="/login" className="flex items-center gap-2 font-medium text-sm text-dark-500 hover:text-primary-600 dark:text-dark-400 dark:hover:text-primary-400 transition-colors">
                                <FiArrowLeft /> Retour à la connexion
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
