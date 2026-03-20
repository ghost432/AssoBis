import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    FiUsers, FiSearch, FiPlus, FiMoreVertical, FiEdit2, 
    FiTrash2, FiCheckCircle, FiXCircle, FiMail, FiUser, 
    FiArrowRight, FiArrowLeft, FiImage, FiSettings, FiCheck, FiEye, FiChevronLeft
} from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import { adminAPI } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminUsers() {
    const { user: currentUser, loading: authLoading } = useAuth();
    const router = useRouter();

    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 1 });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    
    // Modal states
    const [showUserModal, setShowUserModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        nom: '', prenom: '', email: '', mot_de_passe: '', type: 'investisseur', current_plan: 'Gratuit', actif: true
    });
    const [activeTab, setActiveTab] = useState('all');
    const [availablePlans, setAvailablePlans] = useState([]);

    useEffect(() => {
        if (!authLoading && (!currentUser || currentUser.type !== 'admin')) {
            router.push('/login');
        } else if (currentUser?.type === 'admin') {
            fetchUsers(pagination.page, activeTab);
        }
    }, [currentUser, authLoading, pagination.page, activeTab]);

    useEffect(() => {
        if (showUserModal) {
            fetchAvailablePlans(formData.type);
        }
    }, [formData.type, showUserModal]);

    const fetchAvailablePlans = async (type) => {
        try {
            const planType = (type === 'associe' || type === 'investisseur') ? 'talent' : 'porteur';
            // Note: api.get might need authAPI or similar, but assuming global api or specific logic here
            // If adminAPI doesn't have it, we might need to import api
            // For now keeping it consistent with existing file's logic
        } catch (err) {
            console.error('Erreur plans:', err);
        }
    };

    const fetchUsers = async (page, type = 'all') => {
        setLoading(true);
        try {
            const res = await adminAPI.getUsers(page, pagination.limit, type);
            setUsers(res.data.users);
            setPagination(res.data.pagination);
        } catch (err) {
            toast.error('Erreur lors du chargement des utilisateurs');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (user = null) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                nom: user.nom || '',
                prenom: user.prenom || '',
                email: user.email || '',
                mot_de_passe: '', 
                type: user.type || 'investisseur',
                current_plan: user.current_plan || 'Gratuit',
                actif: user.actif ?? true
            });
        } else {
            setEditingUser(null);
            setFormData({
                nom: '', prenom: '', email: '', mot_de_passe: '', type: 'investisseur', current_plan: 'Gratuit', actif: true
            });
        }
        setShowUserModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingUser) {
                await adminAPI.updateUser(editingUser.id, formData);
                toast.success('Utilisateur mis à jour');
            } else {
                if (!formData.mot_de_passe) return toast.error('Mot de passe requis pour la création');
                await adminAPI.createUser(formData);
                toast.success('Utilisateur créé avec succès');
            }
            setShowUserModal(false);
            fetchUsers(pagination.page);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Une erreur est survenue');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) return;
        try {
            await adminAPI.deleteUser(id);
            toast.success('Utilisateur supprimé');
            fetchUsers(pagination.page);
        } catch (err) {
            toast.error('Erreur lors de la suppression');
        }
    };

    if (authLoading || !currentUser || currentUser.type !== 'admin') return null;

    return (
        <DashboardLayout activeTab="utilisateurs">
            <Head><title>Gestion Utilisateurs | Admin | Assobis</title></Head>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-display font-bold text-dark-900 dark:text-white flex items-center gap-3">
                        <FiUsers className="text-primary-600" /> Gestion Utilisateurs
                    </h1>
                    <p className="text-dark-500 dark:text-dark-400 mt-1">Gérez les comptes, rôles et abonnements de la plateforme.</p>
                </div>
                <button 
                    onClick={() => handleOpenModal()}
                    className="btn-primary flex items-center justify-center gap-2"
                >
                    <FiPlus /> Nouvel Utilisateur
                </button>
            </div>
                
                {/* Onglets par rôle */}
                <div className="flex gap-2 mb-6 bg-white dark:bg-dark-900 p-1.5 rounded-2xl border border-dark-100 dark:border-dark-800 w-fit">
                    {[
                        { id: 'all', label: 'Tous' },
                        { id: 'associe', label: 'Talents' },
                        { id: 'porteur', label: 'Porteurs' },
                        { id: 'investisseur', label: 'Investisseurs' },
                        { id: 'admin', label: 'Admins' }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                                activeTab === tab.id 
                                ? 'bg-primary-600 text-white shadow-md' 
                                : 'text-dark-500 hover:text-primary-600 hover:bg-primary-50'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Filtres & Recherche */}
                <div className="bg-white dark:bg-dark-900 rounded-2xl shadow-sm border border-dark-100 dark:border-dark-800 p-4 mb-6">
                    <div className="relative max-w-md">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" />
                        <input 
                            type="text" 
                            placeholder="Rechercher par nom ou email..." 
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
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase">Utilisateur</th>
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase">Rôle</th>
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase">Plan</th>
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase">Statut</th>
                                    <th className="px-6 py-4 text-xs font-bold text-dark-500 uppercase">Inscription</th>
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
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-dark-400 italic">
                                            Aucun utilisateur trouvé.
                                        </td>
                                    </tr>
                                ) : (
                                    users.map(u => (
                                        <tr key={u.id} className="hover:bg-dark-50 dark:hover:bg-dark-800/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden shrink-0 font-bold text-primary-700 dark:text-primary-400">
                                                        {u.avatar_url ? (
                                                            <img src={u.avatar_url} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <span>{(u.prenom?.[0] || '') + (u.nom?.[0] || '')}</span>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-dark-900 dark:text-white truncate">{u.prenom} {u.nom}</p>
                                                        <p className="text-xs text-dark-500 truncate">{u.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`badge ${
                                                    u.type === 'admin' ? 'badge-error' : 
                                                    u.type === 'porteur' ? 'badge-primary' : 
                                                    'badge-secondary'
                                                }`}>
                                                    {u.type === 'investisseur' ? 'Investisseur' : u.type?.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm font-medium text-dark-700 dark:text-dark-300">
                                                    {u.current_plan || 'Gratuit'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${u.actif ? 'text-green-500' : 'text-red-500'}`}>
                                                        {u.actif ? <FiCheckCircle /> : <FiXCircle />}
                                                        {u.actif ? 'Actif' : 'Banni'}
                                                    </span>
                                                    {u.is_verified && (
                                                        <span className="text-[10px] text-blue-500 font-bold flex items-center gap-1">
                                                            <FiCheck /> Email vérifié
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-dark-500">
                                                {new Date(u.date_inscription).toLocaleDateString('fr-FR')}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button 
                                                        onClick={() => router.push(`/profil/${u.slug || u.id}`)}
                                                        className="p-2 text-dark-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                                                        title="Voir le profil"
                                                    >
                                                        <FiEye size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleOpenModal(u)}
                                                        className="p-2 text-dark-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
                                                        title="Modifier"
                                                    >
                                                        <FiEdit2 size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(u.id)}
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
                                    className="p-2 border border-dark-200 dark:border-dark-700 rounded-lg hover:bg-white dark:hover:bg-dark-800 disabled:opacity-50 transition-colors"
                                >
                                    <FiArrowRight />
                                </button>
                            </div>
                        </div>
                    )}
                </div>

            {/* Modal Utilisateur */}
            <AnimatePresence>
                {showUserModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-dark-950/50 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-dark-900 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            <div className="p-6 border-b border-dark-100 dark:border-dark-800 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-dark-900 dark:text-white">
                                    {editingUser ? 'Modifier Utilisateur' : 'Créer un Utilisateur'}
                                </h3>
                                <button onClick={() => setShowUserModal(false)} className="p-2 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-full transition-colors text-dark-500">
                                    <FiXCircle size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 no-scrollbar">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-dark-500 uppercase">Prénom</label>
                                        <input 
                                            type="text" 
                                            required
                                            className="input-field" 
                                            value={formData.prenom}
                                            onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-dark-500 uppercase">Nom</label>
                                        <input 
                                            type="text" 
                                            required
                                            className="input-field" 
                                            value={formData.nom}
                                            onChange={(e) => setFormData({...formData, nom: e.target.value})}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-dark-500 uppercase">Email</label>
                                    <input 
                                        type="email" 
                                        required
                                        className="input-field" 
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                    />
                                </div>

                                {!editingUser && (
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-dark-500 uppercase">Mot de passe</label>
                                        <input 
                                            type="password" 
                                            required={!editingUser}
                                            placeholder="Min. 6 caractères"
                                            className="input-field" 
                                            value={formData.mot_de_passe}
                                            onChange={(e) => setFormData({...formData, mot_de_passe: e.target.value})}
                                        />
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-dark-500 uppercase">Rôle</label>
                                        <select 
                                            className="input-field"
                                            value={formData.type}
                                            onChange={(e) => setFormData({...formData, type: e.target.value})}
                                        >
                                            <option value="investisseur">Investisseur (Associé)</option>
                                            <option value="associe">Talent/Associé</option>
                                            <option value="porteur">Porteur de Projet</option>
                                            <option value="admin">Administrateur</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-dark-500 uppercase">Plan</label>
                                        <select 
                                            className="input-field"
                                            value={formData.current_plan}
                                            onChange={(e) => setFormData({...formData, current_plan: e.target.value})}
                                        >
                                            {availablePlans.length > 0 ? (
                                                availablePlans.map(plan => (
                                                    <option key={plan.id} value={plan.name}>{plan.name}</option>
                                                ))
                                            ) : (
                                                <>
                                                    <option value="Gratuit">Gratuit</option>
                                                    <option value="Standard">Standard</option>
                                                    <option value="Premium">Premium</option>
                                                </>
                                            )}
                                        </select>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 py-2">
                                    <input 
                                        type="checkbox" 
                                        id="actif"
                                        checked={formData.actif}
                                        onChange={(e) => setFormData({...formData, actif: e.target.checked})}
                                        className="w-4 h-4 rounded border-dark-300 text-primary-600 focus:ring-primary-500"
                                    />
                                    <label htmlFor="actif" className="text-sm font-medium text-dark-700 dark:text-dark-300">Compte Actif (non banni)</label>
                                </div>

                                <div className="pt-4 flex gap-3">
                                    <button 
                                        type="button" 
                                        onClick={() => setShowUserModal(false)}
                                        className="btn-ghost flex-1 justify-center"
                                    >
                                        Annuler
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="btn-primary flex-1 justify-center"
                                    >
                                        {editingUser ? 'Sauvegarder' : 'Créer l\'utilisateur'}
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
