// Auth & Navigation Logic
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupNavigation();

    // Page specific initializers
    if (window.location.pathname.includes('admin-dashboard.html')) {
        initAdminDashboard();
    } else if (window.location.pathname.includes('dashboard.html')) {
        initDashboard();
    } else if (window.location.pathname.includes('advisory.html')) {
        initAdvisory();
    } else if (window.location.pathname.includes('admin-equipment.html')) {
        initAdminEquipment();
    } else if (window.location.pathname.includes('equipment.html')) {
        initEquipment();
    }
});

function checkAuth() {
    const user = localStorage.getItem('agriUser');
    const isAuthPage = window.location.pathname.includes('index.html') || window.location.pathname.includes('signup.html');

    if (!user && !isAuthPage) {
        window.location.href = 'index.html';
    } else if (user && isAuthPage) {
        const userData = JSON.parse(user);
        if (userData.role === 'admin') {
            window.location.href = 'admin-dashboard.html';
        } else {
            window.location.href = 'dashboard.html';
        }
    }

    // Role Guard
    if (user && !isAuthPage) {
        const userData = JSON.parse(user);
        const isAdminPage = window.location.pathname.includes('admin-dashboard.html') || window.location.pathname.includes('admin-equipment.html');

        if (userData.role === 'admin' && !isAdminPage && !isAuthPage) {
            window.location.href = 'admin-dashboard.html'; // Admin shouldn't see farmer generic dashboard
        } else if (userData.role === 'farmer' && isAdminPage) {
            window.location.href = 'dashboard.html'; // Farmers can't see admin page
        }
    }

    if (user && !isAuthPage) {
        const userEl = document.getElementById('username-display');
        if (userEl) userEl.textContent = JSON.parse(user).name;
    }
}

function setupNavigation() {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('agriUser');
            window.location.href = 'index.html';
        });
    }
}

// Profile Modal Logic (Farmer read-only)
window.openProfileModal = function () {
    const user = getSafeStorage('agriUser');
    if (user && user.role !== 'admin') {
        const nameEl = document.getElementById('profile-name');
        if (nameEl) nameEl.textContent = user.name || 'N/A';
        const emailEl = document.getElementById('profile-email');
        if (emailEl) emailEl.textContent = user.email || 'N/A';
        const phoneEl = document.getElementById('profile-phone');
        if (phoneEl) phoneEl.textContent = user.phone || 'N/A';
        const cityEl = document.getElementById('profile-city');
        if (cityEl) cityEl.textContent = user.city || 'N/A';

        const modal = document.getElementById('profile-modal');
        if (modal) modal.classList.remove('hidden');
    }
}

window.closeProfileModal = function () {
    const modal = document.getElementById('profile-modal');
    if (modal) modal.classList.add('hidden');
}

// Login Function
window.handleLogin = function (e) {
    e.preventDefault();
    const roleRadios = document.getElementsByName('role');
    let selectedRole = 'farmer';

    for (let radio of roleRadios) {
        if (radio.checked) {
            selectedRole = radio.value;
            break;
        }
    }

    const password = document.getElementById('password').value;
    let name = "";
    let email = "";
    let phone = "";
    let city = "";
    let acres = "";

    // Parse role-specific fields
    if (selectedRole === 'farmer') {
        email = document.getElementById('email').value;
        const allUsers = getSafeStorage('agriUsers');
        const user = allUsers.find(u => u.email === email && u.role === 'farmer');
        
        if (!user || user.password !== password) {
            alert("Invalid email or password for Farmer.");
            return;
        }
        
        name = user.name;
        phone = user.phone;
        city = user.city;
        acres = user.acres || '';
    } else {
        const adminNameInput = document.getElementById('admin-name');
        name = adminNameInput ? adminNameInput.value : "Farm Administrator";

        if (name !== 'Farm Administrator' || password !== 'admin123') {
            alert("Invalid credentials. Please use Farm Administrator / admin123");
            return;
        }

        email = "admin@agri.com";
    }

    // Mock Auth
    localStorage.setItem('agriUser', JSON.stringify({ name, email, phone, city, acres, role: selectedRole }));

    if (selectedRole === 'admin') {
        window.location.href = 'admin-dashboard.html';
    } else {
        window.location.href = 'dashboard.html';
    }
}

// Signup Function
window.handleSignup = function (e) {
    e.preventDefault();
    
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const phone = document.getElementById('signup-phone').value;
    const city = document.getElementById('signup-city').value;
    const acres = document.getElementById('signup-acres').value;
    const password = document.getElementById('signup-password').value;
    
    let allUsers = getSafeStorage('agriUsers');
    if (!Array.isArray(allUsers)) allUsers = [];

    const existingUser = allUsers.find(u => u.email === email);
    if (existingUser) {
        alert("Email already registered!");
        return;
    }

    allUsers.push({
        id: 'usr_' + Date.now(),
        name: name,
        email: email,
        phone: phone,
        city: city,
        acres: acres,
        password: password,
        role: 'farmer',
        signupDate: new Date().toLocaleDateString()
    });
    
    localStorage.setItem('agriUsers', JSON.stringify(allUsers));
    alert("Sign up successful! Please log in.");
    window.location.href = 'index.html';
}

