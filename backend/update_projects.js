const { Client } = require('pg');

const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'assosbis',
  password: 'root',
  port: 5432,
});

const updates = [
  { id: 6, titre: "Tableau de Bord Énergie Verte", keywords: "energy,green" },
  { id: 9, titre: "Tableau de Bord Énergie Verte", keywords: "energy,dashboard" },
  { id: 3, titre: "Tableau de Bord Énergie Verte", keywords: "electricity,green" },
  { id: 7, titre: "PayEasy - Solution B2B FinTech", keywords: "fintech,business" },
  { id: 1, titre: "PayEasy - Solution B2B FinTech", keywords: "finance,startup" },
  { id: 4, titre: "PayEasy - Solution B2B FinTech", keywords: "payment,tech" },
  { id: 8, titre: "Suivi Santé - App bien-être", keywords: "health,fitness" },
  { id: 2, titre: "Suivi Santé - App bien-être", keywords: "wellness,app" },
  { id: 5, titre: "Suivi Santé - App bien-être", keywords: "medical,technology" },
  { id: 11, titre: "Fin-Connect", keywords: "finance,money" },
  { id: 17, titre: "ÉduRV", keywords: "education,vr" },
  { id: 12, titre: "Suivi Santé Pro", keywords: "health,doctor" },
  { id: 18, titre: "Artisans Locaux", keywords: "crafts,local" },
  { id: 13, titre: "Données IA Vertes", keywords: "ai,green" },
  { id: 19, titre: "Garde d'Animaux Pro", keywords: "pets,dog" },
  { id: 15, titre: "Emballage Bio", keywords: "packaging,nature" },
  { id: 10, titre: "Livraison Éco IA", keywords: "delivery,eco" },
  { id: 16, titre: "CyberBouclier 360", keywords: "cybersecurity,hacker" },
];

async function run() {
  try {
    await client.connect();
    
    // Add a random timestamp so that loremflickr returns a unique image even for the same keyword
    for (let i = 0; i < updates.length; i++) {
        const u = updates[i];
        const randomHash = Math.floor(Math.random() * 1000000); // Ensures uniqueness
        const imageUrl = `https://loremflickr.com/600/400/${u.keywords}?lock=${randomHash}`;
        
        await client.query(
            "UPDATE projets SET titre = $1, image_url = $2, image_en_avant = '' WHERE id = $3",
            [u.titre, imageUrl, u.id]
        );
        console.log(`Updated ID ${u.id}: ${u.titre} | Image: ${imageUrl}`);
    }

    console.log(`All ${updates.length} projects successfully updated.`);
  } catch (e) {
    console.error(e);
  } finally {
    await client.end();
  }
}

run();
