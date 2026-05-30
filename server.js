// server.js
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Express Session configuration
app.use(session({
    secret: 'bca_secret_key_12345',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 2, // 2 hours
        secure: false // Set to true if running HTTPS
    }
}));

// Serve project root files directly
app.use(express.static(path.join(__dirname)));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Serve uploads folder statically
app.use('/uploads', express.static(uploadsDir));

// Serve root images folder and parent stylesheet
app.use('/images', express.static(path.join(__dirname, 'images')));
app.get('/parent-style.css', (req, res) => {
    res.sendFile(path.join(__dirname, 'style.css'));
});

// Authentication Middlewares
function checkAuth(req, res, next) {
    if (req.session.userId) {
        next();
    } else {
        res.status(410).json({ error: 'Unauthorized. Please login.' });
    }
}

function checkRole(role) {
    return (req, res, next) => {
        if (req.session.role === role) {
            next();
        } else {
            res.status(403).json({ error: 'Forbidden. Access restricted.' });
        }
    };
}

// ==========================================
//          AUTHENTICATION ENDPOINTS
// ==========================================

// Login Route
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    console.log('Login attempt:', { username, bodyKeys: Object.keys(req.body), contentType: req.headers['content-type'] });
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    try {
        const user = await db.get(`
            SELECT u.*, d.name as dept_name, d.full_name as dept_full_name 
            FROM users u 
            LEFT JOIN departments d ON u.dept_id = d.id 
            WHERE u.username = ?
        `, [username]);
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid username or password.' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid username or password.' });
        }

        // Save session data
        req.session.userId = user.id;
        req.session.role = user.role;
        req.session.username = user.username;
        req.session.fullName = user.full_name;
        req.session.regNo = user.reg_no;
        req.session.deptId = user.dept_id;
        req.session.deptName = user.dept_name;
        req.session.deptFullName = user.dept_full_name;

        res.json({
            message: 'Login successful.',
            user: {
                username: user.username,
                fullName: user.full_name,
                role: user.role,
                regNo: user.reg_no,
                email: user.email,
                deptId: user.dept_id,
                deptName: user.dept_name,
                deptFullName: user.dept_full_name
            }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: 'Server error during login.' });
    }
});

// Logout Route
app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Could not log out.' });
        }
        res.clearCookie('connect.sid');
        res.json({ message: 'Logout successful.' });
    });
});

// Check Session Status
app.get('/api/auth/session', (req, res) => {
    if (req.session.userId) {
        res.json({
            loggedIn: true,
            user: {
                username: req.session.username,
                fullName: req.session.fullName,
                role: req.session.role,
                regNo: req.session.regNo,
                deptId: req.session.deptId,
                deptName: req.session.deptName,
                deptFullName: req.session.deptFullName
            }
        });
    } else {
        res.json({ loggedIn: false });
    }
});

// ==========================================
//          PUBLIC DATA ENDPOINTS
// ==========================================

// Get Announcements
app.get('/api/announcements', checkAuth, async (req, res) => {
    try {
        const deptId = req.session.deptId;
        const list = await db.all('SELECT * FROM announcements WHERE dept_id = ? ORDER BY id DESC', [deptId]);
        res.json(list);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch announcements.' });
    }
});

// Get Courses (with optional keyword search)
app.get('/api/courses', checkAuth, async (req, res) => {
    const { search } = req.query;
    const deptId = req.session.deptId;
    try {
        let list;
        if (search) {
            list = await db.all('SELECT * FROM courses WHERE dept_id = ? AND (name LIKE ? OR code LIKE ? OR description LIKE ?)', [deptId, `%${search}%`, `%${search}%`, `%${search}%`]);
        } else {
            list = await db.all('SELECT * FROM courses WHERE dept_id = ?', [deptId]);
        }
        res.json(list);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch courses.' });
    }
});

