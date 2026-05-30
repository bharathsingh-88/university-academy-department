// seed_marks_cards.js
const { db, run, get } = require('./database');

async function seedMarksCards() {
    try {
        console.log('Inserting marks cards into existing database...');
        
        const bcaDept = await get("SELECT id FROM departments WHERE name = 'BCA'");
        const bbaDept = await get("SELECT id FROM departments WHERE name = 'BBA'");
        const bcomDept = await get("SELECT id FROM departments WHERE name = 'B.Com'");
        const faculty = await get("SELECT id FROM users WHERE role = 'faculty' LIMIT 1");
        const today = new Date().toLocaleDateString();

        if (!bcaDept || !bbaDept || !bcomDept || !faculty) {
            console.error('Prerequisites not found. Please ensure departments and faculty exist.');
            process.exit(1);
        }

        const marksCards = [];
        // BCA Marks Cards
        for (let i = 1; i <= 6; i++) {
            marksCards.push([`BCA Semester ${i} Marks Card`, '', '', 0, `This is the official marks card for BCA Semester ${i}. Contact department for physical copy.`, today, bcaDept.id, faculty.id]);
        }
        // BBA Marks Cards
        for (let i = 1; i <= 6; i++) {
            marksCards.push([`BBA Semester ${i} Marks Card`, '', '', 0, `This is the official marks card for BBA Semester ${i}. Contact department for physical copy.`, today, bbaDept.id, faculty.id]);
        }
        // B.Com Marks Cards
        for (let i = 1; i <= 6; i++) {
            marksCards.push([`B.Com Semester ${i} Marks Card`, '', '', 0, `This is the official marks card for B.Com Semester ${i}. Contact department for physical copy.`, today, bcomDept.id, faculty.id]);
        }

        for (const doc of marksCards) {
            // Check if already exists to avoid duplicates
            const existing = await get("SELECT id FROM educational_docs WHERE title = ? AND dept_id = ?", [doc[0], doc[6]]);
            if (!existing) {
                await run(`
                    INSERT INTO educational_docs (title, filename, original_name, file_size, manual_entry, uploaded_at, dept_id, uploaded_by)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `, doc);
                console.log(`Added: ${doc[0]}`);
            } else {
                console.log(`Skipped (exists): ${doc[0]}`);
            }
        }

        console.log('Marks cards insertion complete.');
        db.close();
    } catch (err) {
        console.error('Error:', err.message);
        db.close();
    }
}

seedMarksCards();
