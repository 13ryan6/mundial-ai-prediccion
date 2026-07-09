const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'mundial.db');
const db = new Database(DB_PATH);

const rows = db.prepare(`
  SELECT f.id, f.home_score, f.away_score,
         p.home_win_prob, p.draw_prob, p.away_win_prob
  FROM fixtures f
  JOIN predictions p ON f.id = p.fixture_id
  WHERE f.status = 'finished'
`).all();

const update = db.prepare(`
  UPDATE prediction_results 
  SET actual_result = ?, correct = ?
  WHERE fixture_id = ?
`);

const getRow = db.prepare(`
  SELECT actual_result, correct FROM prediction_results WHERE fixture_id = ?
`);

let fixed = 0;

for (const { id, home_score, away_score, home_win_prob, draw_prob, away_win_prob } of rows) {
  if (home_score === null || away_score === null) continue;

  const real = home_score > away_score ? 'home' : home_score < away_score ? 'away' : 'draw';
  const probs = { home: home_win_prob, draw: draw_prob, away: away_win_prob };
  const predicted = Object.entries(probs).sort((a, b) => b[1] - a[1])[0][0];
  const correct = predicted === real ? 1 : 0;

  const existing = getRow.get(id);
  if (existing && (existing.actual_result !== real || existing.correct !== correct)) {
    update.run(real, correct, id);
    console.log(`[${id}] actual_result: ${existing.actual_result} -> ${real} | correct: ${existing.correct} -> ${correct}`);
    fixed++;
  }
}

db.close();
console.log(`\nListo — ${fixed} partidos corregidos de ${rows.length} totales`);
