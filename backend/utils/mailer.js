const nodemailer = require('nodemailer');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === 'true', // true pour 465, false pour les autres
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Envoie un code OTP par email
 * @param {string} to - Destinataire
 * @param {string} code - Code OTP à 6 chiffres
 * @param {string} name - Nom de l'utilisateur
 */
const sendOtpEmail = async (to, code, name) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to: to,
    subject: `Votre code de vérification Assobis : ${code}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5; text-align: center;">Vérification de votre compte Assobis</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Merci de vous être inscrit sur Assobis. Pour finaliser la vérification de votre compte, veuillez utiliser le code de sécurité suivant :</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #111; background: #f3f4f6; padding: 10px 20px; border-radius: 5px;">${code}</span>
        </div>
        <p>Ce code est valable pendant 15 minutes. Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #666; text-align: center;">
          &copy; 2026 Assobis. Propulsons ensemble l'économie belge.
        </p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email envoyé: ' + info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Erreur lors de l\'envoi de l\'email:', error);
    throw error;
  }
};

/**
 * Envoie les emails suite à un remplissage du formulaire de contact
 * @param {object} data - Données du formulaire
 */
const sendContactEmails = async (data) => {
  const { nom, prenom, email, telephone, sujet, sujet_precision, message, date_rdv, heure_rdv } = data;
  const displaySujet = sujet === 'autre' ? `Autre (${sujet_precision})` : sujet;
  const isAccompagnement = sujet.toLowerCase().includes('accompagnement') || sujet.toLowerCase().includes('gestionpro');

  // 1. Email de confirmation pour l'Utilisateur
  const userMailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to: email,
    subject: isAccompagnement ? "Confirmation de votre demande d'accompagnement - Assobis" : "Nous avons bien reçu votre message - Assobis",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5;">${isAccompagnement ? 'Demande d\'accompagnement bien reçue !' : 'Merci de nous avoir contactés !'}</h2>
        <p>Bonjour ${prenom},</p>
        <p>Nous avons bien reçu votre message concernant : <strong>${displaySujet}</strong>.</p>
        
        ${isAccompagnement && date_rdv ? `
        <div style="background: #eef2ff; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4f46e5;">
          <p style="margin: 0; font-weight: bold; color: #374151;">Détails de votre rendez-vous souhaité :</p>
          <p style="margin-top: 5px; color: #4f46e5; font-size: 18px; font-weight: bold;">📅 ${new Date(date_rdv).toLocaleDateString('fr-FR')} ${heure_rdv ? `à 🕒 ${heure_rdv}` : ''}</p>
          <p style="margin-top: 5px; font-size: 14px; color: #6b7280;">Un expert de GestionPro vous recontactera pour confirmer ce créneau.</p>
        </div>
        ` : ''}

        <p>Notre équipe va l'étudier avec attention et vous recontactera dans les plus brefs délais.</p>
        <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; font-weight: bold; color: #374151;">Rappel de votre message :</p>
          <p style="margin-top: 10px; color: #6b7280; font-style: italic;">"${message}"</p>
        </div>
        <p>À très bientôt sur Assobis,</p>
        <p><strong>L'équipe Assobis</strong></p>
      </div>
    `,
  };

  // 2. Email de notification pour l'Admin
  const adminMailOptions = {
    from: `"Système Assobis" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
    subject: `[${isAccompagnement ? 'ACCOMPAGNEMENT' : 'CONTACT'}] : ${displaySujet}`,
    html: `
      <div style="font-family: sans-serif; border: 1px solid ${isAccompagnement ? '#4f46e5' : '#eb6f6f'}; padding: 20px; border-radius: 10px;">
        <h2 style="color: ${isAccompagnement ? '#4f46e5' : '#cf3a3a'};">${isAccompagnement ? 'Nouvelle demande d\'accompagnement GestionPro' : 'Nouveau message de contact reçu'}</h2>
        <p><strong>De :</strong> ${prenom} ${nom} (${email})</p>
        <p><strong>Téléphone :</strong> ${telephone || 'Non renseigné'}</p>
        <p><strong>Sujet :</strong> ${displaySujet}</p>
        
        ${isAccompagnement && date_rdv ? `
        <div style="background: #f5f3ff; padding: 15px; border-radius: 8px; margin: 15px 0; border: 1px dashed #4f46e5;">
           <p style="margin: 0; font-weight: bold; color: #4f46e5;">RENDEZ-VOUS SOUHAITÉ :</p>
           <p style="font-size: 18px; font-bold; margin: 5px 0;">📅 ${new Date(date_rdv).toLocaleDateString('fr-FR')} ${heure_rdv ? `à 🕒 ${heure_rdv}` : ''}</p>
        </div>
        ` : ''}

        <p><strong>Message :</strong></p>
        <div style="background: ${isAccompagnement ? '#f8fafc' : '#fff5f5'}; padding: 15px; border-left: 4px solid ${isAccompagnement ? '#4f46e5' : '#cf3a3a'};">
          ${message}
        </div>
        <p style="margin-top: 20px;"><a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/contact-responses" style="background: ${isAccompagnement ? '#4f46e5' : '#cf3a3a'}; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Voir dans l'admin</a></p>
      </div>
    `,
  };

  try {
    const resUser = await transporter.sendMail(userMailOptions);
    const resAdmin = await transporter.sendMail(adminMailOptions);
    console.log('✅ Emails de contact envoyés');
    return { resUser, resAdmin };
  } catch (error) {
    console.error('❌ Erreur envoi emails contact:', error);
    throw error;
  }
};

/**
 * Envoie un email de bienvenue à l'utilisateur
 * @param {object} userData - Objet utilisateur complet
 */
const sendWelcomeEmail = async (userData) => {
  const { email, nom, prenom, type } = userData;
  const name = prenom || nom;
  
  const isPorteur = type === 'porteur';
  const roleLabel = isPorteur ? 'Porteur de Projet' : (type === 'associe' ? 'Associé / Talent' : 'Investisseur');

  const actionList = isPorteur 
    ? `<li>Détailler votre projet pour attirer des associés.</li>
       <li>Préciser vos besoins (compétences, fonds, réseau).</li>`
    : `<li>Compléter votre parcours et vos diplômes.</li>
       <li>Préciser votre capacité d'investissement et vos motivations.</li>`;

  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `Bienvenue ${name} ! Propulsons l'économie belge ensemble ! 🇧🇪`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5; text-align: center;">Bienvenue sur Assobis !</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Nous sommes ravis de vous accueillir en tant que <strong>${roleLabel}</strong>. Assobis est la plateforme de référence pour connecter les forces vives de l'entrepreneuriat en Belgique.</p>
        
        <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; font-weight: bold; color: #374151;">Vos prochaines étapes pour un profil à 100% :</p>
          <ul style="color: #4b5563; line-height: 1.6;">
            ${actionList}
            <li>Ajouter une photo de profil pour plus de confiance.</li>
            <li>Explorer les opportunités de matching.</li>
          </ul>
        </div>
        
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Accéder à mon tableau de bord</a>
        </p>
        
        <p>Besoin d'aide ? Notre équipe est là pour vous accompagner.</p>
        <p>À très bientôt,</p>
        <p><strong>L'équipe Assobis</strong></p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 10px; color: #999; text-align: center;">
          Vous recevez cet email car vous vous êtes inscrit sur assobis.be
        </p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email bienvenue envoyé: ' + info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Erreur envoi email bienvenue:', error);
    throw error;
  }
};

