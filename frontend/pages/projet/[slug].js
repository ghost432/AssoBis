import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiMapPin, FiBriefcase, FiClock, FiLink, FiSend, FiZap, FiHeart, FiCheckCircle } from 'react-icons/fi';
import { FaEuroSign } from 'react-icons/fa';
import CardProjet from '../../components/CardProjet';
import MatchCard from '../../components/MatchCard';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api, { associationsAPI, aiAPI } from '../../lib/api';
import toast from 'react-hot-toast';

export default function ProjetDetail() {
    const router = useRouter();
    const { slug } = router.query;
    const { user } = useAuth();

    const [projet, setProjet] = useState(null);
    const [loading, setLoading] = useState(true);
    const [pitch, setPitch] = useState('');
    const [generatingPitch, setGeneratingPitch] = useState(false);
    const [messageIntro, setMessageIntro] = useState('');
    const [sendingProposal, setSendingProposal] = useState(false);
    const [generatingProposal, setGeneratingProposal] = useState(false);
    const [similarProjects, setSimilarProjects] = useState([]);
    const [isLiking, setIsLiking] = useState(false);
    const [isRecommended, setIsRecommended] = useState(false);
    const [recommendedIds, setRecommendedIds] = useState(new Set());
    const [matchData, setMatchData] = useState(null);

    useEffect(() => {
        if (slug && slug !== 'nouveau') {
            api.get(`/api/projects/${slug}`)
                .then(res => {
                    const projectData = res.data;
                    setProjet(projectData);

                    // Fetch recommendations for the user to see if THIS project or SIMILAR ones are recommended
                    if (user) {
                        api.get('/api/projects/recommandes/me')
                            .then(recoRes => {
                                const recos = recoRes.data.projects || [];
                                const ids = new Set(recos.map(r => r.id));
                                setRecommendedIds(ids);
                                if (ids.has(projectData.id)) {
                                    setIsRecommended(true);
                                }
                            })
                            .catch(err => console.error("Erreur reco:", err));
                        
                        // Fetch individual matching score
                        api.get(`/api/projects/${slug}/match`)
                            .then(matchRes => setMatchData(matchRes.data))
                            .catch(err => console.error("Erreur match data:", err));

                        // Enregistrer la visite (si on n'est pas le porteur)
                        if (user.id !== projectData.porteur_id) {
                            api.post('/api/visits/project', { projet_id: projectData.id })
                                .catch(err => console.error("Erreur enregistrement visite projet:", err));
                        }
                    }

                    // Charger les projets similaires une fois que le secteur est connu
                    if (projectData.secteur) {
                        api.get(`/api/projects?secteur=${projectData.secteur}&limit=10`)
                            .then(similarRes => {
                                // Exclure le projet actuel
                                const allSimilar = similarRes.data.projects || [];
                                const filtered = allSimilar.filter(p => p.id !== projectData.id);
                                
                                // On triera plus tard si besoin, ou on fait un premier tri ici par mis_en_avant
                                const sorted = [...filtered].sort((a, b) => {
                                    if (a.mis_en_avant && !b.mis_en_avant) return -1;
                                    if (!a.mis_en_avant && b.mis_en_avant) return 1;
                                    return 0;
                                });

                                setSimilarProjects(sorted.slice(0, 4));
                            })
                            .catch(err => console.error("Erreur projets similaires:", err));
                    }
                })
                .catch(err => console.error(err))
                .finally(() => setLoading(false));
        }
    }, [slug, user]);

    // Re-trier les projets similaires quand les recommandations sont chargées
    useEffect(() => {
        if (similarProjects.length > 0 && recommendedIds.size > 0) {
            const reSorted = [...similarProjects].sort((a, b) => {
                const aBadge = a.mis_en_avant || recommendedIds.has(a.id);
                const bBadge = b.mis_en_avant || recommendedIds.has(b.id);
                if (aBadge && !bBadge) return -1;
                if (!aBadge && bBadge) return 1;
                return 0;
            });
            // On ne met à jour que si le premier élément change pour éviter les boucles infinies de rendu
            if (reSorted[0]?.id !== similarProjects[0]?.id) {
                setSimilarProjects(reSorted);
            }
        }
    }, [recommendedIds, similarProjects]);

    const handleGenerateAIContent = async (isManualPitch = true) => {
        // If logged in, we always generate a personalized proposal
        if (user) {
            setGeneratingProposal(true);
            if (isManualPitch) setGeneratingPitch(true);
            try {
                const res = await aiAPI.generateProposal({ projet, talent: user });
                if (res.data?.proposal) {
                    setMessageIntro(res.data.proposal);
                    setPitch(res.data.proposal);
                    toast.success('Proposition générée ! ✨');
                }
            } catch (err) {
                console.error(err);
                toast.error("Impossible de générer la proposition.");
            } finally {
                setGeneratingProposal(false);
                setGeneratingPitch(false);
            }
        } else {
            // Not logged in, only generate a generic pitch for the preview card
            setGeneratingPitch(true);
            try {
                const res = await aiAPI.generatePitch(projet);
                setPitch(res.data.pitch);
                toast.success('Pitch généré ! ✨');
            } catch (err) {
                toast.error("Impossible de générer le pitch.");
            } finally {
                setGeneratingPitch(false);
            }
        }
    };

    const handleGeneratePitch = () => handleGenerateAIContent(true);

    const handleLike = async () => {
        if (!user) return router.push('/login');
        setIsLiking(true);
        try {
            const res = await api.post(`/api/projects/${projet.id}/like`);
            setProjet({ ...projet, is_liked: res.data.liked });
            toast.success(res.data.liked ? 'Projet ajouté à vos coups de cœur !' : 'Projet retiré de vos coups de cœur.');
        } catch (err) {
            toast.error("Une erreur est survenue.");
        } finally {
            setIsLiking(false);
        }
    };

    const handleGenerateProposal = () => handleGenerateAIContent(false);

    const handleSendProposal = async (e) => {
        e.preventDefault();
        if (!user) return router.push('/login');
        if (user.type === 'porteur') return toast.error('Seuls les investisseurs ou associés peuvent postuler.');

        setSendingProposal(true);
        try {
            const res = await associationsAPI.create({ id_projet: projet.id, message_intro: messageIntro });
            toast.success('Votre proposition a été envoyée au porteur !');
            setMessageIntro('');
            // Mettre à jour l'état local pour afficher le lien vers le dashboard immédiatement
            setProjet({ ...projet, user_proposal_id: res.data.id });
        } catch (err) {
            toast.error(err.response?.data?.error || "Erreur lors de l'envoi.");
        } finally {
            setSendingProposal(false);
        }
    };

    if (loading) return <div className="min-h-screen pt-20 bg-dark-50 text-center py-24">Chargement...</div>;
    if (!projet) return <div className="min-h-screen pt-20 bg-dark-50 text-center py-24">Projet non trouvé.</div>;

    const isOwner = user?.id === projet.porteur_id;

    return (
        <DashboardLayout activeTab="projets" isPublic={true}>
            <Head><title>{projet.titre} | Assobis</title></Head>

            <div className="py-2">

                {/* Header Projet */}
                <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-dark-100 mb-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 blur-3xl rounded-full"></div>

                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-start gap-8">
                        <div className="flex-1">
                            <div className="flex flex-wrap gap-2 mb-6">
                                <span className="badge-primary uppercase tracking-wider text-[10px]">{projet.secteur}</span>
                                {projet.mis_en_avant && (
                                    <span className="px-3 py-1 rounded-lg bg-yellow-100 text-yellow-700 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm border border-yellow-200">
                                        <img src="/booster.png" alt="Booster" className="w-3.5 h-3.5 object-contain" />
                                        Top Projet
                                    </span>
                                )}
                                {isRecommended && (
                                    <span className="px-3 py-1 rounded-lg bg-primary-100 text-primary-700 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm border border-primary-200">
                                        <img src="/verification-du-badge-alt.png" alt="Badge" className="w-3.5 h-3.5 object-contain" />
                                        Recommandé
                                    </span>
                                )}
                                <span className={`badge text-sm px-3 py-1 ${projet.statut === 'actif' ? 'bg-green-100 text-green-700' : 'bg-dark-100 text-dark-600'}`}>
                                    Statut: {projet.statut}
                                </span>
                            </div>

                            <div className="flex justify-between items-start gap-4">
                                <h1 className="text-3xl md:text-5xl font-display font-bold text-dark-950 mb-8 leading-tight">
                                    {projet.titre}
                                </h1>
                                <button
                                    onClick={handleLike}
                                    disabled={isLiking}
                                    className={`p-4 rounded-2xl border transition-all hover:scale-110 shrink-0 ${
                                        projet.is_liked
                                        ? 'bg-red-50 border-red-100 text-red-500 shadow-sm'
                                        : 'bg-white border-dark-100 text-dark-400 hover:text-red-500'
                                    }`}
                                    title={projet.is_liked ? "Retirer des likes" : "Liker ce projet"}
                                >
                                    <FiHeart className={projet.is_liked ? 'fill-current' : ''} size={24} />
                                </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-6 text-sm md:text-base text-dark-600 font-medium">
                                <div className="flex items-center gap-2"><FiMapPin className="text-primary-500" /> {projet.localisation || 'Belgique'}</div>
                                <div className="flex items-center gap-2"><FiClock /> {formatDistanceToNow(new Date(projet.date_creation), { addSuffix: true, locale: fr })}</div>
                                {projet.site_url && (
                                    <a href={projet.site_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-primary-600 hover:underline"><FiLink /> Site web</a>
                                )}
                            </div>
                        </div>

                        {/* Porteur Profile in Header */}
                        <div className="md:w-72 bg-dark-50/50 rounded-2xl p-6 border border-dark-100 flex flex-col items-center text-center">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-100 to-accent-100 p-1 mb-4 shadow-sm">
                                {projet.porteur_avatar ? (
                                    <img src={projet.porteur_avatar} alt="Avatar" className="w-full h-full rounded-full object-cover border-2 border-white" />
                                ) : (
                                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-2xl font-bold text-primary-500">
                                        {projet.porteur_nom?.charAt(0)}
                                    </div>
                                )}
                            </div>
                            <h4 className="font-bold text-dark-900 mb-1">{projet.porteur_nom}</h4>
                            <p className="text-xs text-dark-500 mb-4 line-clamp-2">{projet.porteur_bio || 'Entrepreneur sur Assobis'}</p>
                            <Link href={`/profil/${projet.porteur_slug || projet.porteur_id}`} className="btn-secondary py-2 px-4 text-xs h-auto w-full justify-center">
                                Voir son profil
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="grid md:grid-cols-3 gap-8">

                    {/* Main content */}
                    <div className="md:col-span-2 space-y-8">
                        <div className="card p-8 bg-white border-none">
                            <h2 className="text-2xl font-bold text-dark-900 mb-6">À propos du projet</h2>

                            {/* Multimedia Content */}
                            {(projet.image_en_avant || (projet.images && projet.images.length > 0)) && (
                                <div className="mb-8 space-y-4">
                                    <div className="aspect-video rounded-2xl overflow-hidden bg-dark-100 border border-dark-100">
                                        <img
                                            src={projet.image_en_avant || (projet.images && projet.images[0])}
                                            alt="Featured"
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                const src = e.target.src;
                                                if (!src.includes('data:') && !src.startsWith('http')) {
                                                    e.target.src = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${src.startsWith('/') ? '' : '/'}${src}`;
                                                }
                                            }}
                                        />
                                    </div>
                                    {projet.images && projet.images.length > 1 && (
                                        <div className="grid grid-cols-4 gap-4">
                                            {projet.images.slice(1).map((img, i) => (
                                                <div key={i} className="aspect-square rounded-xl overflow-hidden bg-dark-50 border border-dark-100 cursor-pointer hover:opacity-80 transition-opacity">
                                                    <img 
                                                        src={img} 
                                                        alt={`Gallery ${i}`} 
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            const src = e.target.src;
                                                            if (!src.includes('data:') && !src.startsWith('http')) {
                                                                e.target.src = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${src.startsWith('/') ? '' : '/'}${src}`;
                                                            }
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="prose prose-lg text-dark-600 max-w-none whitespace-pre-wrap leading-relaxed">
                                {projet.description}
                            </div>

                            {/* Videos Section */}
                            {projet.videos && projet.videos.length > 0 && (
                                <div className="mt-12">
                                    <h3 className="text-xl font-bold text-dark-900 mb-6">Vidéos et Démos</h3>
                                    <div className="space-y-6">
                                        {projet.videos.map((video, i) => (
                                            <div key={i} className="aspect-video rounded-2xl overflow-hidden bg-black shadow-lg">
                                                {video.includes('youtube.com') || video.includes('youtu.be') ? (
                                                    <iframe
                                                        className="w-full h-full"
                                                        src={video.replace('watch?v=', 'embed/').split('&')[0]}
                                                        title={`Video ${i}`}
                                                        frameBorder="0"
                                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                        allowFullScreen
                                                    ></iframe>
                                                ) : (
                                                    <video controls className="w-full h-full">
                                                        <source src={video} type="video/mp4" />
                                                        Votre navigateur ne supporte pas la lecture de vidéos.
                                                    </video>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="card p-8 bg-white border-none">
                            <h2 className="text-2xl font-bold text-dark-900 mb-4">Technologies & Outils</h2>
                            <div className="flex flex-wrap gap-2">
                                {projet.technologies ? projet.technologies.split(',').map(c => c.trim()).map((c, i) => (
                                    <span key={i} className="px-3 py-1.5 bg-dark-50 text-dark-700 rounded-lg text-sm font-medium border border-dark-100">{c}</span>
                                )) : <span className="text-dark-500 text-sm">Non spécifiées</span>}
                            </div>
                        </div>

                        {/* AI Magic (LLaMA) */}
                        <div className="card p-8 bg-gradient-to-br from-primary-50 to-accent-50 border-none relative overflow-hidden">
                            <FiZap className="absolute -right-10 -bottom-10 text-[200px] text-primary-500/5 rotate-12" />
                            <div className="relative z-10">
                                <h2 className="text-2xl font-bold text-dark-900 mb-2 flex items-center gap-2">
                                    <span className="text-primary-600"><FiZap /></span> Magic Pitch IA
                                </h2>
                                <p className="text-dark-500 mb-6 font-medium">Laissez l'IA générer un pitch percutant pour ce projet.</p>

                                {pitch ? (
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-primary-100 text-dark-800 leading-relaxed italic">
                                        "{pitch}"
                                    </div>
                                ) : (
                                    <button
                                        onClick={handleGeneratePitch}
                                        disabled={generatingPitch}
                                        className="btn-primary"
                                    >
                                        {generatingPitch ? 'Génération...' : 'Générer le pitch'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="md:col-span-1 space-y-6">

                        {/* Matching Score Section */}
                        {user && user.type === 'associe' && matchData && (
                            <MatchCard 
                                score={matchData.score} 
                                details={matchData.details} 
                                description={matchData.description} 
                            />
                        )}

                        {/* Box Investissement */}
                        <div className="card p-8 bg-white border-none text-center sticky top-24">
                            <h3 className="text-sm font-bold text-dark-400 uppercase tracking-widest mb-2">Budget recherché</h3>
                            <div className="text-4xl font-display font-extrabold text-green-600 mb-6 flex items-center justify-center gap-2">
                                <FaEuroSign size={32} />
                                {projet.budget_recherche ? `${projet.budget_recherche.toLocaleString('fr-BE')}` : 'À discuter'}
                            </div>

                            {user && user.type !== 'porteur' && (
                                <div className="mt-8 text-left">
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-bold text-dark-900">Proposer votre aide / investissement</h4>
                                        {!projet.user_proposal_id && (
                                            <button 
                                                type="button"
                                                onClick={handleGenerateProposal}
                                                disabled={generatingProposal}
                                                className="flex items-center gap-1.5 px-3 py-1 bg-primary-50 text-primary-600 rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-primary-100 transition-colors border border-primary-100 shadow-sm disabled:opacity-50"
                                                title="Laisser l'IA rédiger pour vous"
                                            >
                                                <FiZap className={generatingProposal ? 'animate-pulse' : ''} />
                                                {generatingProposal ? 'Rédaction...' : 'Magic Pitch IA'}
                                            </button>
                                        )}
                                    </div>

                                    {projet.user_proposal_id ? (
                                        <div className="p-6 bg-green-50 rounded-2xl border border-green-100 text-center space-y-4">
                                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto shadow-sm border border-green-50 text-green-500">
                                                <FiCheckCircle size={24} />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-green-800">Candidature déjà envoyée !</h4>
                                                <p className="text-xs text-green-700 mt-1">Vous avez déjà proposé votre expertise pour ce projet.</p>
                                            </div>
                                            <Link 
                                                href="/dashboard/projets?tab=proposals" 
                                                className="btn-primary w-full justify-center bg-green-600 hover:bg-green-700 shadow-green-500/20"
                                            >
                                                Cliquer ici pour voir mes envois
                                            </Link>
                                        </div>
                                    ) : (
                                        <form onSubmit={handleSendProposal}>
                                            <p className="text-xs text-dark-500 mb-4">
                                                En tant qu'**{user.type === 'associe' ? 'Associé' : 'Investisseur'}**, vous pouvez proposer vos services au porteur.
                                            </p>

                                            {user.type === 'associe' && (
                                                <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 mb-4">
                                                    <p className="text-[10px] font-bold text-accent-700 uppercase tracking-wider mb-1">Votre Profil Talent</p>
                                                    <p className="text-xs text-dark-700 font-medium">{user.titre_professionnel || 'Non renseigné'}</p>
                                                    <p className="text-[10px] text-dark-500">{user.experience_annees || 0} ans d'expérience</p>
                                                </div>
                                            )}

                                            <textarea
                                                required
                                                rows="4"
                                                placeholder="Présentez-vous rapidement et expliquez pourquoi ce projet vous intéresse..."
                                                className="input-field resize-none mb-4 text-sm"
                                                value={messageIntro}
                                                onChange={(e) => setMessageIntro(e.target.value)}
                                            />
                                            <button type="submit" disabled={sendingProposal} className="btn-primary w-full justify-center">
                                                <FiSend /> {sendingProposal ? 'Envoi...' : 'Envoyer ma proposition'}
                                            </button>
                                        </form>
                                    )}
                                </div>
                            )}

                            {!user && (
                                <div className="mt-8 p-6 bg-dark-50 rounded-2xl border border-dark-100 text-center">
                                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                                        <FiSend className="text-primary-500" />
                                    </div>
                                    <h4 className="font-bold text-dark-900 mb-2">Prêt à aider ?</h4>
                                    <p className="text-sm text-dark-500 mb-6 leading-relaxed">Connectez-vous pour envoyer une proposition personnalisée au porteur.</p>
                                    <Link href="/login" className="btn-primary w-full justify-center h-11 text-sm">Se connecter</Link>
                                </div>
                            )}

                            {isOwner && (
                                <div className="mt-6 p-4 bg-primary-50 rounded-xl border border-primary-100 text-primary-800 text-sm font-medium">
                                    Ceci est votre projet. Vous pouvez le modifier depuis votre Dashboard.
                                </div>
                            )}
                        </div>

                        {/* Sidebar Porteur */}
                        <div className="card p-6 bg-white border-none flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-100 to-accent-100 p-0.5 shrink-0">
                                {projet.porteur_avatar ? (
                                    <img src={projet.porteur_avatar} alt="Avatar" className="w-full h-full rounded-full object-cover border-2 border-white" />
                                ) : (
                                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-xl font-bold text-primary-500">
                                        {projet.porteur_nom?.charAt(0)}
                                    </div>
                                )}
                            </div>
                            <div>
                                <h4 className="font-bold text-dark-900">{projet.porteur_nom}</h4>
                                <p className="text-sm text-dark-500 line-clamp-2">{projet.porteur_bio || 'Porteur de projet sur Assobis'}</p>
                                <Link href={`/profil/${projet.porteur_slug || projet.porteur_id}`} className="text-xs font-semibold text-primary-600 mt-1 inline-block hover:underline">Voir le profil</Link>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Projets Similaires */}
                {similarProjects.length > 0 && (
                    <div className="mt-16 pt-16 border-t border-dark-100">
                        <h2 className="text-2xl font-bold text-dark-900 mb-8 flex items-center justify-between">
                            Projets similaires dans le secteur {projet.secteur}
                            <Link href="/projets" className="text-sm text-primary-600 font-bold hover:underline">Voir tout</Link>
                        </h2>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {similarProjects.map(p => (
                                <CardProjet key={p.id} projet={p} isRecommended={recommendedIds.has(p.id)} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
