import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { FiPlus, FiTrash2, FiSave, FiEdit2, FiX, FiImage, FiType, FiLink, FiCheckCircle, FiUploadCloud, FiLoader, FiChevronLeft } from 'react-icons/fi';

// Import Quill dynamiquement pour éviter les erreurs SSR
const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });
import 'react-quill/dist/quill.snow.css';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminPresse() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingArticle, setEditingArticle] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

    useEffect(() => {
        if (!authLoading && (!user || user.type !== 'admin')) {
            router.push('/');
        } else if (user?.type === 'admin') {
            fetchArticles();
        }
    }, [user, authLoading, page]);

    const fetchArticles = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/api/blog?page=${page}&limit=15`);
            setArticles(res.data.articles);
            setPagination(res.data.pagination);
        } catch (err) {
            toast.error('Erreur chargement articles');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (article) => {
        setEditingArticle({ ...article });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCreateNew = () => {
        setEditingArticle({
            title: '',
            slug: '',
            content: '',
            excerpt: '',
            image_url: '',
            category: 'Actualités',
            author: user.nom || "L'équipe Assobis"
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSave = async () => {
        if (!editingArticle.title || !editingArticle.slug || !editingArticle.content) {
            return toast.error('Veuillez remplir tous les champs obligatoires');
        }

        try {
            if (editingArticle.id) {
                await api.put(`/api/blog/admin/${editingArticle.id}`, editingArticle);
                toast.success('Article mis à jour !');
            } else {
                await api.post('/api/blog/admin', editingArticle);
                toast.success('Article publié !');
            }
            setEditingArticle(null);
            fetchArticles();
        } catch (err) {
            toast.error(err.response?.data?.error || 'Erreur lors de la sauvegarde');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer cet article définitivement ?')) return;
        try {
            await api.delete(`/api/blog/admin/${id}`);
            toast.success('Article supprimé');
            fetchArticles();
        } catch (err) {
            toast.error('Erreur suppression');
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            return toast.error('L\'image est trop lourde (max 5Mo)');
        }

        const formData = new FormData();
        formData.append('image', file);

        setUploading(true);
        try {
            const res = await api.post('/api/blog/admin/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            const fullUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${res.data.url}`;
            setEditingArticle({ ...editingArticle, image_url: fullUrl });
            toast.success('Image téléchargée !');
        } catch (err) {
            toast.error('Erreur lors de l\'upload de l\'image');
        } finally {
            setUploading(false);
        }
    };

    const quillModules = {
        toolbar: [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            ['link', 'blockquote', 'code-block'],
            ['clean']
        ],
    };

    const generateSlug = (title) => {
        const slug = title.toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^\w ]+/g, "")
            .replace(/ +/g, "-");
        setEditingArticle({ ...editingArticle, title, slug });
    };

    if (authLoading || !user || user.type !== 'admin') return null;

    return (
        <DashboardLayout activeTab="presse">
            <Head><title>Admin - Gestion Presse | Assobis</title></Head>

            <div className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-4xl font-display font-black mb-2 italic">Gestion <span className="text-primary-500">Presse</span></h1>
                    <p className="text-dark-500">Publiez et gérez les articles du blog Assobis.</p>
                </div>
                {!editingArticle && (
                    <button onClick={handleCreateNew} className="btn-primary flex items-center gap-2 h-14 px-8">
                        <FiPlus className="text-xl" /> Nouvel Article
                    </button>
                )}
            </div>

            {editingArticle ? (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white dark:bg-dark-900 rounded-[3rem] border border-dark-100 dark:border-dark-800 p-8 md:p-12 shadow-2xl mb-20"
                    >
                        <div className="flex justify-between items-center mb-12">
                            <h2 className="text-2xl font-display font-bold italic">
                                {editingArticle.id ? 'Éditer l\'article' : 'Publication d\'un nouvel article'}
                            </h2>
                            <button onClick={() => setEditingArticle(null)} className="p-3 hover:bg-dark-50 dark:hover:bg-dark-800 rounded-full transition-colors">
                                <FiX size={24} />
                            </button>
                        </div>

                        <div className="grid lg:grid-cols-2 gap-10">
                            {/* Left Side: Metadata */}
                            <div className="space-y-8">
                                <div className="input-group">
                                    <label className="label flex items-center gap-2"><FiType className="text-primary-500" /> Titre de l'article *</label>
                                    <input 
                                        type="text"
                                        className="input-field h-14"
                                        placeholder="Ex: Le matching IA révolutionne l'entrepreneuriat"
                                        value={editingArticle.title}
                                        onChange={(e) => generateSlug(e.target.value)}
                                    />
                                </div>

                                <div className="input-group">
                                    <label className="label flex items-center gap-2"><FiLink className="text-primary-500" /> Slug personnalisable *</label>
                                    <input 
                                        type="text"
                                        className="input-field h-14 font-mono text-sm"
                                        placeholder="le-matching-ia-revolutionne"
                                        value={editingArticle.slug}
                                        onChange={(e) => setEditingArticle({...editingArticle, slug: e.target.value})}
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="input-group">
                                        <label className="label">Catégorie</label>
                                        <select 
                                            className="input-field h-14"
                                            value={editingArticle.category}
                                            onChange={(e) => setEditingArticle({...editingArticle, category: e.target.value})}
                                        >
                                            <option value="Actualités">Actualités</option>
                                            <option value="Conseils">Conseils</option>
                                            <option value="Technologie">Technologie</option>
                                            <option value="Juridique">Juridique</option>
                                            <option value="Marché">Marché</option>
                                        </select>
                                    </div>
                                    <div className="input-group">
                                        <label className="label">Auteur</label>
                                        <input 
                                            type="text"
                                            className="input-field h-14"
                                            value={editingArticle.author}
                                            onChange={(e) => setEditingArticle({...editingArticle, author: e.target.value})}
                                        />
                                    </div>
                                </div>

                                <div className="input-group">
                                    <label className="label flex items-center gap-2"><FiImage className="text-primary-500" /> Image de couverture *</label>
                                    <div className="relative group/img h-48 rounded-3xl border-2 border-dashed border-dark-200 dark:border-dark-800 flex flex-col items-center justify-center overflow-hidden transition-all hover:border-primary-500/50 bg-dark-50/50 dark:bg-dark-900/50">
                                        {editingArticle.image_url ? (
                                            <>
                                                <img src={editingArticle.image_url} alt="Preview" className="w-full h-full object-cover transition-transform group-hover/img:scale-105" />
                                                <div className="absolute inset-0 bg-dark-950/60 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity">
                                                    <label className="cursor-pointer btn-primary px-6 h-10 flex items-center gap-2 text-xs">
                                                        <FiUploadCloud /> Remplacer
                                                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                                                    </label>
                                                </div>
                                            </>
                                        ) : (
                                            <label className="cursor-pointer flex flex-col items-center gap-3 text-dark-400 group-hover/img:text-primary-500 transition-colors">
                                                <div className="w-16 h-16 rounded-full bg-white dark:bg-dark-800 flex items-center justify-center shadow-lg group-hover/img:scale-110 transition-transform">
                                                    {uploading ? <FiLoader className="animate-spin text-2xl" /> : <FiUploadCloud className="text-2xl" />}
                                                </div>
                                                <span className="text-xs font-bold uppercase tracking-widest">Cliquez pour uploader (Max 5Mo)</span>
                                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                                            </label>
                                        )}
                                    </div>
                                    <input 
                                        type="text"
                                        className="input-field h-10 mt-4 text-[10px] font-mono opacity-50 focus:opacity-100 transition-opacity"
                                        placeholder="Ou collez une URL directe..."
                                        value={editingArticle.image_url}
                                        onChange={(e) => setEditingArticle({...editingArticle, image_url: e.target.value})}
                                    />
                                </div>

                                <div className="input-group">
                                    <label className="label">Extrait (Excerpt) *</label>
                                    <textarea 
                                        className="input-field h-32 pt-4 resize-none"
                                        placeholder="Un court résumé pour les cartes..."
                                        value={editingArticle.excerpt}
                                        onChange={(e) => setEditingArticle({...editingArticle, excerpt: e.target.value})}
                                    />
                                </div>
                            </div>

                            {/* Right Side: Content */}
                            <div className="flex flex-col h-full">
                                <label className="label mb-4 flex items-center justify-between">
                                    <span>Contenu de l'article *</span>
                                    <span className="text-[10px] text-dark-400 italic font-normal">Éditeur visuel riche activé</span>
                                </label>
                                <div className="flex-1 bg-white dark:bg-dark-900 rounded-3xl overflow-hidden border border-dark-100 dark:border-dark-800">
                                    <ReactQuill 
                                        theme="snow"
                                        value={editingArticle.content}
                                        onChange={(content) => setEditingArticle({...editingArticle, content})}
                                        modules={quillModules}
                                        className="h-[600px] quill-editor"
                                    />
                                </div>
                                <style jsx global>{`
                                    .quill-editor .ql-toolbar {
                                        border: none !important;
                                        background: #f8fafc;
                                        border-bottom: 1px solid #e2e8f0 !important;
                                        padding: 1rem !important;
                                    }
                                    .dark .quill-editor .ql-toolbar {
                                        background: #0f172a;
                                        border-bottom: 1px solid #1e293b !important;
                                    }
                                    .quill-editor .ql-container {
                                        border: none !important;
                                        font-family: 'Inter', sans-serif !important;
                                        font-size: 16px !important;
                                    }
                                    .quill-editor .ql-editor {
                                        padding: 2rem !important;
                                        min-height: 500px;
                                    }
                                    .dark .quill-editor .ql-stroke { stroke: #94a3b8 !important; }
                                    .dark .quill-editor .ql-fill { fill: #94a3b8 !important; }
                                    .dark .quill-editor .ql-picker { color: #94a3b8 !important; }
                                    .dark .quill-editor .ql-picker-options { background-color: #0f172a !important; border-color: #1e293b !important; }
                                `}</style>
                            </div>
                        </div>

                        <div className="flex justify-end gap-6 mt-12 border-t border-dark-100 dark:border-dark-800 pt-10">
                            <button onClick={() => setEditingArticle(null)} className="btn-ghost px-12 h-14">Abandonner</button>
                            <button onClick={handleSave} className="btn-primary flex items-center gap-3 px-16 h-14">
                                <FiSave className="text-xl" /> {editingArticle.id ? 'Mettre à jour' : 'Publier l\'article'}
                            </button>
                        </div>
                    </motion.div>
                ) : (
                    <div className="grid gap-6">
                        {loading ? (
                            [1,2,3].map(i => <div key={i} className="h-24 bg-white dark:bg-dark-900 rounded-3xl animate-pulse border border-dark-100 dark:border-dark-800"></div>)
                        ) : articles.length > 0 ? (
                            articles.map(art => (
                                <div key={art.id} className="p-6 bg-white dark:bg-dark-900 rounded-[2.5rem] border border-dark-100 dark:border-dark-800 flex flex-col md:flex-row items-center gap-6 group hover:border-primary-500/50 transition-all hover:shadow-xl hover:shadow-primary-500/5">
                                    <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border border-dark-100 dark:border-dark-800">
                                        <img src={art.image_url || '/images/matching_success_v2.png'} alt="" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-primary-500 px-2 py-0.5 bg-primary-500/10 rounded-full">{art.category}</span>
                                            <span className="text-xs text-dark-400 font-bold">{new Date(art.published_at).toLocaleDateString()}</span>
                                        </div>
                                        <h3 className="text-xl font-display font-bold truncate group-hover:text-primary-500 transition-colors uppercase italic tracking-tighter">{art.title}</h3>
                                        <p className="text-xs text-dark-400 flex items-center gap-4 mt-2">
                                            <span className="flex items-center gap-1.5 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded-full"><FiCheckCircle size={10} /> {art.useful_yes} Utile</span>
                                            <span className="opacity-50">• {art.useful_no} Sans intérêt</span>
                                            <span className="opacity-50">• Par {art.author}</span>
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button onClick={() => handleEdit(art)} className="w-12 h-12 rounded-2xl bg-dark-50 dark:bg-dark-800 flex items-center justify-center hover:bg-primary-500 hover:text-white transition-all shadow-sm">
                                            <FiEdit2 />
                                        </button>
                                        <button onClick={() => handleDelete(art.id)} className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-900/20 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-sm">
                                            <FiTrash2 />
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-32 text-center border-2 border-dashed border-dark-200 dark:border-dark-800 rounded-[3rem]">
                                <FiType size={64} className="mx-auto mb-6 text-dark-200" />
                                <h3 className="text-2xl font-display font-bold mb-4 opacity-50 italic uppercase">Aucun article publié</h3>
                                <button onClick={handleCreateNew} className="btn-primary px-8">Commencer à écrire</button>
                            </div>
                        )}

                        {/* Pagination */}
                        {!loading && pagination.totalPages > 1 && (
                            <div className="mt-12 flex justify-center items-center gap-4">
                                <button 
                                    disabled={page === 1}
                                    onClick={() => setPage(page - 1)}
                                    className="w-12 h-12 rounded-2xl bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:border-primary-500 transition-all font-black"
                                >
                                    ←
                                </button>
                                <div className="flex gap-2">
                                    {[...Array(pagination.totalPages)].map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setPage(i + 1)}
                                            className={`w-12 h-12 rounded-2xl font-black transition-all ${page === i + 1 ? 'bg-primary-500 text-white' : 'bg-white dark:bg-dark-900 border border-dark-100 dark:border-dark-800 hover:border-primary-500'}`}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                </div>
                                <button 
                                    disabled={page === pagination.totalPages}
                                    onClick={() => setPage(page + 1)}
                                >
                                    →
                                </button>
                            </div>
                        )}
                    </div>
                )}
        </DashboardLayout>
    );
}
