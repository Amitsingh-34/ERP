// --- DATA STORE (Simulated Database) ---
const DB = {
    users: JSON.parse(localStorage.getItem('cg_users')) || [
        { id: 1, code: 'ADM-001', name: 'Admin User', role: 'Admin', email: 'admin@cg.com', password: '123', phone: '9876543210', joinDate: '2022-01-01' },
        { id: 2, code: 'HR-001', name: 'HR Manager', role: 'HR', email: 'hr@cg.com', password: '123', phone: '9876543211', joinDate: '2022-02-15' },
        { id: 3, code: 'EMP-001', name: 'John Doe', role: 'Employee', email: 'emp@cg.com', password: '123', phone: '9876543212', joinDate: '2023-01-10' },
        { id: 4, code: 'EMP-002', name: 'Jane Smith', role: 'Employee', email: 'jane@cg.com', password: '123', phone: '9876543213', joinDate: '2023-03-05' }
    ],
    attendance: JSON.parse(localStorage.getItem('cg_attendance')) || [],
    leaves: JSON.parse(localStorage.getItem('cg_leaves')) || []
};


let currentUser = null;


// --- AUTH FUNCTIONS ---
function init() {
    document.getElementById('current-date').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if(localStorage.getItem('cg_logged_user')) {
        currentUser = JSON.parse(localStorage.getItem('cg_logged_user'));
        loadApp();
    }
}


function handleLogin() {
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-password').value;
   
    const user = DB.users.find(u => u.email === email && u.password === pass);
   
    if(user) {
        currentUser = user;
        localStorage.setItem('cg_logged_user', JSON.stringify(user));
        showToast(`Welcome back, ${user.name}`, 'success');
        loadApp();
    } else {
        showToast('Invalid credentials', 'error');
    }
}


function handleLogout() {
    currentUser = null;
    localStorage.removeItem('cg_logged_user');
    document.getElementById('app-container').style.display = 'none';
    document.getElementById('auth-container').style.display = 'flex';
    showToast('Logged out successfully', 'success');
}


function showForgotPassword() {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('forgot-form').style.display = 'block';
}


function showLogin() {
    document.getElementById('forgot-form').style.display = 'none';
    document.getElementById('login-form').style.display = 'block';
}


function handlePasswordReset() {
    showToast('Reset link sent to your email (Simulated)', 'success');
    showLogin();
}


// --- APP INITIALIZATION ---
function loadApp() {
    document.getElementById('auth-container').style.display = 'none';
    document.getElementById('app-container').style.display = 'flex'; // Fix to flex for sidebar layout
   
    // Update User Profile in Sidebar
    document.getElementById('mini-name').textContent = currentUser.name;
    document.getElementById('mini-role').textContent = currentUser.role;
    document.getElementById('mini-avatar').src = `https://picsum.photos/seed/${currentUser.email}/100/100`;


    // RBAC: Show/Hide Menu Items
    const adminItems = document.querySelectorAll('.role-admin-only');
    adminItems.forEach(el => {
        el.style.display = (currentUser.role === 'Admin' || currentUser.role === 'HR') ? 'flex' : 'none';
    });


    // Load Dashboard based on Role
    navigate('dashboard');
    renderProfile();
}


function navigate(sectionId) {
    // Update UI Active State
    document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
   
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    // Find nav item containing the onclick with sectionId
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        if(item.getAttribute('onclick').includes(sectionId)) {
            item.classList.add('active');
        }
    });


    // Update Header
    document.getElementById('page-title').textContent = sectionId.charAt(0).toUpperCase() + sectionId.slice(1);


    // Render specific section data
    if(sectionId === 'dashboard') renderDashboard();
    if(sectionId === 'employees') renderEmployeeTable();
    if(sectionId === 'attendance') renderAttendanceTable();
    if(sectionId === 'leaves') renderLeavesTable();
   
    // Handle Attendance Buttons visibility
    const actionArea = document.getElementById('attendance-action-area');
    if(currentUser.role === 'Employee' && sectionId === 'attendance') {
        actionArea.style.display = 'block';
        updateAttendanceButtons();
    } else {
        actionArea.style.display = 'none';
    }


    // Mobile: Close sidebar after nav
    if(window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.remove('show');
    }
}


