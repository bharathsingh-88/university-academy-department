// database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.resolve(__dirname, 'bca_department.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database at:', dbPath);
        initializeDatabase();
    }
});

// Run a query that returns no rows (CREATE, INSERT, UPDATE, etc.)
function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) reject(err);
            else resolve({ id: this.lastID, changes: this.changes });
        });
    });
}

// Get first row from query
function get(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
}

// Get all rows from query
function all(sql, params = []) {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// Database schema initialization
async function initializeDatabase() {
    try {
        // 0. Departments Table
        await run(`
            CREATE TABLE IF NOT EXISTS departments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL
            )
        `);

        // 1. Users Table
        await run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                email TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('student', 'faculty')),
                reg_no TEXT UNIQUE,
                full_name TEXT NOT NULL,
                dept_id INTEGER,
                FOREIGN KEY (dept_id) REFERENCES departments(id)
            )
        `);

        // 2. Courses Table
        await run(`
            CREATE TABLE IF NOT EXISTS courses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                description TEXT,
                credits INTEGER,
                semester INTEGER,
                type TEXT NOT NULL CHECK(type IN ('core', 'elective')),
                dept_id INTEGER,
                FOREIGN KEY (dept_id) REFERENCES departments(id)
            )
        `);

        // 3. Timetable Table
        await run(`
            CREATE TABLE IF NOT EXISTS timetable (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                day TEXT NOT NULL,
                time_slot TEXT NOT NULL,
                subject_name TEXT NOT NULL,
                type TEXT NOT NULL CHECK(type IN ('core', 'elective', 'lab', 'seminar', 'sports', 'break')),
                dept_id INTEGER,
                FOREIGN KEY (dept_id) REFERENCES departments(id)
            )
        `);

        // 4. Contact Inquiries Table
        await run(`
            CREATE TABLE IF NOT EXISTS contact_inquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                subject TEXT,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL,
                dept_id INTEGER,
                FOREIGN KEY (dept_id) REFERENCES departments(id)
            )
        `);

        // 5. Announcements Table
        await run(`
            CREATE TABLE IF NOT EXISTS announcements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TEXT NOT NULL,
                dept_id INTEGER,
                FOREIGN KEY (dept_id) REFERENCES departments(id)
            )
        `);

        // 6. Educational Documents Table
        await run(`
            CREATE TABLE IF NOT EXISTS educational_docs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                filename TEXT,
                original_name TEXT,
                file_size INTEGER,
                manual_entry TEXT,
                uploaded_at TEXT NOT NULL,
                dept_id INTEGER,
                uploaded_by INTEGER,
                FOREIGN KEY (dept_id) REFERENCES departments(id),
                FOREIGN KEY (uploaded_by) REFERENCES users(id)
            )
        `);

        // 7. Attendance Table
        await run(`
            CREATE TABLE IF NOT EXISTS attendance (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                course_id INTEGER NOT NULL,
                dept_id INTEGER NOT NULL,
                date TEXT NOT NULL,
                status TEXT NOT NULL CHECK(status IN ('present', 'absent')),
                marked_by INTEGER NOT NULL,
                FOREIGN KEY (student_id) REFERENCES users(id),
                FOREIGN KEY (course_id) REFERENCES courses(id),
                FOREIGN KEY (dept_id) REFERENCES departments(id),
                FOREIGN KEY (marked_by) REFERENCES users(id)
            )
        `);

        console.log('Database tables verified/created successfully.');
        
        // Ensure manual_entry column exists (for existing databases)
        try {
            await run("ALTER TABLE educational_docs ADD COLUMN manual_entry TEXT");
        } catch (e) {
            // Column likely already exists
        }

        await seedData();
    } catch (err) {
        console.error('Error initializing database:', err);
    }
}

// Seeding initial data
async function seedData() {
    try {
        // Seed Departments if empty
        const deptCount = await get('SELECT COUNT(*) as count FROM departments');
        if (deptCount.count === 0) {
            console.log('Seeding initial departments...');
            await run("INSERT INTO departments (name, full_name) VALUES ('BCA', 'Bachelor of Computer Applications')");
            await run("INSERT INTO departments (name, full_name) VALUES ('BBA', 'Bachelor of Business Administration')");
            await run("INSERT INTO departments (name, full_name) VALUES ('B.Com', 'Bachelor of Commerce')");
        }

        const bcaDept = await get("SELECT id FROM departments WHERE name = 'BCA'");
        const bbaDept = await get("SELECT id FROM departments WHERE name = 'BBA'");
        const bcomDept = await get("SELECT id FROM departments WHERE name = 'B.Com'");

        // Seed Users if empty
        const userCount = await get('SELECT COUNT(*) as count FROM users');
        if (userCount.count === 0) {
            console.log('Seeding initial users...');
            const studentPasswordHash = await bcrypt.hash('student123', 10);
            const facultyPasswordHash = await bcrypt.hash('faculty123', 10);

            // BCA Users
            await run(`
                INSERT INTO users (username, password, email, role, reg_no, full_name, dept_id)
                VALUES (?, ?, ?, 'student', 'U19KU23S0025', 'Bharathsingh S', ?)
            `, [ 'student', studentPasswordHash, 'student@university.edu.in', bcaDept.id ]);

            await run(`
                INSERT INTO users (username, password, email, role, reg_no, full_name, dept_id)
                VALUES (?, ?, ?, 'faculty', NULL, 'Dr. Rajesh Kumar', ?)
            `, [ 'faculty', facultyPasswordHash, 'rajesh.kumar@university.edu.in', bcaDept.id ]);

            // BBA Users
            await run(`
                INSERT INTO users (username, password, email, role, reg_no, full_name, dept_id)
                VALUES (?, ?, ?, 'student', 'BBA123', 'John Doe', ?)
            `, [ 'bbastudent', studentPasswordHash, 'john@bba.edu', bbaDept.id ]);

            // B.Com Users
            await run(`
                INSERT INTO users (username, password, email, role, reg_no, full_name, dept_id)
                VALUES (?, ?, ?, 'student', 'BCOM456', 'Jane Smith', ?)
            `, [ 'bcomstudent', studentPasswordHash, 'jane@bcom.edu', bcomDept.id ]);

            console.log('Users seeded for all departments.');
        }

        // Seed Courses if empty
        const courseCount = await get('SELECT COUNT(*) as count FROM courses');
        if (courseCount.count === 0) {
            console.log('Seeding initial courses...');
            const defaultCourses = [
                // BCA Courses
                ['BCA-101', 'Programming in C & C++', 'Master the fundamentals of structured and object-oriented programming with hands-on coding exercises and real-world projects.', 4, 1, 'core', bcaDept.id],
                ['BCA-201', 'Data Structures & Algorithms', 'Learn efficient data organization, algorithm design, and complexity analysis to solve computational problems effectively.', 4, 3, 'core', bcaDept.id],
                ['BCA-301', 'Database Management (DBMS)', 'Explore relational databases, SQL querying, normalization, and database design principles for managing large-scale data.', 4, 3, 'core', bcaDept.id],
                ['BCA-401', 'Web Development', 'Build modern, responsive websites and web applications using HTML, CSS, JavaScript, and popular frameworks.', 4, 4, 'core', bcaDept.id],
                ['BCA-402', 'Java Programming', 'Dive into Java\'s OOP paradigm, multithreading, collections framework, and enterprise application development.', 4, 4, 'core', bcaDept.id],
                ['BCA-501', 'Python & Machine Learning', 'Learn Python programming, data analysis with NumPy/Pandas, and fundamentals of machine learning and AI applications.', 3, 5, 'elective', bcaDept.id],
                ['BCA-502', 'Cyber Security', 'Understand network security, ethical hacking, cryptography, and best practices for protecting digital assets and infrastructure.', 3, 5, 'elective', bcaDept.id],
                ['BCA-601', 'Mobile App Development', 'Create cross-platform mobile applications using modern tools and frameworks for Android and iOS platforms.', 3, 6, 'elective', bcaDept.id],
                
                // BBA Courses
                ['BBA-101', 'Principles of Management', 'Introduction to basic management functions, principles, and techniques.', 4, 1, 'core', bbaDept.id],
                ['BBA-102', 'Business Communication', 'Enhancing verbal and written communication skills for professional business environments.', 3, 1, 'core', bbaDept.id],
                ['BBA-201', 'Business Economics', 'Understanding micro and macro economics in business decision making.', 4, 2, 'core', bbaDept.id],
                ['BBA-202', 'Financial Management', 'Basics of financial planning, capital budgeting, and working capital management.', 4, 2, 'core', bbaDept.id],
                ['BBA-301', 'Marketing Management', 'Core concepts of marketing, consumer behavior, and brand building.', 4, 3, 'core', bbaDept.id],
                ['BBA-302', 'Human Resource Management', 'Managing people in organizations, from recruitment to performance appraisal.', 4, 3, 'core', bbaDept.id],
                ['BBA-401', 'Organizational Behavior', 'Study of individual and group behavior within an organizational context.', 3, 4, 'elective', bbaDept.id],
                ['BBA-402', 'Business Research Methods', 'Systematic inquiry to provide information for business decision making.', 4, 4, 'core', bbaDept.id],
                ['BBA-501', 'Strategic Management', 'Formulation and implementation of major goals and initiatives.', 4, 5, 'core', bbaDept.id],
                ['BBA-502', 'Entrepreneurship Development', 'Fostering entrepreneurial skills and understanding startup ecosystems.', 3, 5, 'elective', bbaDept.id],
                ['BBA-601', 'International Business', 'Global trade, international finance, and cross-cultural management.', 4, 6, 'core', bbaDept.id],
                
                // B.Com Courses
                ['BCOM-101', 'Financial Accounting', 'Principles and practices of financial accounting for business entities.', 4, 1, 'core', bcomDept.id],
                ['BCOM-102', 'Business Laws', 'Legal aspects of business contracts, sales, and partnerships.', 4, 1, 'core', bcomDept.id],
                ['BCOM-201', 'Corporate Law', 'Legal framework governing corporate entities and operations.', 4, 2, 'core', bcomDept.id],
                ['BCOM-202', 'Cost Accounting', 'Methods and techniques of cost ascertainment and control.', 4, 2, 'core', bcomDept.id],
                ['BCOM-301', 'Income Tax Law', 'Statutory provisions related to income tax calculation and filing.', 4, 3, 'core', bcomDept.id],
                ['BCOM-302', 'Auditing', 'Principles and procedures of auditing corporate financial statements.', 3, 3, 'core', bcomDept.id],
                ['BCOM-401', 'E-Commerce', 'Understanding digital business models, online payments, and cyber laws.', 3, 4, 'elective', bcomDept.id],
                ['BCOM-402', 'Management Accounting', 'Internal reporting for management decision-making and control.', 4, 4, 'core', bcomDept.id],
                ['BCOM-501', 'Financial Management', 'Corporate finance, capital structure, and dividend policies.', 4, 5, 'core', bcomDept.id],
                ['BCOM-502', 'GST Law & Practice', 'Comprehensive study of Goods and Services Tax in India.', 3, 5, 'elective', bcomDept.id],
                ['BCOM-601', 'Investment Management', 'Portfolio theory, stock market analysis, and risk management.', 4, 6, 'core', bcomDept.id]
            ];

            for (const course of defaultCourses) {
                await run(`
                    INSERT INTO courses (code, name, description, credits, semester, type, dept_id)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `, course);
            }
            console.log('Courses seeded.');
        }

        // Seed Timetable if empty
        const timetableCount = await get('SELECT COUNT(*) as count FROM timetable');
        if (timetableCount.count === 0) {
            console.log('Seeding initial timetable data...');
            const defaultSlots = [
                // Monday BCA
                ['Monday', '9:00 – 10:00', 'Java', 'core', bcaDept.id],
                ['Monday', '10:00 – 11:00', 'DBMS', 'core', bcaDept.id],
                ['Monday', '11:00 – 11:15', 'B R E A K', 'break', bcaDept.id],
                ['Monday', '11:15 – 12:15', 'Web Dev', 'elective', bcaDept.id],
                ['Monday', '12:15 – 1:15', 'Maths', 'core', bcaDept.id],
                ['Monday', '1:15 – 2:00', 'L U N C H', 'break', bcaDept.id],
                ['Monday', '2:00 – 3:00', 'Java Lab', 'lab', bcaDept.id],
                ['Monday', '3:00 – 4:00', 'Java Lab', 'lab', bcaDept.id],
                
                // Tuesday BCA
                ['Tuesday', '9:00 – 10:00', 'DBMS', 'core', bcaDept.id],
                ['Tuesday', '10:00 – 11:00', 'Python', 'elective', bcaDept.id],
                ['Tuesday', '11:00 – 11:15', 'B R E A K', 'break', bcaDept.id],
                ['Tuesday', '11:15 – 12:15', 'Java', 'core', bcaDept.id],
                ['Tuesday', '12:15 – 1:15', 'OS', 'core', bcaDept.id],
                ['Tuesday', '1:15 – 2:00', 'L U N C H', 'break', bcaDept.id],
                ['Tuesday', '2:00 – 3:00', 'DBMS Lab', 'lab', bcaDept.id],
                ['Tuesday', '3:00 – 4:00', 'DBMS Lab', 'lab', bcaDept.id],

                // Monday BBA
                ['Monday', '9:00 – 10:00', 'Management', 'core', bbaDept.id],
                ['Monday', '10:00 – 11:00', 'Economics', 'core', bbaDept.id],
                ['Monday', '11:00 – 11:15', 'B R E A K', 'break', bbaDept.id],
                ['Monday', '11:15 – 12:15', 'Communication', 'core', bbaDept.id],
                ['Monday', '12:15 – 1:15', 'Finance', 'core', bbaDept.id],
                ['Monday', '1:15 – 2:00', 'L U N C H', 'break', bbaDept.id],
                ['Monday', '2:00 – 3:00', 'Stats', 'core', bbaDept.id],

                // Monday B.Com
                ['Monday', '9:00 – 10:00', 'Accounting', 'core', bcomDept.id],
                ['Monday', '10:00 – 11:00', 'Law', 'core', bcomDept.id],
                ['Monday', '11:00 – 11:15', 'B R E A K', 'break', bcomDept.id],
                ['Monday', '11:15 – 12:15', 'Taxation', 'core', bcomDept.id],
                ['Monday', '12:15 – 1:15', 'Auditing', 'core', bcomDept.id],
                ['Monday', '1:15 – 2:00', 'L U N C H', 'break', bcomDept.id],
                ['Monday', '2:00 – 3:00', 'Marketing', 'elective', bcomDept.id],

                // Tuesday BBA
                ['Tuesday', '9:00 – 10:00', 'OB', 'core', bbaDept.id],
                ['Tuesday', '10:00 – 11:00', 'HRM', 'core', bbaDept.id],
                ['Tuesday', '11:00 – 11:15', 'B R E A K', 'break', bbaDept.id],
                ['Tuesday', '11:15 – 12:15', 'Marketing', 'core', bbaDept.id],
                ['Tuesday', '12:15 – 1:15', 'Economics', 'core', bbaDept.id],
                ['Tuesday', '1:15 – 2:00', 'L U N C H', 'break', bbaDept.id],
                ['Tuesday', '2:00 – 3:00', 'Soft Skills', 'elective', bbaDept.id],

                // Tuesday B.Com
                ['Tuesday', '9:00 – 10:00', 'Costing', 'core', bcomDept.id],
                ['Tuesday', '10:00 – 11:00', 'Taxation', 'core', bcomDept.id],
                ['Tuesday', '11:00 – 11:15', 'B R E A K', 'break', bcomDept.id],
                ['Tuesday', '11:15 – 12:15', 'Accounting', 'core', bcomDept.id],
                ['Tuesday', '12:15 – 1:15', 'GST', 'core', bcomDept.id],
                ['Tuesday', '1:15 – 2:00', 'L U N C H', 'break', bcomDept.id],
                ['Tuesday', '2:00 – 3:00', 'Banking', 'elective', bcomDept.id]
            ];

            // Add other days for BCA, BBA, B.Com
            const days = ['Wednesday', 'Thursday', 'Friday', 'Saturday'];
            for (const day of days) {
                // BCA
                defaultSlots.push([day, '9:00 – 10:00', 'General Sub', 'core', bcaDept.id]);
                defaultSlots.push([day, '11:00 – 11:15', 'B R E A K', 'break', bcaDept.id]);
                defaultSlots.push([day, '1:15 – 2:00', 'L U N C H', 'break', bcaDept.id]);
                
                // BBA
                defaultSlots.push([day, '9:00 – 10:00', 'Business Sub', 'core', bbaDept.id]);
                defaultSlots.push([day, '11:00 – 11:15', 'B R E A K', 'break', bbaDept.id]);
                defaultSlots.push([day, '1:15 – 2:00', 'L U N C H', 'break', bbaDept.id]);

                // B.Com
                defaultSlots.push([day, '9:00 – 10:00', 'Commerce Sub', 'core', bcomDept.id]);
                defaultSlots.push([day, '11:00 – 11:15', 'B R E A K', 'break', bcomDept.id]);
                defaultSlots.push([day, '1:15 – 2:00', 'L U N C H', 'break', bcomDept.id]);
            }

            for (const slot of defaultSlots) {
                await run(`
                    INSERT INTO timetable (day, time_slot, subject_name, type, dept_id)
                    VALUES (?, ?, ?, ?, ?)
                `, slot);
            }
            console.log('Timetable entries seeded.');
        }

        // Seed Announcements if empty
        const announcementCount = await get('SELECT COUNT(*) as count FROM announcements');
        if (announcementCount.count === 0) {
            console.log('Seeding initial announcements...');
            const today = new Date().toLocaleDateString();
            await run(`
                INSERT INTO announcements (title, content, created_at, dept_id)
                VALUES (?, ?, ?, ?)
            `, ['BCA Semester End Examinations Schedule', 'The practical and theory examinations for Semesters IV and VI are scheduled to start from June 15th, 2026. Detailed timetable is available on the portal.', today, bcaDept.id]);

            await run(`
                INSERT INTO announcements (title, content, created_at, dept_id)
                VALUES (?, ?, ?, ?)
            `, ['Hands-on AWS Cloud & DevOps Workshop', 'The department is hosting a 2-day technical workshop on AWS Cloud Architecture and Linux Administration on June 5th-6th, 2026. Register via student dashboard.', today, bcaDept.id]);

            await run(`
                INSERT INTO announcements (title, content, created_at, dept_id)
                VALUES (?, ?, ?, ?)
            `, ['BBA Management Fest', 'Join us for the annual Management Fest on July 10th.', today, bbaDept.id]);

            await run(`
                INSERT INTO announcements (title, content, created_at, dept_id)
                VALUES (?, ?, ?, ?)
            `, ['B.Com Career Fair', 'Corporate recruiters visiting campus on July 15th.', today, bcomDept.id]);

            console.log('Announcements seeded.');
        }

        // Seed Educational Documents (Marks Cards) if empty
        const docCount = await get('SELECT COUNT(*) as count FROM educational_docs');
        if (docCount.count === 0) {
            console.log('Seeding initial marks cards...');
            const faculty = await get("SELECT id FROM users WHERE role = 'faculty' LIMIT 1");
            const today = new Date().toLocaleDateString();
            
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
                await run(`
                    INSERT INTO educational_docs (title, filename, original_name, file_size, manual_entry, uploaded_at, dept_id, uploaded_by)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                `, doc);
            }
            console.log('Marks cards seeded.');
         }

        // Seed Fake Attendance if empty
        const attendanceCount = await get('SELECT COUNT(*) as count FROM attendance');
        if (attendanceCount.count === 0) {
            console.log('Seeding initial attendance data...');
            const students = await all("SELECT * FROM users WHERE role = 'student'");
            const courses = await all("SELECT * FROM courses");
            const faculty = await get("SELECT id FROM users WHERE role = 'faculty' LIMIT 1");
            
            const today = new Date();
            const dates = [];
            for (let i = 0; i < 15; i++) {
                const date = new Date();
                date.setDate(today.getDate() - i);
                if (date.getDay() !== 0) { // Skip Sundays
                    dates.push(date.toISOString().split('T')[0]);
                }
            }

            for (const student of students) {
                const deptCourses = courses.filter(c => c.dept_id === student.dept_id);
                for (const course of deptCourses) {
                    for (const date of dates) {
                        const status = Math.random() > 0.15 ? 'present' : 'absent';
                        await run(`
                            INSERT INTO attendance (student_id, course_id, dept_id, date, status, marked_by)
                            VALUES (?, ?, ?, ?, ?, ?)
                        `, [student.id, course.id, student.dept_id, date, status, faculty.id]);
                    }
                }
            }
            console.log('Attendance data seeded.');
        }

    } catch (err) {
        console.error('Error seeding data:', err);
    }
}


module.exports = {
    db,
    run,
    get,
    all
};
