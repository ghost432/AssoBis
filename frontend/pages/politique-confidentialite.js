import Head from 'next/head';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';

export default function PolitiqueConfidentialite() {
    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50 dark:bg-dark-950">
            <Head>
                <title>Politique de confidentialité | Assobis</title>
                <meta name="description" content="Politique de confidentialité de la plateforme Assobis - Dreambis SRL" />
            </Head>

            <Header />

            <main className="flex-1 container-app py-16 md:py-24">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-4xl mx-auto bg-white dark:bg-dark-900 rounded-[2.5rem] p-8 md:p-16 shadow-xl border border-dark-100 dark:border-dark-800"
                >
                    <h1 className="text-4xl md:text-5xl font-display font-bold text-dark-950 dark:text-white mb-8">
                        Politique de confidentialité – Assobis
                    </h1>

                    <div className="prose prose-lg dark:prose-invert max-w-none space-y-8 text-dark-700 dark:text-dark-300 leading-relaxed">
                        
                        <p>
                            La présente politique de confidentialité explique comment la plateforme Assobis collecte, utilise et protège les données personnelles des utilisateurs du site <strong>assobis.be</strong>.
                        </p>
                        <p>
                            Assobis accorde une grande importance à la protection de la vie privée et traite les données conformément aux réglementations en vigueur, notamment le Règlement (UE) 2016/679 (RGPD) et la législation belge applicable.
                        </p>
                        <p className="italic">
                            Cette politique peut être modifiée à tout moment afin de tenir compte des évolutions légales ou techniques. Les utilisateurs sont invités à la consulter régulièrement.
                        </p>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">1 – Définitions</h2>
                            <div className="space-y-4">
                                <p><strong>Donnée personnelle :</strong> Toute information permettant d’identifier directement ou indirectement une personne (nom, e-mail, téléphone, etc.).</p>
                                <p><strong>Traitement de données :</strong> Toute opération réalisée sur des données personnelles (collecte, stockage, consultation, modification ou suppression).</p>
                                <p><strong>Cookies :</strong> Fichiers permettant d’enregistrer des informations liées à la navigation sur un site internet.</p>
                            </div>
                        </section>

                        <section className="p-6 border-l-4 border-primary-500 bg-primary-50/30 dark:bg-primary-900/10 rounded-r-2xl">
                            <h2 className="text-xl font-bold text-dark-900 dark:text-white mb-3 uppercase tracking-wider">2 – Responsable du traitement</h2>
                            <p className="font-medium text-dark-900 dark:text-white">
                                Les données collectées sur la plateforme sont traitées par :<br />
                                <strong>Dreambis SRL</strong><br />
                                Rue d’Havré 9<br />
                                7000 Mons – Belgique<br />
                                BCE : 0798.656.725<br />
                                Site : <a href="https://assobis.be" className="text-primary-600 hover:underline">https://assobis.be</a><br />
                                Contact : support@assobis.be
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">3 – Données collectées</h2>
                            <p>La consultation du site est possible sans fournir de données personnelles.</p>
                            <p>Certaines données peuvent toutefois être collectées lorsque l’utilisateur :</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>crée un compte</li>
                                <li>remplit un formulaire</li>
                                <li>s’inscrit à une newsletter</li>
                                <li>utilise les services de la plateforme</li>
                            </ul>
                            <p className="mt-4 font-bold">Les données collectées peuvent inclure :</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>nom et prénom</li>
                                <li>adresse e-mail</li>
                                <li>numéro de téléphone</li>
                                <li>informations de profil</li>
                                <li>données de navigation</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">4 – Finalités du traitement</h2>
                            <p>Les données sont utilisées pour :</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>gérer les comptes utilisateurs et fournir les services</li>
                                <li>répondre aux demandes des utilisateurs</li>
                                <li>améliorer le fonctionnement du site</li>
                                <li>assurer la sécurité de la plateforme</li>
                                <li>envoyer des informations ou newsletters (avec consentement)</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">5 – Destinataires des données</h2>
                            <p>Les données sont destinées uniquement à <strong>Assobis / Dreambis SRL</strong>.</p>
                            <p>Elles peuvent être transmises à des prestataires techniques (hébergement, maintenance, outils analytiques) uniquement lorsque cela est nécessaire au fonctionnement du service.</p>
                            <p className="font-bold text-primary-600">Les données ne sont jamais vendues ni louées à des tiers.</p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">6 – Durée de conservation</h2>
                            <p>Les données sont conservées uniquement pendant la durée nécessaire à leur utilisation :</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li><strong>données de compte :</strong> pendant la durée d’utilisation du compte</li>
                                <li>certaines données peuvent être conservées plus longtemps si la loi l’exige</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">7 – Droits des utilisateurs</h2>
                            <p>Conformément au RGPD, chaque utilisateur dispose des droits suivants :</p>
                            <ul className="list-disc pl-5 space-y-2 grid grid-cols-1 md:grid-cols-2">
                                <li>droit d’accès aux données</li>
                                <li>droit de rectification</li>
                                <li>droit d’effacement</li>
                                <li>droit de limitation du traitement</li>
                                <li>droit d’opposition</li>
                                <li>droit à la portabilité des données</li>
                            </ul>
                            <p className="mt-6 p-4 bg-dark-50 dark:bg-dark-950 rounded-xl border border-dark-100 dark:border-dark-800">
                                <strong>Les demandes peuvent être envoyées à :</strong> <a href="mailto:support@assobis.be" className="text-primary-600 font-bold hover:underline">support@assobis.be</a>
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">8 – Sécurité des données</h2>
                            <p>
                                Assobis met en place des mesures techniques et organisationnelles pour protéger les données contre l’accès non autorisé, la perte ou l’utilisation abusive.
                            </p>
                            <p className="italic">Toutefois, aucun système sur Internet ne peut garantir une sécurité absolue.</p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">9 – Réclamation</h2>
                            <p>
                                En cas de problème concernant le traitement des données, l’utilisateur peut introduire une plainte auprès de l’autorité compétente :
                            </p>
                            <p className="font-bold">
                                Autorité de protection des données (APD)<br />
                                <a href="https://www.autoriteprotectiondonnees.be" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">https://www.autoriteprotectiondonnees.be</a>
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">10 – Cookies</h2>
                            <p>Le site assobis.be peut utiliser des cookies afin d’améliorer l’expérience utilisateur et analyser la fréquentation du site.</p>
                            <div className="space-y-4 py-4">
                                <p className="font-bold">Types de cookies utilisés :</p>
                                <ul className="list-disc pl-5 space-y-2">
                                    <li><strong>Cookies essentiels :</strong> nécessaires au fonctionnement du site</li>
                                    <li><strong>Cookies analytiques :</strong> permettent d’analyser l’utilisation du site (ex. Google Analytics)</li>
                                    <li><strong>Cookies de réseaux sociaux :</strong> liés aux boutons de partage</li>
                                </ul>
                            </div>
                            <p>Lors de la première visite, un bandeau permet d’accepter ou refuser certains cookies.</p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">11 – Gestion des cookies</h2>
                            <p>Les utilisateurs peuvent gérer les cookies via les paramètres de leur navigateur :</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>accepter ou refuser les cookies</li>
                                <li>supprimer les cookies existants</li>
                                <li>bloquer les cookies</li>
                            </ul>
                            <p className="mt-4 italic">Le refus de certains cookies peut limiter certaines fonctionnalités du site.</p>
                        </section>

                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}