function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('show');
}


// --- DASHBOARD LOGIC ---
function renderDashboard() {
    if (currentUser.role === 'Admin') {
        document.getElementById('admin-stats').style.display = 'grid';
        document.getElementById('employee-stats').style.display = 'none';
       
        // Calc Stats
        const totalEmp = DB.users.filter(u => u.role !== 'Admin').length;
        const today = new Date().toISOString().split('T')[0];
        const present = DB.attendance.filter(a => a.date === today).length;
        const pendingLeaves = DB.leaves.filter(l => l.status === 'Pending').length;


        document.getElementById('stat-total-emp').textContent = totalEmp;
        document.getElementById('stat-present-today').textContent = present;
        document.getElementById('stat-pending-leaves').textContent = pendingLeaves;
    } else {
        document.getElementById('admin-stats').style.display = 'none';
        document.getElementById('employee-stats').style.display = 'grid';
       
        // My Stats
        const today = new Date().toISOString().split('T')[0];
        const myAtt = DB.attendance.find(a => a.userId === currentUser.id && a.date === today);
       
        document.getElementById('stat-my-status').textContent = myAtt ? (myAtt.checkOut ? 'Completed' : 'Working') : 'Absent';
        document.getElementById('stat-my-hours').textContent = myAtt && myAtt.workHours ? myAtt.workHours : '0h 0m';
        document.getElementById('stat-leave-bal').textContent = '12'; // Mock static balance
    }
}


// --- PROFILE LOGIC ---
function renderProfile() {
    const u = currentUser;
    document.getElementById('profile-img').src = `https://picsum.photos/seed/${u.email}/300/300`;
    document.getElementById('profile-name').textContent = u.name;
    document.getElementById('profile-code').textContent = `Code: ${u.code}`;
    document.getElementById('profile-email').textContent = u.email;
    document.getElementById('profile-phone').textContent = u.phone;
    document.getElementById('profile-join').textContent = u.joinDate;
   
    const badge = document.getElementById('profile-role-badge');
    badge.textContent = u.role;
    badge.className = `badge ${u.role.toLowerCase()}`;
}


