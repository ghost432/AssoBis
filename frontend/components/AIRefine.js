import { useState } from 'react';
import { FiZap, FiLoader, FiCheck, FiRefreshCw } from 'react-icons/fi';
import { aiAPI } from '../lib/api';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function AIRefine({ value, onRefine, context, label = "Reformuler" }) {
    const [loading, setLoading] = useState(false);
    const [showOptions, setShowOptions] = useState(false);
    const [refinedText, setRefinedText] = useState('');

    const handleRefine = async () => {
        if (!value || value.trim().length < 5) {
            toast.error("Texte trop court pour être reformulé");
            return;
        }

        setLoading(true);
        try {
            const res = await aiAPI.refine(value, context);
            setRefinedText(res.data.refined);
            setShowOptions(true);
            toast.success("Proposition IA générée !");
        } catch (err) {
            console.error(err);
            toast.error("L'IA est fatiguée, réessayez plus tard");
        } finally {
            setLoading(false);
        }
    };

    const handleApply = () => {
        onRefine(refinedText);
        setShowOptions(false);
    };

    return (
        <div className="relative inline-block ml-2">
            <button
                type="button"
                onClick={handleRefine}
                disabled={loading}
                title={label}
                className={`p-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-bold ${
                    loading 
                    ? 'bg-dark-50 text-dark-400 border-dark-100' 
                    : 'bg-primary-50 text-primary-600 border-primary-100 hover:bg-primary-600 hover:text-white hover:border-primary-600 shadow-sm'
                }`}
            >
                {loading ? <FiLoader className="animate-spin" /> : <FiZap fill="currentColor" />}
                <span className="hidden sm:inline">{label}</span>
            </button>

            <AnimatePresence>
                {showOptions && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute z-50 bottom-full right-0 mb-3 w-[280px] sm:w-[350px] bg-white rounded-3xl shadow-2xl border border-dark-100 p-5"
                    >
                        <div className="flex items-center gap-2 text-primary-600 mb-3">
                            <FiZap fill="currentColor" />
                            <span className="font-bold text-sm">Suggestion AssoBis IA</span>
                        </div>
                        
                        <div className="bg-dark-50 rounded-2xl p-4 text-sm text-dark-700 leading-relaxed mb-5 border border-dark-100 max-h-[200px] overflow-y-auto">
                            "{refinedText}"
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setShowOptions(false)}
                                className="px-4 py-2 rounded-xl text-dark-500 font-bold text-xs hover:bg-dark-50 transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                onClick={handleApply}
                                className="px-4 py-2 rounded-xl bg-primary-600 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-primary-700 transition-colors shadow-lg shadow-primary-200"
                            >
                                <FiCheck /> Appliquer
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
