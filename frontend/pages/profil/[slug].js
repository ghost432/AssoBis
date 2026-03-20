import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { differenceInYears, parseISO } from 'date-fns';
import {
    FiMapPin, FiBriefcase, FiLink, FiMail, FiLinkedin,
    FiFacebook, FiInstagram, FiGlobe, FiClock, FiCode, FiAward,
    FiCheckCircle, FiTrendingUp, FiSettings, FiPhone, FiArrowRight,
    FiCalendar, FiGift
} from 'react-icons/fi';
import { SiTiktok } from 'react-icons/si';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import CardProjet from '../../components/CardProjet';
import ContactModal from '../../components/ContactModal';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function ProfilDetail() {
    const router = useRouter();
    const { user: currentUser } = useAuth();
    const { slug } = router.query;
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isContactModalOpen, setIsContactModalOpen] = useState(false);
    const [isLoginPromptOpen, setIsLoginPromptOpen] = useState(false);
    const [myApplications, setMyApplications] = useState([]);

    useEffect(() => {
        if (slug && slug !== 'undefined') {
            api.get(`/api/users/${slug}`)
                .then(res => setProfile(res.data))
                .catch(err => console.error(err))
                .finally(() => setLoading(false));
        } else if (slug === 'undefined') {
            setLoading(false);
        }
    }, [slug]);

    useEffect(() => {
        if (currentUser && profile && currentUser.id !== profile.id) {
            const timer = setTimeout(() => {
                api.post('/api/visits', { profile_id: profile.id }).catch(err => console.error("Erreur enregistrement visite:", err));
            }, 3000);
            return () => clearTimeout(timer);
        }
        
        // Si c'est mon propre profil, charger mes candidatures
        if (currentUser && profile && currentUser.id === profile.id && profile.type !== 'porteur') {
            api.get(`/api/associations?role=investisseur`)
                .then(res => setMyApplications(res.data))
                .catch(err => console.error(err));
        }
    }, [currentUser, profile]);

    if (loading || !router.isReady) return <div className="min-h-screen pt-20 bg-dark-50 text-center py-24">Chargement...</div>;
    if (!profile || slug === 'undefined') return <div className="min-h-screen pt-20 bg-dark-50 text-center py-24">Profil non trouvé.</div>;

    const isPorteur = profile.type === 'porteur';
    const isAssocie = profile.type === 'associe';
    const fullName = profile.prenom ? `${profile.prenom} ${profile.nom}` : profile.nom;

    // Calcul de l'âge (profile.date_naissance est au format ISO ou YYYY-MM-DD)
    const birthDate = profile.date_naissance ? (typeof profile.date_naissance === 'string' ? parseISO(profile.date_naissance) : new Date(profile.date_naissance)) : null;
    const age = birthDate && !isNaN(birthDate.getTime()) ? differenceInYears(new Date(), birthDate) : null;

    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50">
            <Head><title>{fullName} | Assobis</title></Head>
            <Header />

            <main className="flex-1 container-app py-10">
                {/* Back to Dashboard (Only for owner) */}
                {currentUser?.id === profile.id && (
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="mb-8"
                    >
                        <Link 
                            href="/dashboard" 
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-dark-900 text-dark-600 dark:text-dark-400 font-bold text-sm rounded-xl border border-dark-100 dark:border-dark-800 hover:text-primary-600 dark:hover:text-primary-400 hover:border-primary-200 dark:hover:border-primary-800 hover:shadow-sm transition-all group"
                        >
                            <FiArrowRight className="rotate-180 transition-transform group-hover:-translate-x-1" />
                            Retour au tableau de bord
                        </Link>
                    </motion.div>
                )}

                <div className="grid md:grid-cols-3 gap-8">

                    {/* Colonne gauche (Infos Profil) */}
                    <div className="md:col-span-1 space-y-6">
                        <div className="card p-8 text-center bg-white border-none sticky top-24">
                            <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-primary-100 to-accent-100 p-1 mb-6 relative">
                                {(profile.avatar_url || (currentUser?.id === profile.id && currentUser?.avatar_url)) ? (
                                    <img 
                                        src={(currentUser?.id === profile.id && currentUser?.avatar_url) ? currentUser.avatar_url : profile.avatar_url} 
                                        alt={fullName} 
                                        className="w-full h-full rounded-full object-cover border-4 border-white" 
                                    />
                                ) : (
                                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-4xl font-bold text-primary-500">
                                        {profile.nom.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                {/* Badge Abonnement */}
                                {profile.has_badge && (
                                    <div className="absolute -bottom-1 -right-1 w-10 h-10 rounded-full bg-white p-1.5 border border-dark-100 shadow-lg flex items-center justify-center z-10" title={`Membre ${profile.current_plan}`}>
                                        <img 
                                            src={profile.current_plan === 'Premium' ? "/verifier.png" : "/verifier (1).png"} 
                                            alt="Vérifié" 
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                )}
                            </div>
                            <h1 className="text-2xl font-bold text-dark-900 mb-1">
                                {fullName}
                            </h1>
                            {profile.titre_professionnel && (
                                <p className="text-primary-600 font-medium mb-3">{profile.titre_professionnel}</p>
                            )}
                            <div className="flex flex-wrap justify-center items-center gap-2 mb-6">
                                <span className="badge-primary uppercase tracking-wider text-[10px]">{profile.type === 'associe' ? 'Associé' : (profile.type === 'porteur' ? 'Porteur de Projet' : profile.type)}</span>
                                {age && (
                                    <span className="flex items-center gap-1 text-[10px] font-bold text-accent-700 bg-accent-50 px-2.5 py-1 rounded-full border border-accent-100 uppercase tracking-wide">
                                        <FiGift size={12} className="text-accent-500" /> {age} ans
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-col gap-3 text-sm text-dark-600 pt-6 border-t border-dark-100 text-left">
                                <div className="flex items-center gap-3"><FiMapPin className="text-primary-500" /> {profile.localisation || 'Non spécifié'}</div>
                                <div className="flex items-start gap-3">
                                    <FiBriefcase className="text-accent-500 mt-1" /> 
                                    <div className="flex flex-wrap gap-1">
                                        {profile.secteur ? profile.secteur.split(',').map((s, i) => (
                                            <span key={i} className={i === 0 ? "font-bold text-dark-800" : "text-dark-500"}>
                                                {s.trim()}{i < profile.secteur.split(',').length - 1 ? ',' : ''}
                                            </span>
                                        )) : 'Non spécifié'}
                                    </div>
                                </div>
                                {isAssocie && profile.experience_annees && (
                                    <div className="flex items-center gap-3"><FiClock className="text-amber-500" /> {profile.experience_annees} années d'expérience</div>
                                )}
                                {isAssocie && profile.niveau_diplome && (
                                    <div className="flex items-center gap-3"><FiAward className="text-purple-500" /> {profile.niveau_diplome}</div>
                                )}
                                
                                {/* Contacts publics selon permission */}
                                {(profile.show_email_public || (currentUser?.id === profile.id)) && (
                                    <div className="flex items-center gap-3">
                                        <FiMail className={`text-blue-500 ${!profile.show_email_public ? 'opacity-50' : ''}`} /> 
                                        <span className={!profile.show_email_public ? 'text-dark-400 font-mono tracking-tighter' : ''}>
                                            {!profile.show_email_public && currentUser?.id !== profile.id ? '********@****.***' : (
                                                !profile.show_email_public ? profile.email.replace(/(.{2})(.*)(?=@)/, '$1******') : profile.email
                                            )}
                                        </span>
                                        {!profile.show_email_public && currentUser?.id === profile.id && (
                                            <span className="text-[9px] bg-dark-100 text-dark-500 px-1.5 py-0.5 rounded-md font-bold uppercase ml-auto border border-dark-200" title="Visible uniquement par vous par défaut">Privé</span>
                                        )}
                                    </div>
                                )}
                                {(profile.show_phone_public || (currentUser?.id === profile.id)) && profile.telephone && (
                                    <div className="flex items-center gap-3">
                                        <FiPhone className={`text-green-500 ${!profile.show_phone_public ? 'opacity-50' : ''}`} /> 
                                        <span className={!profile.show_phone_public ? 'text-dark-400 font-mono tracking-widest' : ''}>
                                            {!profile.show_phone_public && currentUser?.id !== profile.id ? '**** **** **' : (
                                                !profile.show_phone_public ? profile.telephone.replace(/(.{4})(.*)(.{2})/, '$1****$3') : profile.telephone
                                            )}
                                        </span>
                                        {!profile.show_phone_public && currentUser?.id === profile.id && (
                                            <span className="text-[9px] bg-dark-100 text-dark-500 px-1.5 py-0.5 rounded-md font-bold uppercase ml-auto border border-dark-200" title="Visible uniquement par vous par défaut">Privé</span>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="mt-8 pt-6 border-t border-dark-100">
                                <h4 className="text-xs font-bold text-dark-400 uppercase tracking-widest mb-4 text-left">Social & Liens {profile.social_type === 'projet' ? '(Projet)' : '(Personnel)'}</h4>
                                <div className="flex flex-wrap gap-4">
                                    {profile.linkedin_url && (
                                        <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-dark-50 text-blue-700 hover:bg-blue-50 transition-colors" title="LinkedIn">
                                            <FiLinkedin size={20} />
                                        </a>
                                    )}
                                    {profile.website_url && (
                                        <a href={profile.website_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-dark-50 text-dark-700 hover:bg-dark-100 transition-colors" title="Site Web">
                                            <FiGlobe size={20} />
                                        </a>
                                    )}
                                    {profile.facebook_url && (
                                        <a href={profile.facebook_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-dark-50 text-blue-600 hover:bg-blue-50 transition-colors" title="Facebook">
                                            <FiFacebook size={20} />
                                        </a>
                                    )}
                                    {profile.instagram_url && (
                                        <a href={profile.instagram_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-dark-50 text-pink-600 hover:bg-pink-50 transition-colors" title="Instagram">
                                            <FiInstagram size={20} />
                                        </a>
                                    )}
                                    {profile.tiktok_url && (
                                        <a href={profile.tiktok_url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-dark-50 text-dark-900 hover:bg-dark-200 transition-colors" title="TikTok">
                                            <SiTiktok size={18} />
                                        </a>
                                    )}
                                </div>
                            </div>

                            {(!currentUser || currentUser.id !== profile.id) && (
                                <div className="space-y-3 mt-8">
                                    <button
                                        onClick={() => currentUser ? setIsContactModalOpen(true) : setIsLoginPromptOpen(true)}
                                        className="btn-primary w-full justify-center shadow-lg shadow-primary-200 hover:scale-[1.02] transition-transform"
                                    >
                                        <FiMail /> Contacter
                                    </button>

                                    {profile.lien_rdv && (
                                        <button
                                            onClick={() => {
                                                if (currentUser) {
                                                    window.open(profile.lien_rdv, '_blank', 'noopener,noreferrer');
                                                } else {
                                                    setIsLoginPromptOpen(true);
                                                }
                                            }}
                                            className="btn-secondary w-full justify-center border-primary-200 text-primary-600 hover:bg-primary-50 transition-all"
                                        >
                                            <FiCalendar /> Prendre rendez-vous
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Colonne droite (Détails) */}
                    <div className="md:col-span-2 space-y-6">
                        <div className="card p-8 bg-white border-none">
                            <h3 className="text-xl font-bold text-dark-900 mb-4">À propos</h3>
                            <p className="text-dark-600 leading-relaxed whitespace-pre-wrap">{profile.bio || "Aucune description fournie."}</p>

                            <h3 className="text-xl font-bold text-dark-900 mt-10 mb-4 flex items-center gap-2">
                                <FiCode className="text-primary-500" /> Compétences & Expertises
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {profile.competences ? profile.competences.split(',').map(c => c.trim()).filter(Boolean).map((c, i) => (
                                    <span key={i} className="px-4 py-2 bg-primary-50 text-primary-700 rounded-xl text-sm font-semibold border border-primary-100 shadow-sm">
                                        {c}
                                    </span>
                                )) : <span className="text-dark-400 italic text-sm">Non renseignées</span>}
                            </div>

                            {isAssocie && profile.participation_max > 0 && (
                                <>
                                    <h3 className="text-xl font-bold text-dark-900 mt-10 mb-4">Investissement envisageable</h3>
                                    <div className="inline-block px-6 py-3 bg-green-50 text-green-700 rounded-2xl text-2xl font-display font-bold border border-green-100">
                                        {profile.participation_max.toLocaleString('fr-BE')} €
                                    </div>
                                    <p className="text-xs text-dark-400 mt-2 italic">Montant maximal que l'associé est prêt à investir.</p>
                                </>
                            )}
                        </div>

                        {/* Parcours Détaillé (Talent) */}
                        {isAssocie && profile.formation_experience && (
                            <div className="card p-8 bg-white border-none">
                                <h3 className="text-xl font-bold text-dark-900 mb-4 flex items-center gap-2">
                                    <FiBriefcase className="text-primary-500" /> Parcours & Formation
                                </h3>
                                <p className="text-dark-600 leading-relaxed whitespace-pre-wrap">{profile.formation_experience}</p>
                            </div>
                        )}

                        {/* Compétences Managériales & Motivations (Universel) */}
                        {(profile.competences_manageriales || profile.motivations_entreprendre) && (
                            <div className="grid md:grid-cols-2 gap-6">
                                {profile.competences_manageriales && profile.competences_manageriales.trim() !== "" && (
                                    <div className="card p-8 bg-white border-none shadow-sm hover:shadow-md transition-shadow">
                                        <h4 className="text-sm font-bold text-dark-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                            <FiCheckCircle className="text-primary-500" /> Expertise Managériale
                                        </h4>
                                        <ul className="space-y-3">
                                            {profile.competences_manageriales.split(',').map((s, i) => (
                                                <li key={i} className="flex items-start gap-3 text-sm text-dark-700">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                                                    {s.trim()}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {profile.motivations_entreprendre && profile.motivations_entreprendre.trim() !== "" && (
                                    <div className="card p-8 bg-white border-none shadow-sm hover:shadow-md transition-shadow">
                                        <h4 className="text-sm font-bold text-dark-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                            <FiTrendingUp className="text-accent-500" /> Motivations
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {profile.motivations_entreprendre.split(',').map((m, i) => (
                                                <span key={i} className="px-3 py-1.5 bg-accent-50 text-accent-700 rounded-lg text-xs font-semibold border border-accent-100">
                                                    {m.trim()}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Préférences (Talent) */}
                        {isAssocie && profile.type_association_recherche && (
                            <div className="card p-8 bg-white border-none">
                                <h3 className="text-xl font-bold text-dark-900 mb-4 flex items-center gap-2">
                                    <FiSettings className="text-primary-500" /> Préférences d'association
                                </h3>
                                <div className="p-4 bg-dark-50 rounded-xl border border-dark-100">
                                    <p className="text-dark-700 font-medium">Recherche : <span className="text-primary-600">{profile.type_association_recherche}</span></p>
                                </div>
                            </div>
                        )}

                        {/* Mes Candidatures (Visible uniquement par l'owner) */}
                        {currentUser?.id === profile.id && !isPorteur && myApplications.length > 0 && (
                            <div className="card p-8 bg-white border-none">
                                <h3 className="text-xl font-bold text-dark-900 mb-6 flex items-center gap-2">
                                    <FiCheckCircle className="text-green-500" /> Mes Candidatures
                                </h3>
                                <div className="space-y-4">
                                    {myApplications.map(app => (
                                        <div key={app.id} className="p-5 bg-dark-50/50 rounded-2xl border border-dark-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                            <div>
                                                <h4 className="font-bold text-dark-900">{app.projet_titre}</h4>
                                                <p className="text-xs text-dark-500 mt-1">Porteur : {app.porteur_nom}</p>
                                                {app.message_intro && (
                                                    <p className="text-sm text-dark-600 italic mt-2 line-clamp-1 border-l-2 border-primary-200 pl-3">
                                                        "{app.message_intro}"
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3 shrink-0">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                                    app.statut === 'accepte' ? 'bg-green-100 text-green-700' : 
                                                    app.statut === 'refuse' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                    {app.statut}
                                                </span>
                                                <Link href={`/dashboard/projets?tab=propositions`} className="p-2 bg-white rounded-lg text-dark-400 hover:text-primary-600 shadow-sm border border-dark-100 transition-all">
                                                    <FiArrowRight size={16} />
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Section Porteur: Description Projet & Besoins */}
                        {isPorteur && (profile.description_projet || profile.besoins) && (
                            <div className="card p-8 bg-white border-none">
                                {profile.description_projet && (
                                    <div className="mb-8">
                                        <h3 className="text-xl font-bold text-dark-900 mb-4">Focus sur mon projet</h3>
                                        <p className="text-dark-600 leading-relaxed whitespace-pre-wrap">{profile.description_projet}</p>
                                    </div>
                                )}
                                {profile.besoins && (
                                    <div>
                                        <h3 className="text-xl font-bold text-dark-900 mb-4">Besoins spécifiques</h3>
                                        <div className="p-4 bg-accent-50 rounded-xl border border-accent-100 text-accent-800 italic">
                                            "{profile.besoins}"
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Projets du porteur */}
                        {isPorteur && profile.projets && profile.projets.length > 0 && (
                            <div className="card p-8 bg-white border-none">
                                <div className="flex justify-between items-center mb-8">
                                    <h3 className="text-xl font-bold text-dark-900">Ses projets ({profile.projets.length})</h3>
                                    <span className="text-sm text-primary-600 font-bold">Voir tout</span>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-6">
                                    {profile.projets.filter(p => Boolean(p)).map(p => (
                                        <CardProjet key={p.id} projet={{ ...p, porteur_nom: fullName, porteur_avatar: profile.avatar_url }} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <Footer />

            {profile && (
                <ContactModal 
                    profile={profile}
                    isOpen={isContactModalOpen}
                    onClose={() => setIsContactModalOpen(false)}
                />
            )}

            {/* Popup demande de connexion */}
            {isLoginPromptOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-dark-900/40 backdrop-blur-sm">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center"
                    >
                        <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FiMail size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-dark-900 mb-2">Connexion requise</h3>
                        <p className="text-dark-500 mb-6">Vous devez être connecté pour envoyer un message à {profile.prenom || profile.nom}.</p>
                        <div className="flex flex-col gap-3">
                            <Link 
                                href={`/login?redirect=/profil/${slug}`}
                                className="btn-primary justify-center py-3"
                            >
                                Se connecter maintenant
                            </Link>
                            <button 
                                onClick={() => setIsLoginPromptOpen(false)}
                                className="text-sm text-dark-400 hover:text-dark-600 font-medium py-2"
                            >
                                Plus tard
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
