import { useState, useEffect } from 'react';
import Head from 'next/head';
import DashboardLayout from '../../components/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';
import { FiDownload, FiFileText, FiCalendar, FiClock, FiCheckCircle } from 'react-icons/fi';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Proforma() {
    const { user, loading: authLoading } = useAuth();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchHistory();
        }
    }, [user]);

    const fetchHistory = async () => {
        try {
            const res = await api.get('/api/pricing/history');
            setInvoices(res.data);
        } catch (err) {
            console.error('Erreur history:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async (invoiceId) => {
        try {
            const response = await api.get(`/api/pricing/invoice/${invoiceId}/pdf`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `facture-${invoiceId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Erreur téléchargement:', err);
            toast.error("Fin de session ou erreur lors du téléchargement.");
        }
    };

    if (authLoading) return null;

    return (
        <DashboardLayout activeTab="proforma">
            <Head><title>Mes Factures | Assobis</title></Head>

            <div className="max-w-5xl mx-auto">
                <header className="mb-12">
                    <h1 className="text-3xl font-display font-bold text-dark-900 mb-2">Historique des Factures 📄</h1>
                    <p className="text-dark-500">Consultez et téléchargez vos justificatifs de paiement.</p>
                </header>

                <div className="bg-white rounded-[2rem] border border-dark-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-dark-50/50 border-bottom border-dark-100">
                                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-dark-400">Référence</th>
                                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-dark-400">Plan</th>
                                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-dark-400">Date</th>
                                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-dark-400">Montant</th>
                                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-dark-400">Statut</th>
                                    <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-widest text-dark-400 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dark-50">
                                {loading ? (
                                    [1, 2, 3].map(i => (
                                        <tr key={i} className="animate-pulse">
                                            <td colSpan="6" className="px-8 py-6"><div className="h-4 bg-dark-50 rounded w-full"></div></td>
                                        </tr>
                                    ))
                                ) : invoices.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-8 py-20 text-center">
                                            <FiFileText size={48} className="mx-auto mb-4 text-dark-200" />
                                            <p className="text-dark-500 font-medium">Aucune facture disponible pour le moment.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    invoices.map((invoice) => (
                                        <tr key={invoice.id} className="hover:bg-dark-50/30 transition-colors">
                                            <td className="px-8 py-6">
                                                <span className="font-mono font-bold text-dark-700">{invoice.invoice_number}</span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-2">
                                                    <FiCheckCircle className="text-primary-500" />
                                                    <span className="font-bold text-dark-900">{invoice.plan_name}</span>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-dark-500">
                                                {format(new Date(invoice.paid_at || invoice.created_at), 'dd/MM/yyyy', { locale: fr })}
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className="font-bold text-dark-900">{parseFloat(invoice.amount).toFixed(2)} €</span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <span className="px-3 py-1 bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-wider rounded-full">
                                                    Payé
                                                </span>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <button 
                                                    onClick={() => handleDownload(invoice.id)}
                                                    className="inline-flex items-center gap-2 py-2 px-4 bg-primary-600 text-white rounded-xl font-bold text-xs hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/20"
                                                >
                                                    <FiDownload size={14} /> PDF
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                
                <div className="mt-8 flex items-center gap-4 p-6 bg-blue-50 rounded-2xl border border-blue-100 text-blue-800">
                    <FiClock className="shrink-0" size={20} />
                    <p className="text-sm italic font-medium">
                        Besoin d'une facture spécifique ou d'un devis particulier ? Contactez notre support comptable à support@assobis.be
                    </p>
                </div>
            </div>
        </DashboardLayout>
    );
}
