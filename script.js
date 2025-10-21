// Admin login
function openAdminLogin() { document.getElementById('adminModal').style.display = 'flex'; }
function closeAdminLogin() { document.getElementById('adminModal').style.display = 'none'; }
function openAdminPanel() {
    document.getElementById('adminPanel').style.display = 'flex';
    // default to Add tab when opening
    showAdminTab('add');
    // fetch rooms in background so view tab is ready
    fetchRooms();
}
function closeAdminPanel() { document.getElementById('adminPanel').style.display = 'none'; }

function showAdminTab(tab) {
    const addPanel = document.getElementById('adminAdd');
    const viewPanel = document.getElementById('adminView');
    const addBtn = document.getElementById('tabAddBtn');
    const viewBtn = document.getElementById('tabViewBtn');
    if (tab === 'add') {
        addPanel.style.display = 'block';
        viewPanel.style.display = 'none';
        addBtn.classList.add('active');
        viewBtn.classList.remove('active');
    } else {
        addPanel.style.display = 'none';
        viewPanel.style.display = 'block';
        addBtn.classList.remove('active');
        viewBtn.classList.add('active');
        // ensure rooms are refreshed when viewing
        fetchRooms();
    }
}

function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    fetch('http://127.0.0.1:5000/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) })
        .then(res => res.json()).then(data => {
            if (data.success) { closeAdminLogin(); openAdminPanel(); }
            else { document.getElementById('loginMessage').innerText = 'Invalid username or password'; }
        });
}

// Admin panel
function fetchRooms() {
    fetch('http://127.0.0.1:5000/rooms').then(res => res.json()).then(data => {
        const tbody = document.querySelector('#roomsTable tbody'); tbody.innerHTML = '';
        data.forEach(r => {
            const row = document.createElement('tr');
            row.innerHTML = `<td>${r.room_id}</td><td>${r.room_name}</td><td>${r.block}</td><td>${r.floor}</td><td>${r.department}</td><td>${r.class_name}</td><td>${r.type}</td><td>${r.faculty_name}</td><td><button onclick="deleteRoom(${r.room_id})">Delete</button></td>`;
            tbody.appendChild(row);
        });
    });
}

function addRoom() {
    const data = { room_name: document.getElementById('room_name').value, block: document.getElementById('block').value, floor: document.getElementById('floor').value, department: document.getElementById('department').value, class_name: document.getElementById('class_name').value, type: document.getElementById('type').value, faculty_name: document.getElementById('faculty_name').value };
    fetch('http://127.0.0.1:5000/add-room', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(() => { fetchRooms(); document.getElementById('room_name').value = ''; document.getElementById('block').value = ''; document.getElementById('floor').value = ''; document.getElementById('department').value = ''; document.getElementById('class_name').value = ''; document.getElementById('faculty_name').value = ''; });
}

function deleteRoom(id) { fetch(`http://127.0.0.1:5000/rooms/${id}`, { method: 'DELETE' }).then(() => fetchRooms()); }

// Search
function search() {
    const q = document.getElementById('search').value;
    fetch(`http://127.0.0.1:5000/search?q=${q}`).then(res => res.json()).then(data => {
        const tbody = document.querySelector('#resultsTable tbody'); tbody.innerHTML = '';
        if (data.length > 0) { document.getElementById('resultsSection').style.display = 'block'; data.forEach(r => { const row = document.createElement('tr'); row.innerHTML = `<td>${r.room_name}</td><td>${r.block}</td><td>${r.floor}</td><td>${r.class_name}</td><td>${r.faculty_name}</td>`; tbody.appendChild(row); }); } else { document.getElementById('resultsSection').style.display = 'none'; alert('No results found'); }
    });
}

// Department buttons
function showDept(dept) {
    fetch(`http://127.0.0.1:5000/department/${dept}`).then(res => res.json()).then(data => {
        const tbody = document.querySelector('#resultsTable tbody'); tbody.innerHTML = ''; document.getElementById('resultsSection').style.display = 'block';
        data.forEach(r => { const row = document.createElement('tr'); row.innerHTML = `<td>${r.room_name}</td><td>${r.block}</td><td>${r.floor}</td><td>${r.class_name}</td><td>${r.faculty_name}</td>`; tbody.appendChild(row); });
    });
}
