const Database = require('better-sqlite3');
const db = new Database('mundial.db');

// Cuántas filas únicas (fixture_id, team_id) hay realmente
const uniquePairs = db.prepare(`
  SELECT COUNT(*) as c FROM (
    SELECT fixture_id, team_id FROM team_rating_history GROUP BY fixture_id, team_id
  )
`).get();

console.log('Pares únicos (fixture_id, team_id):', uniquePairs.c);
console.log('Esto es lo que quedará después de limpiar duplicados.');
console.log('Esperado: 77 partidos x 2 equipos = 154 filas');

// Verificar que los valores son consistentes entre duplicados (mismo fixture+team)
const sample = db.prepare(`
  SELECT * FROM team_rating_history WHERE fixture_id = 1 AND team_id = 1
`).all();

console.log('\nEjemplo - todas las copias de fixture_id=1, team_id=1:');
console.log('Cantidad de copias:', sample.length);
console.log('Primera copia:', JSON.stringify(sample[0]));
console.log('Última copia:', JSON.stringify(sample[sample.length - 1]));
console.log('¿Son iguales los valores de attack_strength?', sample[0].attack_strength === sample[sample.length-1].attack_strength);

db.close();
