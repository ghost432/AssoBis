import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    FiBriefcase, FiSearch, FiEdit2, FiTrash2, FiExternalLink, 
    FiCheckCircle, FiClock, FiXCircle, FiArrowRight, FiArrowLeft, FiFilter, FiEye, FiChevronLeft
} from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import { adminAPI } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminProjects() {
    const { user: currentUser, loading: authLoading } = useAuth();
    const router = useRouter();

    const [projects, setProjects] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 1 });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    // Modal states
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [formData, setFormData] = useState({
        titre: '', description: '', statut: 'en_attente', budget: '', categorie: '', mis_en_avant: false
    });

    useEffect(() => {
        if (!authLoading && (!currentUser || currentUser.type !== 'admin')) {
            router.push('/login');
        } else if (currentUser?.type === 'admin') {
            fetchProjects(pagination.page);
        }
    }, [currentUser, authLoading, pagination.page]);

    const fetchProjects = async (page) => {
        setLoading(true);
        try {
            const res = await adminAPI.getProjects(page, pagination.limit);
            setProjects(res.data.projects);
            setPagination(res.data.pagination);
        } catch (err) {
            toast.error('Erreur lors du chargement des projets');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (project) => {
        setEditingProject(project);
        setFormData({
            titre: project.titre || '',
            description: project.description || '',
            statut: project.statut || 'en_attente',
            budget: project.budget || '',
            categorie: project.categorie || '',
            mis_en_avant: project.mis_en_avant || false
        });
        setShowEditModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await adminAPI.updateProject(editingProject.id, formData);
            toast.success('Projet mis à jour');
            setShowEditModal(false);
            fetchProjects(pagination.page);
        } catch (err) {
            toast.error('Erreur lors de la mise à jour');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer définitivement ce projet ?')) return;
        try {
            await adminAPI.deleteProject(id);
            toast.success('Projet supprimé');
            fetchProjects(pagination.page);
        } catch (err) {
            toast.error('Erreur lors de la suppression');
        }
    };

    if (authLoading || !currentUser || currentUser.type !== 'admin') return null;

    return (
        <DashboardLayout activeTab="projets">
            <Head><title>Gestion Projets | Admin | Assobis</title></Head>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-display font-bold text-dark-900 dark:text-white flex items-center gap-3">
                        <FiBriefcase className="text-primary-600" /> Gestion Projets
                    </h1>
                    <p className="text-dark-500 dark:text-dark-400 mt-1">Supervisez et modérez les projets de la communauté.</p>
                </div>
            </div>

                {/* Filtres & Recherche */}
                <div className="bg-white dark:bg-dark-900 rounded-2xl shadow-sm border border-dark-100 dark:border-dark-800 p-4 mb-6">
                    <div className="relative max-w-md">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                        <input 
                            type="text" 
                            placeholder="Rechercher un projet..." 
                            className="input-field pl-10 bg-dark-50 dark:bg-dark-950 border-none"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white dark:bg-dark-900 rounded-2xl shadow-sm border border-dark-100 dark:border-dark-800 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-dark-50 dark:bg-dark-800/50 border-b border-dark-100 dark:border-dark-800">
                                <tr>
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase">Projet</th>
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase">Porteur</th>
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase">Statut</th>
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase">Catégorie</th>
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase">Date</th>
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dark-100 dark:divide-dark-800">
                                {loading ? (
                                    [1, 2, 3, 4, 5].map(i => (
                                        <tr key={i} className="animate-pulse">
                                            <td className="px-6 py-4" colSpan="6">
                                                <div className="h-4 bg-dark-100 dark:bg-dark-800 rounded w-full"></div>
                                            </td>
                                        </tr>
                                    ))
                                ) : projects.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-dark-400 italic">
                                            Aucun projet trouvé.
                                        </td>
                                    </tr>
                                ) : (
                                    projects.map(p => (
                                        <tr key={p.id} className="hover:bg-dark-50 dark:hover:bg-dark-800/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-12 h-10 rounded-lg bg-dark-100 dark:bg-dark-800 flex items-center justify-center overflow-hidden shrink-0 border border-dark-200 dark:border-dark-700">
                                                        {p.image_en_avant ? (
                                                            <img src={p.image_en_avant} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <FiBriefcase className="text-dark-400" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-dark-900 dark:text-white truncate">{p.titre}</p>
                                                        <p className="text-xs text-dark-500 truncate max-w-[200px]">{p.description?.substring(0, 50)}...</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-medium text-dark-700 dark:text-dark-300">{p.porteur_nom || 'Inconnu'}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`badge ${
                                                    p.statut === 'publie' ? 'badge-success' : 
                                                    p.statut === 'en_attente' ? 'badge-warning' : 
                                                    'badge-secondary'
                                                }`}>
                                                    {p.statut === 'publie' ? 'Publié' : 
                                                     p.statut === 'en_attente' ? 'En attente' : p.statut}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-dark-600 dark:text-dark-400">
                                                {p.categorie || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-dark-500">
                                                {new Date(p.date_creation).toLocaleDateString('fr-FR')}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button 
                                                        onClick={() => router.push(`/projet/${p.slug || p.id}`)}
                                                        className="p-2 text-dark-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                                                        title="Voir"
                                                    >
                                                        <FiEye size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleOpenModal(p)}
                                                        className="p-2 text-dark-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
                                                        title="Modifier"
                                                    >
                                                        <FiEdit2 size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(p.id)}
                                                        className="p-2 text-dark-400 hover:text-accent-600 hover:bg-accent-50 dark:hover:bg-accent-900/20 rounded-lg transition-all"
                                                        title="Supprimer"
                                                    >
                                                        <FiTrash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div className="px-6 py-4 bg-dark-50 dark:bg-dark-800/30 border-t border-dark-100 dark:border-dark-800 flex items-center justify-between">
                            <p className="text-sm text-dark-500">
                                Page <span className="font-bold">{pagination.page}</span> sur <span className="font-bold">{pagination.pages}</span>
                            </p>
                            <div className="flex items-center gap-2">
                                <button 
                                    disabled={pagination.page === 1}
                                    onClick={() => setPagination({...pagination, page: pagination.page - 1})}
                                    className="p-2 border border-dark-200 dark:border-dark-700 rounded-lg hover:bg-white dark:hover:bg-dark-800 disabled:opacity-50 transition-colors"
                                >
                                    <FiArrowLeft />
                                </button>
                                <button 
                                    disabled={pagination.page === pagination.pages}
                                    onClick={() => setPagination({...pagination, page: pagination.page + 1})}
                                >
                                    <FiArrowRight />
                                </button>
                            </div>
                        </div>
                    )}
                </div>

            {/* Modal Edit Projet */}
            <AnimatePresence>
                {showEditModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-dark-950/50 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-dark-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            <div className="p-6 border-b border-dark-100 dark:border-dark-800 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-dark-900 dark:text-white">Modifier le Projet</h3>
                                <button onClick={() => setShowEditModal(false)} className="p-2 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-full transition-colors text-dark-500">
                                    <FiXCircle size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 no-scrollbar">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-dark-500 uppercase">Titre</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="input-field" 
                                        value={formData.titre}
                                        onChange={(e) => setFormData({...formData, titre: e.target.value})}
                                    />
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-dark-500 uppercase">Description</label>
                                    <textarea 
                                        rows="4"
                                        required
                                        className="input-field" 
                                        value={formData.description}
                                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-dark-500 uppercase">Statut</label>
                                        <select 
                                            className="input-field"
                                            value={formData.statut}
                                            onChange={(e) => setFormData({...formData, statut: e.target.value})}
                                        >
                                            <option value="en_attente">En attente</option>
                                            <option value="publie">Publié</option>
                                            <option value="ferme">Fermé</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-dark-500 uppercase">Catégorie</label>
                                        <input 
                                            type="text" 
                                            className="input-field" 
                                            value={formData.categorie}
                                            onChange={(e) => setFormData({...formData, categorie: e.target.value})}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-dark-500 uppercase">Budget</label>
                                    <input 
                                        type="text" 
                                        className="input-field" 
                                        value={formData.budget}
                                        onChange={(e) => setFormData({...formData, budget: e.target.value})}
                                    />
                                </div>

                                <div className="flex items-center gap-3 p-4 bg-primary-50 dark:bg-primary-900/10 rounded-2xl border border-primary-100 dark:border-primary-900/20">
                                    <input 
                                        type="checkbox" 
                                        id="mis_en_avant"
                                        className="w-5 h-5 rounded border-dark-300 text-primary-600 focus:ring-primary-500"
                                        checked={formData.mis_en_avant}
                                        onChange={(e) => setFormData({...formData, mis_en_avant: e.target.checked})}
                                    />
                                    <label htmlFor="mis_en_avant" className="text-sm font-bold text-primary-700 dark:text-primary-400 cursor-pointer">
                                        Mettre ce projet en avant (Top Projet) 🔥
                                    </label>
                                </div>

                                <div className="pt-4 flex gap-3">
                                    <button 
                                        type="button" 
                                        onClick={() => setShowEditModal(false)}
                                        className="btn-ghost flex-1 justify-center"
                                    >
                                        Annuler
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="btn-primary flex-1 justify-center"
                                    >
                                        Sauvegarder
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </DashboardLayout>
    );
}
