const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

async function exportDatabase() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  try {
    await client.connect();
    console.log('Connected to database');

    const tablesRes = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
    `);

    const tables = tablesRes.rows.map(row => row.table_name);
    const dbData = {};

    for (const table of tables) {
      console.log(`Exporting table: ${table}`);
      const dataRes = await client.query(`SELECT * FROM "${table}"`);
      dbData[table] = dataRes.rows;
    }

    const outputPath = path.join(__dirname, '../../database_dump.json');
    fs.writeFileSync(outputPath, JSON.stringify(dbData, null, 2));
    console.log(`Database exported to ${outputPath}`);
  } catch (err) {
    console.error('Error exporting database:', err);
  } finally {
    await client.end();
  }
}

exportDatabase();
