const { Pool } = require('pg');
require('dotenv').config({ path: '../.env' });

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function migrate() {
  const client = await pool.connect();
  try {
    console.log('Début de la migration : blog_articles...');
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS blog_articles (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        content TEXT NOT NULL,
        excerpt TEXT,
        image_url TEXT,
        author VARCHAR(100) DEFAULT 'L''équipe Assobis',
        category VARCHAR(50) DEFAULT 'Actualités',
        useful_yes INTEGER DEFAULT 0,
        useful_no INTEGER DEFAULT 0,
        published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Table blog_articles créée avec succès.');

    // Insertion d'articles de test (4 articles comme demandé)
    const testArticles = [
      {
        title: "Comment trouver l'associé idéal à Bruxelles ?",
        slug: "trouver-associe-ideal-bruxelles",
        excerpt: "Découvrez les meilleurs réseaux et événements pour rencontrer votre futur partenaire d'affaires dans la capitale belge.",
        content: `L'entrepreneuriat à Bruxelles est en pleine effervescence. Mais la question qui revient le plus souvent est : comment trouver la perle rare ? <br/><br/>
        Assobis a été conçu pour répondre à ce besoin précis en utilisant l'intelligence artificielle pour matcher les compétences techniques avec les visions entrepreneuriales. <br/><br/>
        Voici nos 3 conseils pour réussir votre recherche :<br/>
        1. Soyez clair sur vos valeurs.<br/>
        2. Définissez précisément les compétences manquantes.<br/>
        3. Utilisez les filtres avancés d'Assobis.`,
        category: "Conseils",
        image_url: "/images/ia_hero_people.png"
      },
      {
        title: "L'IA au service de l'entrepreneuriat : Le futur du matching",
        slug: "ia-service-entrepreneuriat-matching",
        excerpt: "Comment Assobis utilise Claude pour révolutionner la rencontre entre porteurs de projets et talents.",
        content: `Le matching traditionnel se base souvent sur un simple CV. Chez Assobis, nous allons plus loin. <br/><br/>
        Notre algorithme analyse l'historique des associations réussies et les traits de personnalité pour prédire la viabilité d'un partenariat sur le long terme. <br/><br/>
        Grâce aux modèles de langage avancés, nous comprenons les nuances de vos projets pour vous proposer des profils que vous n'auriez jamais trouvés par vous-même.`,
        category: "Technologie",
        image_url: "/images/ai_visual_v2.png"
      },
      {
        title: "Sécuriser son association : Les erreurs à éviter",
        slug: "securiser-association-erreurs-eviter",
        excerpt: "Pacte d'associés, NDA, répartition du capital... On vous dit tout pour protéger votre projet dès le début.",
        content: `Une belle rencontre ne suffit pas. Pour que votre startup survive aux premières tempêtes, il faut une base juridique solide. <br/><br/>
        Nous recommandons systématiquement la signature d'un pacte d'associés clair avant même le lancement officiel. <br/><br/>
        Découvrez notre kit de démarrage gratuit disponible dans votre espace membre Assobis.`,
        category: "Juridique",
        image_url: "/02-01.webp"
      },
      {
        title: "Top 5 des secteurs porteurs en Wallonie en 2026",
        slug: "secteurs-porteurs-wallonie-2026",
        excerpt: "Greentech, Biotech, et Services à la personne : où investir et entreprendre cette année ?",
        content: `La Wallonie se transforme. Avec les nouveaux pôles de compétitivité, certains secteurs se démarquent nettement. <br/><br/>
        Les projets liés à la transition énergétique et à l'économie circulaire sont en tête des recherches de financement sur notre plateforme. <br/><br/>
        Si vous avez un projet dans ces domaines, c'est le moment idéal pour publier votre annonce sur Assobis.`,
        category: "Marché",
        image_url: "/images/matching_success_v2.png"
      }
    ];

    for (const art of testArticles) {
      await client.query(
        `INSERT INTO blog_articles (title, slug, excerpt, content, category, image_url) 
         VALUES ($1, $2, $3, $4, $5, $6) 
         ON CONFLICT (slug) DO NOTHING`,
        [art.title, art.slug, art.excerpt, art.content, art.category, art.image_url]
      );
    }

    console.log('Articles de test insérés.');

  } catch (err) {
    console.error('Erreur lors de la migration :', err);
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