// --- EMPLOYEE MANAGEMENT (ADMIN) ---
function renderEmployeeTable(filterText = '') {
    const tbody = document.querySelector('#employee-table tbody');
    tbody.innerHTML = '';
   
    const filtered = DB.users.filter(u =>
        u.name.toLowerCase().includes(filterText.toLowerCase()) ||
        u.email.toLowerCase().includes(filterText.toLowerCase())
    );


    filtered.forEach(u => {
        if(u.role === 'Admin') return; // Hide admin from list
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src="https://picsum.photos/seed/${u.email}/40/40" style="border-radius:50%"></td>
            <td>${u.code}</td>
            <td>${u.name}</td>
            <td><span class="badge ${u.role.toLowerCase()}">${u.role}</span></td>
            <td>${u.email}</td>
            <td>
                <button class="btn btn-sm" style="width:auto" onclick="deleteUser(${u.id})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function filterEmployees(val) {
    renderEmployeeTable(val);
}


function registerEmployee() {
    const name = document.getElementById('new-emp-name').value;
    const role = document.getElementById('new-emp-role').value;
    const email = document.getElementById('new-emp-email').value;
    const phone = document.getElementById('new-emp-phone').value;


    if(!name || !email) {
        showToast('Please fill required fields', 'error');
        return;
    }


    // Auto Code
    const prefix = role === 'HR' ? 'HR' : 'EMP';
    const count = DB.users.filter(u => u.role === role).length + 1;
    const code = `${prefix}-00${count}`;


    const newUser = {
        id: Date.now(),
        code,
        name,
        role,
        email,
        password: '123', // Default password
        phone,
        joinDate: new Date().toISOString().split('T')[0]
    };


    DB.users.push(newUser);
    localStorage.setItem('cg_users', JSON.stringify(DB.users));
   
    showToast('Employee Registered Successfully', 'success');
    closeModal('add-employee-modal');
    renderEmployeeTable();
   
    // Clear inputs
    document.getElementById('new-emp-name').value = '';
    document.getElementById('new-emp-email').value = '';
}


// --- ATTENDANCE LOGIC ---
function handleCheckIn() {
    const today = new Date().toISOString().split('T')[0];
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
   
    // Check if already checked in
    const existing = DB.attendance.find(a => a.userId === currentUser.id && a.date === today);
    if(existing) return;


    const record = {
        id: Date.now(),
        userId: currentUser.id,
        date: today,
        checkIn: time,
        checkOut: null,
        workHours: null,
        status: 'Present'
    };


    DB.attendance.push(record);
    localStorage.setItem('cg_attendance', JSON.stringify(DB.attendance));
   
    showToast(`Checked In at ${time}`, 'success');
    updateAttendanceButtons();
    renderAttendanceTable();
    renderDashboard(); // Update stats
}


function handleCheckOut() {
    const today = new Date().toISOString().split('T')[0];
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });


    const record = DB.attendance.find(a => a.userId === currentUser.id && a.date === today);
    if(record) {
        record.checkOut = time;
        // Calculate Hours (Simple diff)
        const inMins = parseInt(record.checkIn.split(':')[0])*60 + parseInt(record.checkIn.split(':')[1]); // roughly
        const outMins = parseInt(time.split(':')[0])*60 + parseInt(time.split(':')[1]);
        const diff = outMins - inMins;
        const hours = Math.floor(diff / 60);
        const mins = diff % 60;
        record.workHours = `${hours}h ${mins}m`;
       
        // Late Entry Logic (Mock: After 10:00 AM is late)
        const inHour = parseInt(record.checkIn.split(':')[0]);
        if(inHour >= 10) record.status = 'Late Entry';
        else record.status = 'Present';


        localStorage.setItem('cg_attendance', JSON.stringify(DB.attendance));
       
        showToast(`Checked Out. Total: ${record.workHours}`, 'success');
        updateAttendanceButtons();
        renderAttendanceTable();
        renderDashboard();
    }
}


function updateAttendanceButtons() {
    const today = new Date().toISOString().split('T')[0];
    const record = DB.attendance.find(a => a.userId === currentUser.id && a.date === today);
   
    const btnIn = document.getElementById('btn-checkin');
    const btnOut = document.getElementById('btn-checkout');


    if(!record) {
        btnIn.disabled = false;
        btnIn.style.opacity = '1';
        btnOut.disabled = true;
        btnOut.style.opacity = '0.5';
    } else if (!record.checkOut) {
        btnIn.disabled = true;
        btnIn.style.opacity = '0.5';
        btnOut.disabled = false;
        btnOut.style.opacity = '1';
    } else {
        btnIn.disabled = true;
        btnIn.style.opacity = '0.5';
        btnOut.disabled = true;
        btnOut.style.opacity = '0.5';
    }
}