// Dashboard Logic
function initDashboard() {
    renderFarmerAlerts();

    const moistureEl = document.getElementById('soil-moisture');
    const tempEl = document.getElementById('temp');
    const humidityEl = document.getElementById('humidity');
    const weatherDescEl = document.getElementById('weather-desc');

    // Update Sensors every 3 seconds
    setInterval(() => {
        const moisture = sensorSimulation.getSoilMoisture();
        const temp = sensorSimulation.getTemperature();
        const humid = sensorSimulation.getHumidity();

        if (moistureEl) updateSensorCard(moistureEl, moisture, '%', 40);
        if (tempEl) tempEl.textContent = temp;
        if (humidityEl) humidityEl.textContent = humid;

        // Update chart dynamically
        if (window.farmerChart) {
            const now = new Date();
            const timeLabel = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0') + ':' + now.getSeconds().toString().padStart(2, '0');

            window.farmerChart.data.labels.push(timeLabel);
            window.farmerChart.data.labels.shift();

            window.farmerChart.data.datasets[0].data.push(moisture);
            window.farmerChart.data.datasets[0].data.shift();

            window.farmerChart.data.datasets[1].data.push(temp);
            window.farmerChart.data.datasets[1].data.shift();

            window.farmerChart.data.datasets[2].data.push(humid);
            window.farmerChart.data.datasets[2].data.shift();

            window.farmerChart.update();
        }
    }, 3000);

    // Water Pump Toggle Logic
    const pumpToggle = document.getElementById('pump-toggle');
    const pumpText = document.getElementById('pump-status-text');
    if (pumpToggle && pumpText) {
        pumpToggle.addEventListener('change', (e) => {
            if (e.target.checked) {
                pumpText.textContent = 'On';
                pumpText.style.background = '#d1fae5'; // green bg
                pumpText.style.color = '#065f46'; // green text
            } else {
                pumpText.textContent = 'Off';
                pumpText.style.background = '#e5e7eb'; // gray bg
                pumpText.style.color = '#4b5563'; // gray text
            }
        });
    }

    // Fetch actual weather using open source geocoding and weather api
    updateLocalWeather();

    // Initialize Charts
    initCharts();

    // Setup Issue Reporting form
    const alertForm = document.getElementById('report-issue-form');
    if (alertForm) {
        alertForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const type = document.getElementById('issue-type').value;
            const field = document.getElementById('issue-field').value;
            const desc = document.getElementById('issue-desc').value;

            // Always fetch latest array from storage to prevent overwrites
            let currentIssues = getSafeStorage('agriReportedIssues');
            if (!Array.isArray(currentIssues)) currentIssues = [];

            let user = getSafeStorage('agriUser');
            if (!user || user.length === 0 || !user.name) user = { name: 'Unknown Farmer' };

            currentIssues.push({
                id: `ISS-0${currentIssues.length + 1}`,
                farmerName: user.name,
                field: field,
                issueType: type,
                description: desc,
                date: new Date().toLocaleString(),
                status: "Open",
                severity: "High"
            });

            localStorage.setItem('agriReportedIssues', JSON.stringify(currentIssues));

            alert(`Issue "${type}" submitted successfully! Admins have been notified.`);
            alertForm.reset();
        });
    }
}

function initEquipment() {
    renderFarmerEquipmentRequests();

    // Setup Equipment Request form
    const equipForm = document.getElementById('equipment-request-form');
    if (equipForm) {
        equipForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const type = document.getElementById('equip-type').value;
            const duration = document.getElementById('equip-duration').value;
            const notes = document.getElementById('equip-notes').value;

            let currentRequests = getSafeStorage('agriEquipmentRequests');
            if (!Array.isArray(currentRequests)) currentRequests = [];

            let user = getSafeStorage('agriUser');
            if (!user || user.length === 0 || !user.name) user = { name: 'Unknown Farmer' };

            currentRequests.push({
                id: `EQR-0${currentRequests.length + 1}`,
                farmerName: user.name,
                farmerPhone: user.phone || 'N/A',
                equipmentType: type,
                durationDays: duration,
                notes: notes,
                dateRequested: new Date().toLocaleString(),
                status: "Pending"
            });

            localStorage.setItem('agriEquipmentRequests', JSON.stringify(currentRequests));
            renderFarmerEquipmentRequests();

            alert(`Request for "${type}" submitted successfully! Admins will review it shortly.`);
            equipForm.reset();
        });
    }
}

