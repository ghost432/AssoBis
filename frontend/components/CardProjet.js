import { useState } from 'react';
import Link from 'next/link';
import { FiMapPin, FiBriefcase, FiClock, FiHeart, FiCheck } from 'react-icons/fi';
import { FaEuroSign } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function CardProjet({ projet, isTop, isRecommended }) {
    const { user } = useAuth();
    const [isLiked, setIsLiked] = useState(projet.is_liked || false);
    const [isLiking, setIsLiking] = useState(false);

    const handleLike = async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            toast.error("Connectez-vous pour liker ce projet");
            return;
        }

        setIsLiking(true);
        try {
            const res = await api.post(`/api/projects/${projet.id}/like`);
            setIsLiked(res.data.liked);
            if (res.data.liked) {
                toast.success("Projet ajouté à vos favoris !", { icon: '❤️' });
            }
        } catch (err) {
            console.error('Erreur like:', err);
            toast.error("Erreur lors de l'interaction");
        } finally {
            setIsLiking(false);
        }
    };

    // Parsing associations status safely
    const associations = projet.associations && Array.isArray(projet.associations)
        ? projet.associations.filter(a => a && a.id)
        : [];

    const demandeEnCours = associations.length > 0;

    return (
        <div className="card h-full flex flex-col hover:border-primary-200">
            <div className="p-5 flex-1 flex flex-col relative">

                {/* Image de mise en avant */}
                <div className="h-48 -mx-5 -mt-5 mb-5 overflow-hidden bg-dark-100 border-b border-dark-100 relative group-hover:opacity-95 transition-opacity">
                    {(() => {
                        const imgPath = (projet.image_en_avant && projet.image_en_avant.length > 0) ? projet.image_en_avant : projet.image_url;
                        if (imgPath && imgPath.length > 2) {
                            const finalSrc = imgPath.startsWith('http') || imgPath.startsWith('data:') || imgPath.startsWith('blob:')
                                ? imgPath
                                : (imgPath.startsWith('/images/')
                                    ? imgPath
                                    : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${imgPath.startsWith('/') ? '' : '/'}${imgPath}`);
                            
                            return (
                                <img
                                    src={finalSrc}
                                    alt={projet.titre}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                />
                            );
                        }
                        return null;
                    })()}
                    <div className="hidden absolute inset-0 items-center justify-center bg-gradient-to-br from-primary-50 to-accent-50 text-primary-200">
                        <FiBriefcase size={48} />
                    </div>
                    {!(projet.image_en_avant || projet.image_url) && (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-50 to-accent-50 text-primary-200">
                            <FiBriefcase size={48} />
                        </div>
                    )}

                    {/* Porteur Avatar Floating */}
                    <Link href={`/profil/${projet.porteur_slug || projet.porteur_id}`} className="absolute bottom-4 left-4 group/avatar">
                        <div className="w-10 h-10 rounded-full bg-white p-0.5 shadow-lg border border-white hover:scale-110 transition-transform">
                            {projet.porteur_avatar ? (
                                <img src={projet.porteur_avatar} alt={projet.porteur_nom} className="w-full h-full rounded-full object-cover" />
                            ) : (
                                <div className="w-full h-full rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-600">
                                    {projet.porteur_nom?.charAt(0)}
                                </div>
                            )}
                        </div>
                    </Link>

                    {/* Bouton Like Floating */}
                    <button
                        onClick={handleLike}
                        disabled={isLiking}
                        className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all z-10 ${
                            isLiked 
                            ? 'bg-primary-600 text-white border-primary-500' 
                            : 'bg-white/90 backdrop-blur-md text-dark-400 border-white hover:text-primary-600'
                        } border-2`}
                    >
                        <motion.div
                            whileTap={{ scale: 0.8 }}
                            animate={isLiked ? { scale: [1, 1.2, 1] } : {}}
                        >
                            <FiHeart className={`${isLiked ? 'fill-current' : ''}`} size={20} />
                        </motion.div>
                    </button>
                </div>

                {/* Badges / Header */}
                <div className="flex flex-wrap justify-between items-start gap-2 mb-4">
                    <div className="flex flex-wrap gap-2">
                        <span className="badge-primary">{projet.secteur}</span>
                        {(projet.mis_en_avant || projet.is_boosted_effective || isTop) && (
                            <span className="px-2.5 py-1 rounded-lg bg-yellow-100 text-yellow-700 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm border border-yellow-200">
                                <img src="/booster.png" alt="Booster" className="w-3 h-3 object-contain" />
                                Top Projet
                            </span>
                        )}
                        {isRecommended && (
                            <span className="px-2.5 py-1 rounded-lg bg-primary-100 text-primary-700 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm border border-primary-200">
                                <img src="/verification-du-badge-alt.png" alt="Badge" className="w-3 h-3 object-contain" />
                                Recommandé
                            </span>
                        )}
                        {projet.porteur_has_badge && (
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm border ${
                                projet.porteur_plan === 'Premium' 
                                ? 'bg-indigo-100 text-indigo-700 border-indigo-200' 
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}>
                                <FiCheck className="w-3 h-3" />
                                {projet.porteur_plan}
                            </span>
                        )}
                    </div>
                    {user && user.type !== 'porteur' && projet.match_score !== undefined && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 text-xs font-bold shadow-sm border border-primary-100">
                            🚀 Match: {projet.match_score}%
                        </div>
                    )}
                    {projet.score_ia > 0 && (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-green-50 text-green-700 text-xs font-bold shadow-sm">
                            🤖 Score IA: {projet.score_ia}%
                        </div>
                    )}
                </div>

                {/* Titre & Description */}
                <Link href={`/projet/${projet.slug || projet.id}`} className="group/title">
                    <h3 className="font-display font-bold text-xl text-dark-900 group-hover/title:text-primary-600 transition-colors mb-2 line-clamp-2">
                        {projet.titre}
                    </h3>
                    <p className="text-dark-500 text-sm line-clamp-2 mb-5 leading-relaxed">
                        {projet.description}
                    </p>
                </Link>

                {/* Détails */}
                <div className="mt-auto grid grid-cols-2 gap-y-3 gap-x-2 text-xs text-dark-600 font-medium">
                    <div className="flex items-center gap-1.5">
                        <FiMapPin className="text-primary-500" />
                        <span className="truncate">{projet.localisation || 'Belgique'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <FaEuroSign className="text-green-500" />
                        <span>{projet.budget_recherche ? `${projet.budget_recherche.toLocaleString('fr-BE')}€` : 'À discuter'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <FiBriefcase className="text-accent-500" />
                        <span className="truncate">{projet.porteur_nom || 'Anonyme'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-dark-400 font-normal">
                        <FiClock />
                        <span>{formatDistanceToNow(new Date(projet.date_creation), { addSuffix: true, locale: fr })}</span>
                    </div>
                </div>

            </div>

            {/* Footer Card */}
            <div className="p-4 border-t border-dark-50 bg-dark-50/50 flex items-center justify-between">
                <div className="flex -space-x-2">
                    {associations.slice(0, 3).map((a, i) => (
                        a.investisseur_avatar ? (
                            <img key={i} src={a.investisseur_avatar} alt="Inv" className="w-8 h-8 rounded-full border-2 border-white" />
                        ) : (
                            <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-dark-200 flex items-center justify-center text-[10px] font-bold text-dark-500">
                                {a.investisseur_nom?.charAt(0) || '?'}
                            </div>
                        )
                    ))}
                    {associations.length > 3 && (
                        <div className="w-8 h-8 rounded-full border-2 border-white bg-primary-100 text-primary-700 flex items-center justify-center text-[10px] font-bold">
                            +{associations.length - 3}
                        </div>
                    )}
                    {associations.length === 0 && (
                        <span className="text-xs text-dark-400">Aucune proposition</span>
                    )}
                </div>

                <Link href={`/projet/${projet.slug || projet.id}`}
                    className="btn-primary py-2 px-4 text-xs h-9 justify-center">
                    Voir le projet
                </Link>
            </div>
        </div>
    );
}
