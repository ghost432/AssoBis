const { Client } = require('pg');
const fs = require('fs');

const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'assosbis',
  password: 'root',
  port: 5432,
});

async function run() {
  try {
    await client.connect();
    const res = await client.query("SELECT id, titre, image_en_avant, image_url, images FROM projets WHERE statut = 'actif'");
    fs.writeFileSync('/tmp/active_projects_imgs.json', JSON.stringify(res.rows, null, 2));
    
    // Analyze
    const imageCounts = {};
    for (const p of res.rows) {
      const img = p.image_en_avant || p.image_url || 'NONE';
      if (!imageCounts[img]) imageCounts[img] = [];
      imageCounts[img].push(p);
    }
    
    const duplicates = Object.keys(imageCounts).filter(k => imageCounts[k].length > 1 && k !== 'NONE');
    
    console.log(`\nFound ${duplicates.length} unique images that are duplicated across multiple projects:`);
    for (const d of duplicates) {
      console.log(`\nImage: ${d}`);
      for (const p of imageCounts[d]) {
        console.log(`  - ID: ${p.id}, Title: ${p.titre}`);
      }
    }
    
  } catch (e) {
    console.error(e);
  } finally {
    await client.end();
  }
}

run();
