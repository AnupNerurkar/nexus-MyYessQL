const db = require('../db');
const result = db.prepare("UPDATE documents SET file_path = REPLACE(file_path, '\\', '/')").run();
console.log(`Updated ${result.changes} document paths.`);
