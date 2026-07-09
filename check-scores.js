const Database = require('better-sqlite3');
const db = new Database('mundial.db');

const rows = db.prepare(`
  SELECT f.id, ht.name as home, f.home_score, f.away_score, at.name as away
  FROM fixtures f
  JOIN teams ht ON f.home_team_id = ht.id
  JOIN teams at ON f.away_team_id = at.id
  WHERE f.status = 'finished'
  ORDER BY f.id
`).all();

for (const r of rows) {
  console.log(`[${r.id}] ${r.home} ${r.home_score}-${r.away_score} ${r.away}`);
}

db.close();
