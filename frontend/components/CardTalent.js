import Link from 'next/link';
import { FiMapPin } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function CardTalent({ unTalent, matchScore }) {
    const isInvestisseur = unTalent.type === 'investisseur';

    return (
        <div className={`card h-full flex flex-col hover:border-primary-200 transition-all duration-300 ${unTalent.is_featured ? 'border-accent-400 ring-2 ring-accent-500/10 shadow-xl scale-[1.02] bg-gradient-to-b from-accent-50/30 to-white' : ''}`}>
            <div className="p-6 flex-1 flex flex-col items-center text-center relative">
                
                {/* Badge Featured */}
                {unTalent.is_featured && (
                    <div className="absolute top-4 right-4 z-10 animate-bounce">
                        <div className="bg-accent-500 text-white text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full shadow-lg shadow-accent-500/40 flex items-center gap-1">
                            🚀 Vedette
                        </div>
                    </div>
                )}


                {/* Score de match (IA) */}
                {matchScore && (
                    <div className="absolute top-4 left-4 flex flex-col items-center">
                        <span className="text-[10px] font-bold text-dark-400 uppercase tracking-widest leading-none mb-1">Match</span>
                        <div className="w-10 h-10 rounded-full border-4 border-green-100 flex items-center justify-center">
                            <span className="text-sm font-bold text-green-600">{matchScore}%</span>
                        </div>
                    </div>
                )}

                {/* Avatar */}
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-100 to-accent-100 p-1 mb-4 mt-2 relative">
                    {unTalent.avatar_url ? (
                        <img src={unTalent.avatar_url} alt={unTalent.nom} className="w-full h-full rounded-full object-cover border-2 border-white" />
                    ) : (
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-2xl font-bold text-primary-500 shadow-sm">
                            {unTalent.nom?.charAt(0).toUpperCase()}
                        </div>
                    )}
                    
                    {/* Badges Abonnement */}
                    {(unTalent.current_plan?.toLowerCase() === 'premium' || unTalent.current_plan?.toLowerCase() === 'standard') && (
                        <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white p-1 border border-dark-100 shadow-sm flex items-center justify-center z-10" title={unTalent.current_plan}>
                            <img 
                                src={unTalent.current_plan?.toLowerCase() === 'premium' ? "/verifier.png" : "/verifier (1).png"} 
                                alt="Badge Vérifié" 
                                className="w-full h-full object-contain"
                            />
                        </div>
                    )}
                </div>

                <h3 className="font-display font-bold text-lg text-dark-900 mb-1 leading-tight">
                    {unTalent.nom}
                </h3>
                <p className="text-sm text-dark-500 mb-3 flex items-center justify-center gap-1.5 font-medium">
                    <FiMapPin className={isInvestisseur ? "text-primary-500" : "text-accent-500"} />
                    {unTalent.localisation || 'Belgique'}
                </p>

                {/* Bio courte */}
                <p className="text-dark-600 text-sm line-clamp-3 mb-4 leading-relaxed flex-1">
                    {unTalent.bio || "Ce profil n'a pas encore ajouté de description détaillée."}
                </p>

                {/* Compétences (tags) */}
                <div className="flex flex-wrap gap-1.5 justify-center mb-5 w-full">
                    {unTalent.competences?.split(',').map(tag => tag.trim()).filter(Boolean).slice(0, 3).map((tag, i) => (
                        <span key={i} className="px-2 py-1 bg-dark-50 text-dark-600 text-[10px] font-semibold uppercase tracking-wider rounded-md border border-dark-100">
                            {tag}
                        </span>
                    ))}
                    {unTalent.competences?.split(',').filter(Boolean).length > 3 && (
                        <span className="px-2 py-1 text-dark-400 text-[10px] font-semibold uppercase tracking-wider">
                            +{unTalent.competences.split(',').filter(Boolean).length - 3}
                        </span>
                    )}
                </div>

                </div>

            <div className="p-4 border-t border-dark-50 bg-dark-50/30 flex justify-center">
                <Link href={`/profil/${unTalent.slug || unTalent.id}`} className="btn-secondary py-2 px-6 w-full justify-center text-sm">
                    Voir le profil
                </Link>
            </div>
        </div>
    );
}
