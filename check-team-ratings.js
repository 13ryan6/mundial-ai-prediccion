const Database = require('better-sqlite3');
const db = new Database('mundial.db');

const teams = db.prepare(`
  SELECT id, name, attack_strength, defense_strength, attack_strength_initial, defense_strength_initial
  FROM teams
  ORDER BY attack_strength DESC
  LIMIT 15
`).all();

console.log('Top 15 equipos por attack_strength actual:');
for (const t of teams) {
  console.log(`${t.name}: attack=${t.attack_strength.toFixed(3)} (inicial=${t.attack_strength_initial?.toFixed(3)}) defense=${t.defense_strength.toFixed(3)} (inicial=${t.defense_strength_initial?.toFixed(3)})`);
}

// Cuántos equipos están pegados al techo de 2.5
const maxed = db.prepare(`SELECT COUNT(*) as c FROM teams WHERE attack_strength >= 2.45 OR defense_strength >= 2.45`).get();
console.log('\nEquipos con rating pegado al máximo (>=2.45):', maxed.c);

db.close();
