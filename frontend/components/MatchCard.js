import { motion } from 'framer-motion';
import { FiZap, FiCheckCircle, FiInfo } from 'react-icons/fi';

export default function MatchCard({ score, details, description }) {
    // Déterminer la couleur en fonction du score
    const getColorClass = () => {
        if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
        if (score >= 60) return 'text-primary-600 bg-primary-50 border-primary-200';
        if (score >= 40) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        return 'text-dark-400 bg-dark-50 border-dark-100';
    };

    const getBarColor = () => {
        if (score >= 80) return 'bg-green-500';
        if (score >= 60) return 'bg-primary-500';
        if (score >= 40) return 'bg-yellow-500';
        return 'bg-dark-300';
    };

    return (
        <div className={`p-6 rounded-3xl border-2 transition-all ${getColorClass()}`}>
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${getBarColor()} text-white shadow-lg`}>
                        <FiZap size={20} fill="currentColor" />
                    </div>
                    <div>
                        <h4 className="font-display font-bold text-lg">Matching Intelligent</h4>
                        <p className="text-[10px] uppercase font-bold tracking-widest opacity-70">Analyse de compatibilité</p>
                    </div>
                </div>
                <div className="text-right">
                    <span className="text-3xl font-black font-display">{score}%</span>
                </div>
            </div>

            {/* Barre de progression */}
            <div className="h-3 w-full bg-white/50 rounded-full mb-6 overflow-hidden border border-black/5">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full rounded-full ${getBarColor()} shadow-[0_0_15px_rgba(0,0,0,0.1)]`}
                />
            </div>

            <p className="text-sm font-medium leading-relaxed mb-6 italic">
                "{description}"
            </p>

            {/* Détails du Matching */}
            <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-bold"><FiCheckCircle size={14} className="text-primary-500" /> Secteurs d'activité</span>
                    <span className="font-mono bg-white/80 px-2 py-0.5 rounded-md border border-black/5">{details.secteur / 40 * 100}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-bold"><FiCheckCircle size={14} className="text-accent-500" /> Compétences & Tech</span>
                    <span className="font-mono bg-white/80 px-2 py-0.5 rounded-md border border-black/5">{details.competences / 40 * 100}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-bold"><FiCheckCircle size={14} className="text-green-500" /> Localisation</span>
                    <span className="font-mono bg-white/80 px-2 py-0.5 rounded-md border border-black/5">{details.localisation / 20 * 100}%</span>
                </div>
            </div>

            <div className="mt-6 pt-4 border-t border-black/5 flex items-start gap-2 text-[10px] opacity-60">
                <FiInfo className="flex-shrink-0 mt-0.5" />
                <p>Notre algorithme analyse vos points communs pour vous proposer les meilleures opportunités de collaboration.</p>
            </div>
        </div>
    );
}
