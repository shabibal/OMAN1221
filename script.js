document.addEventListener('DOMContentLoaded', () => {
    
    // --- THEME TOGGLE ---
    const themeToggle = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    themeToggle.innerHTML = currentTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';

    themeToggle.addEventListener('click', () => {
        const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        themeToggle.innerHTML = newTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });

    // --- DATABASE & STATE MANAGEMENT (using localStorage) ---
    const storageKey = 'hemmahPlatformData';
    let db = {
        users: [
            { id: 1, name: 'أحمد المعلم', email: 'teacher@demo.com', password: 'password', role: 'teacher' },
            { id: 2, name: 'محمد الطالب', email: 'student@demo.com', password: 'password', role: 'student' }
        ],
        courses: [
            { id: 101, name: 'رياضيات (1)', teacherId: 1 },
            { id: 102, name: 'علوم الحاسب', teacherId: 1 }
        ],
        content: {
            files: [],
            announcements: []
        },
        currentUser: null
    };

    // Load data from localStorage if it exists
    const storedData = localStorage.getItem(storageKey);
    if (storedData) {
        db = JSON.parse(storedData);
    }

    function saveToLocalStorage() {
        localStorage.setItem(storageKey, JSON.stringify(db));
    }

    // --- DOM ELEMENTS ---
    const authPage = document.getElementById('auth-page');
    const dashboardPage = document.getElementById('dashboard-page');
    const coursePage = document.getElementById('course-page');
    const mainHeader = document.getElementById('main-header');

    const loginSection = document.getElementById('login-section');
    const registerSection = document.getElementById('register-section');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const showRegisterLink = document.getElementById('show-register');
    const showLoginLink = document.getElementById('show-login');

    const userNameSpan = document.getElementById('user-name');
    const logoutBtn = document.getElementById('logout-btn');
    const dashboardLink = document.getElementById('dashboard-link');

    // Teacher View Elements
    const teacherView = document.getElementById('teacher-view');
    const studentView = document.getElementById('student-view');
    const coursesCount = document.getElementById('courses-count');
    const filesCount = document.getElementById('files-count');
    const announcementsCount = document.getElementById('announcements-count');
    const createCourseForm = document.getElementById('create-course-form');
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('file-input');
    const announcementForm = document.getElementById('announcement-form');
    const announcementCourseSelect = document.getElementById('announcement-course');

    // Student View Elements
    const studentCoursesList = document.getElementById('student-courses-list');
    const studentAnnouncementsList = document.getElementById('student-announcements-list');

    // Course Page Elements
    const backToDashboardBtn = document.getElementById('back-to-dashboard');
    const courseTitle = document.getElementById('course-title');
    const courseFilesList = document.getElementById('course-files-list');
    const courseAnnouncementsList = document.getElementById('course-announcements-list');
    
    // Rich text editor buttons
    const boldBtn = document.getElementById('bold-btn');
    const italicBtn = document.getElementById('italic-btn');
    const listBtn = document.getElementById('list-btn');
    const announcementContent = document.getElementById('announcement-content');

    // --- FUNCTIONS ---
    function showPage(pageId) {
        document.querySelectorAll('main > section').forEach(page => page.classList.add('hidden'));
        document.getElementById(pageId).classList.remove('hidden');
    }

    function showHeader() {
        mainHeader.classList.remove('hidden');
    }

    function hideHeader() {
        mainHeader.classList.add('hidden');
    }

    function renderDashboard() {
        if (!db.currentUser) return;

        showHeader();
        showPage('dashboard-page');
        userNameSpan.textContent = db.currentUser.name;

        if (db.currentUser.role === 'teacher') {
            teacherView.classList.remove('hidden');
            studentView.classList.add('hidden');
            renderTeacherDashboard();
        } else {
            studentView.classList.remove('hidden');
            teacherView.classList.add('hidden');
            renderStudentDashboard();
        }
    }

    function renderTeacherDashboard() {
        const teacherCourses = db.courses.filter(c => c.teacherId === db.currentUser.id);
        coursesCount.textContent = teacherCourses.length;
        filesCount.textContent = db.content.files.length;
        announcementsCount.textContent = db.content.announcements.length;

        // Populate course select for announcements
        announcementCourseSelect.innerHTML = '<option value="">اختر المادة</option>' +
            teacherCourses.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    }

    function renderStudentDashboard() {
        // For simplicity, student sees all courses
        studentCoursesList.innerHTML = db.courses.map(c => `
            <div class="course-item-card" data-course-id="${c.id}">
                <i class="fas fa-book"></i>
                <h4>${c.name}</h4>
            </div>
        `).join('');

        // Show latest 3 announcements
        const latestAnnouncements = db.content.announcements.sort((a,b) => b.timestamp - a.timestamp).slice(0, 3);
        studentAnnouncementsList.innerHTML = latestAnnouncements.map(a => {
            const course = db.courses.find(c => c.id === a.courseId);
            return `<li><strong>${a.title}</strong> - ${course ? course.name : 'N/A'}<br>${a.content}</li>`;
        }).join('');
    }

    function renderCoursePage(courseId) {
        const course = db.courses.find(c => c.id == courseId);
        if (!course) return;

        showPage('course-page');
        courseTitle.textContent = course.name;

        const files = db.content.files.filter(f => f.courseId == courseId);
        courseFilesList.innerHTML = files.length > 0 ? files.map(f => `
            <li>${f.name} <a href="${f.data}" download="${f.name}" class="link-style">تحميل</a></li>
        `).join('') : '<li>لا توجد ملفات بعد.</li>';

        const announcements = db.content.announcements.filter(a => a.courseId == courseId);
        courseAnnouncementsList.innerHTML = announcements.length > 0 ? announcements.map(a => `
            <li><strong>${a.title}</strong><br>${a.content}</li>
        `).join('') : '<li>لا توجد إعلانات بعد.</li>';
    }
    
    // --- EVENT LISTENERS ---
    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        loginSection.classList.add('hidden');
        registerSection.classList.remove('hidden');
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        registerSection.classList.add('hidden');
        loginSection.classList.remove('hidden');
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const user = db.users.find(u => u.email === email && u.password === password);
        if (user) {
            db.currentUser = user;
            saveToLocalStorage();
            renderDashboard();
        } else {
            alert('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
        }
    });

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const role = document.getElementById('register-role').value;
        
        if (db.users.some(u => u.email === email)) {
            alert('هذا البريد الإلكتروني مسجل بالفعل.');
            return;
        }

        const newUser = {
            id: Date.now(),
            name, email, password, role
        };
        db.users.push(newUser);
        saveToLocalStorage();
        alert('تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.');
        showLoginLink.click();
    });

    logoutBtn.addEventListener('click', () => {
        db.currentUser = null;
        saveToLocalStorage();
        hideHeader();
        showPage('auth-page');
    });

    dashboardLink.addEventListener('click', (e) => {
        e.preventDefault();
        renderDashboard();
    });

    // Teacher Actions
    createCourseForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const courseName = document.getElementById('course-name').value;
        const newCourse = {
            id: Date.now(),
            name: courseName,
            teacherId: db.currentUser.id
        };
        db.courses.push(newCourse);
        saveToLocalStorage();
        alert(`تم إنشاء مادة "${courseName}" بنجاح!`);
        createCourseForm.reset();
        renderTeacherDashboard();
    });

    // Drag and Drop for files
    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.style.borderColor = 'var(--primary-color)'; });
    dropzone.addEventListener('dragleave', () => { dropzone.style.borderColor = 'var(--border-color)'; });
    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.style.borderColor = 'var(--border-color)';
        handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', () => handleFiles(fileInput.files));

    function handleFiles(files) {
        const courseId = announcementCourseSelect.value; // Assume file is for the selected course
        if (!courseId) {
            alert('يرجى اختيار المادة أولاً من قائمة "نشر إعلان".');
            return;
        }
        Array.from(files).forEach(file => {
            const reader = new FileReader();
            reader.onload = (event) => {
                db.content.files.push({
                    id: Date.now() + Math.random(),
                    courseId: parseInt(courseId),
                    name: file.name,
                    data: event.target.result // Data URL for download
                });
                saveToLocalStorage();
                alert(`تم رفع الملف "${file.name}" بنجاح!`);
            };
            reader.readAsDataURL(file);
        });
    }

    announcementForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const courseId = parseInt(document.getElementById('announcement-course').value);
        const title = document.getElementById('announcement-title').value;
        const content = announcementContent.innerHTML;

        db.content.announcements.push({
            id: Date.now(),
            courseId,
            title,
            content,
            timestamp: Date.now()
        });
        saveToLocalStorage();
        alert('تم نشر الإعلان بنجاح!');
        announcementForm.reset();
        announcementContent.innerHTML = '';
        renderTeacherDashboard();
    });
    
    // Rich Text Editor
    boldBtn.addEventListener('click', () => document.execCommand('bold'));
    italicBtn.addEventListener('click', () => document.execCommand('italic'));
    listBtn.addEventListener('click', () => document.execCommand('insertUnorderedList'));

    // Course page navigation
    document.addEventListener('click', (e) => {
        if (e.target.closest('.course-item-card')) {
            const courseId = e.target.closest('.course-item-card').dataset.courseId;
            renderCoursePage(courseId);
        }
    });

    backToDashboardBtn.addEventListener('click', renderDashboard);

    // --- INITIAL LOAD ---
    if (db.currentUser) {
        renderDashboard();
    } else {
        showPage('auth-page');
    }
});