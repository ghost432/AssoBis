import Link from 'next/link';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import {
    FiUser, FiCamera, FiMapPin, FiBriefcase, FiLink, FiLinkedin,
    FiPhone, FiCheck, FiArrowLeft, FiFacebook, FiInstagram,
    FiGlobe, FiMail, FiMap, FiSettings, FiPlus, FiX, FiCode
} from 'react-icons/fi';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import { usersAPI } from '../../lib/api';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { SiTiktok } from 'react-icons/si';
import AIRefine from '../../components/AIRefine';

export default function EditerProfil() {
    const { user, setUser, loading } = useAuth();
    const router = useRouter();

    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        localisation: '',
        bio: '',
        competences: '',
        budget: '',
        secteur: '',
        linkedin_url: '',
        website_url: '',
        facebook_url: '',
        tiktok_url: '',
        instagram_url: '',
        social_type: 'personnel',
        disponibilite: '',
        avatar_url: '',
        telephone: '',
        adresse: '',
        ville: '',
        code_postal: '',
        description_projet: '',
        besoins: '',
        titre_professionnel: '',
        experience_annees: '',
        participation_max: '',
        show_phone_public: false,
        show_email_public: false,
        competences_manageriales: '',
        motivations_entreprendre: '',
        niveau_diplome: '',
        formation_experience: '',
        type_association_recherche: '',
        liker_auto_matching: true,
        show_email_matching: false,
        show_phone_matching: false,
        recommandations_activees: true,
        date_naissance: '',
        lien_rdv: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [sectors, setSectors] = useState([]);
    const [sectorSkills, setSectorSkills] = useState([]);
    const [selectedSkills, setSelectedSkills] = useState([]);
    const [secondarySectors, setSecondarySectors] = useState([]);
    const [showSecondarySectors, setShowSecondarySectors] = useState(false);

    useEffect(() => {
        const fetchSectors = async () => {
            try {
                const res = await api.get('/api/sectors');
                setSectors(res.data);
            } catch (err) {
                console.error('Erreur secteurs:', err);
            }
        };
        fetchSectors();
    }, []);

    // Charger les compétences de TOUS les secteurs sélectionnés
    useEffect(() => {
        const fetchAllSectorSkills = async () => {
            const allSelectedSectors = [formData.secteur, ...secondarySectors].filter(Boolean);
            if (allSelectedSectors.length === 0 || sectors.length === 0) {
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
                const flatSkills = results.flat();
                // Utiliser un Map pour dédoublonner par nom de compétence
                const uniqueSkills = Array.from(new Map(flatSkills.map(s => [s.name, s])).values());
                setSectorSkills(uniqueSkills);
            } catch (err) {
                console.error('Erreur chargement compétences multiples (Edit):', err);
            }
        };

        fetchAllSectorSkills();
    }, [formData.secteur, secondarySectors, sectors]);

    const handleSectorChange = async (e) => {
        const sectorName = e.target.value;
        setFormData({ ...formData, secteur: sectorName });
        setSectorSkills([]);
    };

    const addSecondarySector = (sectorName) => {
        if (sectorName && !secondarySectors.includes(sectorName) && sectorName !== formData.secteur) {
            setSecondarySectors(prev => [...prev, sectorName]);
        }
    };

    const removeSecondarySector = (sectorName) => {
        setSecondarySectors(prev => prev.filter(s => s !== sectorName));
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

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        } else if (user) {
            const allSectors = user.secteur ? user.secteur.split(',').map(s => s.trim()) : [];
            const mainSector = allSectors[0] || '';
            const secondaries = allSectors.slice(1);

            setFormData({
                // ... same as before but using mainSector
                nom: user.nom || '',
                prenom: user.prenom || '',
                localisation: user.localisation || '',
                bio: user.bio || '',
                competences: user.competences || '',
                budget: user.budget || '',
                secteur: mainSector,
                linkedin_url: user.linkedin_url || '',
                website_url: user.website_url || '',
                facebook_url: user.facebook_url || '',
                tiktok_url: user.tiktok_url || '',
                instagram_url: user.instagram_url || '',
                social_type: user.social_type || 'personnel',
                disponibilite: user.disponibilite || '',
                avatar_url: user.avatar_url || '',
                telephone: user.telephone || '',
                adresse: user.adresse || '',
                ville: user.ville || '',
                code_postal: user.code_postal || '',
                description_projet: user.description_projet || '',
                besoins: user.besoins || '',
                titre_professionnel: user.titre_professionnel || '',
                experience_annees: user.experience_annees || '',
                participation_max: user.participation_max || '',
                show_phone_public: user.show_phone_public || false,
                show_email_public: user.show_email_public || false,
                competences_manageriales: user.competences_manageriales || '',
                motivations_entreprendre: user.motivations_entreprendre || '',
                niveau_diplome: user.niveau_diplome || '',
                formation_experience: user.formation_experience || '',
                type_association_recherche: user.type_association_recherche || '',
                type_association_custom: (user.type_association_recherche && 
                    !['Un side project (10H/semaine)', 'Un projet à mi-temps (20H/semaine)', 'Un projet à plein temps (Plus de 30H/semaine)'].includes(user.type_association_recherche)) 
                    ? user.type_association_recherche : '',
                liker_auto_matching: user.liker_auto_matching ?? true,
                show_email_matching: user.show_email_matching || false,
                show_phone_matching: user.show_phone_matching || false,
                recommandations_activees: user.recommandations_activees ?? true,
                date_naissance: user.date_naissance ? user.date_naissance.substring(0, 10) : '',
                lien_rdv: user.lien_rdv || ''
            });
            setSecondarySectors(secondaries);
            setAvatarPreview(user.avatar_url);
        }
    }, [user, loading]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    };

    const handleMultiSelect = (name, val) => {
        const current = formData[name] ? formData[name].split(',').map(s => s.trim()).filter(s => s) : [];
        let next;
        if (current.includes(val)) {
            next = current.filter(s => s !== val);
        } else {
            next = [...current, val];
        }
        setFormData({ ...formData, [name]: next.join(', ') });
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result);
                setFormData({ ...formData, avatar_url: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const submissionData = {
                ...formData,
                secteur: [formData.secteur, ...secondarySectors].filter(Boolean).join(', ')
            };
            const res = await api.put(`/api/users/${user.id}`, submissionData);
            setUser({ ...user, ...res.data });
            toast.success('Profil mis à jour avec succès !');
            router.push(`/profil/${user.slug || user.id}`);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Erreur lors de la mise à jour.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading || !user) return <div className="min-h-screen pt-20 bg-dark-50 text-center py-24">Chargement...</div>;

    const isPorteur = user.type === 'porteur';
    const isAssocie = user.type === 'associe';

    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50">
            <Head><title>Modifier mon profil | Assobis</title></Head>
            <Header />

            <main className="flex-1 container-app py-12">
                <div className="max-w-4xl mx-auto">

                    <div className="flex items-center gap-4 mb-8">
                        <button onClick={() => router.back()} className="p-2 rounded-full bg-white shadow-sm border border-dark-100 hover:bg-dark-50 transition-colors">
                            <FiArrowLeft />
                        </button>
                        <div>
                            <h1 className="text-3xl font-display font-bold text-dark-900">Modifier mon profil</h1>
                            <div className="flex items-center gap-4">
                                <p className="text-dark-500">Gérez vos informations personnelles et votre visibilité.</p>
                                <Link href="/profil/parametres" className="text-sm font-bold text-primary-600 hover:underline flex items-center gap-1.5">
                                    <FiSettings size={14} /> Paramètres & Sécurité
                                </Link>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8 pb-20">

                        {/* Section Avatar */}
                        <div className="card p-8 bg-white border-none flex flex-col md:flex-row items-center gap-8">
                            <div className="relative group">
                                <div className="w-32 h-32 rounded-full overflow-hidden bg-dark-100 border-4 border-white shadow-md">
                                    {avatarPreview ? (
                                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-dark-300">
                                            {user.nom?.charAt(0)}
                                        </div>
                                    )}
                                </div>
                                <label htmlFor="avatar-upload" className="absolute bottom-0 right-0 p-2.5 bg-primary-600 text-white rounded-full shadow-lg cursor-pointer hover:bg-primary-700 transition-colors">
                                    <FiCamera size={18} />
                                </label>
                                <input id="avatar-upload" type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                            </div>
                            <div className="text-center md:text-left">
                                <h3 className="text-xl font-bold text-dark-900 mb-1">Votre photo de profil</h3>
                                <p className="text-sm text-dark-500 mb-4">Une photo professionnelle aide à instaurer la confiance.</p>
                                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                                    <label htmlFor="avatar-upload" className="btn-secondary py-2 px-4 text-xs cursor-pointer">Changer la photo</label>
                                    {avatarPreview && (
                                        <button type="button" onClick={() => { setAvatarPreview(null); setFormData({ ...formData, avatar_url: '' }); }} className="text-xs text-red-600 hover:underline">Supprimer</button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Identité */}
                        <div className="card p-8 bg-white border-none space-y-6">
                            <h3 className="text-xl font-bold text-dark-900 border-b border-dark-100 pb-4 mb-6 flex items-center gap-2">
                                <FiUser className="text-primary-500" /> Identité & Contact
                            </h3>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="input-group">
                                    <label className="label">Prénom</label>
                                    <input type="text" name="prenom" className="input-field" value={formData.prenom} onChange={handleChange} placeholder="Jean" />
                                </div>
                                <div className="input-group">
                                    <label className="label">Nom</label>
                                    <input type="text" name="nom" required className="input-field" value={formData.nom} onChange={handleChange} placeholder="Dupont" />
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="input-group">
                                    <label className="label">Adresse e-mail (Non modifiable)</label>
                                    <div className="relative">
                                        <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                                        <input type="email" disabled className="input-field pl-11 bg-dark-50 cursor-not-allowed" value={user.email} />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="label">Téléphone</label>
                                    <div className="relative">
                                        <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                                        <input type="tel" name="telephone" className="input-field pl-11" value={formData.telephone} onChange={handleChange} placeholder="+32 ..." />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Localisation */}
                        <div className="card p-8 bg-white border-none space-y-6">
                            <h3 className="text-xl font-bold text-dark-900 border-b border-dark-100 pb-4 mb-6 flex items-center gap-2">
                                <FiMapPin className="text-primary-500" /> Localisation
                            </h3>

                            <div className="input-group">
                                <label className="label">Adresse</label>
                                <input type="text" name="adresse" className="input-field" value={formData.adresse} onChange={handleChange} placeholder="Rue de la Loi, 16" />
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="input-group">
                                    <label className="label">Ville</label>
                                    <input type="text" name="ville" className="input-field" value={formData.ville} onChange={handleChange} placeholder="Bruxelles" />
                                </div>
                                <div className="input-group">
                                    <label className="label">Code Postal</label>
                                    <input type="text" name="code_postal" className="input-field" value={formData.code_postal} onChange={handleChange} placeholder="1000" />
                                </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="input-group">
                                    <label className="label text-primary-600 font-bold italic text-xs mb-1">Date de naissance (affichera votre âge)</label>
                                    <input type="date" name="date_naissance" className="input-field" value={formData.date_naissance} onChange={handleChange} />
                                </div>
                                <div className="input-group">
                                    <label className="label text-primary-600 font-bold italic text-xs mb-1">Lien de prise de RDV (Calendly, etc.)</label>
                                    <input type="url" name="lien_rdv" className="input-field" value={formData.lien_rdv} onChange={handleChange} placeholder="https://calendly.com/..." />
                                </div>
                            </div>

                            <div className="input-group">
                                <label className="label">Localisation Publique (S'affiche sur votre profil)</label>
                                <div className="relative">
                                    <FiMap className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                                    <input type="text" name="localisation" className="input-field pl-11" value={formData.localisation} onChange={handleChange} placeholder="Ex: Bruxelles, Belgique" />
                                </div>
                            </div>
                        </div>

                        {/* Profil Professionnel */}
                        <div className="card p-8 bg-white border-none space-y-6">
                            <h3 className="text-xl font-bold text-dark-900 border-b border-dark-100 pb-4 mb-6 flex items-center gap-2">
                                <FiBriefcase className="text-primary-500" /> Parcours Professionnel
                            </h3>

                            {isAssocie && (
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="input-group">
                                        <label className="label">Expérience</label>
                                        <input type="text" name="experience_annees" className="input-field" value={formData.experience_annees} onChange={handleChange} placeholder="Ex: 5 ans, expert..." />
                                    </div>
                                </div>
                            )}

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="input-group">
                                    <label className="label">Secteur principal</label>
                                    <select name="secteur" className="input-field bg-white" value={formData.secteur} onChange={handleSectorChange}>
                                        <option value="">Sélectionner un secteur</option>
                                        {sectors.map(s => (
                                            <option key={s.id} value={s.name}>{s.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="input-group">
                                    <label className="label">Disponibilité</label>
                                    <select name="disponibilite" className="input-field bg-white" value={formData.disponibilite} onChange={handleChange}>
                                        <option value="">Sélectionnez</option>
                                        <option value="Immédiate">Immédiate</option>
                                        <option value="Sous peu">Sous peu (1-3 mois)</option>
                                        <option value="À l'écoute">À l'écoute du marché</option>
                                        <option value="Indisponible">Indisponible</option>
                                    </select>
                                </div>
                            </div>

                            {/* Secondary Sectors */}
                            <div className="space-y-3 pt-2">
                                <div className="flex items-center justify-between">
                                    <label className="label">Autres secteurs d'intérêt</label>
                                    <button 
                                        type="button" 
                                        onClick={() => setShowSecondarySectors(!showSecondarySectors)}
                                        className="text-xs font-bold text-primary-600 flex items-center gap-1"
                                    >
                                        {showSecondarySectors ? 'Masquer' : <><FiPlus /> Ajouter</>}
                                    </button>
                                </div>
                                
                                {showSecondarySectors && (
                                    <select 
                                        className="input-field bg-white text-sm"
                                        onChange={(e) => {
                                            if (e.target.value) {
                                                addSecondarySector(e.target.value);
                                                e.target.value = "";
                                            }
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
                                            <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 text-primary-700 rounded-lg text-xs font-bold border border-primary-100">
                                                {s}
                                                <button type="button" onClick={() => removeSecondarySector(s)} className="hover:text-red-500">
                                                    <FiX />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Skills Tag Cloud */}
                            {sectorSkills.length > 0 && (
                                <div className="space-y-3 pt-4 border-t border-dark-50">
                                    <label className="label text-xs font-bold text-primary-500 uppercase tracking-widest flex items-center gap-2">
                                        <FiCode /> Compétences suggérées pour vos secteurs ({[formData.secteur, ...secondarySectors].filter(Boolean).join(', ')})
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {sectorSkills.map(skill => (
                                            <button
                                                key={skill.id}
                                                type="button"
                                                onClick={() => toggleSkill(skill.name)}
                                                className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all border-2 ${
                                                    selectedSkills.includes(skill.name)
                                                        ? 'bg-primary-500 border-primary-500 text-white shadow-md'
                                                        : 'bg-white border-dark-100 text-dark-500 hover:border-primary-500/30'
                                                }`}
                                            >
                                                {skill.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="input-group">
                                <div className="flex items-center justify-between">
                                    <label className="label">Biographie / À propos de vous</label>
                                    <AIRefine 
                                        value={formData.bio} 
                                        onRefine={(v) => setFormData({...formData, bio: v})} 
                                        context={`Profil de ${formData.prenom} ${formData.nom}, spécialisé en ${formData.secteur}. C'est une biographie professionnelle.`}
                                        label="Améliorer ma bio"
                                    />
                                </div>
                                <textarea name="bio" rows="4" className="input-field resize-none pt-2" value={formData.bio} onChange={handleChange} placeholder="Votre parcours, vos motivations..."></textarea>
                            </div>

                            </div>

                        {/* Parcours (Talent) */}
                        {isAssocie && (
                            <div className="card p-8 bg-white border-none space-y-6">
                                    <div className="input-group">
                                        <label className="label">Niveau de diplôme</label>
                                        <select name="niveau_diplome" className="input-field bg-white" value={formData.niveau_diplome} onChange={handleChange}>
                                            <option value="">Sélectionnez</option>
                                            <option value="Autodidacte">Autodidacte</option>
                                            <option value="Bac">Bac</option>
                                            <option value="Bac +2">Bac +2</option>
                                            <option value="Bac +3 (Licence)">Bac +3 (Licence)</option>
                                            <option value="Bac +5 (Master/Ingénieur)">Bac +5 (Master/Ingénieur)</option>
                                            <option value="Doctorat">Doctorat</option>
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Titre professionnel</label>
                                        <input type="text" name="titre_professionnel" className="input-field" value={formData.titre_professionnel} onChange={handleChange} placeholder="E.g. Développeur Fullstack" />
                                    </div>
                                <div className="input-group">
                                    <div className="flex items-center justify-between">
                                        <label className="label">Ma formation et mes expériences professionnelles</label>
                                        <AIRefine 
                                            value={formData.formation_experience} 
                                            onRefine={(v) => setFormData({...formData, formation_experience: v})} 
                                            context={`Détails du parcours académique et professionnel de ${formData.prenom} ${formData.nom} (${formData.titre_professionnel})`}
                                            label="Améliorer le parcours"
                                        />
                                    </div>
                                    <textarea name="formation_experience" rows="4" className="input-field resize-none pt-2" value={formData.formation_experience} onChange={handleChange} placeholder="Détaillez votre parcours académique et professionnel..." />
                                </div>
                            </div>
                        )}

                        {/* Compétences Managériales & Motivations (Tous profils) */}
                        <div className="card p-8 bg-white border-none space-y-8">
                            <div>
                                <h3 className="text-xl font-bold text-dark-900 border-b border-dark-100 pb-4 mb-6">Quelles sont tes compétences managériales ? <span className="text-xs font-normal text-dark-400">~ facultatif</span></h3>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    {[
                                        "J’ai déjà créé ou aidé à créer une entreprise",
                                        "J’ai déjà managé et recruté une équipe",
                                        "J’ai participé à une levée de fonds",
                                        "Je peux apporter mon réseau",
                                        "J’ai déjà été associé",
                                        "J’ai déjà travaillé dans une startup"
                                    ].map(skill => (
                                        <button
                                            key={skill}
                                            type="button"
                                            onClick={() => handleMultiSelect('competences_manageriales', skill)}
                                            className={`flex items-center gap-3 p-4 rounded-xl border text-sm text-left transition-all ${
                                                formData.competences_manageriales.includes(skill)
                                                    ? 'bg-primary-50 border-primary-500 text-primary-700 shadow-sm'
                                                    : 'bg-white border-dark-100 text-dark-600 hover:border-dark-300'
                                            }`}
                                        >
                                            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                                                formData.competences_manageriales.includes(skill) ? 'bg-primary-500 border-primary-500 text-white' : 'bg-white border-dark-300'
                                            }`}>
                                                {formData.competences_manageriales.includes(skill) && <FiCheck size={12} />}
                                            </div>
                                            {skill}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xl font-bold text-dark-900 border-b border-dark-100 pb-4 mb-6">Quelles sont tes motivations pour entreprendre ? <span className="text-xs font-normal text-dark-400">~ facultatif</span></h3>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    {[
                                        "Challenge technique",
                                        "La perspective de coder pour moi",
                                        "La possibilité de travailler en agile",
                                        "Vivre une aventure humaine",
                                        "Travailler en remote",
                                        "Changer le monde/ la société",
                                        "Changer de vie",
                                        "Apporter ma vision stratégique"
                                    ].map(mot => (
                                        <button
                                            key={mot}
                                            type="button"
                                            onClick={() => handleMultiSelect('motivations_entreprendre', mot)}
                                            className={`flex items-center gap-3 p-4 rounded-xl border text-sm text-left transition-all ${
                                                formData.motivations_entreprendre.includes(mot)
                                                    ? 'bg-accent-50 border-accent-500 text-accent-700 shadow-sm'
                                                    : 'bg-white border-dark-100 text-dark-600 hover:border-dark-300'
                                            }`}
                                        >
                                            <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                                                formData.motivations_entreprendre.includes(mot) ? 'bg-accent-500 border-accent-500 text-white' : 'bg-white border-dark-300'
                                            }`}>
                                                {formData.motivations_entreprendre.includes(mot) && <FiCheck size={12} />}
                                            </div>
                                            {mot}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Préférences (Talent) */}
                        {isAssocie && (
                            <div className="card p-8 bg-white border-none space-y-6">
                                <h3 className="text-xl font-bold text-dark-900 border-b border-dark-100 pb-4 mb-6">Préférences</h3>
                                <div className="input-group">
                                    <label className="label">Tu cherches à t'associer pour *</label>
                                    <select 
                                        name="type_association_recherche" 
                                        className="input-field bg-white" 
                                        value={['Un side project (10H/semaine)', 'Un projet à mi-temps (20H/semaine)', 'Un projet à plein temps (Plus de 30H/semaine)'].includes(formData.type_association_recherche) ? formData.type_association_recherche : (formData.type_association_recherche ? 'Autre' : '')} 
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === 'Autre') {
                                                // On met une valeur temporaire pour forcer l'affichage du champ de texte
                                                setFormData({ ...formData, type_association_recherche: formData.type_association_custom || 'A préciser' });
                                            } else {
                                                setFormData({ ...formData, type_association_recherche: val });
                                            }
                                        }}
                                    >
                                        <option value="">Sélectionnez</option>
                                        <option value="Un side project (10H/semaine)">Un side project (10H/semaine)</option>
                                        <option value="Un projet à mi-temps (20H/semaine)">Un projet à mi-temps (20H/semaine)</option>
                                        <option value="Un projet à plein temps (Plus de 30H/semaine)">Un projet à plein temps (Plus de 30H/semaine)</option>
                                        <option value="Autre">Autre</option>
                                    </select>
                                </div>
                                
                                { (formData.type_association_recherche === 'Autre' || (formData.type_association_recherche && !['Un side project (10H/semaine)', 'Un projet à mi-temps (20H/semaine)', 'Un projet à plein temps (Plus de 30H/semaine)'].includes(formData.type_association_recherche))) && (
                                    <div className="input-group mt-2">
                                        <label className="label text-[10px] uppercase font-bold text-primary-500">Précisez votre recherche</label>
                                        <input 
                                            type="text" 
                                            className="input-field" 
                                            placeholder="Ex: Un projet à plein temps, mission courte..." 
                                            value={['Un side project (10H/semaine)', 'Un projet à mi-temps (20H/semaine)', 'Un projet à plein temps (Plus de 30H/semaine)'].includes(formData.type_association_recherche) ? '' : (formData.type_association_recherche === 'A préciser' ? '' : formData.type_association_recherche)} 
                                            onChange={(e) => setFormData({ ...formData, type_association_recherche: e.target.value, type_association_custom: e.target.value })}
                                        />
                                    </div>
                                )}
                                <div className="input-group">
                                    <label className="label">Participation financière maximum <span className="text-xs font-normal text-dark-400 italic">~ facultatif</span></label>
                                    <p className="text-xs text-dark-500 mb-2">Indique le montant maximum que tu serais prêt à investir dans le projet en tant que cofondateur</p>
                                    <div className="relative">
                                        <input type="number" name="participation_max" className="input-field pr-12" value={formData.participation_max} onChange={handleChange} placeholder="0" />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 font-bold">€</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Visibilité & Matching */}
                        <div className="card p-8 bg-white border-none space-y-6">
                            <h3 className="text-xl font-bold text-dark-900 border-b border-dark-100 pb-4 mb-6">Visibilité & Matching</h3>
                            
                            <div className="space-y-4">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input type="checkbox" name="show_email_public" checked={formData.show_email_public} onChange={handleChange} className="w-5 h-5 rounded border-dark-300 text-primary-600 focus:ring-primary-500" />
                                    <span className="text-sm text-dark-700">Afficher mon adresse email publiquement</span>
                                </label>
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input type="checkbox" name="show_phone_public" checked={formData.show_phone_public} onChange={handleChange} className="w-5 h-5 rounded border-dark-300 text-primary-600 focus:ring-primary-500" />
                                    <span className="text-sm text-dark-700">Afficher mon numéro de téléphone publiquement</span>
                                </label>
                                
                                <div className="pt-4 border-t border-dark-50">
                                    <h4 className="text-sm font-bold text-dark-900 mb-4">Paramètres de matching</h4>
                                    <div className="space-y-4">
                                        <label className="flex items-center gap-3 cursor-pointer group">
                                            <input type="checkbox" name="liker_auto_matching" checked={formData.liker_auto_matching} onChange={handleChange} className="w-5 h-5 rounded border-dark-300 text-primary-600 focus:ring-primary-500" />
                                            <span className="text-sm text-dark-700">Liker automatiquement les nouveaux projets et talents qui matchent avec mon profil</span>
                                        </label>
                                        <label className="flex items-center gap-3 cursor-pointer group">
                                            <input type="checkbox" name="show_email_matching" checked={formData.show_email_matching} onChange={handleChange} className="w-5 h-5 rounded border-dark-300 text-primary-600 focus:ring-primary-500" />
                                            <span className="text-sm text-dark-700">Afficher mon adresse email aux porteurs de projet correspondant à ma recherche</span>
                                        </label>
                                        <label className="flex items-center gap-3 cursor-pointer group">
                                            <input type="checkbox" name="show_phone_matching" checked={formData.show_phone_matching} onChange={handleChange} className="w-5 h-5 rounded border-dark-300 text-primary-600 focus:ring-primary-500" />
                                            <span className="text-sm text-dark-700">Afficher mon numéro de téléphone aux porteurs de projet correspondant à ma recherche</span>
                                        </label>
                                        <label className="flex items-center gap-3 cursor-pointer group">
                                            <input type="checkbox" name="recommandations_activees" checked={!formData.recommandations_activees} onChange={(e) => setFormData({...formData, recommandations_activees: !e.target.checked})} className="w-5 h-5 rounded border-dark-300 text-primary-600 focus:ring-primary-500" />
                                            <span className="text-sm text-dark-700">Désactiver les recommandations personnalisées de nouveaux projets</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Mon Projet (Porteur) */}
                        {isPorteur && (
                            <div className="card p-8 bg-white border-none space-y-6">
                                <h3 className="text-xl font-bold text-dark-900 border-b border-dark-100 pb-4 mb-6 flex items-center gap-2">
                                    <FiGlobe className="text-primary-500" /> Mon Projet Actuel
                                </h3>
                                <div className="input-group">
                                    <div className="flex items-center justify-between">
                                        <label className="label">Description du projet</label>
                                        <AIRefine 
                                            value={formData.description_projet} 
                                            onRefine={(v) => setFormData({...formData, description_projet: v})} 
                                            context={`Résumé du projet porté par ${formData.prenom} ${formData.nom}`}
                                            label="Améliorer le résumé"
                                        />
                                    </div>
                                    <textarea name="description_projet" rows="3" className="input-field resize-none pt-2" value={formData.description_projet} onChange={handleChange} placeholder="Décrivez brièvement votre projet principal..." />
                                </div>
                                <div className="input-group">
                                    <div className="flex items-center justify-between">
                                        <label className="label">Besoins spécifiques</label>
                                        <AIRefine 
                                            value={formData.besoins} 
                                            onRefine={(v) => setFormData({...formData, besoins: v})} 
                                            context={`Besoins de ${formData.prenom} ${formData.nom} pour son projet.`}
                                            label="Préciser mes besoins"
                                        />
                                    </div>
                                    <textarea name="besoins" rows="3" className="input-field resize-none pt-2" value={formData.besoins} onChange={handleChange} placeholder="Que recherchez-vous ? (Co-fondateur, fonds...)" />
                                </div>
                            </div>
                        )}

                        {/* Réseaux Sociaux */}
                        <div className="card p-8 bg-white border-none space-y-6">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-dark-100 pb-4 mb-6">
                                <h3 className="text-xl font-bold text-dark-900 flex items-center gap-2">
                                    <FiLink className="text-primary-500" /> Liens & Réseaux Sociaux
                                </h3>

                                <div className="flex bg-dark-50 p-1 rounded-xl border border-dark-100">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, social_type: 'personnel' })}
                                        className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${formData.social_type === 'personnel' ? 'bg-white shadow-sm text-primary-600' : 'text-dark-500 hover:text-dark-700'}`}
                                    >
                                        Personnel
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, social_type: 'projet' })}
                                        className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${formData.social_type === 'projet' ? 'bg-white shadow-sm text-primary-600' : 'text-dark-500 hover:text-dark-700'}`}
                                    >
                                        Projet
                                    </button>
                                </div>
                            </div>

                            <p className="text-sm text-dark-500 italic mb-4">
                                Ces liens seront affichés comme étant vos liens {formData.social_type === 'personnel' ? 'personnels' : 'professionnels (liés au projet)'}.
                            </p>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="input-group">
                                    <label className="label">LinkedIn</label>
                                    <div className="relative">
                                        <FiLinkedin className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                                        <input type="url" name="linkedin_url" className="input-field pl-11" value={formData.linkedin_url} onChange={handleChange} placeholder="https://linkedin.com/..." />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="label">Site Web / Portfolio</label>
                                    <div className="relative">
                                        <FiGlobe className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400" />
                                        <input type="url" name="website_url" className="input-field pl-11" value={formData.website_url} onChange={handleChange} placeholder="https://..." />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="label">Facebook</label>
                                    <div className="relative">
                                        <FiFacebook className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600" />
                                        <input type="url" name="facebook_url" className="input-field pl-11" value={formData.facebook_url} onChange={handleChange} placeholder="https://facebook.com/..." />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="label">Instagram</label>
                                    <div className="relative">
                                        <FiInstagram className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-600" />
                                        <input type="url" name="instagram_url" className="input-field pl-11" value={formData.instagram_url} onChange={handleChange} placeholder="https://instagram.com/..." />
                                    </div>
                                </div>
                                <div className="input-group">
                                    <label className="label">TikTok</label>
                                    <div className="relative">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400">
                                            <SiTiktok size={18} />
                                        </div>
                                        <input type="url" name="tiktok_url" className="input-field pl-11" value={formData.tiktok_url} onChange={handleChange} placeholder="https://tiktok.com/@..." />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-dark-100 p-4 z-50">
                            <div className="max-w-4xl mx-auto flex items-center justify-between gap-6">
                                <Link href={`/profil/${user.slug || user.id}`} className="hidden md:block text-primary-600 font-bold hover:underline">
                                    Voir mon profil public
                                </Link>
                                <div className="flex gap-4 w-full md:w-auto">
                                    <button type="button" onClick={() => router.back()} className="btn-secondary flex-1 md:flex-none">
                                        Annuler
                                    </button>
                                    <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 md:flex-none justify-center min-w-[180px]">
                                        {isSubmitting ? 'Enregistrement...' : <><FiCheck /> Enregistrer</>}
                                    </button>
                                </div>
                            </div>
                        </div>

                    </form>
                </div>
            </main>

            <Footer />
        </div>
    );
}