function renderFarmerEquipmentRequests() {
    const tbody = document.getElementById('farmer-equipment-requests-body');
    if (!tbody) return;

    tbody.innerHTML = '';
    const requests = getSafeStorage('agriEquipmentRequests');
    let user = getSafeStorage('agriUser');
    if (!user || !user.name) return;

    // Filter requests by the current farmer's name
    const myRequests = requests.filter(r => r.farmerName === user.name).sort((a, b) => new Date(b.dateRequested) - new Date(a.dateRequested));

    if (myRequests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 1.5rem; color: #6b7280; font-style: italic;">No rental requests found.</td></tr>';
        return;
    }

    myRequests.forEach(req => {
        let statusBadge = '';
        if (req.status === 'Pending') {
            statusBadge = '<span style="background: #fef08a; color: #854d0e; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600;">Pending</span>';
        } else if (req.status === 'Approved') {
            statusBadge = '<span style="background: #bbf7d0; color: #166534; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600;">Approved</span>';
        } else if (req.status === 'Rejected') {
            statusBadge = '<span style="background: #fecaca; color: #991b1b; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600;">Rejected</span>';
        } else {
            statusBadge = `<span style="background: #e5e7eb; color: #374151; padding: 0.2rem 0.6rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600;">${req.status}</span>`;
        }

        const html = `
            <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 1rem 0.75rem;">
                    <div style="font-weight: 600; color: var(--primary-dark);">${req.equipmentType}</div>
                </td>
                <td style="padding: 1rem 0.75rem; font-size: 0.9rem; color: #4b5563;">${req.durationDays} Days</td>
                <td style="padding: 1rem 0.75rem; font-size: 0.9rem; color: #4b5563;">${new Date(req.dateRequested).toLocaleDateString()}</td>
                <td style="padding: 1rem 0.75rem; font-size: 0.9rem; color: #4b5563;">${req.notes ? req.notes : '<span style="color: #9ca3af; font-style: italic;">No message provided</span>'}</td>
                <td style="padding: 1rem 0.75rem; text-align: right;">${statusBadge}</td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', html);
    });
}

function renderFarmerAlerts() {
    const container = document.getElementById('farmer-alerts-container');
    if (!container) return;

    container.innerHTML = '';
    const alerts = getSafeStorage('agriAlerts');

    if (!Array.isArray(alerts) || alerts.length === 0) return;

    // Get current farmer
    const user = getSafeStorage('agriUser');
    const farmerFirstName = (user && user.name) ? user.name.split(' ')[0] : '';

    // Get the farmer's signup date to filter out past alerts
    let signupDate = new Date(0);
    if (user && user.email) {
        const allUsers = getSafeStorage('agriUsers');
        const farmerRecord = allUsers.find(u => u.email === user.email);
        if (farmerRecord && farmerRecord.signupDate) {
            signupDate = new Date(farmerRecord.signupDate);
            signupDate.setHours(0, 0, 0, 0); // Normalize to start of day since it was saved as toLocaleDateString()
        }
    }

    // Filter alerts
    // We want to show:
    // 1. general alerts created ON or AFTER the farmer signed up
    // 2. Targeted alerts meant for this farmer (starts with "[For: FarmerFirstName]")
    const relevantAlerts = alerts.filter(alert => {
        // Exclude alerts from before this farmer signed up
        const alertDate = new Date(alert.date);
        if (alertDate < signupDate) return false;

        if (alert.title && alert.title.startsWith('[For: ')) {
            return alert.title.startsWith(`[For: ${farmerFirstName}]`);
        }
        return true; // It's a general alert
    });

    if (relevantAlerts.length === 0) return;

    // Show only the 3 most recent relevant alerts
    const recentAlerts = relevantAlerts.slice(-3).reverse();

    recentAlerts.forEach(alert => {
        let displayTitle = alert.title;
        // Strip the internal routing prefix for display
        if (displayTitle.startsWith('[For: ')) {
            displayTitle = displayTitle.replace(/^\[For:.*?\]\s*/, '');
        }
        let bgColor = '#eff6ff';
        let borderColor = '#bfdbfe';
        let iconColor = '#3b82f6';
        let icon = 'info';

        if (alert.severity === 'Warning') {
            bgColor = '#fefce8';
            borderColor = '#fde047';
            iconColor = '#eab308';
            icon = 'alert-triangle';
        } else if (alert.severity === 'Critical') {
            bgColor = '#fef2f2';
            borderColor = '#fecaca';
            iconColor = '#ef4444';
            icon = 'alert-octagon';
        }

        const html = `
            <div style="background: ${bgColor}; border: 1px solid ${borderColor}; border-radius: 0.5rem; padding: 1rem; margin-bottom: 1rem; display: flex; gap: 1rem; align-items: flex-start; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);">
                <i data-lucide="${icon}" style="color: ${iconColor}; flex-shrink: 0; margin-top: 0.1rem;"></i>
                <div>
                    <h4 style="margin: 0 0 0.25rem 0; font-size: 1rem; font-weight: 600; color: #1f2937;">${displayTitle}</h4>
                    <p style="margin: 0 0 0.5rem 0; font-size: 0.9rem; color: #4b5563; line-height: 1.4;">${alert.message}</p>
                    <span style="font-size: 0.75rem; color: #6b7280; font-weight: 500;">${new Date(alert.date).toLocaleString()}</span>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', html);
    });

    // Icons are initialized at the bottom of the HTML page, but if called late we would re-init them.
}

function updateSensorCard(element, value, unit, threshold) {
    element.textContent = value;
    const card = element.closest('.card');
    const badge = card.querySelector('.status-badge');

    if (value < threshold) {
        badge.textContent = "Low - Irrigation Needed";
        badge.className = "status-badge status-danger";
    } else {
        badge.textContent = "Optimal";
        badge.className = "status-badge status-optimal";
    }
}

