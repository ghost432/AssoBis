import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import CardProjet from '../../components/CardProjet';
import { projectsAPI } from '../../lib/api';
import toast from 'react-hot-toast';
import AIRefine from '../../components/AIRefine';

export default function NouveauProjet() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const [formData, setFormData] = useState({
        titre: '', description: '', secteur: '', budget: '', budget_recherche: '',
        localisation: '', technologies: '', site_url: '',
        image_en_avant: '', images: [], videos: []
    });
    
    // On garde les objets File pour la conversion tardive (moins lourd pour le state)
    const [mediaFiles, setMediaFiles] = useState({
        image_en_avant: null,
        images: [],
        videos: []
    });

    const [previews, setPreviews] = useState({
        image_en_avant: null,
        images: [],
        videos: []
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!loading && (!user || user.type !== 'porteur')) {
            toast.error('Seuls les porteurs de projet peuvent créer un projet.');
            router.push('/dashboard');
        }
        
        // Cleanup previews to avoid memory leaks
        return () => {
            if (previews.image_en_avant) URL.revokeObjectURL(previews.image_en_avant);
            previews.images.forEach(url => URL.revokeObjectURL(url));
            previews.videos.forEach(url => URL.revokeObjectURL(url));
        };
    }, [user, loading, router]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = (error) => reject(error);
        });
    };

    const handleFileChange = (e, field) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        const MAX_SIZE = 2 * 1024 * 1024;
        const oversized = files.filter(f => f.size > MAX_SIZE);
        if (oversized.length > 0) {
            toast.error(`Certains fichiers sont trop volumineux (> 2Mo).`);
            return;
        }

        if (field === 'image_en_avant') {
            const file = files[0];
            const url = URL.createObjectURL(file);
            setMediaFiles(prev => ({ ...prev, image_en_avant: file }));
            setPreviews(prev => {
                if (prev.image_en_avant) URL.revokeObjectURL(prev.image_en_avant);
                return { ...prev, image_en_avant: url };
            });
            // On ne met pas encore le Base64 dans formData pour garder le state léger
            setFormData(prev => ({ ...prev, image_en_avant: '' })); 
        } else if (field === 'images') {
            const newUrls = files.map(f => URL.createObjectURL(f));
            setMediaFiles(prev => ({ ...prev, images: [...prev.images, ...files] }));
            setPreviews(prev => ({ ...prev, images: [...prev.images, ...newUrls] }));
        } else if (field === 'videos') {
            const newUrls = files.map(f => URL.createObjectURL(f));
            setMediaFiles(prev => ({ ...prev, videos: [...prev.videos, ...files] }));
            setPreviews(prev => ({ ...prev, videos: [...prev.videos, ...newUrls] }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // Conversion Base64 seulement ICI
            let imageEnAvantBase64 = formData.image_en_avant;
            if (mediaFiles.image_en_avant) {
                imageEnAvantBase64 = await convertToBase64(mediaFiles.image_en_avant);
            }

            const imagesBase64 = await Promise.all([
                ...(Array.isArray(formData.images) ? formData.images.filter(img => !img.startsWith('blob:')) : []),
                ...mediaFiles.images.map(f => convertToBase64(f))
            ]);

            const videosBase64 = await Promise.all([
                ...(Array.isArray(formData.videos) ? formData.videos.filter(v => !v.startsWith('blob:')) : []),
                ...mediaFiles.videos.map(f => convertToBase64(f))
            ]);

            const payload = {
                ...formData,
                image_en_avant: imageEnAvantBase64,
                images: imagesBase64,
                videos: videosBase64
            };

            if (payload.budget) payload.budget = parseInt(payload.budget);
            if (payload.budget_recherche) payload.budget_recherche = parseInt(payload.budget_recherche);

            const res = await projectsAPI.create(payload);
            toast.success('Projet créé avec succès !');
            router.push(`/dashboard/matching?newProjectId=${res.data.id || res.data.slug}`);
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.error || 'Erreur lors de la création du projet.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading || !user || user.type !== 'porteur') return null;

    // Utilisation d'un objet calculé pour l'aperçu (léger car utilise les blob URLs)
    const mockProjet = {
        ...formData,
        image_en_avant: previews.image_en_avant || formData.image_en_avant,
        images: previews.images.length > 0 ? previews.images : formData.images,
        videos: previews.videos.length > 0 ? previews.videos : formData.videos,
        id: 'preview',
        porteur_nom: user.nom,
        porteur_avatar: user.avatar_url,
        date_creation: new Date().toISOString(),
        associations: []
    };

    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50">
            <Head>
                <title>Nouveau Projet | Assobis</title>
            </Head>

            <Header />

            <main className="flex-1 container-app py-12">
                <div className="flex flex-col lg:flex-row gap-10 items-start">
                    {/* Formulaire */}
                    <div className="flex-1 w-full max-w-3xl">
                        <div className="mb-8">
                            <h1 className="text-3xl font-display font-bold text-dark-950">Créer un nouveau projet</h1>
                            <p className="text-dark-500 mt-2">Détaillez votre idée pour attirer les meilleurs associés et investisseurs.</p>
                        </div>

                        <div className="bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-dark-100">
                            <form onSubmit={handleSubmit} className="space-y-6">

                                <div className="input-group">
                                    <div className="flex items-center justify-between">
                                        <label className="label">Titre du projet *</label>
                                        <AIRefine 
                                            value={formData.titre} 
                                            onRefine={(v) => setFormData({...formData, titre: v})} 
                                            context={`Un projet de type ${formData.secteur || 'entrepreneuriat'} nommé ${formData.titre}`}
                                            label="Améliorer le titre"
                                        />
                                    </div>
                                    <input type="text" name="titre" required className="input-field" value={formData.titre} onChange={handleChange} placeholder="Ex: PayEasy, la Fintech révolutionnaire" />
                                </div>

                                <div className="input-group">
                                    <div className="flex items-center justify-between">
                                        <label className="label">Description complète *</label>
                                        <AIRefine 
                                            value={formData.description} 
                                            onRefine={(v) => setFormData({...formData, description: v})} 
                                            context={`Description du projet ${formData.titre} dans le secteur ${formData.secteur}`}
                                            label="Reformuler la description"
                                        />
                                    </div>
                                    <textarea name="description" required rows="6" className="input-field resize-none" value={formData.description} onChange={handleChange} placeholder="Décrivez le problème que vous résolvez, votre solution, votre business model..."></textarea>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="input-group">
                                        <label className="label">Secteur d'activité *</label>
                                        <select name="secteur" required className="input-field bg-white" value={formData.secteur} onChange={handleChange}>
                                            <option value="">Sélectionnez un secteur</option>
                                            <option value="Tech">Tech / Logiciel</option>
                                            <option value="FinTech">FinTech</option>
                                            <option value="HealthTech">HealthTech</option>
                                            <option value="GreenTech">GreenTech</option>
                                            <option value="E-commerce">E-commerce</option>
                                            <option value="Autre">Autre</option>
                                        </select>
                                    </div>

                                    <div className="input-group">
                                        <label className="label">Localisation (Ville / Région)</label>
                                        <input type="text" name="localisation" className="input-field" value={formData.localisation} onChange={handleChange} placeholder="Ex: Bruxelles, Wallonie..." />
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div className="input-group">
                                        <label className="label">Budget actuel estimé (€)</label>
                                        <input type="number" name="budget" min="0" className="input-field" value={formData.budget} onChange={handleChange} placeholder="0" />
                                    </div>

                                    <div className="input-group">
                                        <label className="label">Fonds recherchés (€)</label>
                                        <input type="number" name="budget_recherche" min="0" className="input-field" value={formData.budget_recherche} onChange={handleChange} placeholder="ex: 50000" />
                                    </div>
                                </div>

                                <div className="input-group">
                                    <label className="label">Technologies / Outils utilisés (séparés par des virgules)</label>
                                    <input type="text" name="technologies" className="input-field" value={formData.technologies} onChange={handleChange} placeholder="React, Node.js, IA, Blockchain..." />
                                </div>

                                <div className="input-group">
                                    <label className="label">Site web / MVP (URL)</label>
                                    <input type="url" name="site_url" className="input-field" value={formData.site_url} onChange={handleChange} placeholder="https://mon-projet.be" />
                                </div>

                                <div className="pt-6 border-t border-dark-100">
                                    <h3 className="text-lg font-bold text-dark-900 mb-4">Média & Galerie</h3>

                                    <div className="space-y-6">
                                        {/* Image en avant */}
                                        <div className="input-group">
                                            <label className="label">Image de mise en avant</label>
                                            <div className="flex flex-col md:flex-row gap-4">
                                                <div className="flex-1">
                                                    <input type="url" name="image_en_avant" className="input-field mb-2" value={formData.image_en_avant} onChange={handleChange} placeholder="URL de l'image (ex: Unsplash)" />
                                                    <div className="relative">
                                                        <input type="file" accept="image/*" className="hidden" id="upload-en-avant" onChange={(e) => handleFileChange(e, 'image_en_avant')} />
                                                        <label htmlFor="upload-en-avant" className="btn-secondary w-full cursor-pointer justify-center text-xs h-10">
                                                            Ou uploader un fichier
                                                        </label>
                                                    </div>
                                                </div>
                                                {(formData.image_en_avant || previews.image_en_avant) && (
                                                    <div className="w-32 h-24 rounded-xl overflow-hidden border border-dark-100 bg-dark-50 shrink-0 shadow-sm">
                                                        <img src={formData.image_en_avant || previews.image_en_avant} alt="Preview" className="w-full h-full object-cover" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Galerie Images */}
                                        <div className="input-group">
                                            <label className="label">Autres images (Galerie)</label>
                                            <textarea 
                                                name="images" 
                                                className="input-field h-20 pt-2 mb-2" 
                                                value={Array.isArray(formData.images) ? formData.images.join(', ') : formData.images} 
                                                onChange={(e) => setFormData({...formData, images: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})} 
                                                placeholder="URLs séparées par des virgules..." 
                                            />
                                            <input type="file" multiple accept="image/*" className="hidden" id="upload-images" onChange={(e) => handleFileChange(e, 'images')} />
                                            <label htmlFor="upload-images" className="btn-secondary w-full cursor-pointer justify-center text-xs h-10">
                                                Ajouter des fichiers à la galerie
                                            </label>

                                            {/* Previews Galerie */}
                                            {((Array.isArray(formData.images) && formData.images.length > 0) || previews.images.length > 0) && (
                                                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-4">
                                                    {(Array.isArray(formData.images) ? formData.images : previews.images).map((img, i) => (
                                                        <div key={i} className="aspect-square rounded-lg border border-dark-100 overflow-hidden bg-dark-50 shadow-xs">
                                                            <img src={img} alt="Preview" className="w-full h-full object-cover" />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {/* Vidéos */}
                                        <div className="input-group">
                                            <label className="label">Vidéos (YouTube ou fichiers)</label>
                                            <textarea 
                                                name="videos" 
                                                className="input-field h-20 pt-2 mb-2" 
                                                value={Array.isArray(formData.videos) ? formData.videos.join(', ') : formData.videos} 
                                                onChange={(e) => setFormData({...formData, videos: e.target.value.split(',').map(s => s.trim()).filter(Boolean)})} 
                                                placeholder="URLs YouTube ou MP4 séparées par des virgules..." 
                                            />
                                            <input type="file" multiple accept="video/*" className="hidden" id="upload-videos" onChange={(e) => handleFileChange(e, 'videos')} />
                                            <label htmlFor="upload-videos" className="btn-secondary w-full cursor-pointer justify-center text-xs h-10">
                                                Uploader des fichiers vidéo
                                            </label>

                                            {/* Previews Vidéos */}
                                            {((Array.isArray(formData.videos) && formData.videos.length > 0) || previews.videos.length > 0) && (
                                                <div className="space-y-2 mt-4">
                                                    {(Array.isArray(formData.videos) ? formData.videos : previews.videos).map((video, i) => (
                                                        <div key={i} className="flex items-center gap-3 p-3 bg-dark-50 rounded-xl border border-dark-100 overflow-hidden">
                                                            <div className="w-10 h-10 bg-dark-200 rounded-lg flex items-center justify-center shrink-0">
                                                                🎥
                                                            </div>
                                                            <span className="text-xs text-dark-600 truncate flex-1">{video.startsWith('data:') ? 'Fichier vidéo local' : video}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-dark-100 flex justify-end gap-4">
                                    <button type="button" onClick={() => router.push('/dashboard')} className="btn-secondary">
                                        Annuler
                                    </button>
                                    <button type="submit" disabled={isSubmitting} className="btn-primary">
                                        {isSubmitting ? 'Création en cours...' : 'Publier le projet'}
                                    </button>
                                </div>

                            </form>
                        </div>
                    </div>

                    {/* Live Preview Sticky */}
                    <div className="lg:w-96">
                        <div className="sticky top-24 space-y-6">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-sm font-bold text-dark-400 uppercase tracking-widest">Aperçu en direct</h3>
                                <span className="flex items-center gap-1.5 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> Mode Live
                                </span>
                            </div>

                            <div className="space-y-8">
                                <div>
                                    <p className="text-xs text-dark-400 mb-3 font-medium">Vue carte (recherche) :</p>
                                    <div className="w-full max-w-sm mx-auto">
                                        <CardProjet projet={mockProjet} />
                                    </div>
                                </div>

                                <div className="border-t border-dark-100 pt-6">
                                    <p className="text-xs text-dark-400 mb-3 font-medium">Miniature détail :</p>
                                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-dark-100">
                                        <div className="aspect-video rounded-xl bg-dark-50 mb-3 overflow-hidden">
                                            {(mockProjet.image_en_avant || (mockProjet.images && mockProjet.images[0])) ? (
                                                <img src={mockProjet.image_en_avant || mockProjet.images[0]} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-dark-200">Photo</div>
                                            )}
                                        </div>
                                        <h4 className="font-bold text-dark-900 line-clamp-1">{mockProjet.titre || 'Titre du projet'}</h4>
                                        <div className="flex items-center gap-2 mt-2">
                                            <div className="w-6 h-6 rounded-full bg-primary-100 shrink-0">
                                                {user.avatar_url && <img src={user.avatar_url} className="w-full h-full rounded-full object-cover" />}
                                            </div>
                                            <span className="text-[10px] text-dark-500 font-medium">Par {user.nom}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