const sendAccompagnementEmails = async (data) => {
  const { nom, prenom, email, telephone, date_rdv, heure_rdv, message } = data;

  // 1. Email de confirmation pour l'Utilisateur
  const userMailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Confirmation de votre demande d'accompagnement - Assobis",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5; text-align: center;">Demande d'accompagnement bien reçue !</h2>
        <p>Bonjour ${prenom},</p>
        <p>Merci pour votre intérêt pour notre service d'accompagnement avec <strong>GestionPro</strong>.</p>
        
        <div style="background: #eef2ff; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4f46e5;">
          <p style="margin: 0; font-weight: bold; color: #374151;">Détails de votre rendez-vous souhaité :</p>
          <p style="margin-top: 5px; color: #4f46e5; font-size: 18px; font-weight: bold;">📅 ${new Date(date_rdv).toLocaleDateString('fr-FR')} à 🕒 ${heure_rdv}</p>
          <p style="margin-top: 5px; font-size: 14px; color: #6b7280;">Un expert de GestionPro vous recontactera prochainement pour confirmer ce créneau.</p>
        </div>

        <p>Nous allons étudier votre projet avec attention.</p>
        <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0; font-weight: bold; color: #374151;">Votre message :</p>
          <p style="margin-top: 10px; color: #6b7280; font-style: italic;">"${message}"</p>
        </div>
        <p>À très bientôt sur Assobis,</p>
        <p><strong>L'équipe Assobis</strong></p>
      </div>
    `,
  };

  // 2. Email de notification pour l'Admin
  const adminMailOptions = {
    from: `"Système Assobis" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
    subject: `NOUVELLE DEMANDE ACCOMPAGNEMENT : ${prenom} ${nom}`,
    html: `
      <div style="font-family: sans-serif; border: 1px solid #4f46e5; padding: 20px; border-radius: 10px;">
        <h2 style="color: #4f46e5;">Nouvelle demande d'accompagnement GestionPro</h2>
        <p><strong>De :</strong> ${prenom} ${nom} (${email})</p>
        <p><strong>Téléphone :</strong> ${telephone || 'Non renseigné'}</p>
        
        <div style="background: #f5f3ff; padding: 15px; border-radius: 8px; margin: 15px 0; border: 1px dashed #4f46e5;">
           <p style="margin: 0; font-weight: bold; color: #4f46e5;">RENDEZ-VOUS SOUHAITÉ :</p>
           <p style="font-size: 18px; font-weight: bold; margin: 5px 0;">📅 ${new Date(date_rdv).toLocaleDateString('fr-FR')} à 🕒 ${heure_rdv}</p>
        </div>

        <p><strong>Message :</strong></p>
        <div style="background: #f8fafc; padding: 15px; border-left: 4px solid #4f46e5;">
          ${message}
        </div>
        <p style="margin-top: 20px;"><a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/accompagnement" style="background: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Gérer dans l'admin</a></p>
      </div>
    `,
  };

  try {
    const resUser = await transporter.sendMail(userMailOptions);
    const resAdmin = await transporter.sendMail(adminMailOptions);
    console.log('✅ Emails d\'accompagnement envoyés');
    return { resUser, resAdmin };
  } catch (error) {
    console.error('❌ Erreur envoi emails accompagnement:', error);
    throw error;
  }
};

