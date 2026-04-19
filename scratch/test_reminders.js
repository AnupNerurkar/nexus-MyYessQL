const db = require('../db');
const { detectStaleRequests } = require('../services/reminder_service');

async function testStaleSystem() {
    console.log('--- Testing Stale Application Reminder System ---');

    // 1. Get the test student
    const student = db.prepare('SELECT id FROM users WHERE email = ?').get('student@nexus.dev');
    if (!student) {
        console.error('Student not found. Run seeding first.');
        return;
    }

    // 2. Clear existing active requests to avoid conflicts
    db.prepare("DELETE FROM clearance_requests WHERE student_id = ?").run(student.id);

    // 3. Create a fresh request
    console.log('Creating a new clearance request for student...');
    const info = db.prepare(`
        INSERT INTO clearance_requests (student_id, status, current_stage, updated_at)
        VALUES (?, 'pending', 'librarian', datetime('now', '-3 minutes'))
    `).run(student.id);
    const requestId = info.lastInsertRowid;

    console.log(`Request #${requestId} created. Status: pending, Stage: librarian, Last Updated: 3 mins ago.`);

    // 4. Manually trigger stale detection
    console.log('Triggering stale detection logic...');
    await detectStaleRequests();

    // 5. Verify database update
    const updated = db.prepare('SELECT * FROM clearance_requests WHERE id = ?').get(requestId);
    console.log('--- Verification ---');
    console.log('Reminder Sent Flag:', updated.reminder_sent_flag);
    console.log('Reminder Count:', updated.reminder_count);
    console.log('Last Reminder Sent At:', updated.last_reminder_sent_at);

    if (updated.reminder_sent_flag === 1 && updated.reminder_count > 0) {
        console.log('✅ SUCCESS: Stale request detected and reminder tracked in DB.');
    } else {
        console.log('❌ FAILURE: Reminder not sent or tracked.');
    }
}

testStaleSystem().then(() => process.exit());
