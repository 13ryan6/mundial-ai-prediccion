const Database = require('better-sqlite3');
const db = new Database('mundial.db');

const history = db.prepare('SELECT COUNT(*) as c FROM team_rating_history').get();
const processed = db.prepare("SELECT COUNT(*) as c FROM fixtures WHERE ratings_processed=1 AND status='finished'").get();
const finished = db.prepare("SELECT COUNT(*) as c FROM fixtures WHERE status='finished'").get();

console.log('team_rating_history:', history.c);
console.log('fixtures procesados (ratings_processed=1):', processed.c);
console.log('fixtures finalizados totales:', finished.c);

db.close();
