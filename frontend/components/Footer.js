import Link from 'next/link';
import { FiLinkedin, FiMail, FiMapPin, FiFacebook, FiInstagram, FiYoutube } from 'react-icons/fi';
import { FaTiktok } from 'react-icons/fa';

const footerLinks = {
    plateforme: [
        { href: '/projets', label: 'Projets' },
        { href: '/talents', label: 'Talents & Associés' },
        { href: '/ia-matching', label: 'IA Matching' },
        { href: '/fonctionnalites', label: 'Fonctionnalités' },
        { href: '/accompagnement', label: 'Accompagnement' },
    ],
    aide: [
        { href: '/a-propos', label: 'À propos' },
        { href: '/faq', label: 'FAQ / Aide' },
        { href: '/presse', label: 'Presse' },
        { href: '/contact', label: 'Contact' },
    ],
    legal: [
        { href: '/mentions-legales', label: 'Mentions légales' },
        { href: '/cgu', label: 'Conditions générales d’utilisation' },
        { href: '/politique-confidentialite', label: 'Politique de confidentialité' },
    ],
};

export default function Footer() {
    return (
        <footer className="bg-dark-900 text-dark-300">
            <div className="container-app py-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <Link href="/" className="inline-block mb-4 group">
                            <img
                                src="/logo-white.png"
                                alt="Assobis"
                                className="h-20 w-auto object-contain group-hover:scale-105 transition-transform"
                            />
                        </Link>
                        <p className="text-sm leading-relaxed mb-4">
                            La plateforme belge de mise en relation entre porteurs de projets et talents / associés.
                        </p>
                        <div className="flex items-center gap-1.5 text-sm text-dark-400">
                            <FiMapPin size={13} />
                            <span>Belgique 🇧🇪</span>
                        </div>
                        <div className="flex flex-wrap gap-3 mt-5">
                            <a href="https://www.facebook.com/assobis.be" target="_blank" rel="noopener noreferrer"
                                className="w-9 h-9 rounded-lg bg-dark-800 flex items-center justify-center hover:bg-primary-600 transition-colors"
                                title="Facebook">
                                <FiFacebook size={15} />
                            </a>
                            <a href="https://tiktok.com/@assobis.be" target="_blank" rel="noopener noreferrer"
                                className="w-9 h-9 rounded-lg bg-dark-800 flex items-center justify-center hover:bg-primary-600 transition-colors"
                                title="TikTok">
                                <FaTiktok size={15} />
                            </a>
                            <a href="https://instagram.com/assobis.be" target="_blank" rel="noopener noreferrer"
                                className="w-9 h-9 rounded-lg bg-dark-800 flex items-center justify-center hover:bg-primary-600 transition-colors"
                                title="Instagram">
                                <FiInstagram size={15} />
                            </a>
                            <a href="https://www.linkedin.com/company/assobis" target="_blank" rel="noopener noreferrer"
                                className="w-9 h-9 rounded-lg bg-dark-800 flex items-center justify-center hover:bg-primary-600 transition-colors"
                                title="LinkedIn">
                                <FiLinkedin size={15} />
                            </a>
                            <a href="https://www.youtube.com/channel/UCf8rmO2HAxAHjonFabPNBOQ" target="_blank" rel="noopener noreferrer"
                                className="w-9 h-9 rounded-lg bg-dark-800 flex items-center justify-center hover:bg-primary-600 transition-colors"
                                title="YouTube">
                                <FiYoutube size={15} />
                            </a>
                            <a href="mailto:support@assobis.be"
                                className="w-9 h-9 rounded-lg bg-dark-800 flex items-center justify-center hover:bg-primary-600 transition-colors"
                                title="Email">
                                <FiMail size={15} />
                            </a>
                        </div>
                    </div>

                    {/* Liens */}
                    {[
                        { title: 'Plateforme', links: footerLinks.plateforme },
                        { title: 'Aide & Infos', links: footerLinks.aide },
                        { title: 'Légal', links: footerLinks.legal },
                    ].map(({ title, links }) => (
                        <div key={title} className="lg:pt-5">
                            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">{title}</h4>
                            <ul className="flex flex-col gap-2.5">
                                {links.map(link => (
                                    <li key={link.href}>
                                        <Link href={link.href}
                                            className="text-sm text-dark-400 hover:text-white transition-colors">
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="border-t border-dark-800 mt-12 pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
                    <p className="text-xs text-dark-500">© {new Date().getFullYear()} Assobis · Tous droits réservés</p>
                    <p className="text-xs text-dark-500">Conçu avec ❤️ Par Dreambis SRL BCE : 0798.656.725</p>
                </div>
            </div>
        </footer>
    );
}