/**
 * Notifie l'admin d'une nouvelle inscription par email
 * @param {object} userData - Données de l'utilisateur
 */
const sendAdminRegistrationEmail = async (userData) => {
  const { nom, prenom, email, type } = userData;
  const adminMailOptions = {
    from: `"Système Assobis" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
    subject: `[ALERTE] Nouvelle inscription : ${prenom || ''} ${nom} (${type})`,
    html: `
      <div style="font-family: sans-serif; border: 1px solid #4f46e5; padding: 20px; border-radius: 10px;">
        <h2 style="color: #4f46e5;">🤖 Notification Système : Nouvel Utilisateur</h2>
        <p>Une nouvelle inscription vient d'être enregistrée sur la plateforme Assobis.</p>
        <div style="background: #f8fafc; padding: 15px; border-left: 4px solid #4f46e5; margin: 15px 0;">
          <p><strong>Nom :</strong> ${prenom || ''} ${nom}</p>
          <p><strong>Email :</strong> ${email}</p>
          <p><strong>Rôle :</strong> ${type}</p>
          <p><strong>Date :</strong> ${new Date().toLocaleString('fr-FR')}</p>
        </div>
        <p style="margin-top: 20px;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/utilisateurs" style="background: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Gérer les utilisateurs</a>
        </p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(adminMailOptions);
    console.log('✅ Alerte admin inscription envoyée');
    return info;
  } catch (error) {
    console.error('❌ Erreur envoi alerte admin inscription:', error);
  }
};

/**
 * Notifie l'utilisateur que son mot de passe a été changé
 * @param {object} userData - Données de l'utilisateur
 */
const sendPasswordChangeEmail = async (userData) => {
  const { email, nom, prenom } = userData;
  const name = prenom || nom;
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `Sécurité Assobis : Votre mot de passe a été modifié`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5; text-align: center;">Modification de votre mot de passe</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Nous vous informons que le mot de passe de votre compte Assobis a été modifié avec succès le ${new Date().toLocaleString('fr-FR')}.</p>
        
        <div style="background: #fff5f5; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #cf3a3a;">
          <p style="margin: 0; color: #cf3a3a; font-weight: bold;">Si vous n'êtes pas à l'origine de cette modification :</p>
          <p style="margin-top: 5px; font-size: 14px; color: #6b7280;">Veuillez réinitialiser votre mot de passe immédiatement ou contacter notre support technique.</p>
        </div>
        
        <p>À très bientôt,</p>
        <p><strong>L'équipe Assobis</strong></p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 10px; color: #999; text-align: center;">
          Ceci est une notification automatique de sécurité.
        </p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email de modification de mot de passe envoyé');
    return info;
  } catch (error) {
    console.error('❌ Erreur envoi email modification MDP:', error);
  }
};

