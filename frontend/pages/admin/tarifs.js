import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { FiPlus, FiTrash2, FiSave, FiEdit2, FiCheck, FiX, FiMove, FiSettings, FiChevronLeft } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminPricing() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingPlan, setEditingPlan] = useState(null);
    const [activeTab, setActiveTab] = useState('talent'); // 'talent' or 'porteur'

    useEffect(() => {
        if (!authLoading && (!user || user.type !== 'admin')) {
            router.push('/');
        } else if (user?.type === 'admin') {
            fetchPlans();
        }
    }, [user, authLoading]);

    const fetchPlans = async () => {
        setLoading(true);
        try {
            const res = await api.get('/api/pricing');
            setPlans(res.data);
        } catch (err) {
            toast.error('Erreur chargement tarifs');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (plan) => {
        setEditingPlan({ ...plan });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSave = async () => {
        try {
            await api.post('/api/pricing/admin', editingPlan);
            toast.success('Plan enregistré !');
            setEditingPlan(null);
            fetchPlans();
        } catch (err) {
            toast.error('Erreur lors de la sauvegarde');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer ce plan ?')) return;
        try {
            await api.delete(`/api/pricing/admin/${id}`);
            toast.success('Plan supprimé');
            fetchPlans();
        } catch (err) {
            toast.error('Erreur suppression');
        }
    };

    const addFeature = () => {
        const newFeatures = [...editingPlan.features, { name: '', included: true, value: '' }];
        setEditingPlan({ ...editingPlan, features: newFeatures });
    };

    const removeFeature = (idx) => {
        const newFeatures = editingPlan.features.filter((_, i) => i !== idx);
        setEditingPlan({ ...editingPlan, features: newFeatures });
    };

    const updateFeature = (idx, field, val) => {
        const newFeatures = [...editingPlan.features];
        newFeatures[idx][field] = val;
        setEditingPlan({ ...editingPlan, features: newFeatures });
    };

    const DEFAULT_FEATURES = [
        { name: "Accès aux coordonnées de milliers de talents", included: true, value: "" },
        { name: "Discussions en illimité", included: true, value: "" },
        { name: "Recherche avancée propulsée par l'IA", included: true, value: "" },
        { name: "Kit AssoBis", included: true, value: "" },
        { name: "Boosts de votre projet", included: true, value: "3" },
        { name: "Call d'Onboarding", included: true, value: "" },
        { name: "Score de matching illimité", included: true, value: "" },
        { name: "Publication gratuite sur le site", included: true, value: "" },
        { name: "Recherche de plusieurs associé·es", included: true, value: "" },
        { name: "Mise en avant dans la newsletter", included: true, value: "" }
    ];

    const handleCreateNew = () => {
        setEditingPlan({ 
            name: 'Nouveau Plan', 
            price: 49, 
            period: 'mois', 
            description: '', 
            features: DEFAULT_FEATURES, 
            is_popular: false, 
            button_text: 'Commencer', 
            order_index: plans.length,
            limit_likes: null,
            limit_proposals: null,
            limit_discussions: null,
            unlimited_discussions: false,
            credits_offered: 0,
            contact_visibility: 'none',
            interval_count: 1,
            interval_unit: 'month',
            can_see_profile_views: false,
            can_see_project_views: false,
            has_badge: false,
            limit_projects: 0,
            limit_top_projects: 0,
            plan_benefits: []
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (authLoading || !user || user.type !== 'admin') return null;

    return (
        <DashboardLayout activeTab="tarifs">
            <Head><title>Admin - Gestion des Tarifs | Assobis</title></Head>

            <div className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-3xl font-display font-bold text-dark-950 dark:text-white mb-2">Configuration des Tarifs</h1>
                    <p className="text-dark-500">Définissez les offres et les fonctionnalités pour vos utilisateurs.</p>
                </div>
                <button 
                    onClick={handleCreateNew}
                    className="btn-primary flex items-center gap-2"
                >
                    <FiPlus /> Ajouter un plan
                </button>
            </div>
            
            <div className="flex flex-col md:flex-row gap-4 mb-10">
                    <button 
                        onClick={() => setActiveTab('talent')}
                        className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 border-2 transition-all ${
                            activeTab === 'talent' ? 'bg-primary-50 border-primary-500 text-primary-600' : 'bg-white border-dark-100 text-dark-400'
                        }`}
                    >
                        Abonnements Talents
                    </button>
                    <button 
                        onClick={() => setActiveTab('porteur')}
                        className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 border-2 transition-all ${
                            activeTab === 'porteur' ? 'bg-primary-50 border-primary-500 text-primary-600' : 'bg-white border-dark-100 text-dark-400'
                        }`}
                    >
                        Abonnements Porteurs
                    </button>
                </div>

                <div className="grid lg:grid-cols-12 gap-8">
                    {/* Formulaire d'édition */}
                    <div className="lg:col-span-8">
                        {editingPlan ? (
                            <div className="bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 p-8 shadow-xl">
                                <h2 className="text-xl font-bold mb-8 flex items-center gap-2">
                                    <FiSettings className="text-primary-600" /> {editingPlan.id ? 'Éditer le plan' : 'Nouveau plan'}
                                </h2>

                                <div className="grid md:grid-cols-3 gap-6 mb-8">
                                    <div className="input-group">
                                        <label className="label">Type de plan</label>
                                        <select 
                                            value={editingPlan.type || 'porteur'} 
                                            onChange={e => setEditingPlan({...editingPlan, type: e.target.value})}
                                            className="input-field appearance-none"
                                        >
                                            <option value="talent">Talent (Associé)</option>
                                            <option value="porteur">Porteur de projet</option>
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Nom du plan</label>
                                        <input 
                                            value={editingPlan.name} 
                                            onChange={e => setEditingPlan({...editingPlan, name: e.target.value})}
                                            className="input-field"
                                            placeholder="Ex: Premium, Pro..."
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Prix (€)</label>
                                        <input 
                                            type="number" 
                                            value={editingPlan.price} 
                                            onChange={e => setEditingPlan({...editingPlan, price: e.target.value})}
                                            className="input-field"
                                        />
                                    </div>
                                </div>
                                <div className="grid md:grid-cols-2 gap-6 mb-8">
                                    <div className="input-group">
                                        <label className="label">Durée de validité</label>
                                        <select 
                                            value={editingPlan.period} 
                                            onChange={e => setEditingPlan({...editingPlan, period: e.target.value})}
                                            className="input-field appearance-none"
                                        >
                                            <option value="mois">1 mois</option>
                                            <option value="3 mois">3 mois</option>
                                            <option value="6 mois">6 mois</option>
                                            <option value="an">1 an</option>
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Index d'ordre</label>
                                        <input 
                                            type="number"
                                            value={editingPlan.order_index} 
                                            onChange={e => setEditingPlan({...editingPlan, order_index: parseInt(e.target.value)})}
                                            className="input-field"
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Durée (Nombre)</label>
                                        <input 
                                            type="number"
                                            value={editingPlan.interval_count || 1} 
                                            onChange={e => setEditingPlan({...editingPlan, interval_count: parseInt(e.target.value)})}
                                            className="input-field"
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Unité de durée</label>
                                        <select 
                                            value={editingPlan.interval_unit || 'month'} 
                                            onChange={e => setEditingPlan({...editingPlan, interval_unit: e.target.value})}
                                            className="input-field appearance-none"
                                        >
                                            <option value="month">Mois</option>
                                            <option value="year">An(s)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="input-group mb-8">
                                    <label className="label">Description</label>
                                    <textarea 
                                        value={editingPlan.description} 
                                        onChange={e => setEditingPlan({...editingPlan, description: e.target.value})}
                                        className="input-field h-24 pt-4 resize-none"
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-6 mb-8">
                                    <div className="input-group">
                                        <label className="label text-primary-600 font-bold">Visibilité Coordonnées</label>
                                        <select 
                                            value={editingPlan.contact_visibility || 'none'} 
                                            onChange={e => setEditingPlan({...editingPlan, contact_visibility: e.target.value})}
                                            className="input-field appearance-none border-primary-200"
                                        >
                                            <option value="none">Aucune (Masqué)</option>
                                            <option value="partial">Partiel (Masqué par des astérisques)</option>
                                            <option value="full">Complet (Visible)</option>
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label className="label text-primary-600 font-bold">Crédits offerts</label>
                                        <input 
                                            type="number"
                                            value={editingPlan.credits_offered || 0} 
                                            onChange={e => setEditingPlan({...editingPlan, credits_offered: parseInt(e.target.value)})}
                                            className="input-field border-primary-200"
                                            placeholder="Ex: 5"
                                        />
                                    </div>
                                    <div className="input-group flex items-end pb-2">
                                        <label className="flex items-center gap-3 cursor-pointer bg-primary-50 p-3 rounded-xl border border-primary-100 w-full">
                                            <input 
                                                type="checkbox" 
                                                className="w-5 h-5 accent-primary-600"
                                                checked={editingPlan.can_see_profile_views}
                                                onChange={e => setEditingPlan({...editingPlan, can_see_profile_views: e.target.checked})}
                                            />
                                            <span className="font-bold text-primary-700 text-sm">Vue profil</span>
                                        </label>
                                    </div>
                                    <div className="input-group flex items-end pb-2">
                                        <label className="flex items-center gap-3 cursor-pointer bg-primary-50 p-3 rounded-xl border border-primary-100 w-full">
                                            <input 
                                                type="checkbox" 
                                                className="w-5 h-5 accent-primary-600"
                                                checked={editingPlan.can_see_project_views}
                                                onChange={e => setEditingPlan({...editingPlan, can_see_project_views: e.target.checked})}
                                            />
                                            <span className="font-bold text-primary-700 text-sm">Vue projet</span>
                                        </label>
                                    </div>
                                    <div className="input-group flex items-end pb-2">
                                        <label className="flex items-center gap-3 cursor-pointer bg-primary-50 p-3 rounded-xl border border-primary-100 w-full">
                                            <input 
                                                type="checkbox" 
                                                className="w-5 h-5 accent-primary-600"
                                                checked={editingPlan.has_badge}
                                                onChange={e => setEditingPlan({...editingPlan, has_badge: e.target.checked})}
                                            />
                                            <span className="font-bold text-primary-700 text-sm">Badge Profil</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="bg-dark-50 dark:bg-dark-800 p-6 rounded-3xl mb-8 border border-dark-100 dark:border-dark-700">
                                    <h3 className="font-bold mb-4 text-sm uppercase tracking-widest text-dark-400">Limites mensuelles</h3>
                                    <div className="grid md:grid-cols-3 gap-6">
                                        <div className="input-group">
                                            <label className="label">Likes max</label>
                                            <input 
                                                type="number"
                                                value={editingPlan.limit_likes || ''} 
                                                onChange={e => setEditingPlan({...editingPlan, limit_likes: e.target.value ? parseInt(e.target.value) : null})}
                                                className="input-field"
                                                placeholder="Illimité si vide"
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label className="label">Propositions max</label>
                                            <input 
                                                type="number"
                                                value={editingPlan.limit_proposals || ''} 
                                                onChange={e => setEditingPlan({...editingPlan, limit_proposals: e.target.value ? parseInt(e.target.value) : null})}
                                                className="input-field"
                                                placeholder="Illimité si vide"
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label className="label">Discussions max</label>
                                            <input 
                                                type="number"
                                                value={editingPlan.limit_discussions || ''} 
                                                onChange={e => setEditingPlan({...editingPlan, limit_discussions: e.target.value ? parseInt(e.target.value) : null})}
                                                className="input-field"
                                                disabled={editingPlan.unlimited_discussions}
                                                placeholder={editingPlan.unlimited_discussions ? "Illimité" : "Ex: 3"}
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label className="label">Projets max</label>
                                            <input 
                                                type="number"
                                                value={editingPlan.limit_projects || ''} 
                                                onChange={e => setEditingPlan({...editingPlan, limit_projects: e.target.value ? parseInt(e.target.value) : 0})}
                                                className="input-field"
                                                placeholder="Ex: 1"
                                            />
                                        </div>
                                        <div className="input-group">
                                            <label className="label">Top Projets max</label>
                                            <input 
                                                type="number"
                                                value={editingPlan.limit_top_projects || ''} 
                                                onChange={e => setEditingPlan({...editingPlan, limit_top_projects: e.target.value ? parseInt(e.target.value) : 0})}
                                                className="input-field"
                                                placeholder="Ex: 1"
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-4 flex items-center gap-4">
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                className="w-4 h-4 accent-primary-600"
                                                checked={editingPlan.unlimited_discussions}
                                                onChange={e => setEditingPlan({...editingPlan, unlimited_discussions: e.target.checked})}
                                            />
                                            <span className="text-sm font-medium text-dark-700 dark:text-dark-300">Discussions illimitées</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 mb-8">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            className="w-5 h-5 accent-primary-600"
                                            checked={editingPlan.is_popular}
                                            onChange={e => setEditingPlan({...editingPlan, is_popular: e.target.checked})}
                                        />
                                        <span className="font-bold text-dark-700 dark:text-dark-300">Plan suggéré / Populaire</span>
                                    </label>
                                </div>



                                <div className="mb-8">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="font-bold text-lg flex items-center gap-2">
                                            <FiCheck className="text-green-500" /> Bénéfices du plan (Points clés)
                                        </h3>
                                        <button 
                                            onClick={() => setEditingPlan({...editingPlan, plan_benefits: [...(editingPlan.plan_benefits || []), '']})} 
                                            className="text-primary-600 font-bold text-sm flex items-center gap-1"
                                        >
                                            <FiPlus /> Ajouter
                                        </button>
                                    </div>
                                    <div className="space-y-3">
                                        {(editingPlan.plan_benefits || []).map((benefit, idx) => (
                                            <div key={idx} className="flex items-center gap-3">
                                                <input 
                                                    value={benefit}
                                                    onChange={e => {
                                                        const newBenefits = [...editingPlan.plan_benefits];
                                                        newBenefits[idx] = e.target.value;
                                                        setEditingPlan({...editingPlan, plan_benefits: newBenefits});
                                                    }}
                                                    className="input-field py-2"
                                                    placeholder="Ex: Support prioritaire 24/7"
                                                />
                                                <button 
                                                    onClick={() => {
                                                        const newBenefits = editingPlan.plan_benefits.filter((_, i) => i !== idx);
                                                        setEditingPlan({...editingPlan, plan_benefits: newBenefits});
                                                    }}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                                >
                                                    <FiX />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="mb-8 border-t border-dark-100 pt-8">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="font-bold text-lg">Features Techniques (Algolia/Stripe)</h3>
                                        <button onClick={addFeature} className="text-primary-600 font-bold text-sm flex items-center gap-1">
                                            <FiPlus /> Ajouter
                                        </button>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        {editingPlan.features.map((feat, idx) => (
                                            <div key={idx} className="flex flex-wrap md:flex-nowrap items-center gap-4 p-4 bg-dark-50 dark:bg-dark-800 rounded-2xl border border-dark-100 dark:border-dark-700">
                                                <input 
                                                    type="checkbox" 
                                                    checked={feat.included}
                                                    onChange={e => updateFeature(idx, 'included', e.target.checked)}
                                                    className="w-4 h-4 accent-green-600"
                                                />
                                                <input 
                                                    placeholder="Titre de la feature"
                                                    value={feat.name}
                                                    onChange={e => updateFeature(idx, 'name', e.target.value)}
                                                    className="bg-transparent border-none focus:ring-0 flex-1 font-medium"
                                                />
                                                <input 
                                                    placeholder="Valeur (optionnel)"
                                                    value={feat.value || ''}
                                                    onChange={e => updateFeature(idx, 'value', e.target.value)}
                                                    className="bg-white dark:bg-dark-900 border border-dark-200 dark:border-dark-600 rounded-lg px-3 py-1 text-sm w-32"
                                                />
                                                <button onClick={() => removeFeature(idx)} className="text-red-500 hover:text-red-700 p-1">
                                                    <FiX />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4 mt-12">
                                    <button onClick={() => setEditingPlan(null)} className="btn-ghost px-8">Annuler</button>
                                    <button onClick={handleSave} className="btn-primary px-10 flex items-center gap-2">
                                        <FiSave /> Enregistrer les modifications
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="h-full min-h-[400px] border-2 border-dashed border-dark-200 dark:border-dark-800 rounded-[3rem] flex flex-col items-center justify-center text-dark-400">
                                <FiEdit2 size={48} className="mb-4 opacity-20" />
                                <p>Sélectionnez un plan à droite pour modifier son contenu.</p>
                            </div>
                        )}
                    </div>

                    {/* Liste des plans existants */}
                    <div className="lg:col-span-4 space-y-6">
                        <h2 className="text-lg font-bold mb-4 uppercase tracking-widest text-dark-400 shrink-0">Plans Actuels</h2>
                        {loading ? (
                            [1, 2].map(i => <div key={i} className="h-40 bg-white dark:bg-dark-900 rounded-3xl animate-pulse"></div>)
                        ) : (
                            plans.filter(p => (p.type || 'porteur') === activeTab).map(plan => (
                                <div key={plan.id} className={`p-6 rounded-3xl border bg-white dark:bg-dark-900 transition-all ${editingPlan?.id === plan.id ? 'border-primary-500 ring-2 ring-primary-500/10' : 'border-dark-100 dark:border-dark-800'}`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-bold text-lg dark:text-white uppercase tracking-tight">{plan.name}</h3>
                                            <p className="text-primary-600 font-bold">
                                                {parseFloat(plan.price).toFixed(0)}€ / {plan.interval_count} {plan.interval_unit === 'year' ? 'an(s)' : 'mois'}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => handleEdit(plan)} className="p-2 bg-dark-50 dark:bg-dark-800 rounded-xl hover:text-primary-600"><FiEdit2 /></button>
                                            <button onClick={() => handleDelete(plan.id)} className="p-2 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl hover:bg-red-100"><FiTrash2 /></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-dark-400">
                                        <FiCheck className="text-green-500" /> {plan.features.length} fonctionnalités
                                        {plan.is_popular && <span className="bg-primary-100 dark:bg-primary-900/30 text-primary-600 px-2 py-0.5 rounded-full font-bold ml-auto">Populaire</span>}
                                    </div>
                                </div>
                            ))
                        )}
                </div>
            </div>
        </DashboardLayout>
    );
}
