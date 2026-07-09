const Database = require('better-sqlite3');
const db = new Database('mundial.db');

const before = db.prepare('SELECT COUNT(*) as c FROM team_rating_history').get();
console.log('Antes:', before.c, 'filas');

// Mantener solo la fila con MAX(id) por cada (fixture_id, team_id)
db.exec(`
  DELETE FROM team_rating_history
  WHERE id NOT IN (
    SELECT MAX(id)
    FROM team_rating_history
    GROUP BY fixture_id, team_id
  )
`);

const after = db.prepare('SELECT COUNT(*) as c FROM team_rating_history').get();
console.log('Después:', after.c, 'filas');
console.log('Eliminadas:', before.c - after.c, 'filas duplicadas');

db.close();
