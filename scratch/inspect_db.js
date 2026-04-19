const db = require('../db');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log('Tables:', tables.map(t => t.name));

for (const table of tables) {
    if (table.name.startsWith('sqlite_')) continue;
    const info = db.prepare(`PRAGMA table_info(${table.name})`).all();
    console.log(`Table ${table.name} columns:`, info.map(c => c.name).join(', '));
}
