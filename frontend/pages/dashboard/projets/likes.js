import { useState, useEffect } from 'react';
import Head from 'next/head';
import { FiHeart, FiBriefcase } from 'react-icons/fi';
import DashboardLayout from '../../../components/DashboardLayout';
import CardProjet from '../../../components/CardProjet';
import Pagination from '../../../components/Pagination';
import api from '../../../lib/api';
import { useAuth } from '../../../context/AuthContext';

export default function ProjetsLikes() {
    const { user } = useAuth();
    const [projets, setProjets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ page: 1, pages: 1 });

    const fetchLikes = async (page = 1) => {
        if (!user) return;
        setLoading(true);
        try {
            const res = await api.get(`/api/projects/likes/me?page=${page}`);
            setProjets(res.data.projects || []);
            setPagination({
                page: res.data.page || 1,
                pages: res.data.pages || 1
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    useEffect(() => {
        fetchLikes();
    }, [user]);

    return (
        <DashboardLayout activeTab="mes-likes">
            <Head><title>Mes Coups de Coeur | Assobis</title></Head>

            <div className="mb-10">
                <div className="flex items-center gap-3 mb-2 text-pink-600 font-bold uppercase tracking-widest text-xs">
                    <FiHeart className="fill-current" /> Vos favoris
                </div>
                <h1 className="text-3xl font-bold text-dark-900">Mes Projets Likés</h1>
                <p className="text-dark-500 mt-1">Retrouvez ici tous les projets qui ont retenu votre attention.</p>
            </div>

            {loading ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="card h-[400px] animate-pulse bg-white border-none" />
                    ))}
                </div>
            ) : projets.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projets.map(p => (
                        <CardProjet key={p.id} projet={p} />
                    ))}
                </div>
            ) : (
                <div className="card p-12 text-center bg-white border-none shadow-sm">
                    <div className="w-20 h-20 bg-dark-50 rounded-full flex items-center justify-center mx-auto mb-6 text-dark-300">
                        <FiHeart size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-dark-900 mb-2">Vous n'avez pas encore de favoris</h3>
                    <p className="text-dark-500 max-w-md mx-auto mb-8">
                        Parcourez les projets sur la plateforme et cliquez sur le coeur pour les enregistrer ici.
                    </p>
                    <a href="/explorer" className="btn-primary">
                        Explorer les projets
                    </a>
                </div>
            )}

            <Pagination 
                currentPage={pagination.page} 
                totalPages={pagination.pages} 
                onPageChange={(page) => fetchLikes(page)} 
            />
        </DashboardLayout>
    );
}
