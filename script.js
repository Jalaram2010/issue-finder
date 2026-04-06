// Global variables
let issues = [];
let currentTheme = localStorage.getItem('theme') || 'light';

// DOM elements
const form = document.getElementById('issue-form');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const categorySelect = document.getElementById('category');
const imageInput = document.getElementById('image');
const imagePreview = document.getElementById('image-preview');
const getLocationBtn = document.getElementById('get-location');
const latInput = document.getElementById('lat');
const lngInput = document.getElementById('lng');
const areaNameInput = document.getElementById('area-name');
const issueList = document.getElementById('issue-list');
const markersContainer = document.getElementById('markers');
const searchInput = document.getElementById('search');
const filterCategory = document.getElementById('filter-category');
const filterStatus = document.getElementById('filter-status');
const themeToggle = document.getElementById('theme-toggle');
const notification = document.getElementById('notification');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadIssues();
    renderIssues();
    renderMarkers();
    setTheme(currentTheme);
});

// Load issues from localStorage
function loadIssues() {
    const stored = localStorage.getItem('issues');
    if (stored) {
        issues = JSON.parse(stored);
    } else {
        // Add sample data for demonstration
        issues = [
            {
                id: 1,
                title: "Sample Pothole",
                description: "Large pothole causing traffic issues",
                category: "Roads",
                image: null,
                location: { lat: 40.7128, lng: -74.0060, areaName: "New York" },
                status: "Pending",
                date: "2026-04-06"
            },
            {
                id: 2,
                title: "Garbage Pile",
                description: "Uncollected garbage in the park",
                category: "Garbage",
                image: null,
                location: { lat: 51.5074, lng: -0.1278, areaName: "London" },
                status: "In Progress",
                date: "2026-04-05"
            }
        ];
        saveIssues();
    }
}

// Save issues to localStorage
function saveIssues() {
    localStorage.setItem('issues', JSON.stringify(issues));
}

// Handle form submission
form.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const category = categorySelect.value;
    const lat = parseFloat(latInput.value) || null;
    const lng = parseFloat(lngInput.value) || null;
    const areaName = areaNameInput.value.trim();
    const image = imagePreview.querySelector('img') ? imagePreview.querySelector('img').src : null;

    if (!title || !description || !category) {
        showNotification('Please fill in all required fields.', 'error');
        return;
    }

    if (!lat || !lng) {
        showNotification('Please provide location coordinates.', 'error');
        return;
    }

    const newIssue = {
        id: Date.now(),
        title,
        description,
        category,
        image,
        location: { lat, lng, areaName },
        status: 'Pending',
        date: new Date().toISOString().split('T')[0]
    };

    issues.push(newIssue);
    saveIssues();
    renderIssues();
    renderMarkers();
    form.reset();
    imagePreview.innerHTML = '';
    showNotification('Issue reported successfully!');
});

// Handle image upload
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
});

// Handle get current location
getLocationBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                latInput.value = position.coords.latitude;
                lngInput.value = position.coords.longitude;
                areaNameInput.value = ''; // Clear area name if coordinates are set
            },
            (error) => {
                console.error('Error getting location:', error);
                showNotification('Unable to get your location. Please enter manually.', 'error');
            }
        );
    } else {
        showNotification('Geolocation is not supported by this browser.', 'error');
    }
});

// Render issues in the dashboard
function renderIssues() {
    const searchTerm = searchInput.value.toLowerCase();
    const categoryFilter = filterCategory.value;
    const statusFilter = filterStatus.value;

    const filteredIssues = issues.filter(issue => {
        const matchesSearch = issue.title.toLowerCase().includes(searchTerm) ||
                             issue.description.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryFilter || issue.category === categoryFilter;
        const matchesStatus = !statusFilter || issue.status === statusFilter;
        return matchesSearch && matchesCategory && matchesStatus;
    });

    issueList.innerHTML = '';
    filteredIssues.forEach(issue => {
        const card = document.createElement('div');
        card.className = 'issue-card';
        card.innerHTML = `
            ${issue.image ? `<img src="${issue.image}" alt="${issue.title}">` : ''}
            <h3>${issue.title}</h3>
            <p><strong>Category:</strong> ${issue.category}</p>
            <p><strong>Location:</strong> ${issue.location.areaName || `${issue.location.lat.toFixed(4)}, ${issue.location.lng.toFixed(4)}`}</p>
            <p><strong>Date:</strong> ${issue.date}</p>
            <span class="status-badge status-${issue.status.toLowerCase().replace(' ', '-')}">${issue.status}</span>
            <div class="status-buttons">
                <button onclick="changeStatus(${issue.id}, 'Pending')">Pending</button>
                <button onclick="changeStatus(${issue.id}, 'In Progress')">In Progress</button>
                <button onclick="changeStatus(${issue.id}, 'Resolved')">Resolved</button>
            </div>
        `;
        issueList.appendChild(card);
    });
}

// Change issue status
function changeStatus(id, newStatus) {
    const issue = issues.find(i => i.id === id);
    if (issue) {
        issue.status = newStatus;
        saveIssues();
        renderIssues();
        renderMarkers();
        showNotification(`Issue status updated to ${newStatus}!`);
    }
}

// Render markers on the map
function renderMarkers() {
    markersContainer.innerHTML = '';
    issues.forEach(issue => {
        const marker = document.createElement('div');
        marker.className = 'marker';
        marker.title = `${issue.title} - ${issue.category} - ${issue.status}`;

        // Calculate position (approximate for world map)
        const x = ((issue.location.lng + 180) / 360) * 100;
        const y = ((90 - issue.location.lat) / 180) * 100;

        marker.style.left = `${x}%`;
        marker.style.top = `${y}%`;

        marker.addEventListener('click', () => {
            showNotification(`${issue.title}\nCategory: ${issue.category}\nStatus: ${issue.status}`, 'info');
        });

        markersContainer.appendChild(marker);
    });
}

// Handle search and filters
searchInput.addEventListener('input', renderIssues);
filterCategory.addEventListener('change', renderIssues);
filterStatus.addEventListener('change', renderIssues);

// Handle theme toggle
themeToggle.addEventListener('click', () => {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(currentTheme);
    localStorage.setItem('theme', currentTheme);
});

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.textContent = theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
}

// Show notification
function showNotification(message, type = 'success') {
    notification.textContent = message;
    notification.classList.remove('hidden', 'error');
    if (type === 'error') {
        notification.classList.add('error');
    }
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}