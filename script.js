// 하드코딩된 로그인 정보
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// 하드코딩된 활동 로그 데이터
const activityLogs = [
    { time: '2024-02-09 10:45:23', user: 'john@example.com', action: 'User logged in', status: 'success' },
    { time: '2024-02-09 10:42:15', user: 'admin@example.com', action: 'Updated settings', status: 'success' },
    { time: '2024-02-09 10:38:47', user: 'sarah@example.com', action: 'Failed login attempt', status: 'error' },
    { time: '2024-02-09 10:35:12', user: 'mike@example.com', action: 'Changed password', status: 'success' },
    { time: '2024-02-09 10:30:05', user: 'admin@example.com', action: 'System backup', status: 'warning' },
    { time: '2024-02-09 10:25:33', user: 'lisa@example.com', action: 'Uploaded file', status: 'success' },
    { time: '2024-02-09 10:20:18', user: 'tom@example.com', action: 'User logged in', status: 'success' },
    { time: '2024-02-09 10:15:44', user: 'admin@example.com', action: 'Database optimization', status: 'success' }
];

// DOM 요소
const loginPage = document.getElementById('loginPage');
const dashboardPage = document.getElementById('dashboardPage');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const loginError = document.getElementById('loginError');
const welcomeUser = document.getElementById('welcomeUser');

// 로그인 처리
loginForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // 로그인 성공
        loginError.textContent = '';
        showDashboard(username);
    } else {
        // 로그인 실패
        loginError.textContent = 'Invalid username or password';
    }
});

// 로그아웃 처리
logoutBtn.addEventListener('click', function() {
    showLogin();
});

// 로그인 화면 표시
function showLogin() {
    loginPage.classList.add('active');
    dashboardPage.classList.remove('active');
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    loginError.textContent = '';
}

// 대시보드 화면 표시
function showDashboard(username) {
    loginPage.classList.remove('active');
    dashboardPage.classList.add('active');
    welcomeUser.textContent = `Welcome, ${username}`;

    // 대시보드 데이터 로드
    loadDashboardData();
    updateCurrentTime();

    // 실시간 업데이트 시작
    startMonitoring();
}

// 대시보드 데이터 로드
function loadDashboardData() {
    // 활동 로그 테이블 채우기
    const activityTableBody = document.getElementById('activityTableBody');
    activityTableBody.innerHTML = '';

    activityLogs.forEach(log => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${log.time}</td>
            <td>${log.user}</td>
            <td>${log.action}</td>
            <td><span class="status-badge ${log.status}">${log.status}</span></td>
        `;
        activityTableBody.appendChild(row);
    });
}

// 현재 시간 업데이트
function updateCurrentTime() {
    const currentTimeElement = document.getElementById('currentTime');

    function update() {
        const now = new Date();
        const timeString = now.toLocaleString('ko-KR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        currentTimeElement.textContent = timeString;
    }

    update();
    setInterval(update, 1000);
}

// 실시간 모니터링 시작
function startMonitoring() {
    // 시스템 리소스 랜덤 업데이트
    setInterval(updateSystemResources, 3000);
}

// 시스템 리소스 업데이트
function updateSystemResources() {
    // CPU
    const cpuUsage = Math.floor(Math.random() * 30) + 30; // 30-60%
    document.getElementById('cpuProgress').style.width = cpuUsage + '%';
    document.getElementById('cpuValue').textContent = cpuUsage + '%';

    // Memory
    const memoryUsage = Math.floor(Math.random() * 20) + 50; // 50-70%
    document.getElementById('memoryProgress').style.width = memoryUsage + '%';
    document.getElementById('memoryValue').textContent = memoryUsage + '%';

    // Disk
    const diskUsage = Math.floor(Math.random() * 10) + 70; // 70-80%
    document.getElementById('diskProgress').style.width = diskUsage + '%';
    document.getElementById('diskValue').textContent = diskUsage + '%';

    // Network
    const networkUsage = Math.floor(Math.random() * 40) + 20; // 20-60%
    document.getElementById('networkProgress').style.width = networkUsage + '%';
    document.getElementById('networkValue').textContent = networkUsage + '%';

    // 통계 카드 애니메이션 업데이트
    updateStats();
}

// 통계 업데이트
function updateStats() {
    const totalUsers = document.getElementById('totalUsers');
    const activeSessions = document.getElementById('activeSessions');
    const totalRevenue = document.getElementById('totalRevenue');
    const alerts = document.getElementById('alerts');

    // 랜덤하게 약간씩 변경
    const currentUsers = parseInt(totalUsers.textContent.replace(',', ''));
    const newUsers = currentUsers + Math.floor(Math.random() * 3) - 1;
    totalUsers.textContent = newUsers.toLocaleString();

    const currentSessions = parseInt(activeSessions.textContent);
    const newSessions = Math.max(100, currentSessions + Math.floor(Math.random() * 5) - 2);
    activeSessions.textContent = newSessions;

    const currentRevenue = parseInt(totalRevenue.textContent.replace(/[$,]/g, ''));
    const newRevenue = currentRevenue + Math.floor(Math.random() * 100);
    totalRevenue.textContent = '$' + newRevenue.toLocaleString();

    const currentAlerts = parseInt(alerts.textContent);
    const newAlerts = Math.max(0, currentAlerts + Math.floor(Math.random() * 3) - 1);
    alerts.textContent = newAlerts;
}

// 페이지 로드 시 로그인 화면 표시
document.addEventListener('DOMContentLoaded', function() {
    showLogin();
});