function renderAttendanceTable() {
    const tbody = document.querySelector('#attendance-table tbody');
    tbody.innerHTML = '';
   
    // Admin/HR sees all, Employee sees self
    let records = [];
    if(currentUser.role === 'Admin' || currentUser.role === 'HR') {
        records = DB.attendance; // Show all, sort by date desc
    } else {
        records = DB.attendance.filter(a => a.userId === currentUser.id);
    }


    records.sort((a,b) => new Date(b.date) - new Date(a.date)); // Newest first


    records.forEach(r => {
        const u = DB.users.find(user => user.id === r.userId);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${r.date}</td>
            <td>${u ? u.name : 'Unknown'}</td>
            <td>${r.checkIn}</td>
            <td>${r.checkOut || '--'}</td>
            <td>${r.workHours || '--'}</td>
            <td><span class="badge" style="background:${r.status === 'Late Entry' ? 'var(--warning)' : 'var(--success)'}">${r.status}</span></td>
        `;
        tbody.appendChild(tr);
    });
}


// --- LEAVE MANAGEMENT ---
function applyLeave() {
    const type = document.getElementById('leave-type').value;
    const date = document.getElementById('leave-date').value;
    const reason = document.getElementById('leave-reason').value;


    if(!date || !reason) {
        showToast('Please provide date and reason', 'error');
        return;
    }


    const req = {
        id: Date.now(),
        userId: currentUser.id,
        type,
        date,
        reason,
        status: 'Pending' // Pending -> Recommended (HR) -> Approved/Rejected (Admin)
    };


    DB.leaves.push(req);
    localStorage.setItem('cg_leaves', JSON.stringify(DB.leaves));
    showToast('Leave Application Submitted', 'success');
    renderLeavesTable();
    renderDashboard(); // Update pending count
}


function renderLeavesTable() {
    const tbody = document.querySelector('#leave-table tbody');
    tbody.innerHTML = '';


    let records = [];
    // Admin sees all, HR sees all (to recommend), Employee sees own
    if(currentUser.role === 'Employee') {
        records = DB.leaves.filter(l => l.userId === currentUser.id);
    } else {
        records = DB.leaves;
    }
    records.sort((a,b) => b.id - a.id);


    records.forEach(l => {
        const u = DB.users.find(user => user.id === l.userId);
        const tr = document.createElement('tr');
       
        // Determine Actions based on Role and Status
        let actions = '';
        if(currentUser.role === 'Admin') {
            if(l.status === 'Pending' || l.status === 'Recommended') {
                actions = `
                    <button class="btn btn-sm btn-success" onclick="updateLeaveStatus(${l.id}, 'Approved')"><i class="fas fa-check"></i></button>
                    <button class="btn btn-sm btn-danger" onclick="updateLeaveStatus(${l.id}, 'Rejected')"><i class="fas fa-times"></i></button>
                `;
            }
        } else if (currentUser.role === 'HR') {
            if(l.status === 'Pending') {
                actions = `<button class="btn btn-sm" style="background:var(--accent); color:white;" onclick="updateLeaveStatus(${l.id}, 'Recommended')">Recommend</button>`;
            }
        }


        // Color status
        let badgeColor = 'var(--secondary)';
        if(l.status === 'Approved') badgeColor = 'var(--success)';
        if(l.status === 'Rejected') badgeColor = 'var(--danger)';
        if(l.status === 'Recommended') badgeColor = 'var(--accent)';


        tr.innerHTML = `
            <td>${u ? u.name : 'Unknown'}</td>
            <td>${l.type}</td>
            <td>${l.date}</td>
            <td>${l.reason}</td>
            <td><span class="badge" style="background:${badgeColor}">${l.status}</span></td>
            <td>${actions}</td>
        `;
        tbody.appendChild(tr);
    });
}


function updateLeaveStatus(id, newStatus) {
    const leave = DB.leaves.find(l => l.id === id);
    if(leave) {
        leave.status = newStatus;
        localStorage.setItem('cg_leaves', JSON.stringify(DB.leaves));
        showToast(`Leave ${newStatus}`, newStatus === 'Approved' ? 'success' : 'error');
        renderLeavesTable();
        renderDashboard();
    }
}


// --- UTILS ---
function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${msg}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3000);
}


function openModal(id) {
    document.getElementById(id).classList.add('active');
}


function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}


// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
}


// Initialize
init();
