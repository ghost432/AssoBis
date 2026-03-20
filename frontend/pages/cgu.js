import Head from 'next/head';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';

export default function CGU() {
    return (
        <div className="min-h-screen flex flex-col pt-20 bg-dark-50 dark:bg-dark-950">
            <Head>
                <title>Conditions générales d’utilisation | Assobis</title>
                <meta name="description" content="Conditions générales d'utilisation de la plateforme Assobis - Dreambis SRL" />
            </Head>

            <Header />

            <main className="flex-1 container-app py-16 md:py-24">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-4xl mx-auto bg-white dark:bg-dark-900 rounded-[2.5rem] p-8 md:p-16 shadow-xl border border-dark-100 dark:border-dark-800"
                >
                    <h1 className="text-4xl md:text-5xl font-display font-bold text-dark-950 dark:text-white mb-8">
                        Conditions générales d’utilisation – Assobis
                    </h1>

                    <div className="prose prose-lg dark:prose-invert max-w-none space-y-8 text-dark-700 dark:text-dark-300 leading-relaxed">
                        
                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 1 – Objet de la plateforme</h2>
                            <p>
                                La plateforme Assobis a pour objectif de faciliter la mise en relation entre porteurs de projets, organisations ou entrepreneurs et personnes souhaitant collaborer, participer ou s’associer à ces projets.
                            </p>
                            <p>
                                Le site permet aux utilisateurs de publier des projets, de consulter des annonces et d’entrer en contact afin d’envisager une collaboration.
                            </p>
                            <p>
                                La plateforme peut modifier à tout moment ses fonctionnalités, son contenu ou son organisation afin d’améliorer ses services ou de les adapter à l’évolution de son activité.
                            </p>
                            <p>
                                Les présentes conditions générales définissent les règles d’accès et d’utilisation de la plateforme Assobis.
                            </p>
                            <p>
                                En utilisant la plateforme ou en créant un compte, l’utilisateur reconnaît avoir pris connaissance des présentes conditions et les accepter.
                            </p>
                            
                            <div className="bg-dark-50 dark:bg-dark-950 p-6 rounded-2xl mt-6 border border-dark-100 dark:border-dark-800">
                                <h3 className="font-bold text-dark-900 dark:text-white mb-3">Les termes utilisés dans ce document :</h3>
                                <ul className="list-disc pl-5 space-y-2">
                                    <li><strong>Utilisateur :</strong> toute personne visitant la plateforme.</li>
                                    <li><strong>Membre :</strong> utilisateur disposant d’un compte.</li>
                                    <li><strong>Plateforme :</strong> le site et les services proposés par Assobis.</li>
                                </ul>
                            </div>
                        </section>

                        <section className="p-6 border-l-4 border-primary-500 bg-primary-50/30 dark:bg-primary-900/10 rounded-r-2xl">
                            <h2 className="text-xl font-bold text-dark-900 dark:text-white mb-3 uppercase tracking-wider">Éditeur de la plateforme</h2>
                            <p className="font-medium text-dark-900 dark:text-white">
                                La plateforme Assobis est exploitée par :<br />
                                <strong>Dreambis SRL</strong><br />
                                Rue d’Havré 9<br />
                                7000 Mons – Belgique<br />
                                BCE : 0798.656.725<br />
                                Contact : support@assobis.be
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 2 – Fonctionnement des services</h2>
                            
                            <h3 className="text-xl font-bold text-dark-900 dark:text-white mt-6 mb-3">2.1 Utilisateurs souhaitant rejoindre un projet</h3>
                            <p>
                                Toute personne majeure ou toute organisation légalement habilitée peut consulter les projets publiés sur la plateforme.
                            </p>
                            <p>
                                Pour pouvoir contacter un porteur de projet ou accéder à certaines fonctionnalités, l’utilisateur doit créer un compte en fournissant les informations demandées lors de l’inscription.
                            </p>
                            <p>
                                La plateforme peut vérifier les informations transmises et se réserve le droit d’accepter ou de refuser une inscription.
                            </p>
                            
                            <div className="space-y-4 py-4">
                                <p className="font-bold">Chaque utilisateur est responsable :</p>
                                <ul className="list-disc pl-5 space-y-2">
                                    <li>de la protection de ses identifiants de connexion</li>
                                    <li>de l’usage effectué via son compte</li>
                                    <li>de l’exactitude des informations qu’il fournit</li>
                                </ul>
                            </div>

                            <div className="space-y-4 py-4">
                                <p className="font-bold">Les utilisateurs s’engagent à utiliser la plateforme de manière conforme à son objectif, notamment :</p>
                                <ul className="list-disc pl-5 space-y-2">
                                    <li>rechercher des opportunités de collaboration ou d’association</li>
                                    <li>ne pas utiliser la plateforme pour vendre des services ou réaliser de la prospection commerciale</li>
                                    <li>fournir des informations authentiques et ne pas usurper l’identité d’un tiers</li>
                                    <li>respecter la confidentialité des échanges réalisés avec les autres utilisateurs</li>
                                </ul>
                            </div>

                            <p className="italic text-red-600 dark:text-red-400 font-medium">
                                Toute utilisation abusive ou contraire à ces règles pourra entraîner la suspension ou la suppression du compte concerné.
                            </p>
                            <p>
                                Les informations diffusées dans les annonces relèvent de la responsabilité de leurs auteurs. Les utilisateurs doivent donc effectuer leurs propres vérifications avant toute collaboration.
                            </p>

                            <h3 className="text-xl font-bold text-dark-900 dark:text-white mt-10 mb-3">2.2 Publication de projets</h3>
                            <p>
                                Les personnes ou organisations souhaitant publier un projet doivent créer un compte sur la plateforme.
                            </p>
                            <div className="space-y-4 py-4">
                                <p className="font-bold">En publiant une annonce, le porteur de projet déclare que :</p>
                                <ul className="list-disc pl-5 space-y-2">
                                    <li>le projet proposé est réel et conforme à la législation applicable</li>
                                    <li>les informations fournies sont sincères et à jour</li>
                                    <li>l’annonce est publiée dans le seul but de trouver des partenaires, collaborateurs ou associés</li>
                                </ul>
                            </div>
                            <p>
                                La plateforme peut effectuer une vérification des annonces et refuser ou retirer tout contenu qui ne respecte pas ces principes.
                            </p>
                            <p>
                                Le porteur de projet reste libre de modifier ou de supprimer son annonce à tout moment via son espace personnel.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 3 – Conditions financières</h2>
                            <p>
                                L’accès à certaines fonctionnalités de la plateforme peut être gratuit, tandis que d’autres peuvent être proposés sous forme de services payants ou d’abonnements.
                            </p>
                            <p>
                                Les conditions tarifaires applicables sont indiquées sur la plateforme avant toute souscription.
                            </p>
                            <p>
                                Lorsqu’un utilisateur choisit une offre payante, l’accès aux fonctionnalités correspondantes est activé dès validation du paiement.
                            </p>
                            <p>
                                Dans le cas d’un abonnement, celui-ci peut être renouvelé automatiquement selon les modalités précisées lors de la souscription. L’utilisateur peut y mettre fin conformément aux conditions prévues sur la plateforme.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 4 – Disponibilité du site</h2>
                            <p>
                                La plateforme est accessible en ligne en permanence, sous réserve d’interruptions liées à la maintenance technique, aux mises à jour ou à des incidents indépendants de la volonté de l’exploitant.
                            </p>
                            <p>
                                Assobis met en œuvre des moyens raisonnables pour assurer la stabilité et la sécurité du service, sans pouvoir garantir une disponibilité continue.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 5 – Propriété intellectuelle</h2>
                            <p>
                                L’ensemble des éléments composant la plateforme Assobis (structure du site, textes, images, logos, design, fonctionnalités et contenus) est protégé par les règles relatives à la propriété intellectuelle.
                            </p>
                            <p className="font-bold">
                                Toute reproduction, adaptation, diffusion ou exploitation de ces éléments sans autorisation préalable de Dreambis SRL est interdite.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 6 – Absence de garantie</h2>
                            <p>La plateforme met à disposition ses services sans garantir notamment :</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>un fonctionnement continu ou exempt d’erreurs</li>
                                <li>l’absence totale de bugs ou d’incidents techniques</li>
                                <li>la compatibilité avec tous les équipements informatiques</li>
                                <li>la fiabilité ou l’exactitude des informations publiées par les utilisateurs</li>
                            </ul>
                            <p className="mt-4 italic">Les services sont fournis dans la limite des moyens techniques disponibles.</p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 7 – Responsabilité</h2>
                            <p>
                                Assobis intervient uniquement comme intermédiaire technique facilitant les mises en relation entre utilisateurs.
                            </p>
                            <div className="space-y-4 py-4">
                                <p className="font-bold">La plateforme ne participe pas aux accords conclus entre les utilisateurs et ne peut être tenue responsable :</p>
                                <ul className="list-disc pl-5 space-y-2">
                                    <li>des relations établies entre les membres</li>
                                    <li>des informations publiées par les utilisateurs</li>
                                    <li>des conséquences liées aux collaborations ou partenariats conclus via la plateforme</li>
                                </ul>
                            </div>
                            <p>
                                Il appartient aux utilisateurs de vérifier les informations reçues et de prendre les précautions nécessaires avant toute collaboration.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 8 – Données personnelles et cookies</h2>
                            <p>
                                Les informations personnelles collectées lors de l’utilisation de la plateforme sont traitées conformément à la réglementation applicable en matière de protection des données, notamment le Règlement Général sur la Protection des Données (RGPD).
                            </p>
                            <div className="space-y-4 py-4">
                                <p className="font-bold">Les utilisateurs disposent notamment des droits suivants :</p>
                                <ul className="list-disc pl-5 space-y-2">
                                    <li>accès à leurs données</li>
                                    <li>rectification</li>
                                    <li>suppression</li>
                                    <li>limitation du traitement</li>
                                </ul>
                            </div>
                            <p>
                                La plateforme peut également utiliser des cookies afin d’améliorer l’expérience de navigation et d’analyser l’utilisation du site. Les préférences relatives aux cookies peuvent être gérées via les paramètres du navigateur.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 9 – Validité des dispositions</h2>
                            <p>
                                Si une disposition des présentes conditions devait être déclarée invalide ou inapplicable, cela n’affecterait pas la validité des autres dispositions qui resteraient en vigueur.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 10 – Droit applicable et règlement des litiges</h2>
                            <p>
                                Les présentes conditions générales sont soumises au droit belge.
                            </p>
                            <p>
                                En cas de litige et après tentative de résolution amiable, les tribunaux compétents seront ceux du ressort de Mons (Belgique).
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-display font-bold text-dark-900 dark:text-white mb-4">Article 11 – Acceptation des conditions</h2>
                            <p>
                                Toute utilisation de la plateforme Assobis implique l’acceptation des présentes conditions générales.
                            </p>
                            <p>
                                Celles-ci peuvent être modifiées à tout moment afin de tenir compte de l’évolution des services ou de la réglementation.
                            </p>
                        </section>

                    </div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}