/**
 * Envoie un email de confirmation d'abonnement
 * @param {string} to - Destinataire
 * @param {string} name - Nom de l'utilisateur
 * @param {string} planName - Nom du forfait
 * @param {string} price - Prix payé
 */
const sendSubscriptionEmail = async (to, name, planName, price) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to: to,
    subject: `Confirmation d'abonnement : Bienvenue au forfait ${planName} ! 🚀`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5; text-align: center;">Félicitations pour votre abonnement !</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Nous sommes ravis de vous confirmer l'activation de votre abonnement <strong>${planName}</strong> sur Assobis.</p>
        
        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #16a34a;">
          <p style="margin: 0; font-weight: bold; color: #166534;">Résumé de votre commande :</p>
          <ul style="color: #166534; margin-top: 5px;">
            <li>Forfait : <strong>${planName}</strong></li>
            <li>Montant : <strong>${price} € / mois</strong></li>
            <li>Statut : <strong>Actif (Renouvellement automatique)</strong></li>
          </ul>
        </div>
        
        <p>Vous avez désormais accès à l'ensemble des avantages liés à votre forfait. Vous pouvez gérer votre abonnement et télécharger vos factures à tout moment depuis votre tableau de bord.</p>
        
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/abonnement" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Accéder à mes avantages</a>
        </p>
        
        <p>Merci de faire confiance à Assobis pour propulser vos projets en Belgique !</p>
        <p>À très bientôt,</p>
        <p><strong>L'équipe Assobis</strong></p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 10px; color: #999; text-align: center;">
          Vous pouvez gérer vos préférences de facturation sur votre portail client Stripe accessible via Assobis.
        </p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email abonnement envoyé: ' + info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Erreur envoi email abonnement:', error);
  }
};

/**
 * Email pour une visite de profil
 */
const sendProfileVisitEmail = async (to, name, visitorName) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `Quelqu'un s'intéresse à vous ! 👀`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5;">Nouvelle visite sur votre profil</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p><strong>${visitorName}</strong> vient de consulter votre profil sur Assobis.</p>
        <p>C'est peut-être le début d'une nouvelle collaboration ! Allez voir qui c'est et découvrez son profil.</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/visites" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Voir mes visiteurs</a>
        </p>
        <p>À très bientôt,</p>
        <p><strong>L'équipe Assobis</strong></p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email pour une visite de projet
 */
const sendProjectVisitEmail = async (to, name, visitorName, projectName) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `Intérêt pour votre projet ${projectName} ! 🚀`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5;">Nouvelle visite sur votre projet</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p><strong>${visitorName}</strong> vient de consulter votre projet <strong>"${projectName}"</strong> sur Assobis.</p>
        <p>C'est une excellente occasion de voir qui s'intéresse à votre initiative !</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/visites-projets" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Voir mes visiteurs projet</a>
        </p>
        <p>À très bientôt,</p>
        <p><strong>L'équipe Assobis</strong></p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email pour un nouveau Match
 */
const sendMatchEmail = async (to, name, partnerName, projectName) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `C'est un Match ! 🤝`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #16a34a;">Félicitations, nouveau match !</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Bonne nouvelle ! Vous avez un match avec <strong>${partnerName}</strong> pour le projet <strong>"${projectName}"</strong>.</p>
        <p>Il est temps d'ouvrir la discussion pour propulser ce projet ensemble.</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/messages" style="background: #16a34a; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Lancer la discussion</a>
        </p>
        <p>🚀 À vous de jouer !</p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email pour une nouvelle proposition
 */
const sendProposalEmail = async (to, name, senderName, projectName) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `Nouvelle proposition sur votre projet ! 💡`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5;">Proposition reçue</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p><strong>${senderName}</strong> est intéressé par votre projet <strong>"${projectName}"</strong> et vous a envoyé une proposition.</p>
        <p>Consultez les détails de la proposition sur votre tableau de bord.</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/projets?tab=propositions" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Voir la proposition</a>
        </p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email pour un nouveau message
 */