function initCharts() {
    const ctx = document.getElementById('mainChart').getContext('2d');

    // Initial data matching the time labels
    const now = new Date();
    const generateTimeLabel = (minutesAgo) => {
        const d = new Date(now.getTime() - minutesAgo * 60000);
        return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0') + ':' + d.getSeconds().toString().padStart(2, '0');
    };

    // Creating realistic initial time labels from recent past matching 3-second intervals roughly or just some timeline
    window.farmerChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [generateTimeLabel(15), generateTimeLabel(12), generateTimeLabel(9), generateTimeLabel(6), generateTimeLabel(3), generateTimeLabel(0)],
            datasets: [{
                label: 'Soil Moisture (%)',
                data: [65, 62, 58, 55, 60, 63],
                borderColor: '#10b981',
                tension: 0.4,
                fill: true,
                backgroundColor: 'rgba(16, 185, 129, 0.1)'
            }, {
                label: 'Temperature (°C)',
                data: [22, 24, 28, 29, 26, 23],
                borderColor: '#f59e0b',
                tension: 0.4
            }, {
                label: 'Humidity (%)',
                data: [50, 52, 48, 45, 49, 51],
                borderColor: '#3b82f6',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

// Advisory Logic
function initAdvisory() {
    const form = document.getElementById('crop-advisor-form');
    const resultContainer = document.getElementById('advisory-results');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const season = document.getElementById('season').value;
        const soil = document.getElementById('soil').value;

        const recommendations = cropDatabase.filter(crop =>
            (crop.season === season || crop.season === 'All Year') &&
            crop.soil === soil
        );

        displayRecommendations(recommendations, resultContainer);
    });
}

function displayRecommendations(crops, container) {
    container.innerHTML = '';
    if (crops.length === 0) {
        container.innerHTML = '<p class="col-span-full text-center text-gray-500">No specific recommendations found for this combination. Try generic seasonal crops.</p>';
        return;
    }

    crops.forEach(crop => {
        const html = `
            <div class="crop-card fade-in">
                <div class="card-header">
                    <h3 class="font-bold text-lg text-green-700">${crop.name}</h3>
                    <span class="text-sm bg-gray-100 px-2 py-1 rounded">${crop.type}</span>
                </div>
                <div class="space-y-2 text-sm text-gray-600">
                    <p><strong>🕒 Growth Time:</strong> ${crop.growthDays} Days</p>
                    <p><strong>💊 Fertilizer:</strong> ${crop.fertilizer}</p>
                    <p><strong>💧 Water Needs:</strong> ${crop.waterNeeds}</p>
                    <div class="profit-badge">💰 ${crop.profitability} Profit Potential</div>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', html);
    });
}

function initAdminDashboard() {
    renderIssues();
    renderTasks();
    updateAdminStats();
    renderUsers();
    setupAlertForm();
    setupEditFarmerForm();
    setupReplyForm();
}

function initAdminEquipment() {
    renderEquipmentRequests();
}

function renderEquipmentRequests() {
    const tbody = document.getElementById('equipment-requests-body');
    if (!tbody) return;

    tbody.innerHTML = '';
    const requests = getSafeStorage('agriEquipmentRequests');

    // Filter out historical requests (only show Pending)
    const pendingRequests = requests.filter(r => r.status === 'Pending').sort((a, b) => new Date(b.dateRequested) - new Date(a.dateRequested));

    if (pendingRequests.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 1.5rem; color: #6b7280; font-style: italic;">No pending equipment requests.</td></tr>';
        return;
    }

    pendingRequests.forEach(req => {
        const html = `
            <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 1rem 0.75rem;">
                    <div style="font-weight: 500; color: #1f2937;">${req.farmerName}</div>
                    <div style="font-size: 0.8rem; color: #6b7280;"><i data-lucide="phone" style="width: 10px; height: 10px; display: inline;"></i> ${req.farmerPhone}</div>
                </td>
                <td style="padding: 1rem 0.75rem;">
                    <div style="font-weight: 600; color: var(--primary-dark);">${req.equipmentType}</div>
                </td>
                <td style="padding: 1rem 0.75rem;">
                    ${req.notes ? `<div style="font-size: 0.9rem; color: #4b5563;">${req.notes}</div>` : '<div style="font-size: 0.8rem; color: #9ca3af; font-style: italic;">No message provided</div>'}
                </td>
                <td style="padding: 1rem 0.75rem; font-size: 0.9rem; color: #4b5563;">${req.durationDays} Days</td>
                <td style="padding: 1rem 0.75rem; font-size: 0.9rem; color: #4b5563;">${new Date(req.dateRequested).toLocaleDateString()}</td>
                <td style="padding: 1rem 0.75rem; text-align: right;">
                    <button onclick="processEquipmentRequest('${req.id}', 'Approved')" style="background: #10b981; color: white; border: none; padding: 0.4rem 0.75rem; border-radius: 0.375rem; font-size: 0.8rem; cursor: pointer; margin-right: 0.5rem; transition: opacity 0.2s;" onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'">Approve</button>
                    <button onclick="processEquipmentRequest('${req.id}', 'Rejected')" style="background: #ef4444; color: white; border: none; padding: 0.4rem 0.75rem; border-radius: 0.375rem; font-size: 0.8rem; cursor: pointer; transition: opacity 0.2s;" onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'">Reject</button>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', html);
    });

    if (window.lucide) window.lucide.createIcons();
}

