import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { FiMail, FiArrowLeft, FiCheckCircle, FiShield } from 'react-icons/fi';
import Link from 'next/link';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function OtpPage() {
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const router = useRouter();
    const { email } = router.query;
    const { setLoginData } = useAuth();

    useEffect(() => {
        if (router.isReady && !email) {
            // Petit délai pour éviter les faux-positifs lors du chargement des query params
            const timer = setTimeout(() => {
                if (!router.query.email) {
                    router.push('/login');
                }
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [email, router.isReady, router.query.email]);

    const handleChange = (index, value) => {
        if (isNaN(value)) return;
        const newCode = [...code];
        newCode[index] = value.substring(value.length - 1);
        setCode(newCode);

        // Auto focus next
        if (value && index < 5) {
            document.getElementById(`otp-${index + 1}`).focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !code[index] && index > 0) {
            document.getElementById(`otp-${index - 1}`).focus();
        }
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        const otpCode = code.join('');
        if (otpCode.length !== 6) {
            toast.error('Veuillez entrer le code à 6 chiffres');
            return;
        }

        setLoading(true);
        try {
            const res = await api.post('/api/auth/verify-otp', {
                email,
                code: otpCode
            });
            
            // Si la vérification réussit, l'API retourne le user et le token
            if (res.data.user && res.data.token) {
                setLoginData(res.data.user, res.data.token);
                toast.success('Compte vérifié avec succès !');
                router.push('/dashboard');
            } else {
                toast.success('Compte vérifié ! Vous pouvez vous connecter.');
                router.push('/login');
            }
        } catch (err) {
            toast.error(err.response?.data?.error || 'Code invalide ou expiré');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        try {
            await api.post('/api/auth/resend-otp', { email });
            toast.success('Un nouveau code a été envoyé');
        } catch (err) {
            toast.error('Erreur lors du renvoi du code');
        } finally {
            setResending(false);
        }
    };

    useEffect(() => {
        if (code.every(digit => digit !== '')) {
            handleSubmit();
        }
    }, [code]);

    return (
        <div className="min-h-screen flex font-body bg-white">
            <Head>
                <title>Vérification | Assobis</title>
            </Head>

            {/* Section Gauche : Image & Texte */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-dark-950">
                <img 
                    src="https://images.unsplash.com/photo-1557683316-973673baf926?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" 
                    alt="Vérification Securisée" 
                    className="absolute inset-0 w-full h-full object-cover opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent"></div>
                
                <div className="relative z-10 w-full h-full flex flex-col justify-between p-16">
                    <Link href="/" className="group block w-fit">
                        <img 
                            src="/logo-white.png" 
                            alt="Assobis Logo" 
                            className="h-12 w-auto object-contain transition-transform group-hover:scale-105"
                        />
                    </Link>

                    <div>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/20 text-primary-300 text-sm font-semibold mb-6 border border-primary-500/30 backdrop-blur-md"
                        >
                            <FiShield /> Sécurité renforcée
                        </motion.div>
                        <h2 className="text-5xl font-display font-bold text-white mb-6 leading-tight">
                            Protégez votre compte avec la <span className="text-primary-400 text-glow">double vérification</span>.
                        </h2>
                        <p className="text-xl text-dark-300 max-w-lg leading-relaxed">
                            Nous avons envoyé un code de sécurité à votre adresse email pour garantir que vous êtes bien à l'origine de cette connexion.
                        </p>
                    </div>

                    <div className="flex items-center gap-8">
                        <div className="flex -space-x-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full border-2 border-dark-950 bg-dark-800 overflow-hidden shadow-xl">
                                    <img src={`https://i.pravatar.cc/100?u=${i+10}`} alt="Utilisateur" />
                                </div>
                            ))}
                        </div>
                        <p className="text-dark-400 text-sm">
                            <span className="text-white font-bold">+2 000 membres</span> font confiance à notre protocole de sécurité.
                        </p>
                    </div>
                </div>
            </div>

            {/* Section Droite : Formulaire */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-16 lg:p-24 bg-dark-50/30">
                <div className="w-full max-w-md">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Link href="/login" className="inline-flex items-center gap-2 text-dark-400 hover:text-primary-600 font-medium transition-colors mb-8 text-sm group">
                            <FiArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Retour à la connexion
                        </Link>

                        <div className="mb-8 block lg:hidden">
                            <Link href="/">
                                <img src="/logo-color.png" alt="Assobis Logo" className="h-10 w-auto mx-auto lg:mx-0 object-contain" />
                            </Link>
                        </div>

                        <div className="mb-10 text-center lg:text-left">
                            <h1 className="text-4xl font-display font-bold text-dark-950 mb-4">Vérifiez votre email</h1>
                            <p className="text-dark-500 leading-relaxed">
                                Un code de 6 chiffres a été envoyé à :<br/>
                                <span className="font-bold text-dark-900">{email}</span>
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="flex justify-between gap-2 md:gap-4">
                                {code.map((digit, idx) => (
                                    <input
                                        key={idx}
                                        id={`otp-${idx}`}
                                        type="text"
                                        maxLength="1"
                                        value={digit}
                                        onChange={(e) => handleChange(idx, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(idx, e)}
                                        className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-bold bg-white border-2 border-dark-100 rounded-xl focus:border-primary-500 focus:ring-0 outline-none transition-all shadow-sm"
                                        autoFocus={idx === 0}
                                    />
                                ))}
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full btn-primary h-14 justify-center text-lg shadow-xl shadow-primary-500/20 group relative overflow-hidden active:scale-95 transition-transform"
                            >
                                {loading ? (
                                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>Vérifier le code</>
                                )}
                            </button>
                        </form>

                        <div className="mt-10 text-center">
                            <p className="text-dark-500 mb-4">Vous n'avez pas reçu le code ?</p>
                            <button
                                onClick={handleResend}
                                disabled={resending}
                                className="text-primary-600 font-bold hover:text-primary-700 transition-colors inline-flex items-center gap-2 group"
                            >
                                {resending ? 'Envoi en cours...' : (
                                    <>
                                        Renvoyer un nouveau code
                                        <motion.span animate={{ x: [0, 3, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                                            →
                                        </motion.span>
                                    </>
                                )}
                            </button>
                        </div>

                        <div className="mt-12 p-4 bg-primary-50 rounded-2xl border border-primary-100 flex gap-4">
                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm text-primary-600">
                                <FiMail size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-primary-800 font-bold mb-1 italic">Astuce sécurité</p>
                                <p className="text-xs text-primary-700 leading-relaxed">
                                    Si vous ne voyez pas l'email, vérifiez vos **courriers indésirables (Spams)**.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
