// seed_fake_attendance.js
const { db, run, all, get } = require('./database');

async function seedFakeAttendance() {
    try {
        console.log('Starting fake attendance seeding...');
        
        // 1. Get all departments
        const departments = await all("SELECT * FROM departments");
        
        // 2. Get a faculty for each department to be the "marker"
        const facultyMap = {};
        for (const dept of departments) {
            const faculty = await get("SELECT id FROM users WHERE role = 'faculty' AND dept_id = ? LIMIT 1", [dept.id]);
            if (faculty) {
                facultyMap[dept.id] = faculty.id;
            } else {
                // Fallback to any faculty if dept-specific faculty not found
                const anyFaculty = await get("SELECT id FROM users WHERE role = 'faculty' LIMIT 1");
                facultyMap[dept.id] = anyFaculty ? anyFaculty.id : 1;
            }
        }

        // 3. Get all students
        const students = await all("SELECT * FROM users WHERE role = 'student'");
        
        // 4. Get all courses
        const courses = await all("SELECT * FROM courses");

        // 5. Generate dates for the last 15 academic days (excluding Sundays roughly)
        const dates = [];
        const today = new Date();
        for (let i = 0; i < 20; i++) {
            const date = new Date();
            date.setDate(today.getDate() - i);
            if (date.getDay() !== 0) { // Skip Sundays
                dates.push(date.toISOString().split('T')[0]);
            }
            if (dates.length >= 15) break;
        }

        let count = 0;
        console.log(`Generating attendance for ${students.length} students across ${dates.length} days...`);

        for (const student of students) {
            const deptCourses = courses.filter(c => c.dept_id === student.dept_id);
            const markerId = facultyMap[student.dept_id];

            for (const course of deptCourses) {
                for (const date of dates) {
                    // Check if record already exists
                    const existing = await get(
                        "SELECT id FROM attendance WHERE student_id = ? AND course_id = ? AND date = ?", 
                        [student.id, course.id, date]
                    );

                    if (!existing) {
                        const status = Math.random() > 0.15 ? 'present' : 'absent'; // 85% attendance rate
                        await run(`
                            INSERT INTO attendance (student_id, course_id, dept_id, date, status, marked_by)
                            VALUES (?, ?, ?, ?, ?, ?)
                        `, [student.id, course.id, student.dept_id, date, status, markerId]);
                        count++;
                    }
                }
            }
        }

        console.log(`Successfully seeded ${count} attendance records.`);
        db.close();
    } catch (err) {
        console.error('Seeding error:', err.message);
        if (db) db.close();
    }
}

seedFakeAttendance();
