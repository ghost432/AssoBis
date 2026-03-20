import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSettings, FiPlus, FiTrash2, FiLayers, FiCheckCircle, FiX, FiChevronRight, FiBriefcase, FiChevronLeft } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminParametres() {
    const router = useRouter();
    const [sectors, setSectors] = useState([]);
    const [selectedSector, setSelectedSector] = useState(null);
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newSectorName, setNewSectorName] = useState('');
    const [newSkillName, setNewSkillName] = useState('');
    const [isAddingSector, setIsAddingSector] = useState(false);

    useEffect(() => {
        fetchSectors();
    }, []);

    const fetchSectors = async () => {
        try {
            const res = await api.get('/api/sectors');
            setSectors(res.data);
            if (res.data.length > 0 && !selectedSector) {
                handleSectorSelect(res.data[0]);
            }
        } catch (err) {
            toast.error('Erreur chargement secteurs');
        } finally {
            setLoading(false);
        }
    };

    const handleSectorSelect = async (sector) => {
        setSelectedSector(sector);
        try {
            const res = await api.get(`/api/sectors/${sector.id}/skills`);
            setSkills(res.data);
        } catch (err) {
            toast.error('Erreur chargement compétences');
        }
    };

    const handleAddSector = async (e) => {
        e.preventDefault();
        if (!newSectorName.trim()) return;
        try {
            const res = await api.post('/api/sectors', { name: newSectorName });
            setSectors([...sectors, res.data]);
            setNewSectorName('');
            setIsAddingSector(false);
            toast.success('Secteur ajouté');
        } catch (err) {
            toast.error('Erreur ajout secteur');
        }
    };

    const handleAddSkill = async (e) => {
        e.preventDefault();
        if (!newSkillName.trim() || !selectedSector) return;
        try {
            const res = await api.post(`/api/sectors/${selectedSector.id}/skills`, { name: newSkillName });
            setSkills([...skills, res.data]);
            setNewSkillName('');
            toast.success('Compétence ajoutée');
        } catch (err) {
            toast.error('Erreur ajout compétence');
        }
    };

    const handleDeleteSector = async (id) => {
        if (!window.confirm('Supprimer ce secteur et toutes ses compétences ?')) return;
        try {
            await api.delete(`/api/sectors/${id}`);
            setSectors(sectors.filter(s => s.id !== id));
            if (selectedSector?.id === id) {
                setSelectedSector(null);
                setSkills([]);
            }
            toast.success('Secteur supprimé');
        } catch (err) {
            toast.error('Erreur suppression');
        }
    };

    const handleDeleteSkill = async (id) => {
        try {
            await api.delete(`/api/sectors/skills/${id}`);
            setSkills(skills.filter(s => s.id !== id));
            toast.success('Compétence supprimée');
        } catch (err) {
            toast.error('Erreur suppression');
        }
    };

    return (
        <DashboardLayout activeTab="parametres">
            <Head><title>Paramètres Secteurs | Admin Assobis</title></Head>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl md:text-6xl font-display font-black italic uppercase tracking-tighter">
                        Paramètres <span className="text-primary-500">Secteurs</span>
                    </h1>
                    <p className="text-dark-500 dark:text-dark-400 mt-2 font-medium">Gérez les secteurs d'activité et les compétences associées.</p>
                </div>
            </div>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Secteurs List */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 p-8">
                                <div className="flex items-center justify-between mb-8">
                                    <h2 className="text-xl font-display font-bold uppercase italic flex items-center gap-3">
                                        <FiLayers className="text-primary-500" /> Secteurs
                                    </h2>
                                    <button 
                                        onClick={() => setIsAddingSector(!isAddingSector)}
                                        className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center hover:scale-110 transition-transform"
                                    >
                                        {isAddingSector ? <FiX /> : <FiPlus />}
                                    </button>
                                </div>

                                <AnimatePresence>
                                    {isAddingSector && (
                                        <motion.form 
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            onSubmit={handleAddSector}
                                            className="mb-8 overflow-hidden"
                                        >
                                            <div className="flex gap-2">
                                                <input 
                                                    type="text" 
                                                    className="input-field h-12 text-sm" 
                                                    placeholder="Nom du secteur..."
                                                    value={newSectorName}
                                                    onChange={(e) => setNewSectorName(e.target.value)}
                                                    required
                                                />
                                                <button type="submit" className="btn-primary px-4 h-12">
                                                    <FiCheckCircle />
                                                </button>
                                            </div>
                                        </motion.form>
                                    )}
                                </AnimatePresence>

                                <div className="space-y-2">
                                    {sectors.map(sector => (
                                        <div 
                                            key={sector.id}
                                            className={`group flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer ${
                                                selectedSector?.id === sector.id 
                                                ? 'bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-500/20' 
                                                : 'bg-dark-50 dark:bg-dark-950 border-transparent hover:border-dark-200 dark:hover:border-dark-800'
                                            }`}
                                            onClick={() => handleSectorSelect(sector)}
                                        >
                                            <span className="font-bold">{sector.name}</span>
                                            <div className="flex items-center gap-2">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteSector(sector.id); }}
                                                    className={`p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity ${
                                                        selectedSector?.id === sector.id ? 'hover:bg-white/20' : 'hover:bg-rose-500/10 text-rose-500'
                                                    }`}
                                                >
                                                    <FiTrash2 size={14} />
                                                </button>
                                                <FiChevronRight className={selectedSector?.id === sector.id ? 'text-white/50' : 'text-dark-300'} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Skills List */}
                        <div className="lg:col-span-2 space-y-6">
                            {selectedSector ? (
                                <div className="bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 p-8 md:p-12 min-h-[500px]">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                                        <div>
                                            <span className="text-[10px] font-black uppercase text-primary-500 tracking-[0.2em] mb-2 block">Compétences du secteur</span>
                                            <h2 className="text-3xl font-display font-black uppercase italic tracking-tight">{selectedSector.name}</h2>
                                        </div>
                                        <form onSubmit={handleAddSkill} className="flex gap-2 w-full md:w-auto">
                                            <input 
                                                type="text" 
                                                className="input-field h-12 md:w-64" 
                                                placeholder="Nouvelle compétence..."
                                                value={newSkillName}
                                                onChange={(e) => setNewSkillName(e.target.value)}
                                                required
                                            />
                                            <button type="submit" className="btn-primary h-12 px-6 flex items-center gap-2">
                                                <FiPlus /> <span className="hidden sm:inline">Ajouter</span>
                                            </button>
                                        </form>
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {skills.map(skill => (
                                            <motion.div 
                                                layout
                                                key={skill.id}
                                                className="flex items-center justify-between p-5 rounded-2xl bg-dark-50 dark:bg-dark-950 border border-transparent hover:border-dark-100 dark:hover:border-dark-800 transition-all group"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-dark-900 flex items-center justify-center text-primary-500 shadow-sm">
                                                        <FiBriefcase />
                                                    </div>
                                                    <span className="font-bold text-dark-700 dark:text-dark-200">{skill.name}</span>
                                                </div>
                                                <button 
                                                    onClick={() => handleDeleteSkill(skill.id)}
                                                    className="p-2 text-dark-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0"
                                                >
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </motion.div>
                                        ))}
                                        {skills.length === 0 && (
                                            <div className="col-span-full py-12 text-center border-2 border-dashed border-dark-100 dark:border-dark-800 rounded-3xl">
                                                <p className="text-dark-400 font-medium italic">Aucune compétence ajoutée pour ce secteur.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 p-8 md:p-12 flex flex-col items-center justify-center text-center min-h-[500px]">
                                    <div className="w-20 h-20 rounded-full bg-dark-50 dark:bg-dark-950 flex items-center justify-center text-dark-300 mb-6">
                                        <FiLayers size={32} />
                                    </div>
                                    <h3 className="text-xl font-display font-bold uppercase italic mb-2 tracking-tight">Sélectionnez un secteur</h3>
                                    <p className="max-w-xs text-dark-400 font-medium">Choisissez un secteur à gauche pour gérer ses compétences spécifiques.</p>
                                </div>
                            )}
                        </div>
                    </div>
        </DashboardLayout>
    );
}
