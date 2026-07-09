const Database = require('better-sqlite3');
const db = new Database('mundial.db');

function timeDecayWeight(matchDateStr, halfLifeDays = 60) {
  if (!matchDateStr) return 1.0;
  const matchDate = new Date(matchDateStr).getTime();
  const now = Date.now();
  const daysDiff = (now - matchDate) / (1000 * 60 * 60 * 24);
  return Math.pow(0.5, daysDiff / halfLifeDays);
}

function dynamicK(error) {
  const absError = Math.abs(error);
  const kMin = 0.02;
  const kMax = 0.10;
  const normalized = Math.min(Math.log1p(absError) / Math.log1p(3), 1.0);
  return kMin + (kMax - kMin) * normalized;
}

// 1. Cargar ratings iniciales (punto cero, antes de cualquier partido)
const teams = db.prepare(`
  SELECT id, name, attack_strength_initial, defense_strength_initial
  FROM teams
`).all();

const ratings = new Map();
for (const t of teams) {
  ratings.set(t.id, {
    attack: t.attack_strength_initial,
    defense: t.defense_strength_initial,
  });
}

console.log(`Cargados ${teams.length} equipos con rating inicial.`);

// 2. Traer todos los partidos finalizados, en orden cronológico
const matches = db.prepare(`
  SELECT id, home_team_id, away_team_id, home_score, away_score, match_date
  FROM fixtures
  WHERE status = 'finished' AND home_score IS NOT NULL
  ORDER BY match_date ASC, id ASC
`).all();

console.log(`Re-procesando ${matches.length} partidos finalizados...`);

// 3. Re-jugar cada partido UNA SOLA VEZ, aplicando la misma fórmula que ratings.ts
for (const match of matches) {
  const home = ratings.get(match.home_team_id);
  const away = ratings.get(match.away_team_id);
  if (!home || !away) continue;

  const expectedHome = home.attack * (1 / away.defense) * 1.3;
  const expectedAway = away.attack * (1 / home.defense) * 1.3;

  const homeDiff = match.home_score - expectedHome;
  const awayDiff = match.away_score - expectedAway;

  const decay = timeDecayWeight(match.match_date);
  const kHome = dynamicK(homeDiff) * decay;
  const kAway = dynamicK(awayDiff) * decay;

  const newHomeAttack = Math.max(0.3, Math.min(2.5, home.attack + kHome * homeDiff));
  const newHomeDefense = Math.max(0.3, Math.min(2.5, home.defense - kHome * awayDiff * 0.5));
  const newAwayAttack = Math.max(0.3, Math.min(2.5, away.attack + kAway * awayDiff));
  const newAwayDefense = Math.max(0.3, Math.min(2.5, away.defense - kAway * homeDiff * 0.5));

  ratings.set(match.home_team_id, { attack: newHomeAttack, defense: newHomeDefense });
  ratings.set(match.away_team_id, { attack: newAwayAttack, defense: newAwayDefense });
}

// 4. Guardar los ratings recalculados en la tabla teams
const update = db.prepare(`
  UPDATE teams SET attack_strength = ?, defense_strength = ?, last_updated_at = ? WHERE id = ?
`);

const now = new Date().toISOString();
let updated = 0;

for (const [teamId, rating] of ratings.entries()) {
  update.run(rating.attack, rating.defense, now, teamId);
  updated++;
}

console.log(`\n✅ Ratings recalculados y guardados para ${updated} equipos.`);

// 5. Mostrar el top 10 corregido
const top = db.prepare(`
  SELECT name, attack_strength, defense_strength FROM teams ORDER BY attack_strength DESC LIMIT 10
`).all();

console.log('\nTop 10 attack_strength corregido:');
for (const t of top) {
  console.log(`  ${t.name}: attack=${t.attack_strength.toFixed(3)} defense=${t.defense_strength.toFixed(3)}`);
}

const maxed = db.prepare(`SELECT COUNT(*) as c FROM teams WHERE attack_strength >= 2.45 OR defense_strength >= 2.45`).get();
console.log(`\nEquipos pegados al techo (>=2.45): ${maxed.c}`);

db.close();
