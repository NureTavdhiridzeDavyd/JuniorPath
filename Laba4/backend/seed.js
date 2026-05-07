// Seed reference skills into `skills` table for the catalog endpoint.
// Run once: `node seed.js`
require('dotenv').config();
const db = require('./db');
const SPECIALIZATIONS = require('./data/specializations');

async function run() {
  const all = new Map(); // name -> category
  for (const [spec, info] of Object.entries(SPECIALIZATIONS)) {
    for (const sk of info.requiredSkills) {
      if (!all.has(sk)) all.set(sk, spec);
    }
  }

  let inserted = 0;
  for (const [name, category] of all) {
    const exists = await db.query('SELECT 1 FROM skills WHERE lower(name) = lower($1)', [name]);
    if (!exists.rows.length) {
      await db.query('INSERT INTO skills (name, category) VALUES ($1, $2)', [name, category]);
      inserted += 1;
    }
  }
  console.log(`Seed done. Inserted ${inserted} skills (${all.size} total).`);
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
