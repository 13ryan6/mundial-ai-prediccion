const Database = require('better-sqlite3');
const db = new Database('mundial.db');

// Scores verificados contra fuentes oficiales (Yahoo Sports, ESPN, UEFA)
// Formato: { id, home_score, away_score } según el home/away que YA TIENES en la DB
const fixes = [
  { id: 3,  home_score: 3, away_score: 0,  nota: 'México 3-0 República Checa' },
  { id: 9,  home_score: 1, away_score: 2,  nota: 'Canadá 1-2 Suiza' },
  { id: 11, home_score: 1, away_score: 4,  nota: 'Bosnia 1-4 Suiza' },
  { id: 15, home_score: 3, away_score: 0,  nota: 'Brasil 3-0 Escocia' },
  { id: 27, home_score: 1, away_score: 2,  nota: 'Alemania 1-2 Ecuador' },
  { id: 57, home_score: 3, away_score: 1,  nota: 'Argentina 3-1 Jordania' },
  { id: 59, home_score: 2, away_score: 1,  nota: 'Argelia 2-1 Jordania' },
  { id: 65, home_score: 0, away_score: 1,  nota: 'RD Congo 0-1 Colombia' },
  { id: 69, home_score: 2, away_score: 0,  nota: 'Inglaterra 2-0 Panamá' },
  { id: 71, home_score: 1, away_score: 0,  nota: 'Croacia 1-0 Panamá' },
];

const update = db.prepare('UPDATE fixtures SET home_score = ?, away_score = ? WHERE id = ?');
const getScore = db.prepare('SELECT home_score, away_score FROM fixtures WHERE id = ?');

let fixed = 0;
for (const f of fixes) {
  const current = getScore.get(f.id);
  update.run(f.home_score, f.away_score, f.id);
  console.log(`[${f.id}] ${f.nota}: ${current.home_score}-${current.away_score} → ${f.home_score}-${f.away_score}`);
  fixed++;
}

db.close();
console.log(`\nListo — ${fixed} scores corregidos`);
console.log('\nAhora corre fix-db.js para recalcular prediction_results');
