import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { countries, getFlagEmoji } from '../utils/countries';
import api from '../lib/api';
import dynamic from 'next/dynamic';
import toast from 'react-hot-toast';
import { FiAward, FiCheck, FiChevronDown, FiEye, FiEyeOff, FiArrowRight, FiArrowLeft, FiPlus, FiX, FiCode } from 'react-icons/fi';


export default function InscriptionAssocie() {
    const router = useRouter();
    const { register, user } = useAuth();

    const [isClient, setIsClient] = useState(false);
    useEffect(() => setIsClient(true), []);

    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState(countries[0]); // Belgique par défaut
    const [sectors, setSectors] = useState([]);
    const [sectorSkills, setSectorSkills] = useState([]);
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [secondarySectors, setSecondarySectors] = useState([]);
    const [showSecondarySectors, setShowSecondarySectors] = useState(false);
    const [acceptCGU, setAcceptCGU] = useState(false);

    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        email: '',
        mot_de_passe: '',
        type: 'associe',
        telephone: '',
        adresse: '',
        ville: '',
        code_postal: '',
        titre_professionnel: '',
        experience_annees: '',
        competences: '',
        secteur: '',
        competences_manageriales: '',
        motivations_entreprendre: ''
    });

    const presetManagerialSkills = [
        "J'ai déjà créé une entreprise",
        "J'ai managé une équipe",
        "J'ai géré un budget > 100k€",
        "J'ai une expérience en levée de fonds",
        "J'ai recruté plus de 5 personnes",
        "J'ai piloté une stratégie commerciale"
    ];

    const presetMotivations = [
        "Challenge technique",
        "Liberté & Autonomie",
        "Impact social ou environnemental",
        "Aventure humaine",
        "Création de valeur financière",
        "Changer de secteur d'activité"
    ];

    useEffect(() => {
        const fetchSectors = async () => {
            try {
                const res = await api.get('/api/sectors');
                setSectors(res.data);
            } catch (err) {
                console.error('Erreur chargement secteurs:', err);
            }
        };
        fetchSectors();
    }, []);

    // Effect to fetch skills for ALL selected sectors (primary + secondary)
    useEffect(() => {
        const fetchAllSkills = async () => {
            const allSelectedSectors = [formData.secteur, ...secondarySectors].filter(Boolean);
            if (allSelectedSectors.length === 0) {
                setSectorSkills([]);
                return;
            }

            try {
                const skillsPromises = allSelectedSectors.map(async (secName) => {
                    const secObj = sectors.find(s => s.name === secName);
                    if (secObj) {
                        const res = await api.get(`/api/sectors/${secObj.id}/skills`);
                        return res.data;
                    }
                    return [];
                });

                const results = await Promise.all(skillsPromises);
                // Flatten and remove duplicates by name
                const flatSkills = results.flat();
                const uniqueSkills = Array.from(new Map(flatSkills.map(s => [s.name, s])).values());
                setSectorSkills(uniqueSkills);
            } catch (err) {
                console.error('Erreur chargement compétences multiples (Associé):', err);
            }
        };

        if (sectors.length > 0) {
            fetchAllSkills();
        }
    }, [formData.secteur, secondarySectors, sectors]);

    const handleSectorChange = (e) => {
        setFormData(prev => ({ ...prev, secteur: e.target.value }));
    };

    const handleTogglePreset = (name, val) => {
        setFormData(prev => {
            const current = prev[name] ? prev[name].split(',').map(s => s.trim()).filter(s => s) : [];
            const next = current.includes(val) 
                ? current.filter(s => s !== val) 
                : [...current, val];
            return { ...prev, [name]: next.join(', ') };
        });
    };

    const toggleSkill = (skillName) => {
        let newSkills;
        if (selectedSkills.includes(skillName)) {
            newSkills = selectedSkills.filter(s => s !== skillName);
        } else {
            newSkills = [...selectedSkills, skillName];
        }
        setSelectedSkills(newSkills);
        setFormData({ ...formData, competences: newSkills.join(', ') });
    };

    const addSecondarySector = (sectorName) => {
        if (sectorName && !secondarySectors.includes(sectorName) && sectorName !== formData.secteur) {
            setSecondarySectors(prev => [...prev, sectorName]);
        }
    };

    const removeSecondarySector = (sectorName) => {
        setSecondarySectors(prev => prev.filter(s => s !== sectorName));
    };


    useEffect(() => {
        if (user) router.push('/dashboard');
    }, [user, router]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRetrieve = (event) => {
        const feature = event.features[0];
        if (feature) {
            setFormData(prev => ({
                ...prev,
                adresse: feature.properties.address_line1 || feature.properties.full_address || prev.adresse,
                ville: feature.properties.place || feature.properties.context?.place?.name || prev.ville,
                code_postal: feature.properties.postcode || feature.properties.context?.postcode?.name || prev.code_postal
            }));
        }
    };

    const nextStep = () => setStep(step + 1);
    const prevStep = () => setStep(step - 1);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const finalData = {
                ...formData,
                telephone: `+${selectedCountry.phone}${formData.telephone}`,
                localisation: `${formData.ville}, ${selectedCountry.label}`,
                secteur: [formData.secteur, ...secondarySectors].filter(Boolean).join(', ')
            };
            const data = await register(finalData);
            if (data.otp_required) {
                toast.success('Veuillez vérifier votre email pour finaliser l\'inscription');
                router.push(`/auth/otp?email=${encodeURIComponent(formData.email)}`);
                return;
            }
            toast.success('Compte Associé créé avec succès !');
            router.push('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.errors?.[0]?.msg || err.response?.data?.error || 'Erreur lors de l’inscription');
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        { id: 1, label: 'Identité' },
        { id: 2, label: 'Contact' },
        { id: 3, label: 'Profil' }
    ];

    return (
        <div className="min-h-screen flex bg-dark-50 dark:bg-dark-950">
            <Head><title>Inscription Associé | Assobis</title></Head>

            {/* Colonne Gauche - Marketing */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-dark-950 overflow-hidden text-white flex-col justify-between p-12 xl:p-16">
                <div
                    className="absolute inset-0 w-full h-full bg-cover bg-center opacity-40 mix-blend-overlay"
                    style={{ backgroundImage: "url('/images/auth-bg.jpg')" }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-900/60 to-transparent" />

                <div className="relative z-10 mt-4">
                    <Link href="/" className="inline-flex items-center group">
                        <div className="w-48 h-20 relative transition-transform group-hover:scale-105">
                            <img 
                                src="/logo-white.png" 
                                alt="Assobis Logo" 
                                className="w-full h-full object-contain filter drop-shadow-sm"
                            />
                        </div>
                    </Link>
                </div>

                <div className="relative z-10 max-w-xl mb-8">
                    <div className="inline-block px-4 py-1.5 rounded-full bg-accent-500/10 backdrop-blur-md border border-accent-500/20 text-accent-400 text-sm font-medium mb-6">
                        🤝 Profil Associé
                    </div>
                    <h1 className="text-4xl xl:text-5xl font-display font-bold leading-tight mb-6">
                        Valorisez vos talents auprès d'entrepreneurs visionnaires.
                    </h1>
                    <p className="text-dark-200 text-lg mb-10 leading-relaxed">
                        En quelques clics, détaillez votre parcours pour matcher avec les projets qui ont besoin de vos compétences spécifiques.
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

            {/* Colonne Droite - Formulaire Multi-étapes */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center py-12 px-6 sm:px-12 lg:px-20 xl:px-32 bg-dark-50 dark:bg-dark-950 relative">

                <div className="absolute top-8 right-8">
                    <Link href="/choix-profil" className="text-sm font-medium text-dark-500 hover:text-primary-600 dark:text-dark-400 dark:hover:text-primary-400">
                        Changer de profil
                    </Link>
                </div>

                <div className="mx-auto w-full max-w-2xl">
                    {/* Stepper */}
                    <div className="mb-12">
                        <div className="flex items-center justify-between relative">
                            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-dark-200 dark:bg-dark-800 -translate-y-1/2 z-0"></div>
                            {steps.map((s) => (
                                <div key={s.id} className="relative z-10 flex flex-col items-center">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${step >= s.id
                                        ? 'bg-accent-600 text-white shadow-lg shadow-accent-500/30'
                                        : 'bg-dark-100 dark:bg-dark-800 text-dark-400'
                                        }`}>
                                        {step > s.id ? <FiCheck /> : s.id}
                                    </div>
                                    <span className={`text-xs mt-2 font-medium ${step >= s.id ? 'text-accent-600 dark:text-accent-400' : 'text-dark-400'}`}>
                                        {s.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white dark:bg-dark-900 p-8 shadow-2xl dark:shadow-none rounded-3xl border border-dark-100 dark:border-dark-800">
                        <form onSubmit={step === 3 ? handleSubmit : (e) => e.preventDefault()}>
                            {/* Étape 1 : Identité */}
                            {step === 1 && (
                                <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="input-group">
                                            <label className="label">Prénom</label>
                                            <input type="text" name="prenom" required className="input-field" value={formData.prenom} onChange={handleChange} placeholder="Marie" />
                                        </div>
                                        <div className="input-group">
                                            <label className="label">Nom</label>
                                            <input type="text" name="nom" required className="input-field" value={formData.nom} onChange={handleChange} placeholder="Laurent" />
                                        </div>
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Adresse e-mail</label>
                                        <input type="email" name="email" required className="input-field" value={formData.email} onChange={handleChange} placeholder="marie@exemple.com" />
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Mot de passe</label>
                                        <div className="relative">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                name="mot_de_passe"
                                                required
                                                minLength={6}
                                                className="input-field pr-10"
                                                value={formData.mot_de_passe}
                                                onChange={handleChange}
                                            />
                                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-dark-400">
                                                {showPassword ? <FiEyeOff /> : <FiEye />}
                                            </button>
                                        </div>
                                    </div>
                                    <button type="button" onClick={nextStep} className="btn-primary bg-accent-600 hover:bg-accent-700 border-accent-600 w-full justify-center h-12 mt-4" disabled={!formData.nom || !formData.prenom || !formData.email || formData.mot_de_passe.length < 6}>
                                        Continuer <FiArrowRight className="ml-2" />
                                    </button>
                                </div>
                            )}

                            {/* Étape 2 : Contact & Localisation */}
                            {step === 2 && (
                                <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <div className="input-group">
                                        <label className="label">Téléphone</label>
                                        <div className="flex gap-2">
                                            <select
                                                className="input-field w-24 px-2 text-center"
                                                value={selectedCountry.code}
                                                onChange={(e) => setSelectedCountry(countries.find(c => c.code === e.target.value))}
                                            >
                                                {countries.map(c => (
                                                    <option key={c.code} value={c.code}>
                                                        {getFlagEmoji(c.code)} +{c.phone}
                                                    </option>
                                                ))}
                                            </select>
                                            <input type="tel" name="telephone" required className="input-field flex-1" value={formData.telephone} onChange={handleChange} placeholder="485 12 34 56" />
                                        </div>
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Adresse</label>
                                        <input
                                            type="text"
                                            name="adresse"
                                            required
                                            className="input-field"
                                            value={formData.adresse}
                                            onChange={handleChange}
                                            placeholder="Avenue Louise, 200"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="input-group">
                                            <label className="label">Ville</label>
                                            <input
                                                type="text"
                                                name="ville"
                                                required
                                                className="input-field"
                                                value={formData.ville}
                                                onChange={handleChange}
                                                placeholder="Bruxelles"
                                                autoComplete="address-level2"
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label className="label">Code Postal</label>
                                            <input
                                                type="text"
                                                name="code_postal"
                                                required
                                                className="input-field"
                                                value={formData.code_postal}
                                                onChange={handleChange}
                                                placeholder="1050"
                                                autoComplete="postal-code"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-4 mt-6">
                                        <button type="button" onClick={prevStep} className="btn-ghost border-2 border-dark-100 flex-1 justify-center h-12">Retour</button>
                                        <button type="button" onClick={nextStep} className="btn-primary bg-accent-600 hover:bg-accent-700 border-accent-600 flex-[2] justify-center h-12" disabled={!formData.telephone || !formData.adresse || !formData.ville}>Continuer</button>
                                    </div>
                                </div>
                            )}
                                 {/* Étape 3 : Parcours & Profil */}
                            {step === 3 && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                                    <div className="input-group">
                                        <label className="label">Titre professionnel</label>
                                        <input type="text" name="titre_professionnel" required className="input-field" value={formData.titre_professionnel} onChange={handleChange} placeholder="Ex: Développeur Fullstack, Marketeur..." />
                                    </div>
                                    
                                    <div className="space-y-3">
                                        <label className="label">Compétences managériales</label>
                                        <div className="flex flex-wrap gap-2">
                                            {presetManagerialSkills.map(skill => (
                                                <button
                                                    key={skill}
                                                    type="button"
                                                    onClick={() => handleTogglePreset('competences_manageriales', skill)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                                                        formData.competences_manageriales.includes(skill)
                                                            ? 'bg-primary-50 border-primary-500 text-primary-700'
                                                            : 'bg-white border-dark-200 text-dark-600 hover:border-primary-500/50'
                                                    }`}
                                                >
                                                    {skill}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="input-group">
                                            <label className="label">Années d'expérience</label>
                                            <input type="number" name="experience_annees" required className="input-field" value={formData.experience_annees} onChange={handleChange} placeholder="Ex: 5" />
                                        </div>
                                        <div className="input-group">
                                            <label className="label">Secteur favori (principal)</label>
                                            <select name="secteur" required className="input-field bg-white dark:bg-dark-800" value={formData.secteur} onChange={handleSectorChange}>
                                                <option value="">Sélectionner</option>
                                                {sectors.map(s => (
                                                    <option key={s.id} value={s.name}>{s.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Secondary Sectors */}
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <label className="label">Autres secteurs d'expérience</label>
                                            <button 
                                                type="button" 
                                                onClick={() => setShowSecondarySectors(!showSecondarySectors)}
                                                className="text-xs font-bold text-accent-600 flex items-center gap-1"
                                            >
                                                {showSecondarySectors ? 'Masquer' : <><FiPlus /> Ajouter</>}
                                            </button>
                                        </div>
                                        
                                        {showSecondarySectors && (
                                            <select 
                                                className="input-field bg-white dark:bg-dark-800 text-sm"
                                                onChange={(e) => {
                                                    addSecondarySector(e.target.value);
                                                    e.target.value = "";
                                                }}
                                            >
                                                <option value="">Choisir un autre secteur</option>
                                                {sectors.filter(s => s.name !== formData.secteur && !secondarySectors.includes(s.name)).map(s => (
                                                    <option key={s.id} value={s.name}>{s.name}</option>
                                                ))}
                                            </select>
                                        )}

                                        {secondarySectors.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {secondarySectors.map(s => (
                                                    <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300 rounded-lg text-xs font-bold">
                                                        {s}
                                                        <button type="button" onClick={() => removeSecondarySector(s)} className="hover:text-red-500">
                                                            <FiX />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        <label className="label">Motivations pour entreprendre / s'associer</label>
                                        <div className="flex flex-wrap gap-2">
                                            {presetMotivations.map(motivation => (
                                                <button
                                                    key={motivation}
                                                    type="button"
                                                    onClick={() => handleTogglePreset('motivations_entreprendre', motivation)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                                                        formData.motivations_entreprendre.includes(motivation)
                                                            ? 'bg-accent-50 border-accent-500 text-accent-700'
                                                            : 'bg-white border-dark-200 text-dark-600 hover:border-accent-500/50'
                                                    }`}
                                                >
                                                    {motivation}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="input-group">
                                        <label className="label flex items-center justify-between">
                                            <span>Compétences clés</span>
                                            {sectorSkills.length > 0 && <span className="text-[10px] text-primary-500 font-bold uppercase tracking-widest">Basées sur vos secteurs: {[formData.secteur, ...secondarySectors].filter(Boolean).join(', ')}</span>}
                                        </label>
                                        
                                        {sectorSkills.length > 0 ? (
                                            <div className="flex flex-wrap gap-2 p-4 bg-dark-50 dark:bg-dark-900/50 rounded-2xl border border-dark-100 dark:border-dark-800 min-h-[100px]">
                                                {sectorSkills.map(skill => (
                                                    <button
                                                        key={skill.id}
                                                        type="button"
                                                        onClick={() => toggleSkill(skill.name)}
                                                        className={`px-4 py-2 rounded-full text-xs font-bold transition-all border-2 ${
                                                            selectedSkills.includes(skill.name)
                                                                ? 'bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-500/20 scale-105'
                                                                : 'bg-white dark:bg-dark-800 border-dark-200 dark:border-dark-700 text-dark-500 hover:border-primary-500/50'
                                                        }`}
                                                    >
                                                        {skill.name}
                                                    </button>
                                                ))}
                                            </div>
                                        ) : (
                                            <textarea name="competences" required className="input-field h-24 pt-3" value={formData.competences} onChange={handleChange} placeholder="JavaScript, React, Gestion de projet, Vente..." />
                                        )}
                                    </div>

                                    <div className="flex items-start gap-3 p-4 bg-dark-50 dark:bg-dark-900/50 rounded-2xl border border-dark-100 dark:border-dark-800">
                                        <div className="flex items-center h-5">
                                            <input
                                                id="acceptCGU"
                                                name="acceptCGU"
                                                type="checkbox"
                                                checked={acceptCGU}
                                                onChange={(e) => setAcceptCGU(e.target.checked)}
                                                className="w-5 h-5 rounded border-dark-300 text-accent-600 focus:ring-accent-500 cursor-pointer"
                                                required
                                            />
                                        </div>
                                        <label htmlFor="acceptCGU" className="text-sm text-dark-600 dark:text-dark-400 cursor-pointer text-balance">
                                            J'ai lu et j'accepte les <Link href="/cgu" className="text-accent-600 font-bold hover:underline">Conditions générales d'utilisation</Link> et la <Link href="/politique-confidentialite" className="text-accent-600 font-bold hover:underline">Politique de confidentialité</Link>.
                                        </label>
                                    </div>


                                    <div className="flex gap-4 mt-6">
                                        <button type="button" onClick={prevStep} className="btn-ghost border-2 border-dark-100 flex-1 justify-center h-12">Retour</button>
                                        <button type="submit" className="btn-primary bg-accent-600 hover:bg-accent-700 border-accent-600 flex-[2] justify-center h-12 shadow-lg" disabled={loading || !acceptCGU}>
                                            {loading ? 'Création...' : 'Finaliser mon profil'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </form>

                        <div className="mt-8 pt-8 border-t border-dark-100 dark:border-dark-800 text-center">
                            <p className="text-dark-500 dark:text-dark-400">
                                Déjà inscrit sur Assobis ?{' '}
                                <Link href="/login" className="font-bold text-accent-600 dark:text-accent-400 hover:underline">
                                    Se connecter
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
