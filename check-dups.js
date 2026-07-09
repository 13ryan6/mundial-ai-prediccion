const Database = require('better-sqlite3');
const db = new Database('mundial.db');

const dup = db.prepare(`
  SELECT fixture_id, team_id, COUNT(*) as c
  FROM team_rating_history
  GROUP BY fixture_id, team_id
  ORDER BY c DESC
  LIMIT 10
`).all();

console.log('Top duplicados (fixture_id, team_id, cantidad):');
console.table(dup);

db.close();