function renderUsers() {
    const tbody = document.getElementById('users-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';
    const allUsers = getSafeStorage('agriUsers');
    const farmers = allUsers.filter(u => u.role === 'farmer');

    if (farmers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 1rem; color: #6b7280;">No registered farmers found.</td></tr>';
        return;
    }

    farmers.forEach(u => {
        const html = `
            <tr style="border-bottom: 1px solid #f3f4f6; cursor: pointer; transition: background 0.2s;" onmouseover="this.style.background='#f9fafb'" onmouseout="this.style.background='transparent'" onclick="openAdminFarmerModal('${u.id}')" title="Click to edit farmer details">
                <td style="padding: 0.75rem; font-size: 0.9rem; color: #1f2937; font-weight: 500;">
                    ${u.name}
                </td>
                <td style="padding: 0.75rem; font-size: 0.9rem; color: #4b5563;">${u.email}</td>
                <td style="padding: 0.75rem; font-size: 0.9rem; color: #4b5563;">${u.phone || 'N/A'}</td>
                <td style="padding: 0.75rem; font-size: 0.9rem; color: #4b5563;">${u.city || 'Austin'}</td>
                <td style="padding: 0.75rem; font-size: 0.9rem; color: #6b7280;">${u.signupDate || new Date().toLocaleDateString()}</td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', html);
    });
}

function setupAlertForm() {
    const form = document.getElementById('send-alert-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('alert-title').value;
        const severity = document.getElementById('alert-severity').value;
        const message = document.getElementById('alert-message').value;

        let alerts = getSafeStorage('agriAlerts');
        if (!Array.isArray(alerts)) alerts = [];

        const newAlert = {
            id: 'ALT-' + Date.now(),
            title,
            severity,
            message,
            date: new Date().toISOString(),
            read: false
        };

        alerts.push(newAlert);

        // Keep only last 10 alerts
        if (alerts.length > 10) alerts.shift();

        localStorage.setItem('agriAlerts', JSON.stringify(alerts));
        alert('Alert broadcasted to all farmers!');
        form.reset();
    });
}

function getSafeStorage(key) {
    try {
        const data = localStorage.getItem(key);
        if (data) return JSON.parse(data);
    } catch (e) {
        console.error(`Error parsing ${key} from storage:`, e);
    }
    return [];
}

function renderIssues() {
    const list = document.getElementById('issue-list');
    if (!list) return;

    list.innerHTML = '';

    const currentIssues = getSafeStorage('agriReportedIssues');
    console.log("Admin Dashboard Reading Issues:", currentIssues);

    if (!Array.isArray(currentIssues)) {
        list.innerHTML = '<div style="padding: 2rem; text-align: center; color: #6b7280; font-style: italic;">Data parsing failed. Please reset cache.</div>';
        return;
    }

    // Sort issues: Critical/High first, then open, then by date
    const sortedIssues = [...currentIssues].sort((a, b) => {
        // Status sort
        if (a.status === 'Open' && b.status !== 'Open') return -1;
        if (a.status !== 'Open' && b.status === 'Open') return 1;

        // Severity sort (if both are Open)
        const severityWeight = { "Critical": 3, "High": 2, "Medium": 1, "Low": 0 };
        if (a.status === 'Open' && b.status === 'Open') {
            if (severityWeight[a.severity] > severityWeight[b.severity]) return -1;
            if (severityWeight[a.severity] < severityWeight[b.severity]) return 1;
        }

        // Date sort fallback
        return new Date(b.date) - new Date(a.date);
    });

    if (sortedIssues.length === 0) {
        list.innerHTML = '<div style="padding: 2rem; text-align: center; color: #6b7280; font-style: italic;">No active incident reports.</div>';
        return;
    }

    sortedIssues.forEach(issue => {
        const isResolved = issue.status === 'Resolved';
        let severityColor = "#6b7280";
        if (issue.severity === "Critical") severityColor = "#b91c1c"; // dark red
        else if (issue.severity === "High") severityColor = "#ea580c"; // orange
        else if (issue.severity === "Medium") severityColor = "#ca8a04"; // yellow
        else if (issue.severity === "Low") severityColor = "#16a34a"; // green

        const html = `
            <div class="issue-card ${isResolved ? 'resolved' : ''}" style="border-left-width: ${isResolved ? '4px' : '6px'}; border-left-color: ${isResolved ? 'var(--status-optimal)' : severityColor}; transition: all 0.2s ease;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.5rem;">
                    <div>
                        <span style="font-weight: 700; color: #1f2937; display: block; font-size: 1.05rem;">
                            ${issue.issueType}
                        </span>
                        ${!isResolved ? `<span style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; font-weight: bold; color: ${severityColor};">${issue.severity} PRIORITY</span>` : ''}
                    </div>
                    <span style="font-size: 0.8rem; color: #6b7280; background: #f3f4f6; padding: 0.2rem 0.5rem; border-radius: 1rem;">${new Date(issue.date).toLocaleDateString()}</span>
                </div>
                <p style="font-size: 0.95rem; color: #4b5563; margin-bottom: 0.75rem; line-height: 1.4;">${issue.description}</p>
                <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #e5e7eb; padding-top: 0.5rem;">
                    <div style="font-size: 0.8rem; color: #6b7280;">
                        <i data-lucide="map-pin" style="width: 12px; height: 12px; display: inline; vertical-align: middle;"></i> <strong>${issue.field}</strong> • 👤 ${issue.farmerName}
                    </div>
                    ${!isResolved ? `
                    <div style="display: flex; gap: 0.5rem;">
                        <button onclick="openReplyModal('${issue.id}', '${issue.farmerName.replace(/'/g, "\\'")}')" style="padding: 0.35rem 0.75rem; font-size: 0.85rem; font-weight: 500; background: white; color: var(--primary); border: 1px solid var(--primary); border-radius: 0.375rem; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='var(--primary)'; this.style.color='white';" onmouseout="this.style.background='white'; this.style.color='var(--primary)';">Reply</button>
                        <button onclick="resolveIssue('${issue.id}')" style="padding: 0.35rem 0.75rem; font-size: 0.85rem; font-weight: 500; background: white; color: var(--status-optimal); border: 1px solid var(--status-optimal); border-radius: 0.375rem; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='var(--status-optimal)'; this.style.color='white';" onmouseout="this.style.background='white'; this.style.color='var(--status-optimal)';">Resolve</button>
                    </div>` : '<span style="font-size: 0.8rem; color: var(--status-optimal); font-weight: 600;">✓ Resolved</span>'}
                </div>
            </div>
        `;
        list.insertAdjacentHTML('beforeend', html);
    });
}

function renderTasks() {
    const list = document.getElementById('task-list');
    if (!list) return;

    list.innerHTML = '';

    const activeTasks = getSafeStorage('agriFarmTasks');

    if (!Array.isArray(activeTasks)) {
        list.innerHTML = '<div style="padding: 2rem; text-align: center; color: #6b7280; font-style: italic;">Data parsing failed.</div>';
        return;
    }

    // Sort tasks: overdue > pending > completed
    const sortedTasks = [...activeTasks].sort((a, b) => {
        if (a.status === 'Overdue' && b.status !== 'Overdue') return -1;
        if (a.status !== 'Overdue' && b.status === 'Overdue') return 1;
        if (a.status === 'Completed' && b.status !== 'Completed') return 1;
        if (a.status !== 'Completed' && b.status === 'Completed') return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
    });

    if (sortedTasks.length === 0) {
        list.innerHTML = '<div style="padding: 2rem; text-align: center; color: #6b7280; font-style: italic;">No tasks in queue.</div>';
        return;
    }

    sortedTasks.forEach(task => {
        const isOverdue = task.status === 'Overdue';
        const isCompleted = task.status === 'Completed';

        let priorityBadge = '';
        if (!isCompleted && !isOverdue) {
            if (task.priority === 'High') priorityBadge = '<span style="font-size: 0.7rem; background: #fee2e2; color: #b91c1c; padding: 0.1rem 0.4rem; border-radius: 1rem; margin-left: 0.5rem; font-weight: bold;">HIGH</span>';
            else if (task.priority === 'Low') priorityBadge = '<span style="font-size: 0.7rem; background: #f0fdf4; color: #15803d; padding: 0.1rem 0.4rem; border-radius: 1rem; margin-left: 0.5rem;">LOW</span>';
        }

        const html = `
            <div class="task-card ${isOverdue ? 'overdue' : ''}" style="opacity: ${isCompleted ? '0.5' : '1'}; transition: all 0.2s; border-left-width: 4px;">
                <div style="flex-grow: 1;">
                    <div style="display: flex; align-items: center; margin-bottom: 0.35rem;">
                        <span style="font-weight: 700; font-size: 1.05rem; color: #1f2937;">${task.taskType}</span>
                        <span style="font-size: 0.75rem; padding: 0.15rem 0.5rem; border-radius: 1rem; background: ${isOverdue ? '#f87171' : '#e5e7eb'}; color: ${isOverdue ? 'white' : '#4b5563'}; margin-left: 0.5rem; font-weight: 600;">${task.crop}</span>
                        ${priorityBadge}
                    </div>
                    <p style="font-size: 0.9rem; color: #4b5563; margin-bottom: 0.5rem; line-height: 1.3;">${task.description}</p>
                    <div style="font-size: 0.8rem; color: #6b7280; display: flex; align-items: center; gap: 1rem;">
                        <span><i data-lucide="map" style="width: 12px; height: 12px; display: inline; vertical-align: middle;"></i> ${task.field}</span>
                        <span style="color: ${isOverdue ? 'var(--danger)' : '#6b7280'}; font-weight: ${isOverdue ? '600' : 'normal'};"><i data-lucide="calendar" style="width: 12px; height: 12px; display: inline; vertical-align: middle;"></i> Due: ${new Date(task.dueDate).toLocaleDateString()}</span>
                    </div>
                </div>
                ${!isCompleted ? `
                <div style="margin-left: 1rem;">
                    <button onclick="completeTask('${task.id}')" style="background: white; border: 2px solid #d1d5db; border-radius: 50%; width: 2.25rem; height: 2.25rem; display: flex; align-items: center; justify-content: center; cursor: pointer; color: #d1d5db; transition: all 0.2s;" title="Mark Complete" onmouseover="this.style.borderColor='var(--status-optimal)'; this.style.color='var(--status-optimal)';" onmouseout="this.style.borderColor='#d1d5db'; this.style.color='#d1d5db';">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    </button>
                </div>
                ` : '<div style="margin-left: 1rem; color: var(--status-optimal);"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>'}
            </div>
        `;
        list.insertAdjacentHTML('beforeend', html);
    });

    // Re-initialize icons for newly injected HTML
    if (window.lucide) window.lucide.createIcons();
}

function updateAdminStats() {
    const tasksEl = document.getElementById('stats-tasks');
    const issuesEl = document.getElementById('stats-issues');

    const activeSensorsEl = document.getElementById('stats-active-sensors');
    const offlineSensorsEl = document.getElementById('stats-offline-sensors');
    const offlineSectorsEl = document.getElementById('stats-offline-sectors');

    const currentTasks = getSafeStorage('agriFarmTasks');
    const currentIssues = getSafeStorage('agriReportedIssues');

    if (tasksEl) {
        const pending = currentTasks.filter(t => t.status !== 'Completed').length;
        tasksEl.textContent = pending;
    }

    if (issuesEl) {
        const open = currentIssues.filter(i => i.status === 'Open').length;
        issuesEl.textContent = open;
    }

    if (activeSensorsEl) activeSensorsEl.textContent = systemAnalytics.activeSensors || 42;
    if (offlineSensorsEl) offlineSensorsEl.textContent = systemAnalytics.offlineSensors || 2;
    if (offlineSectorsEl) {
        const offlineList = systemAnalytics.offlineSectors || [];
        offlineSectorsEl.textContent = offlineList.length ? '(' + offlineList.join(', ') + ')' : '';
    }
}

// Global actions for Admin
window.resolveIssue = function (id) {
    const currentIssues = getSafeStorage('agriReportedIssues');
    if (!Array.isArray(currentIssues)) return;
    const issueIndex = currentIssues.findIndex(i => i.id === id);
    if (issueIndex !== -1) {
        currentIssues[issueIndex].status = 'Resolved';
        localStorage.setItem('agriReportedIssues', JSON.stringify(currentIssues));
        initAdminDashboard();
    }
}

window.openReplyModal = function (issueId, farmerName) {
    const modal = document.getElementById('admin-reply-modal');
    if (modal) {
        document.getElementById('reply-issue-id').value = issueId;
        document.getElementById('reply-farmer-name').value = farmerName;
        document.getElementById('reply-farmer-display').textContent = farmerName;
        document.getElementById('reply-message').value = '';
        modal.classList.remove('hidden');
    }
}

window.closeReplyModal = function () {
    const modal = document.getElementById('admin-reply-modal');
    if (modal) modal.classList.add('hidden');
}

window.completeTask = function (id) {
    const currentTasks = getSafeStorage('agriFarmTasks');
    if (!Array.isArray(currentTasks)) return;
    const taskIndex = currentTasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
        currentTasks[taskIndex].status = 'Completed';
        localStorage.setItem('agriFarmTasks', JSON.stringify(currentTasks));
        initAdminDashboard();
    }
}

window.processEquipmentRequest = function (id, action) {
    const requests = getSafeStorage('agriEquipmentRequests');
    if (!Array.isArray(requests)) return;

    const reqIndex = requests.findIndex(r => r.id === id);
    if (reqIndex !== -1) {
        const req = requests[reqIndex];
        req.status = action;
        localStorage.setItem('agriEquipmentRequests', JSON.stringify(requests));

        // Notify the farmer
        sendSystemAlertToFarmer(
            req.farmerName,
            `Equipment Request ${action}`,
            `Your request for a ${req.equipmentType} for ${req.durationDays} days has been ${action.toLowerCase()} by the admin.`,
            action === 'Approved' ? 'Info' : 'Warning'
        );

        // Re-render
        renderEquipmentRequests();
    }
}

function sendSystemAlertToFarmer(farmerName, title, message, severity) {
    let alerts = getSafeStorage('agriAlerts');
    if (!Array.isArray(alerts)) alerts = [];

    // Note: In a real system, alerts would filter by farmer ID. 
    // Here we use the global alerts array but include the farmer's name in the title so they know it's for them.
    alerts.push({
        id: 'SYS-ALT-' + Date.now(),
        title: `[For: ${farmerName.split(' ')[0]}] ${title}`,
        severity: severity,
        message: message,
        date: new Date().toISOString(),
        read: false
    });

    if (alerts.length > 15) alerts.shift(); // keep last 15
    localStorage.setItem('agriAlerts', JSON.stringify(alerts));
}

// Admin Modal Logic
function setupReplyForm() {
    const form = document.getElementById('admin-reply-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const issueId = document.getElementById('reply-issue-id').value;
        const farmerName = document.getElementById('reply-farmer-name').value;
        const message = document.getElementById('reply-message').value;
        const resolveIssueCheck = document.getElementById('reply-resolve-check').checked;

        // Send the alert
        sendSystemAlertToFarmer(
            farmerName,
            `Admin Reply (Issue ${issueId})`,
            message,
            'Info'
        );

        // Optionally resolve the issue instantly
        if (resolveIssueCheck) {
            const currentIssues = getSafeStorage('agriReportedIssues');
            const issueIndex = currentIssues.findIndex(i => i.id === issueId);
            if (issueIndex !== -1) {
                currentIssues[issueIndex].status = 'Resolved';
                localStorage.setItem('agriReportedIssues', JSON.stringify(currentIssues));
            }
        }

        alert('Reply sent successfully!');
        closeReplyModal();
        renderIssues(); // refresh the list
    });
}

function setupEditFarmerForm() {
    const form = document.getElementById('admin-edit-farmer-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-farmer-id').value;
        const name = document.getElementById('edit-farmer-name').value;
        const email = document.getElementById('edit-farmer-email').value;
        const phone = document.getElementById('edit-farmer-phone').value;
        const city = document.getElementById('edit-farmer-city').value;

        let users = getSafeStorage('agriUsers');
        const index = users.findIndex(u => u.id === id);
        if (index !== -1) {
            users[index].name = name;
            users[index].email = email;
            users[index].phone = phone;
            users[index].city = city;
            localStorage.setItem('agriUsers', JSON.stringify(users));
            renderUsers(); // re-render the table dynamically
            closeAdminFarmerModal();
        }
    });
}

window.openAdminFarmerModal = function (id) {
    const users = getSafeStorage('agriUsers');
    const farmer = users.find(u => u.id === id);
    if (farmer) {
        document.getElementById('edit-farmer-id').value = farmer.id;
        document.getElementById('edit-farmer-name').value = farmer.name || '';
        document.getElementById('edit-farmer-email').value = farmer.email || '';
        document.getElementById('edit-farmer-phone').value = farmer.phone || '';
        document.getElementById('edit-farmer-city').value = farmer.city || 'Austin';

        const modal = document.getElementById('admin-farmer-modal');
        if (modal) modal.classList.remove('hidden');
    }
}

window.closeAdminFarmerModal = function () {
    const modal = document.getElementById('admin-farmer-modal');
    if (modal) modal.classList.add('hidden');
}

// Chart toggling for Farmer Dashboard
window.toggleChartDataset = function (index) {
    if (window.farmerChart) {
        const isHidden = !window.farmerChart.isDatasetVisible(index);
        if (isHidden) {
            window.farmerChart.show(index);
        } else {
            window.farmerChart.hide(index);
        }
    }
};

// Weather API Logic
async function updateLocalWeather() {
    const user = getSafeStorage('agriUser');
    const city = (user && user.city) ? user.city : 'Austin';
    const tempEl = document.getElementById('weather-temp');
    const descEl = document.getElementById('weather-desc');
    let iconEl = document.getElementById('weather-icon');

    // Fallback default temp
    if (tempEl) tempEl.textContent = "24";
    if (descEl) descEl.textContent = `Partly Cloudy in ${city}`;

    try {
        // Fetch Lat & Long for the city limit 1
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
        const geoData = await geoRes.json();

        let lat = 30.2672;
        let lon = -97.7431; // Austin Default
        if (geoData && geoData.results && geoData.results.length > 0) {
            lat = geoData.results[0].latitude;
            lon = geoData.results[0].longitude;
        }

        // Fetch Weather
        const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const weatherData = await weatherRes.json();

        if (weatherData && weatherData.current_weather) {
            const current = weatherData.current_weather;
            if (tempEl) tempEl.textContent = Math.round(current.temperature);

            // Determine Icon and Desc
            const code = current.weathercode;
            let desc = "Clear";
            let iconName = "sun";
            let iconColor = "#fcd34d";

            if (code === 0) { desc = "Clear"; iconName = "sun"; iconColor = "#fcd34d"; }
            else if (code >= 1 && code <= 3) { desc = "Cloudy"; iconName = "cloud"; iconColor = "#d1d5db"; }
            else if (code >= 45 && code <= 48) { desc = "Foggy"; iconName = "cloud-fog"; iconColor = "#9ca3af"; }
            else if (code >= 51 && code <= 67) { desc = "Rain"; iconName = "cloud-rain"; iconColor = "#60a5fa"; }
            else if (code >= 71 && code <= 77) { desc = "Snow"; iconName = "snowflake"; iconColor = "#ffffff"; }
            else if (code >= 80 && code <= 82) { desc = "Showers"; iconName = "cloud-rain"; iconColor = "#60a5fa"; }
            else if (code >= 95 && code <= 99) { desc = "Storm"; iconName = "cloud-lightning"; iconColor = "#ef4444"; }

            if (descEl) descEl.textContent = `${desc} in ${city}`;
            if (iconEl && window.lucide) {
                // Replace out the icon visually
                const newIcon = document.createElement('i');
                newIcon.id = 'weather-icon';
                newIcon.setAttribute('data-lucide', iconName);
                newIcon.style.color = iconColor;
                iconEl.replaceWith(newIcon);
                window.lucide.createIcons();
            }
        }
    } catch (err) {
        console.error("Local weather fetch failed:", err);
    }
}
