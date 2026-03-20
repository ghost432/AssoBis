import { useState } from 'react';
import { FiX, FiSend, FiPaperclip, FiLoader, FiCheckCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { messagesAPI } from '../lib/api';
import { toast } from 'react-hot-toast';

export default function ContactModal({ profile, isOpen, onClose }) {
    const [contenu, setContenu] = useState('');
    const [attachment, setAttachment] = useState(null);
    const [attachmentBase64, setAttachmentBase64] = useState(null);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Limite à 5Mo pour le base64
        if (file.size > 5 * 1024 * 1024) {
            return toast.error('Fichier trop lourd (max 5Mo)');
        }

        setAttachment(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setAttachmentBase64(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!contenu.trim()) return toast.error('Le message est vide');

        setLoading(true);
        try {
            await messagesAPI.send({
                receiver_id: profile.id,
                contenu: contenu.trim(),
                pj_url: attachmentBase64 // On stocke le base64 dans pj_url pour la simplicité
            });
            setSuccess(true);
            toast.success('Message envoyé !');
            setTimeout(() => {
                onClose();
                setSuccess(false);
                setContenu('');
                setAttachment(null);
                setAttachmentBase64(null);
            }, 2000);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Erreur lors de l\'envoi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-dark-900/60 backdrop-blur-sm">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="bg-white rounded-3xl w-full max-w-lg shadow-2xl relative overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-dark-100 flex items-center justify-between bg-gradient-to-r from-primary-500/5 to-accent-500/5">
                            <div>
                                <h3 className="text-xl font-bold text-dark-900">Contacter {profile.prenom || profile.nom}</h3>
                                <p className="text-xs text-dark-500 mt-1">Votre message sera envoyé directement dans sa messagerie</p>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-dark-100 rounded-full transition-colors text-dark-400">
                                <FiX size={20} />
                            </button>
                        </div>

                        {/* Success State */}
                        {success ? (
                            <div className="p-12 text-center">
                                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FiCheckCircle size={32} />
                                </div>
                                <h4 className="text-2xl font-bold text-dark-900 mb-2">Envoyé !</h4>
                                <p className="text-dark-500">Votre message a été transmis avec succès.</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSend} className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-dark-700 mb-2">Écrire un message</label>
                                    <textarea 
                                        required
                                        rows={5}
                                        placeholder="Bonjour, je souhaiterais discuter de votre profil et de vos opportunités..."
                                        className="input-field min-h-[120px] resize-none"
                                        value={contenu}
                                        onChange={(e) => setContenu(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-dark-700 mb-2">Ajouter une pièce jointe</label>
                                    <div className="relative">
                                        <input 
                                            type="file" 
                                            id="file-attachment"
                                            className="hidden" 
                                            onChange={handleFileChange}
                                        />
                                        <label 
                                            htmlFor="file-attachment"
                                            className="flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-dark-200 hover:border-primary-400 hover:bg-primary-50 transition-all cursor-pointer"
                                        >
                                            <div className="w-10 h-10 rounded-lg bg-dark-50 flex items-center justify-center text-dark-400">
                                                <FiPaperclip />
                                            </div>
                                            <div className="flex-1 overflow-hidden">
                                                <p className="text-sm font-medium text-dark-700 truncate">
                                                    {attachment ? attachment.name : 'Choisir un fichier...'}
                                                </p>
                                                <p className="text-[10px] text-dark-400">PDF, Image (max 5Mo)</p>
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                <div className="pt-4 flex gap-3">
                                    <button 
                                        type="button"
                                        onClick={onClose}
                                        className="flex-1 px-6 py-3 rounded-xl font-bold text-dark-600 hover:bg-dark-50 transition-colors"
                                    >
                                        Annuler
                                    </button>
                                    <button 
                                        type="submit"
                                        disabled={loading}
                                        className="flex-[2] btn-primary justify-center gap-2 py-3 rounded-xl shadow-lg shadow-primary-100"
                                    >
                                        {loading ? (
                                            <FiLoader className="animate-spin" />
                                        ) : (
                                            <>
                                                <FiSend /> Envoyer le message
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