const sendNewMessageEmail = async (to, name, senderName, content) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `Nouveau message de ${senderName} 💬`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Vous avez reçu un nouveau message de <strong>${senderName}</strong> :</p>
        <div style="background: #f3f4f6; padding: 15px; border-radius: 8px; font-style: italic; color: #374151;">
          "${content.length > 100 ? content.substring(0, 100) + '...' : content}"
        </div>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/messages" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Répondre</a>
        </p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email Smart Matching IA
 */
const sendSmartMatchEmail = async (to, name, projectName, score) => {
  const mailOptions = {
    from: `"IA Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `Alerte Smart Matching : ${score}% de compatibilité ! 🤖`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 4px solid #4f46e5; border-radius: 15px;">
        <h2 style="color: #4f46e5;">L'IA a trouvé une pépite pour vous !</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Notre algorithme vient de détecter une compatibilité exceptionnelle de <strong>${score}%</strong> entre votre profil et le projet <strong>"${projectName}"</strong>.</p>
        <p>Ne laissez pas passer cette opportunité stratégique.</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/recommandations" style="background: #4f46e5; color: white; padding: 15px 30px; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 18px;">Découvrir la recommandation</a>
        </p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email Confirmation Support Utilisateur
 */
const sendSupportConfirmationEmail = async (to, name, ticketId, sujet) => {
    const mailOptions = {
      from: `"Support Assobis" <${process.env.SMTP_USER}>`,
      to,
      subject: `Ticket reçu : ${sujet} (REF: #${ticketId})`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #4f46e5;">Nous avons bien reçu votre demande</h2>
          <p>Bonjour <strong>${name}</strong>,</p>
          <p>Votre demande d'assistance concernant <strong>"${sujet}"</strong> a bien été enregistrée (Ticket #${ticketId}). Notre équipe technique va l'étudier dans les plus brefs délais.</p>
          <p style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/assistance?id=${ticketId}" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Suivre ma demande</a>
          </p>
          <p>Cordialement,<br>Le support Assobis</p>
        </div>
      `,
    };
    try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email Alerte Admin Support
 */
const sendAdminSupportAlertEmail = async (ticketId, userName, userEmail, sujet) => {
    const mailOptions = {
        from: `"ALERTE SUPPORT" <${process.env.SMTP_USER}>`,
        to: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
        subject: `⚠️ NOUVEAU TICKET SUPPORT : ${sujet}`,
        html: `
          <div style="font-family: sans-serif; border: 2px solid #ef4444; padding: 20px; border-radius: 10px;">
            <h2 style="color: #ef4444;">Nouveau ticket à traiter</h2>
            <p><strong>Utilisateur :</strong> ${userName} (${userEmail})</p>
            <p><strong>Sujet :</strong> ${sujet}</p>
            <p><strong>ID Ticket :</strong> #${ticketId}</p>
            <p style="margin-top: 20px;">
              <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/assistance?id=${ticketId}" style="background: #ef4444; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Ouvrir dans l'interface Admin</a>
            </p>
          </div>
        `,
      };
      try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email de confirmation de Like pour le talent
 */
const sendLikeConfirmationEmail = async (to, name, projectName) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `Projet ajouté à vos favoris ! ❤️`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5;">C'est noté !</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Vous avez ajouté le projet <strong>"${projectName}"</strong> à vos favoris.</p>
        <p>C'est un excellent moyen de garder un œil sur les opportunités qui vous intéressent. Vous pouvez retrouver tous vos projets likés dans votre tableau de bord.</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/likes" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Voir mes favoris</a>
        </p>
        <p>À très bientôt,</p>
        <p><strong>L'équipe Assobis</strong></p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email de confirmation d'envoi de proposition pour le talent
 */
const sendProposalConfirmationEmail = async (to, name, projectName) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `Votre proposition a été transmise ! 🚀`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #4f46e5;">Bravo pour votre initiative !</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Votre proposition pour le projet <strong>"${projectName}"</strong> a bien été envoyée au porteur de projet.</p>
        <p>Il va maintenant l'étudier. Vous recevrez une notification dès qu'il aura pris connaissance de votre message ou s'il souhaite engager la discussion.</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/projets?tab=proposals" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Suivre mes envois</a>
        </p>
        <p>Bonne chance !</p>
        <p><strong>L'équipe Assobis</strong></p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email d'alerte pour profil incomplet
 */
const sendProfileIncompleteEmail = async (to, name, missingFields) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `Boostez la visibilité de votre profil ! 🚀`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #f59e0b;">Votre profil attend d'être complété</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Nous avons remarqué que votre profil Assobis n'est pas encore complet. Un profil détaillé reçoit en moyenne <strong>5 fois plus de propositions</strong> !</p>
        <div style="background: #fffbeb; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
            <p style="margin: 0; font-weight: bold; color: #92400e;">Il vous manque notamment :</p>
            <ul style="color: #92400e; margin-top: 5px;">
                ${missingFields.map(f => `<li>${f}</li>`).join('')}
            </ul>
        </div>
        <p>Prenez 2 minutes pour le finaliser et multiplier vos chances de matching.</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/profil" style="background: #f59e0b; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Compléter mon profil</a>
        </p>
        <p>À très bientôt,</p>
        <p><strong>L'équipe Assobis</strong></p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email information boost automatique activé
 */
const sendAutoBoostActivatedEmail = async (to, name, creditsRemaining) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `Votre profil est maintenant propulsé ! 🚀`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #4f46e5; border-radius: 10px;">
        <h2 style="color: #4f46e5; text-align: center;">Boost Automatique Activé !</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Bonne nouvelle ! Suite à votre abonnement, nous avons activé la **mise en avant automatique** de votre profil.</p>
        
        <div style="background: #eef2ff; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4f46e5;">
          <p style="margin: 0; color: #374151;"><strong>Comment ça fonctionne ?</strong></p>
          <p style="margin-top: 5px; font-size: 14px; color: #4b5563;">
            1 crédit a été utilisé pour booster votre profil pendant les 7 prochains jours. 
            Tant qu'il vous restera des crédits, votre profil sera **automatiquement renouvelé** chaque semaine pour vous garantir une visibilité maximale auprès des porteurs de projets.
          </p>
        </div>
        
        <p>Il vous reste actuellement <strong>${creditsRemaining} crédits</strong>.</p>
        
        <p style="text-align: center; margin: 30px 0;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Voir mon profil boosté</a>
        </p>
        
        <p>À très bientôt sur Assobis,</p>
        <p><strong>L'équipe Assobis</strong></p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

/**
 * Email pour booster renouvelé
 */
const sendBoostRenewedEmail = async (to, name, creditsRemaining, expiryDate) => {
  const mailOptions = {
    from: `"Assobis" <${process.env.SMTP_USER}>`,
    to,
    subject: `Votre boost profil a été prolongé ! 🚀`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #10b981; border-radius: 10px;">
        <h2 style="color: #10b981; text-align: center;">Boost Prolongé !</h2>
        <p>Bonjour <strong>${name}</strong>,</p>
        <p>Votre visibilité est notre priorité. Conformément à vos avantages, nous avons utilisé 1 crédit pour prolonger la mise en avant de votre profil.</p>
        
        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
          <p style="margin: 0; color: #065f46;">Statut de votre boost :</p>
          <ul style="color: #065f46; margin-top: 10px;">
            <li>Nouvelle expiration : <strong>${expiryDate}</strong></li>
            <li>Crédits restants : <strong>${creditsRemaining}</strong></li>
          </ul>
        </div>
        
        <p>Votre profil continuera d'apparaître en priorité dans les résultats de recherche.</p>
        
        <p>À très bientôt sur Assobis,</p>
        <p><strong>L'équipe Assobis</strong></p>
      </div>
    `,
  };
  try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
};

module.exports = {
  sendOtpEmail,
  sendContactEmails,
  sendAccompagnementEmails,
  sendWelcomeEmail,
  sendAdminRegistrationEmail,
  sendPasswordChangeEmail,
  sendSubscriptionEmail,
  sendProfileVisitEmail,
  sendMatchEmail,
  sendProposalEmail,
  sendNewMessageEmail,
  sendSmartMatchEmail,
  sendSupportConfirmationEmail,
  sendAdminSupportAlertEmail,
  sendLikeConfirmationEmail,
  sendProposalConfirmationEmail,
  sendProjectVisitEmail,
  sendAutoBoostActivatedEmail,
  sendBoostRenewedEmail,
  sendStatusUpdateEmail: async (to, name, statutLabel, projectName) => {
    const mailOptions = {
      from: `"Assobis" <${process.env.SMTP_USER}>`,
      to,
      subject: `Mise à jour de votre candidature : ${projectName}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #4f46e5;">Mise à jour de statut</h2>
          <p>Bonjour <strong>${name}</strong>,</p>
          <p>Le statut de votre proposition pour le projet <strong>"${projectName}"</strong> a été mis à jour vers : <strong>${statutLabel}</strong>.</p>
          <p>Connectez-vous à votre tableau de bord pour plus de détails.</p>
          <p style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/projets" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Voir mes candidatures</a>
          </p>
          <p>À très bientôt,</p>
          <p><strong>L'équipe Assobis</strong></p>
        </div>
      `,
    };
    try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
  },
  /**
   * Email pour encourager le passage au plan Premium
   * @param {string} to - Destinataire
   * @param {string} name - Nom de l'utilisateur
   * @param {string} type - Type d'utilisateur (porteur, talent/associe)
   */
  sendPremiumUpsellEmail: async (to, name, type) => {
    const isPorteur = type === 'porteur';
    const benefits = isPorteur 
      ? `<li><strong>Matching IA illimité</strong> : Trouvez l'associé idéal grâce à notre algorithme avancé.</li>
         <li><strong>Mise en avant de vos projets</strong> : Vos annonces apparaissent en priorité.</li>
         <li><strong>Accès aux statistiques</strong> : Découvrez qui consulte vos projets précisément.</li>`
      : `<li><strong>Visibilité Premium</strong> : Soyez recommandé en priorité aux meilleurs porteurs de projets.</li>
         <li><strong>Qui a vu mon profil ?</strong> : Découvrez l'identité des porteurs qui s'intéressent à vous.</li>
         <li><strong>Badge de confiance</strong> : Renforcez votre crédibilité auprès de la communauté.</li>`;

    const mailOptions = {
      from: `"Assobis" <${process.env.SMTP_USER}>`,
      to,
      subject: `Passez à la vitesse supérieure avec Assobis Premium ! 💎`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #4f46e5; border-radius: 10px;">
          <h2 style="color: #4f46e5; text-align: center;">Propulsez votre aventure entrepreneuriale !</h2>
          <p>Bonjour <strong>${name}</strong>,</p>
          <p>Vous utilisez actuellement l'offre gratuite d'Assobis. Saviez-vous que nos membres Premium trouvent leurs partenaires <strong>3 fois plus rapidement</strong> ?</p>
          
          <div style="background: #eef2ff; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4f46e5;">
            <p style="margin: 0; font-weight: bold; color: #4f46e5;">Débloquez tout votre potentiel :</p>
            <ul style="color: #374151; margin-top: 10px; line-height: 1.6;">
              ${benefits}
            </ul>
          </div>
          
          <p>Profitez dès aujourd'hui des options avancées pour concrétiser vos ambitions.</p>
          
          <p style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/abonnement" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">Découvrir les offres Premium</a>
          </p>
          
          <p>🚀 À très bientôt sur Assobis,</p>
          <p><strong>L'équipe Assobis</strong></p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="font-size: 10px; color: #999; text-align: center;">
            Ceci est une offre exclusive pour nos membres.
          </p>
        </div>
      `,
    };
    try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
  },
  /**
   * Email pour expliquer le fonctionnement des crédits
   * @param {string} to - Destinataire
   * @param {string} name - Nom de l'utilisateur
   * @param {number} creditsAmount - Nombre de crédits reçus
   * @param {string} type - Type d'utilisateur (porteur, talent/associe)
   */
  sendCreditInfoEmail: async (to, name, creditsAmount, type) => {
    const isPorteur = type === 'porteur';
    const usageLabel = isPorteur ? 'propulser vos projets' : 'propulser votre profil';
    const benefitDescription = isPorteur 
      ? `Chaque crédit vous permet de placer l'un de vos projets en <strong>"Top Projet"</strong> pendant une semaine entière, augmentant ainsi vos chances de trouver un associé par 5.`
      : `Chaque crédit vous permet de mettre votre <strong>profil en avant</strong> dans les résultats de recherche pendant une semaine, vous rendant plus visible auprès des meilleurs porteurs de projets.`;

    const mailOptions = {
      from: `"Assobis" <${process.env.SMTP_USER}>`,
      to,
      subject: `Vos ${creditsAmount} crédits Assobis sont prêts ! 🎁`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #10b981; border-radius: 10px;">
          <h2 style="color: #10b981; text-align: center;">Utilisez vos crédits pour accélérer !</h2>
          <p>Bonjour <strong>${name}</strong>,</p>
          <p>Félicitations ! Vous venez de recevoir <strong>${creditsAmount} crédits</strong> sur votre compte Assobis.</p>
          
          <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
            <p style="margin: 0; font-weight: bold; color: #065f46;">Comment ça marche ?</p>
            <p style="color: #374151; margin-top: 10px; line-height: 1.6;">
              ${benefitDescription}
            </p>
          </div>
          
          <p><strong>Comment les utiliser ?</strong></p>
          <p>C'est très simple : rendez-vous sur votre tableau de bord et cherchez le bouton <span style="background: #10b981; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">🚀 Propulser</span> sur votre ${isPorteur ? 'projet' : 'profil'}.</p>
          
          <p style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">Accéder à mon tableau de bord</a>
          </p>
          
          <p>Profitez bien de ces avantages pour concrétiser vos ambitions !</p>
          <p><strong>L'équipe Assobis</strong></p>
        </div>
      `,
    };
    try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
  },

  /**
   * Email pour informer l'autre partie qu'une association est conclue
   * @param {string} to - Destinataire
   * @param {string} name - Nom de l'utilisateur qui reçoit l'email
   * @param {string} otherName - Nom de l'autre partie (celui qui a conclu)
   * @param {string} projectName - Titre du projet
   */
  sendConclusionEmail: async (to, name, otherName, projectName) => {
    const mailOptions = {
      from: `"Assobis" <${process.env.SMTP_USER}>`,
      to,
      subject: `Félicitations ! Association conclue pour "${projectName}" 🎉`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #10b981; border-radius: 10px;">
          <h2 style="color: #10b981; text-align: center;">Une nouvelle aventure commence !</h2>
          <p>Bonjour <strong>${name}</strong>,</p>
          <p>Nous avons le plaisir de vous informer que <strong>${otherName}</strong> a officiellement marqué votre collaboration pour le projet <strong>"${projectName}"</strong> comme <strong>conclue</strong>.</p>
          
          <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; text-align: center;">
            <p style="margin: 0; font-size: 18px; font-weight: bold; color: #065f46;">L'aventure entrepreneuriale démarre ici ! 🚀</p>
          </div>
          
          <p>C'est une étape majeure pour vous et votre partenaire. Toute l'équipe Assobis vous souhaite une immense réussite dans cette collaboration.</p>
          
          <p style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/messages" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">Accéder à mes messages</a>
          </p>
          
          <p>À très bientôt sur Assobis,</p>
          <p><strong>L'équipe Assobis</strong></p>
        </div>
      `,
    };
    try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
  },

  /**
   * Email pour informer le talent que sa proposition n'a pas été retenue
   * @param {string} to - Destinataire
   * @param {string} name - Nom du talent
   * @param {string} projectName - Titre du projet
   */
  sendRefusalEmail: async (to, name, projectName) => {
    const mailOptions = {
      from: `"Assobis" <${process.env.SMTP_USER}>`,
      to,
      subject: `Mise à jour concernant votre proposition pour "${projectName}"`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #374151; text-align: center;">Réponse à votre proposition</h2>
          <p>Bonjour <strong>${name}</strong>,</p>
          <p>Nous vous remercions d'avoir envoyé une proposition de collaboration pour le projet <strong>"${projectName}"</strong>.</p>
          
          <p>Le porteur du projet a bien étudié votre profil mais a décidé de ne pas donner suite pour le moment. Ne vous découragez pas ! De nombreuses autres opportunités vous attendent sur la plateforme.</p>
          
          <div style="background: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; font-weight: bold; color: #4f46e5; text-align: center;">Continuez vos recherches pour trouver le partenaire idéal.</p>
          </div>
          
          <p style="text-align: center; margin: 30px 0;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/projets" style="background: #4f46e5; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px;">Découvrir d'autres projets</a>
          </p>
          
          <p>Bonne continuation dans vos projets,</p>
          <p><strong>L'équipe Assobis</strong></p>
        </div>
      `,
    };
    try { await transporter.sendMail(mailOptions); } catch (e) { console.error(e); }
  },
};

