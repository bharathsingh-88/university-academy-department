/* ============================================= */
/*  BCA DEPARTMENT PORTAL — MAIN JAVASCRIPT      */
/*  Features: Smooth scroll, mobile menu,        */
/*  real-time database integrations, API auth,   */
/*  scroll animations, and custom dashboards.    */
/* ============================================= */

document.addEventListener('DOMContentLoaded', () => {

    // ---- DOM Elements Cache ----
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    const navLinkItems = document.querySelectorAll('.nav-link');
    const backToTopBtn = document.getElementById('backToTop');
    const contactForm = document.getElementById('contactForm');
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    const sections = document.querySelectorAll('section[id]');
    const statNumbers = document.querySelectorAll('.stat-number');

    // ---- Auth & Dashboard DOM Elements ----
    const authBtn = document.getElementById('authBtn');
    const navAuthItem = document.getElementById('navAuthItem');
    const loginModal = document.getElementById('loginModal');
    const closeLoginModal = document.getElementById('closeLoginModal');
    const loginForm = document.getElementById('loginForm');
    const loginUsername = document.getElementById('loginUsername');
    const loginPassword = document.getElementById('loginPassword');
    const loginError = document.getElementById('loginError');

    // Student Dashboard Elements
    const studentModal = document.getElementById('studentModal');
    const closeStudentModal = document.getElementById('closeStudentModal');
    const studentName = document.getElementById('studentName');
    const studentRegNo = document.getElementById('studentRegNo');
    const studentAnnouncements = document.getElementById('studentAnnouncements');
    const studentDocsList = document.getElementById('studentDocsList');
    const studentTimetableBody = document.getElementById('studentTimetableBody');

    // Faculty Dashboard Elements
    const facultyModal = document.getElementById('facultyModal');
    const closeFacultyModal = document.getElementById('closeFacultyModal');
    
    // Document Center Section Elements
    const docsSectionGrid = document.getElementById('docsSectionGrid');
    const docsSectionSearchInput = document.getElementById('docsSectionSearchInput');
    const docsSectionUploadForm = document.getElementById('docsSectionUploadForm');
    const docsSectionUploadBtn = document.getElementById('docsSectionUploadBtn');
    const docsSectionUploadSuccess = document.getElementById('docsSectionUploadSuccess');
    const docsUploadSidebarSection = document.getElementById('docsUploadSidebarSection');

    // Attendance Section Elements
    const attendanceCourseSection = document.getElementById('attendanceCourseSection');
    const attendanceDateSection = document.getElementById('attendanceDateSection');
    const attendanceStudentsListSection = document.getElementById('attendanceStudentsListSection');
    const markAttendanceFormSection = document.getElementById('markAttendanceFormSection');
    const saveAttendanceBtnSection = document.getElementById('saveAttendanceBtnSection');
    const attendanceSaveSuccessSection = document.getElementById('attendanceSaveSuccessSection');
    const studentAttendanceViewSection = document.getElementById('studentAttendanceViewSection');
    const facultyAttendanceViewSection = document.getElementById('facultyAttendanceViewSection');
    const studentAttendanceStatsSection = document.getElementById('studentAttendanceStatsSection');
    const studentAttendanceHistorySection = document.getElementById('studentAttendanceHistorySection');
    const facultyAttendanceStatsSection = document.getElementById('facultyAttendanceStatsSection');
    const attendanceFacultySidebarSection = document.getElementById('attendanceFacultySidebarSection');

    const widgetStudents = document.getElementById('widgetStudents');
    const widgetCourses = document.getElementById('widgetCourses');
    const widgetInquiries = document.getElementById('widgetInquiries');
    const addCourseForm = document.getElementById('addCourseForm');
    const addCourseSuccess = document.getElementById('addCourseSuccess');
    const uploadDocForm = document.getElementById('uploadDocForm');
    const uploadDocBtn = document.getElementById('uploadDocBtn');
    const uploadDocSuccess = document.getElementById('uploadDocSuccess');
    const addStudentForm = document.getElementById('addStudentForm');
    const addStudentSuccess = document.getElementById('addStudentSuccess');
    const inquiriesInbox = document.getElementById('inquiriesInbox');

    // Course Search & Dynamic Containers
    const courseSearchInput = document.getElementById('courseSearchInput');
    const coursesGrid = document.getElementById('coursesGrid');
    const timetableBody = document.getElementById('timetableBody');
    const announcementsTicker = document.getElementById('announcementsTicker');

    // Global session state
    let currentUser = null;

    // ========================================
    //   1. NAVBAR SCROLL EFFECT
    // ========================================
    function handleNavbarScroll() {
        if (window.scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    // ========================================
    //   2. BACK TO TOP BUTTON VISIBILITY
    // ========================================
    function handleBackToTop() {
        if (window.scrollY > 500) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ========================================
    //   3. ACTIVE NAV LINK HIGHLIGHTING
    // ========================================
    function setActiveNav(sectionId) {
        navLinkItems.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === sectionId) {
                link.classList.add('active');
            }
        });
    }

    function updateActiveSection() {
        const scrollPos = window.scrollY + window.innerHeight / 3;
        let currentSection = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            const sectionBottom = sectionTop + section.offsetHeight;

            if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
                currentSection = section.getAttribute('id');
            }
        });

        if (currentSection) {
            setActiveNav(currentSection);
        }
    }

    // ========================================
    //   4. MOBILE HAMBURGER MENU
    // ========================================
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });

    navLinkItems.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (navLinks.classList.contains('active') &&
            !navLinks.contains(e.target) &&
            !hamburger.contains(e.target)) {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // ========================================
    //   5. SMOOTH SCROLLING FOR NAV LINKS
    // ========================================
    navLinkItems.forEach(link => {
        link.addEventListener('click', (e) => {
            if (link.classList.contains('nav-link-auth')) return; // Auth button handles separately
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);

            if (targetSection) {
                const navbarHeight = navbar.offsetHeight;
                const targetPosition = targetSection.offsetTop - navbarHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ========================================
    //   6. SCROLL ANIMATIONS (Intersection Observer)
    // ========================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const scrollObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                const delay = entry.target.dataset.delay || 0;
                setTimeout(() => {
                    entry.target.classList.add('animated');
                }, delay);
                scrollObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    function addStaggerDelays() {
        const grids = document.querySelectorAll('.courses-grid, .faculty-grid');
        grids.forEach(grid => {
            const items = grid.querySelectorAll('.animate-on-scroll');
            items.forEach((item, index) => {
                item.dataset.delay = index * 100;
            });
        });
    }

    addStaggerDelays();
    animatedElements.forEach(element => {
        scrollObserver.observe(element);
    });

    // ========================================
    //   7. COUNTER ANIMATION (Hero Stats)
    // ========================================
    let countersAnimated = false;

    function animateCounters() {
        if (countersAnimated) return;

        statNumbers.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-count'));
            const duration = 2000;
            const step = target / (duration / 16);
            let current = 0;

            const updateCounter = () => {
                current += step;
                if (current < target) {
                    counter.textContent = Math.floor(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target;
                }
            };

            updateCounter();
        });

        countersAnimated = true;
    }

    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounters();
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counterObserver.observe(heroStats);
    }

    // ========================================
    //   8. CONTACT FORM SUBMISSION TO DATABASE
    // ========================================
    if (contactForm) {
        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');
        const messageInput = document.getElementById('message');
        const nameError = document.getElementById('nameError');
        const emailError = document.getElementById('emailError');
        const messageError = document.getElementById('messageError');
        const formSuccess = document.getElementById('formSuccess');
        const submitBtn = document.getElementById('submitBtn');

        function isValidEmail(email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(email);
        }

        function showError(input, errorSpan, message) {
            input.classList.add('error');
            errorSpan.textContent = message;
        }

        function clearError(input, errorSpan) {
            input.classList.remove('error');
            errorSpan.textContent = '';
        }

        nameInput.addEventListener('input', () => clearError(nameInput, nameError));
        emailInput.addEventListener('input', () => clearError(emailInput, emailError));
        messageInput.addEventListener('input', () => clearError(messageInput, messageError));

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            let isValid = true;

            if (nameInput.value.trim() === '') {
                showError(nameInput, nameError, 'Please enter your full name.');
                isValid = false;
            } else if (nameInput.value.trim().length < 2) {
                showError(nameInput, nameError, 'Name must be at least 2 characters long.');
                isValid = false;
            } else {
                clearError(nameInput, nameError);
            }

            if (emailInput.value.trim() === '') {
                showError(emailInput, emailError, 'Please enter your email address.');
                isValid = false;
            } else if (!isValidEmail(emailInput.value.trim())) {
                showError(emailInput, emailError, 'Please enter a valid email address.');
                isValid = false;
            } else {
                clearError(emailInput, emailError);
            }

            if (messageInput.value.trim() === '') {
                showError(messageInput, messageError, 'Please enter your message.');
                isValid = false;
            } else if (messageInput.value.trim().length < 10) {
                showError(messageInput, messageError, 'Message should be at least 10 characters long.');
                isValid = false;
            } else {
                clearError(messageInput, messageError);
            }

            if (isValid) {
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
                submitBtn.disabled = true;

                try {
                    const response = await fetch('/api/contact', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            name: nameInput.value,
                            email: emailInput.value,
                            subject: document.getElementById('subject').value,
                            message: messageInput.value
                        })
                    });

                    if (response.ok) {
                        formSuccess.classList.add('show');
                        contactForm.reset();
                        setTimeout(() => {
                            formSuccess.classList.remove('show');
                        }, 5000);
                    } else {
                        alert('Could not submit inquiry. Please try again.');
                    }
                } catch (err) {
                    console.error('Contact submit error:', err);
                    alert('Network error submitting contact form.');
                } finally {
                    submitBtn.innerHTML = '<span>Send Message</span><i class="fas fa-paper-plane"></i>';
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Document upload handling
    if (uploadDocForm) {
        uploadDocForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            uploadDocSuccess.textContent = '';
            
            const formData = new FormData();
            formData.append('title', document.getElementById('docTitle').value.trim());
            formData.append('document', document.getElementById('docFile').files[0]);

            uploadDocBtn.disabled = true;
            uploadDocBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';

            try {
                const res = await fetch('/api/admin/upload-doc', {
                    method: 'POST',
                    body: formData
                });

                const data = await res.json();
                
                if (res.ok) {
                    uploadDocSuccess.textContent = 'Document uploaded successfully!';
                    uploadDocSuccess.style.color = 'var(--success)';
                    uploadDocForm.reset();
                    loadDocuments();
                } else {
                    uploadDocSuccess.textContent = data.error || 'Failed to upload document.';
                    uploadDocSuccess.style.color = 'var(--error)';
                }
            } catch (err) {
                console.error('Upload doc error:', err);
                uploadDocSuccess.textContent = 'Server connection error.';
                uploadDocSuccess.style.color = 'var(--error)';
            } finally {
                uploadDocBtn.disabled = false;
                uploadDocBtn.innerHTML = '<span>Upload Document</span><i class="fas fa-file-upload"></i>';
            }
        });
    }

    // Manual Student Registration Form
    if (addStudentForm) {
        addStudentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            addStudentSuccess.textContent = '';
            const submitBtn = addStudentForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;

            const studentData = {
                fullName: document.getElementById('regFullName').value.trim(),
                regNo: document.getElementById('regNo').value.trim(),
                username: document.getElementById('regUsername').value.trim(),
                email: document.getElementById('regEmail').value.trim(),
                password: document.getElementById('regPassword').value
            };

            try {
                const res = await fetch('/api/admin/register-student', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(studentData)
                });

                const data = await res.json();
                
                if (res.ok) {
                    addStudentSuccess.textContent = 'Student registered successfully!';
                    addStudentSuccess.style.color = 'var(--success)';
                    addStudentForm.reset();
                    loadFacultyStats();
                    // Refresh attendance list if open
                    if (attendanceStudentsListSection) loadAttendanceStudentsSection();
                } else {
                    addStudentSuccess.textContent = data.error || 'Registration failed.';
                    addStudentSuccess.style.color = 'var(--error)';
                }
            } catch (err) {
                console.error('Add student error:', err);
                addStudentSuccess.textContent = 'Server connection error.';
                addStudentSuccess.style.color = 'var(--error)';
            } finally {
                submitBtn.disabled = false;
            }
        });
    }

    // ========================================
    //   9. DYNAMIC DATA LOADING (COURSES, TIMETABLE, ANNOUNCEMENTS)
    // ========================================

    // Render announcements in ticker banner
    async function loadAnnouncements() {
        try {
            const res = await fetch('/api/announcements');
            const data = await res.json();

            if (data.length > 0) {
                announcementsTicker.innerHTML = data.map(item => 
                    `<span class="ticker-item"><i class="fas fa-dot-circle text-primary"></i> <strong>${item.title}:</strong> ${item.content} (${item.created_at})</span>`
                ).join(' &nbsp; | &nbsp; ');
            }
        } catch (err) {
            console.error('Announcements load error:', err);
        }
    }

    // Load courses into HTML grid
    async function loadCourses(searchKeyword = '') {
        try {
            const url = searchKeyword ? `/api/courses?search=${encodeURIComponent(searchKeyword)}` : '/api/courses';
            const res = await fetch(url);
            const data = await res.json();

            if (data.length === 0) {
                coursesGrid.innerHTML = `<div class="no-results-message"><i class="fas fa-exclamation-circle"></i> No courses match your search criteria.</div>`;
                return;
            }

            coursesGrid.innerHTML = data.map(course => `
                <div class="course-card animated-on-scroll">
                    <div class="course-icon">
                        <i class="${getCourseIcon(course.code)}"></i>
                    </div>
                    <div class="course-content">
                        <h3>${course.code}: ${course.name}</h3>
                        <p>${course.description}</p>
                        <div class="course-meta">
                            <span><i class="fas fa-clock"></i> Semester ${course.semester}</span>
                            <span><i class="fas fa-${course.type === 'core' ? 'star' : 'fire'}"></i> ${course.type.toUpperCase()}</span>
                        </div>
                    </div>
                    <div class="course-hover-bar"></div>
                </div>
            `).join('');
        } catch (err) {
            console.error('Courses load error:', err);
            coursesGrid.innerHTML = `<div class="error-message">Failed to load courses from SQLite database.</div>`;
        }
    }

    function getCourseIcon(code) {
        if (code.includes('101')) return 'fas fa-code';
        if (code.includes('201')) return 'fas fa-project-diagram';
        if (code.includes('301')) return 'fas fa-database';
        if (code.includes('401')) return 'fas fa-globe';
        if (code.includes('402')) return 'fab fa-java';
        if (code.includes('501')) return 'fab fa-python';
        if (code.includes('502')) return 'fas fa-shield-alt';
        if (code.includes('601')) return 'fas fa-mobile-alt';
        return 'fas fa-book';
    }

    // Real-time search filter for courses
    if (courseSearchInput) {
        let searchTimeout;
        courseSearchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                loadCourses(e.target.value.trim());
            }, 300);
        });
    }

    // Load timetable from SQLite DB
    async function loadTimetable() {
        try {
            const res = await fetch('/api/timetable');
            const data = await res.json();
            
            // Reconstruct rows grouped by day
            const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const timeSlots = [
                '9:00 – 10:00', '10:00 – 11:00', '11:00 – 11:15', '11:15 – 12:15', 
                '12:15 – 1:15', '1:15 – 2:00', '2:00 – 3:00', '3:00 – 4:00'
            ];

            let html = '';
            
            days.forEach((day, index) => {
                html += `<tr>`;
                html += `<td class="day-cell">${day}</td>`;
                
                // Get slots for this day
                const daySlots = data.filter(item => item.day === day);
                
                // Keep track of index offsets for merged cells (breaks and lunch)
                timeSlots.forEach(slot => {
                    const slotData = daySlots.find(item => item.time_slot === slot);
                    
                    if (slot === '11:00 – 11:15') {
                        // Merged break cell for Monday, only draw once with rowspan
                        if (day === 'Monday') {
                            html += `<td class="break-cell" rowspan="6"><span class="break-label">B<br>R<br>E<br>A<br>K</span></td>`;
                        }
                    } else if (slot === '1:15 – 2:00') {
                        // Merged lunch cell
                        if (day === 'Monday') {
                            html += `<td class="break-cell lunch" rowspan="6"><span class="break-label">L<br>U<br>N<br>C<br>H</span></td>`;
                        }
                    } else {
                        if (slotData) {
                            if (slotData.subject_name === '—') {
                                html += `<td class="free-cell">${slotData.subject_name}</td>`;
                            } else {
                                html += `<td><span class="subject-tag ${slotData.type}">${slotData.subject_name}</span></td>`;
                            }
                        } else {
                            html += `<td class="free-cell">—</td>`;
                        }
                    }
                });
                
                html += `</tr>`;
            });

            if (timetableBody) timetableBody.innerHTML = html;
            
            // Also load into student timetable if relevant
            if (studentTimetableBody) {
                studentTimetableBody.innerHTML = html;
            }
        } catch (err) {
            console.error('Timetable loading error:', err);
        }
    }

    // ========================================
    //   10. AUTHENTICATION & LOGIN DIALOGS
    // ========================================
    
    // Toggle Login / Logout trigger or show Dashboard modal
    if (authBtn) {
        authBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (currentUser) {
                // Already logged in, open the correct dashboard
                if (currentUser.role === 'student') {
                    showStudentDashboard();
                } else if (currentUser.role === 'faculty') {
                    showFacultyDashboard();
                }
            } else {
                // Redirect to dedicated login page
                window.location.href = 'login.html';
            }
        });
    }

    // Close Login Modal
    closeLoginModal.addEventListener('click', () => {
        loginModal.classList.remove('active');
        document.body.style.overflow = '';
        loginError.textContent = '';
        loginForm.reset();
    });

    // Close Student Dashboard
    if (closeStudentModal) {
        closeStudentModal.addEventListener('click', () => {
            studentModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // Close Faculty Dashboard
    if (closeFacultyModal) {
        closeFacultyModal.addEventListener('click', () => {
            facultyModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // Close modals on overlay clicks
    window.addEventListener('click', (e) => {
        if (e.target === loginModal) {
            loginModal.classList.remove('active');
            document.body.style.overflow = '';
            loginForm.reset();
        }
        if (e.target === studentModal) {
            studentModal.classList.remove('active');
            document.body.style.overflow = '';
        }
        if (e.target === facultyModal) {
            facultyModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // Login Form Submit Handling
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            loginError.textContent = '';
            const submitBtn = document.getElementById('loginSubmitBtn');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        username: loginUsername.value.trim(),
                        password: loginPassword.value
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    currentUser = data.user;
                    updateUIForAuth();
                    loginModal.classList.remove('active');
                    loginForm.reset();
                    
                    // Route to correct portal dashboard
                    if (currentUser.role === 'student') {
                        showStudentDashboard();
                    } else if (currentUser.role === 'faculty') {
                        showFacultyDashboard();
                    }
                } else {
                    loginError.textContent = data.error || 'Login failed. Invalid username or password.';
                }
            } catch (err) {
                console.error('Login error:', err);
                loginError.textContent = 'Server connection failed.';
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Login</span><i class="fas fa-sign-in-alt"></i>';
            }
        });
    }

    // Logout handling
    function handleLogout() {
        fetch('/api/auth/logout', { method: 'POST' })
            .then(res => res.json())
            .then(data => {
                currentUser = null;
                document.body.classList.remove('logged-in');
                updateUIForAuth();
                studentModal.classList.remove('active');
                facultyModal.classList.remove('active');
                document.body.style.overflow = '';
                alert('You have logged out of the portal.');
            })
            .catch(err => console.error('Logout error:', err));
    }

    // Check existing authentication session on page load
    function checkAuthSession() {
        fetch('/api/auth/session')
            .then(res => res.json())
            .then(data => {
                if (data.loggedIn) {
                    currentUser = data.user;
                    updateUIForAuth();

                    // Reveal page content once authenticated
                    document.body.classList.remove('auth-loading');

                    // Load live contents after successful authentication
                    loadAnnouncements();
                    loadCourses();
                    loadTimetable();

                    // Auto-open dashboard if url has ?showDashboard=true
                    const urlParams = new URLSearchParams(window.location.search);
                    if (urlParams.get('showDashboard') === 'true') {
                        if (currentUser.role === 'student') showStudentDashboard();
                        else if (currentUser.role === 'faculty') showFacultyDashboard();
                        
                        // Clean up URL parameters without reloading
                        const newUrl = window.location.pathname;
                        window.history.replaceState({}, document.title, newUrl);
                    }
                } else {
                    // Redirect to login page if not logged in
                    window.location.href = 'login.html';
                }
            })
            .catch(err => {
                console.error('Session check error:', err);
                // Fallback redirect
                window.location.href = 'login.html';
            });
    }

    // Update Navbar buttons based on Auth State
    function updateUIForAuth() {
        if (currentUser) {
            document.body.classList.add('logged-in');
            // Update department names in UI
            const deptNameShortEls = document.querySelectorAll('.dept-name-short');
            const deptNameFullEls = document.querySelectorAll('.dept-name-full');
            
            deptNameShortEls.forEach(el => el.textContent = currentUser.deptName + ' Department');
            deptNameFullEls.forEach(el => el.textContent = currentUser.deptFullName);

            // Replace Login item in menu
            navAuthItem.innerHTML = `
                <div class="auth-user-dropdown">
                    <button class="nav-link-auth active-user-btn" id="portalDashboardBtn">
                        <i class="fas fa-user-circle"></i> Dashboard (${currentUser.fullName.split(' ')[0]})
                    </button>
                    <button class="nav-link-auth logout-btn-item" id="portalLogoutBtn">
                        <i class="fas fa-sign-out-alt"></i> Logout
                    </button>
                </div>
            `;
            
            // Re-bind listeners
            document.getElementById('portalDashboardBtn').addEventListener('click', (e) => {
                e.preventDefault();
                if (currentUser.role === 'student') showStudentDashboard();
                else if (currentUser.role === 'faculty') showFacultyDashboard();
            });

            document.getElementById('portalLogoutBtn').addEventListener('click', (e) => {
                e.preventDefault();
                handleLogout();
            });

            // Initialize sections data
             initAcademicSections();
         } else {
             navAuthItem.innerHTML = `<a href="login.html" id="authBtn" class="nav-link-auth"><i class="fas fa-sign-in-alt"></i> Login</a>`;
            // Re-bind click
            document.getElementById('authBtn').addEventListener('click', (e) => {
                e.preventDefault();
                window.location.href = 'login.html';
            });
        }
    }

    // Initialize data for Document Center and Attendance sections
    function initAcademicSections() {
        if (!currentUser) return;

        // Document Center Logic
        if (currentUser.role === 'faculty') {
            docsUploadSidebarSection.style.display = 'block';
        } else {
            docsUploadSidebarSection.style.display = 'none';
        }
        loadDocsSectionGrid();

        // Attendance Logic
        if (currentUser.role === 'faculty') {
            attendanceFacultySidebarSection.style.display = 'block';
            facultyAttendanceViewSection.style.display = 'block';
            studentAttendanceViewSection.style.display = 'none';
            loadAttendanceStudentsSection();
            loadAttendanceCoursesSection();
            loadFacultyAttendanceStatsSection();
        } else {
            attendanceFacultySidebarSection.style.display = 'none';
            facultyAttendanceViewSection.style.display = 'none';
            studentAttendanceViewSection.style.display = 'block';
            loadStudentAttendanceReportSection();
        }
    }

    // ========================================
    //   11. STUDENT PORTAL DASHBOARD ACTIONS
    // ========================================
    function showStudentDashboard() {
        studentModal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Load details
        studentName.textContent = currentUser.fullName;
        studentRegNo.textContent = currentUser.regNo;

        // Load student announcements
        fetch('/api/announcements')
            .then(res => res.json())
            .then(data => {
                if (data.length === 0) {
                    studentAnnouncements.innerHTML = '<p class="no-announcements">No announcements currently posted.</p>';
                    return;
                }
                studentAnnouncements.innerHTML = data.map(item => `
                    <div class="student-notice-card">
                        <span class="notice-date"><i class="fas fa-calendar-day"></i> ${item.created_at}</span>
                        <h5>${item.title}</h5>
                        <p>${item.content}</p>
                    </div>
                `).join('');
            })
            .catch(err => {
                studentAnnouncements.innerHTML = '<p class="error-message">Failed to load announcements.</p>';
            });

        loadDocuments();
    }

    // Load documents for student/faculty
    function loadDocuments() {
        if (!studentDocsList) return;

        fetch('/api/docs')
            .then(res => res.json())
            .then(data => {
                if (data.length === 0) {
                    studentDocsList.innerHTML = '<p class="no-results-message">No educational documents available.</p>';
                    return;
                }

                studentDocsList.innerHTML = data.map(doc => `
                    <div class="student-notice-card doc-card">
                        <div class="doc-info">
                            <h5>${doc.title}</h5>
                            <span class="doc-meta">
                                <i class="fas fa-user"></i> ${doc.uploaded_by_name} | 
                                <i class="fas fa-calendar-alt"></i> ${doc.uploaded_at} | 
                                <i class="fas fa-hdd"></i> ${(doc.file_size / 1024).toFixed(1)} KB
                            </span>
                        </div>
                        <a href="/uploads/${doc.filename}" target="_blank" class="btn btn-primary btn-sm" download="${doc.original_name}">
                            <i class="fas fa-download"></i> Download
                        </a>
                    </div>
                `).join('');
            })
            .catch(err => {
                console.error('Docs load error:', err);
                studentDocsList.innerHTML = '<p class="error-message">Failed to load documents.</p>';
            });
    }

    // ========================================
    //   12. FACULTY DASHBOARD ACTIONS
    // ========================================
    function showFacultyDashboard() {
        facultyModal.classList.add('active');
        document.body.style.overflow = 'hidden';

        loadFacultyStats();
        loadFacultyInbox();
        loadDocuments();
    }

    // ========================================
    //   13. DOCUMENT CENTER SECTION ACTIONS
    // ========================================
    async function loadDocsSectionGrid(searchKeyword = '') {
        if (!docsSectionGrid) return;

        try {
            const res = await fetch('/api/docs');
            const data = await res.json();

            let filteredDocs = data;
            if (searchKeyword) {
                const kw = searchKeyword.toLowerCase();
                filteredDocs = data.filter(doc => 
                    doc.title.toLowerCase().includes(kw) || 
                    doc.uploaded_by_name.toLowerCase().includes(kw) ||
                    doc.original_name.toLowerCase().includes(kw)
                );
            }

            if (filteredDocs.length === 0) {
                docsSectionGrid.innerHTML = `<div class="no-results-message"><i class="fas fa-search"></i> No documents found.</div>`;
                return;
            }

            docsSectionGrid.innerHTML = filteredDocs.map(doc => `
                <div class="doc-item-card animate-on-scroll">
                    <div class="doc-type-icon">
                        <i class="${doc.filename ? getFileIcon(doc.filename) : 'fas fa-pen-nib'}"></i>
                    </div>
                    <div class="doc-details">
                        <h5>${doc.title}</h5>
                        <div class="doc-info-row">
                            <span><i class="fas fa-user"></i> ${doc.uploaded_by_name}</span>
                            <span><i class="fas fa-calendar-alt"></i> ${doc.uploaded_at}</span>
                            ${doc.file_size ? `<span><i class="fas fa-hdd"></i> ${(doc.file_size / 1024).toFixed(1)} KB</span>` : ''}
                        </div>
                        ${doc.manual_entry ? `<div class="doc-manual-text">${doc.manual_entry}</div>` : ''}
                    </div>
                    <div class="doc-actions">
                        ${doc.filename ? `
                            <a href="/uploads/${doc.filename}" class="btn btn-primary btn-sm btn-full" download="${doc.original_name}">
                                <i class="fas fa-download"></i> Download
                            </a>
                        ` : ''}
                    </div>
                </div>
            `).join('');
        } catch (err) {
            console.error('Docs Section load error:', err);
            docsSectionGrid.innerHTML = `<div class="error-message">Failed to load document library.</div>`;
        }
    }

    function getFileIcon(filename) {
        const ext = filename.split('.').pop().toLowerCase();
        if (['pdf'].includes(ext)) return 'fas fa-file-pdf';
        if (['doc', 'docx'].includes(ext)) return 'fas fa-file-word';
        if (['xls', 'xlsx'].includes(ext)) return 'fas fa-file-excel';
        if (['ppt', 'pptx'].includes(ext)) return 'fas fa-file-powerpoint';
        if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return 'fas fa-file-image';
        if (['zip', 'rar', '7z'].includes(ext)) return 'fas fa-file-archive';
        if (['txt', 'md'].includes(ext)) return 'fas fa-file-alt';
        return 'fas fa-file';
    }

    // Search filter for docs section
    if (docsSectionSearchInput) {
        docsSectionSearchInput.addEventListener('input', (e) => {
            loadDocsSectionGrid(e.target.value.trim());
        });
    }

    // Faculty Section Upload Logic
    if (docsSectionUploadForm) {
        docsSectionUploadForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            docsSectionUploadSuccess.textContent = '';
            
            const formData = new FormData();
            formData.append('title', document.getElementById('docsSectionTitle').value.trim());
            const fileInput = document.getElementById('docsSectionFile');
            if (fileInput.files[0]) {
                formData.append('document', fileInput.files[0]);
            }
            formData.append('manualEntry', document.getElementById('docsSectionManual').value.trim());

            docsSectionUploadBtn.disabled = true;
            docsSectionUploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

            try {
                const res = await fetch('/api/admin/upload-doc', {
                    method: 'POST',
                    body: formData
                });

                const data = await res.json();
                
                if (res.ok) {
                    docsSectionUploadSuccess.textContent = 'Resource saved successfully!';
                    docsSectionUploadSuccess.style.color = 'var(--success)';
                    docsSectionUploadForm.reset();
                    loadDocsSectionGrid();
                } else {
                    docsSectionUploadSuccess.textContent = data.error || 'Upload failed.';
                    docsSectionUploadSuccess.style.color = 'var(--error)';
                }
            } catch (err) {
                console.error('Docs Section upload error:', err);
                docsSectionUploadSuccess.textContent = 'Network error.';
                docsSectionUploadSuccess.style.color = 'var(--error)';
            } finally {
                docsSectionUploadBtn.disabled = false;
                docsSectionUploadBtn.innerHTML = '<span>Save Resource</span><i class="fas fa-cloud-upload-alt"></i>';
            }
        });
    }

    // ========================================
    //   14. ATTENDANCE SECTION ACTIONS
    // ========================================

    // Faculty: Load courses for attendance dropdown
    async function loadAttendanceCoursesSection() {
        if (!attendanceCourseSection) return;
        try {
            const res = await fetch('/api/courses');
            const data = await res.json();
            attendanceCourseSection.innerHTML = '<option value="">-- Choose Course --</option>' + 
                data.map(c => `<option value="${c.id}">${c.code} - ${c.name}</option>`).join('');
        } catch (err) {
            console.error('Attendance courses load error:', err);
        }
    }

    // Faculty: Load students for marking
    async function loadAttendanceStudentsSection() {
        if (!attendanceStudentsListSection) return;
        try {
            const res = await fetch('/api/admin/students');
            const data = await res.json();
            
            attendanceStudentsListSection.innerHTML = data.map(s => `
                <div class="attendance-row" data-student-id="${s.id}">
                    <span class="student-name">${s.full_name} <small>(${s.reg_no})</small></span>
                    <div class="attendance-controls">
                        <button type="button" class="attendance-btn present active" data-status="present">P</button>
                        <button type="button" class="attendance-btn absent" data-status="absent">A</button>
                    </div>
                </div>
            `).join('');

            // Add toggle logic
            attendanceStudentsListSection.querySelectorAll('.attendance-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const row = btn.closest('.attendance-row');
                    row.querySelectorAll('.attendance-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                });
            });
        } catch (err) {
            console.error('Attendance students load error:', err);
            attendanceStudentsListSection.innerHTML = '<p class="error-message">Failed to load students.</p>';
        }
    }

    // Faculty: Mark attendance
    if (markAttendanceFormSection) {
        markAttendanceFormSection.addEventListener('submit', async (e) => {
            e.preventDefault();
            attendanceSaveSuccessSection.textContent = '';
            
            const courseId = attendanceCourseSection.value;
            const date = attendanceDateSection.value;
            const attendanceList = [];
            const manualRegNo = document.getElementById('manualRegNo').value.trim();
            const manualStatus = document.getElementById('manualStatus').value;

            attendanceStudentsListSection.querySelectorAll('.attendance-row').forEach(row => {
                const studentId = row.dataset.studentId;
                const status = row.querySelector('.attendance-btn.active').dataset.status;
                attendanceList.push({ studentId, status });
            });

            if (!courseId || !date) {
                alert('Please select course and date.');
                return;
            }

            saveAttendanceBtnSection.disabled = true;
            saveAttendanceBtnSection.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

            try {
                const res = await fetch('/api/admin/attendance', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        courseId, 
                        date, 
                        attendanceList,
                        manualEntry: manualRegNo ? { regNo: manualRegNo, status: manualStatus } : null
                    })
                });

                const data = await res.json();

                if (res.ok) {
                    attendanceSaveSuccessSection.textContent = 'Attendance saved successfully!';
                    attendanceSaveSuccessSection.style.color = 'var(--success)';
                    document.getElementById('manualRegNo').value = ''; // Reset manual field
                    loadFacultyAttendanceStatsSection();
                } else {
                    attendanceSaveSuccessSection.textContent = data.error || 'Failed to save attendance.';
                    attendanceSaveSuccessSection.style.color = 'var(--error)';
                }
            } catch (err) {
                console.error('Save attendance error:', err);
                attendanceSaveSuccessSection.textContent = 'Server connection error.';
                attendanceSaveSuccessSection.style.color = 'var(--error)';
            } finally {
                saveAttendanceBtnSection.disabled = false;
                saveAttendanceBtnSection.innerHTML = '<span>Save Attendance</span><i class="fas fa-save"></i>';
            }
        });
    }

    // Faculty: Load overall stats
    async function loadFacultyAttendanceStatsSection() {
        if (!facultyAttendanceStatsSection) return;
        try {
            const res = await fetch('/api/admin/attendance-stats');
            const data = await res.json();
            
            facultyAttendanceStatsSection.innerHTML = data.map(stat => {
                const percent = stat.total_records > 0 ? (stat.present_count / stat.total_records * 100).toFixed(1) : 0;
                return `
                    <div class="attendance-stat-card">
                        <h5>${stat.course_name}</h5>
                        <div class="stat-val">${stat.present_count} / ${stat.total_records}</div>
                        <div class="stat-percent ${percent >= 75 ? 'percent-high' : 'percent-low'}">${percent}% Attendance</div>
                    </div>
                `;
            }).join('');
        } catch (err) {
            console.error('Faculty attendance stats error:', err);
        }
    }

    // Student: Load report
    async function loadStudentAttendanceReportSection() {
        if (!studentAttendanceStatsSection || !studentAttendanceHistorySection) return;
        try {
            const res = await fetch('/api/student/attendance');
            const data = await res.json();
            
            // Render Stats
            studentAttendanceStatsSection.innerHTML = data.stats.map(stat => {
                const percent = stat.total_classes > 0 ? (stat.present_count / stat.total_classes * 100).toFixed(1) : 0;
                return `
                    <div class="attendance-stat-card">
                        <h5>${stat.course_name}</h5>
                        <div class="stat-val">${stat.present_count} / ${stat.total_classes}</div>
                        <div class="stat-percent ${percent >= 75 ? 'percent-high' : 'percent-low'}">${percent}% Attendance</div>
                    </div>
                `;
            }).join('');

            // Render History
            if (data.report.length === 0) {
                studentAttendanceHistorySection.innerHTML = '<p class="no-results-message">No attendance records found.</p>';
            } else {
                studentAttendanceHistorySection.innerHTML = data.report.map(item => `
                    <div class="history-item">
                        <div>
                            <div class="history-date">${item.date}</div>
                            <div class="history-course">${item.course_code}: ${item.course_name}</div>
                        </div>
                        <div class="history-status ${item.status}">${item.status}</div>
                    </div>
                `).join('');
            }
        } catch (err) {
            console.error('Student attendance report error:', err);
            studentAttendanceHistorySection.innerHTML = '<p class="error-message">Failed to load report.</p>';
        }
    }

    // Fetch metrics cards data
    function loadFacultyStats() {
        fetch('/api/admin/stats')
            .then(res => res.json())
            .then(data => {
                widgetStudents.textContent = data.studentsCount;
                widgetCourses.textContent = data.coursesCount;
                widgetInquiries.textContent = data.inquiriesCount;
            })
            .catch(err => console.error('Stats fetch error:', err));
    }

    // Fetch contact forms inquiries
    function loadFacultyInbox() {
        fetch('/api/admin/inquiries')
            .then(res => res.json())
            .then(data => {
                if (data.length === 0) {
                    inquiriesInbox.innerHTML = '<div class="no-inquiries"><i class="fas fa-inbox"></i> No inquiries found in database.</div>';
                    return;
                }

                inquiriesInbox.innerHTML = data.map(item => `
                    <div class="inquiry-message-card">
                        <div class="message-meta">
                            <span class="message-sender"><i class="fas fa-user-circle"></i> <strong>${item.name}</strong> (${item.email})</span>
                            <span class="message-time">${item.created_at}</span>
                        </div>
                        <div class="message-subject"><strong>Subject:</strong> ${item.subject}</div>
                        <div class="message-body">${item.message}</div>
                    </div>
                `).join('');
            })
            .catch(err => {
                inquiriesInbox.innerHTML = '<div class="error-message">Failed to load inquiries.</div>';
            });
    }

    // Add course submission handling
    if (addCourseForm) {
        addCourseForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            addCourseSuccess.textContent = '';
            
            const submitBtn = addCourseForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;

            const courseData = {
                code: document.getElementById('courseCode').value.trim(),
                name: document.getElementById('courseName').value.trim(),
                description: document.getElementById('courseDesc').value.trim(),
                credits: parseInt(document.getElementById('courseCredits').value),
                semester: parseInt(document.getElementById('courseSem').value),
                type: document.getElementById('courseType').value
            };

            try {
                const res = await fetch('/api/admin/courses', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(courseData)
                });

                const data = await res.json();
                
                if (res.ok) {
                    addCourseSuccess.textContent = 'Course registered successfully!';
                    addCourseSuccess.style.color = 'var(--success)';
                    addCourseForm.reset();
                    
                    // Refresh database courses lists
                    loadCourses();
                    loadFacultyStats();
                } else {
                    addCourseSuccess.textContent = data.error || 'Failed to add course.';
                    addCourseSuccess.style.color = 'var(--error)';
                }
            } catch (err) {
                console.error('Add course error:', err);
                addCourseSuccess.textContent = 'Server connection error.';
                addCourseSuccess.style.color = 'var(--error)';
            } finally {
                submitBtn.disabled = false;
            }
        });
    }

    // ========================================
    //   13. COMBINED SCROLL HANDLING
    // ========================================
    let ticking = false;

    function onScroll() {
        if (!ticking) {
            requestAnimationFrame(() => {
                handleNavbarScroll();
                handleBackToTop();
                updateActiveSection();
                ticking = false;
            });
            ticking = true;
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });

    // ========================================
    //   14. INITIAL CALLS ON PAGE LOAD
    // ========================================
    handleNavbarScroll();
    handleBackToTop();
    updateActiveSection();

    // Load live contents (begins with authentication check)
    checkAuthSession();

    // Trigger hero elements to fade in
    setTimeout(() => {
        const heroAnimations = document.querySelectorAll('.hero-section .animate-on-scroll');
        heroAnimations.forEach((el, index) => {
            setTimeout(() => {
                el.classList.add('animated');
            }, index * 200);
        });
    }, 300);

});
