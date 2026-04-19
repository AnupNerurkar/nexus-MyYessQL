const Database = require('better-sqlite3');
const path = require('path');
const dbPath = path.join(__dirname, '..', 'nexus.db');
const db = new Database(dbPath);

const fixDatabase = () => {
    console.log('Fixing foreign key references...');
    
    db.exec('PRAGMA foreign_keys = OFF;');
    
    db.transaction(() => {
        // 1. Fix approvals table
        console.log('Recreating approvals table...');
        db.exec('ALTER TABLE approvals RENAME TO approvals_old');
        db.exec(`
            CREATE TABLE approvals (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                request_id INTEGER REFERENCES clearance_requests(id),
                stage TEXT NOT NULL,
                authority_id INTEGER REFERENCES users(id),
                action TEXT CHECK(action IN ('approved','flagged')),
                comment TEXT,
                acted_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        db.exec('INSERT INTO approvals SELECT * FROM approvals_old');
        db.exec('DROP TABLE approvals_old');

        // 2. Fix documents table
        console.log('Recreating documents table...');
        db.exec('ALTER TABLE documents RENAME TO documents_old');
        db.exec(`
            CREATE TABLE documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                request_id INTEGER REFERENCES clearance_requests(id),
                student_id INTEGER REFERENCES users(id),
                file_name TEXT NOT NULL,
                file_path TEXT NOT NULL,
                file_type TEXT NOT NULL,
                document_role TEXT NOT NULL DEFAULT 'other' CHECK(document_role IN ('library_receipt','lab_manual','grade_card','id_card','other')),
                verification_status TEXT DEFAULT 'pending' CHECK(verification_status IN ('pending','approved','rejected')),
                uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        // Note: we need to match the columns as they were in the existing documents table
        // We'll use a more flexible INSERT if possible, or just specify columns
        const cols = db.prepare('PRAGMA table_info(documents_old)').all().map(c => c.name);
        const commonCols = cols.filter(c => ['id', 'request_id', 'student_id', 'file_name', 'file_path', 'file_type', 'document_role', 'verification_status', 'uploaded_at'].includes(c));
        const colList = commonCols.join(', ');
        
        db.exec(`INSERT INTO documents (${colList}) SELECT ${colList} FROM documents_old`);
        db.exec('DROP TABLE documents_old');

        // 3. Fix certificates table if it exists
        const certTable = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='certificates'").get();
        if (certTable) {
            console.log('Recreating certificates table...');
            db.exec('ALTER TABLE certificates RENAME TO certificates_old');
            db.exec(`
                CREATE TABLE certificates (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    request_id INTEGER REFERENCES clearance_requests(id),
                    student_id INTEGER REFERENCES users(id),
                    certificate_id TEXT UNIQUE NOT NULL,
                    type TEXT CHECK(type IN ('clearance','transcript')),
                    file_path TEXT NOT NULL,
                    issued_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);
            db.exec('INSERT INTO certificates SELECT * FROM certificates_old');
            db.exec('DROP TABLE certificates_old');
        }
    })();
    
    db.exec('PRAGMA foreign_keys = ON;');
    console.log('Database fix completed.');
};

try {
    fixDatabase();
} catch (e) {
    console.error('Fix failed:', e);
} finally {
    db.close();
}