// Get Timetable
app.get('/api/timetable', checkAuth, async (req, res) => {
    const deptId = req.session.deptId;
    try {
        const rows = await db.all('SELECT * FROM timetable WHERE dept_id = ?', [deptId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch timetable.' });
    }
});

// Get Educational Documents
app.get('/api/docs', checkAuth, async (req, res) => {
    const deptId = req.session.deptId;
    try {
        const rows = await db.all(`
            SELECT d.*, u.full_name as uploaded_by_name 
            FROM educational_docs d
            JOIN users u ON d.uploaded_by = u.id
            WHERE d.dept_id = ? 
            ORDER BY d.id DESC
        `, [deptId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch educational documents.' });
    }
});

// Submit Contact Inquiry
app.post('/api/contact', checkAuth, async (req, res) => {
    const { name, email, subject, message } = req.body;
    const deptId = req.session.deptId;
    if (!name || !email || !message) {
        return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    try {
        const today = new Date().toLocaleString();
        await db.run(`
            INSERT INTO contact_inquiries (name, email, subject, message, created_at, dept_id)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [name, email, subject || 'No Subject', message, today, deptId]);

        res.json({ message: 'Inquiry submitted successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to submit inquiry.' });
    }
});

// ==========================================
//          FACULTY PORTAL ENDPOINTS
// ==========================================

// Get Dashboard Statistics (Faculty only)
app.get('/api/admin/stats', checkAuth, checkRole('faculty'), async (req, res) => {
    const deptId = req.session.deptId;
    try {
        const students = await db.get("SELECT COUNT(*) as count FROM users WHERE role = 'student' AND dept_id = ?", [deptId]);
        const courses = await db.get("SELECT COUNT(*) as count FROM courses WHERE dept_id = ?", [deptId]);
        const inquiries = await db.get("SELECT COUNT(*) as count FROM contact_inquiries WHERE dept_id = ?", [deptId]);
        
        res.json({
            studentsCount: students.count,
            coursesCount: courses.count,
            inquiriesCount: inquiries.count
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve admin statistics.' });
    }
});

// Get Contact Inquiries List (Faculty only)
app.get('/api/admin/inquiries', checkAuth, checkRole('faculty'), async (req, res) => {
    const deptId = req.session.deptId;
    try {
        const inquiries = await db.all('SELECT * FROM contact_inquiries WHERE dept_id = ? ORDER BY id DESC', [deptId]);
        res.json(inquiries);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch contact inquiries.' });
    }
});

// Add a Course (Faculty only)
app.post('/api/admin/courses', checkAuth, checkRole('faculty'), async (req, res) => {
    const { code, name, description, credits, semester, type } = req.body;
    const deptId = req.session.deptId;
    if (!code || !name || !type) {
        return res.status(400).json({ error: 'Course code, name, and type are required.' });
    }

    try {
        await db.run(`
            INSERT INTO courses (code, name, description, credits, semester, type, dept_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [code, name, description, credits || 3, semester || 1, type, deptId]);
        res.json({ message: 'Course added successfully.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to add course.' });
    }
});

// Upload Educational Document (Faculty only)
app.post('/api/admin/upload-doc', checkAuth, checkRole('faculty'), upload.single('document'), async (req, res) => {
    const { title, manualEntry } = req.body;
    const file = req.file;
    const deptId = req.session.deptId;
    const userId = req.session.userId;

    if (!title) {
        return res.status(400).json({ error: 'Title is required.' });
    }

    try {
        const today = new Date().toLocaleString();
        await db.run(`
            INSERT INTO educational_docs (title, filename, original_name, file_size, manual_entry, uploaded_at, dept_id, uploaded_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            title, 
            file ? file.filename : null, 
            file ? file.originalname : null, 
            file ? file.size : null, 
            manualEntry || null,
            today, 
            deptId, 
            userId
        ]);

        res.json({ message: 'Resource saved successfully.' });
    } catch (err) {
        console.error('Upload error:', err);
        res.status(500).json({ error: 'Failed to save resource.' });
    }
});

// ==========================================
//          ATTENDANCE ENDPOINTS
// ==========================================

// Get Students in Department (Faculty only)
app.get('/api/admin/students', checkAuth, checkRole('faculty'), async (req, res) => {
    const deptId = req.session.deptId;
    try {
        const students = await db.all(`
            SELECT id, full_name, reg_no, email 
            FROM users 
            WHERE role = 'student' AND dept_id = ?
            ORDER BY full_name ASC
        `, [deptId]);
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch students.' });
    }
});

// Save Attendance (Faculty only)
app.post('/api/admin/attendance', checkAuth, checkRole('faculty'), async (req, res) => {
    const { courseId, date, attendanceList, manualEntry } = req.body;
    const deptId = req.session.deptId;
    const facultyId = req.session.userId;

    if (!courseId || !date || (!attendanceList && !manualEntry)) {
        return res.status(400).json({ error: 'Invalid attendance data.' });
    }

    try {
        // Save list attendance
        if (attendanceList && Array.isArray(attendanceList)) {
            for (const record of attendanceList) {
                await db.run(`
                    INSERT INTO attendance (student_id, course_id, dept_id, date, status, marked_by)
                    VALUES (?, ?, ?, ?, ?, ?)
                `, [record.studentId, courseId, deptId, date, record.status, facultyId]);
            }
        }

        // Save manual entry if provided
        if (manualEntry && manualEntry.regNo) {
            const student = await db.get("SELECT id FROM users WHERE reg_no = ? AND dept_id = ?", [manualEntry.regNo, deptId]);
            if (student) {
                await db.run(`
                    INSERT INTO attendance (student_id, course_id, dept_id, date, status, marked_by)
                    VALUES (?, ?, ?, ?, ?, ?)
                `, [student.id, courseId, deptId, date, manualEntry.status, facultyId]);
            } else {
                return res.status(404).json({ error: `Student with Reg No ${manualEntry.regNo} not found in your department.` });
            }
        }

        res.json({ message: 'Attendance marked successfully.' });
    } catch (err) {
        console.error('Attendance save error:', err);
        res.status(500).json({ error: 'Failed to save attendance.' });
    }
});

// Get Student Attendance Report (Student only)
app.get('/api/student/attendance', checkAuth, checkRole('student'), async (req, res) => {
    const studentId = req.session.userId;
    try {
        const report = await db.all(`
            SELECT a.date, a.status, c.name as course_name, c.code as course_code
            FROM attendance a
            JOIN courses c ON a.course_id = c.id
            WHERE a.student_id = ?
            ORDER BY a.date DESC
        `, [studentId]);

        // Calculate stats
        const stats = await db.all(`
            SELECT 
                c.name as course_name,
                COUNT(*) as total_classes,
                SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_count
            FROM attendance a
            JOIN courses c ON a.course_id = c.id
            WHERE a.student_id = ?
            GROUP BY c.id
        `, [studentId]);

        res.json({ report, stats });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch attendance report.' });
    }
});

// Get Attendance Statistics (Faculty only)
app.get('/api/admin/attendance-stats', checkAuth, checkRole('faculty'), async (req, res) => {
    const deptId = req.session.deptId;
    try {
        const stats = await db.all(`
            SELECT 
                c.name as course_name,
                COUNT(*) as total_records,
                SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_count
            FROM attendance a
            JOIN courses c ON a.course_id = c.id
            WHERE a.dept_id = ?
            GROUP BY c.id
        `, [deptId]);
        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch attendance stats.' });
    }
});

// Manual Student Registration (Faculty only)
app.post('/api/admin/register-student', checkAuth, checkRole('faculty'), async (req, res) => {
    const { username, password, email, regNo, fullName } = req.body;
    const deptId = req.session.deptId;

    if (!username || !password || !email || !fullName) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.run(`
            INSERT INTO users (username, password, email, role, reg_no, full_name, dept_id)
            VALUES (?, ?, ?, 'student', ?, ?, ?)
        `, [username, hashedPassword, email, regNo || null, fullName, deptId]);

        res.json({ message: 'Student registered successfully.' });
    } catch (err) {
        if (err.message && err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: 'Username or Registration Number already exists.' });
        }
        console.error('Registration error:', err);
        res.status(500).json({ error: 'Failed to register student.' });
    }
});


// Start Server
app.listen(PORT, () => {
    console.log(`BCA Department Portal server running on port ${PORT}`);
    console.log(`Local Access: http://localhost:${PORT}`);
});
