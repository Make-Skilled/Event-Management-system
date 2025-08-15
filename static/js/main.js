// Global variables
let currentUser = null;
let currentToken = null;
let events = [];
let selectedEvent = null;

// API Base URL
const API_BASE_URL = 'http://localhost:5000/api';

// Utility functions
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
        type === 'success' ? 'bg-green-500' : 'bg-red-500'
    } text-white`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatTime(timeString) {
    return timeString;
}

function formatPrice(price) {
    return `$${parseFloat(price).toFixed(2)}`;
}

// Modal management
function showModal(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
}

function hideModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

function hideAllModals() {
    ['loginModal', 'registerModal', 'adminModal', 'bookingModal'].forEach(modalId => {
        hideModal(modalId);
    });
}

// Authentication functions
async function registerUser(userData) {
    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            currentToken = data.token;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showNotification('Registration successful!');
            hideModal('registerModal');
            updateUIAfterAuth();
        } else {
            showNotification(data.error, 'error');
        }
    } catch (error) {
        showNotification('Registration failed. Please try again.', 'error');
    }
}

async function loginUser(credentials) {
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            currentUser = data.user;
            currentToken = data.token;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showNotification('Login successful!');
            hideModal('loginModal');
            if (data.user.role === 'admin') {
                // Do not redirect, let adminLogin handle it
                updateUIAfterAuth();
            } else {
                window.location.href = 'user_dashboard.html';
            }
        } else {
            showNotification(data.error, 'error');
        }
    } catch (error) {
        showNotification('Login failed. Please try again.', 'error');
    }
}

async function adminLogin(credentials) {
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials)
        });
        
        const data = await response.json();
        
        if (response.ok && data.user.role === 'admin') {
            currentUser = data.user;
            currentToken = data.token;
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            showNotification('Admin login successful!');
            hideModal('adminModal');
            window.location.href = 'admin.html';
        } else {
            showNotification('Invalid admin credentials', 'error');
        }
    } catch (error) {
        showNotification('Admin login failed. Please try again.', 'error');
    }
}

async function registerAdmin(adminData) {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(adminData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Admin registration successful! Please login.');
            hideModal('adminModal');
        } else {
            showNotification(data.error, 'error');
        }
    } catch (error) {
        showNotification('Admin registration failed. Please try again.', 'error');
    }
}

function logout() {
    currentUser = null;
    currentToken = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateUIAfterAuth();
    showNotification('Logged out successfully');
}

// Event management functions
async function loadEvents() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    const eventsGrid = document.getElementById('eventsGrid');
    
    loadingSpinner.classList.remove('hidden');
    eventsGrid.innerHTML = '';
    
    try {
        const response = await fetch(`${API_BASE_URL}/events`);
        const data = await response.json();
        
        if (response.ok) {
            events = data;
            displayEvents(events);
        } else {
            showNotification('Failed to load events', 'error');
        }
    } catch (error) {
        showNotification('Failed to load events', 'error');
    } finally {
        loadingSpinner.classList.add('hidden');
    }
}

function displayEvents(eventsToDisplay) {
    const eventsGrid = document.getElementById('eventsGrid');
    eventsGrid.innerHTML = '';
    
    if (eventsToDisplay.length === 0) {
        eventsGrid.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-calendar-times text-6xl text-gray-300 mb-4"></i>
                <h3 class="text-xl font-semibold text-gray-600 mb-2">No events found</h3>
                <p class="text-gray-500">Try adjusting your search criteria</p>
            </div>
        `;
        return;
    }
    
    eventsToDisplay.forEach(event => {
        const eventCard = createEventCard(event);
        eventsGrid.appendChild(eventCard);
    });
}

function createEventCard(event) {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition duration-300';
    
    const imageUrl = event.image_url || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80';
    
    card.innerHTML = `
        <div class="relative">
            <img src="${imageUrl}" alt="${event.title}" class="w-full h-48 object-cover">
            <div class="absolute top-4 right-4">
                <span class="bg-primary text-white px-2 py-1 rounded-full text-xs font-semibold">
                    ${event.category}
                </span>
            </div>
        </div>
        <div class="p-6">
            <h3 class="text-xl font-bold text-gray-900 mb-2">${event.title}</h3>
            <p class="text-gray-600 mb-4 line-clamp-2">${event.description}</p>
            
            <div class="space-y-2 mb-4">
                <div class="flex items-center text-gray-600">
                    <i class="fas fa-calendar mr-2"></i>
                    <span>${formatDate(event.date)}</span>
                </div>
                <div class="flex items-center text-gray-600">
                    <i class="fas fa-clock mr-2"></i>
                    <span>${formatTime(event.time)}</span>
                </div>
                <div class="flex items-center text-gray-600">
                    <i class="fas fa-map-marker-alt mr-2"></i>
                    <span>${event.venue}</span>
                </div>
                <div class="flex items-center text-gray-600">
                    <i class="fas fa-ticket-alt mr-2"></i>
                    <span>${formatPrice(event.price)}</span>
                </div>
            </div>
            
            <div class="flex justify-between items-center">
                <button onclick="viewEventDetails('${event._id}')" 
                        class="text-primary hover:text-secondary font-semibold">
                    View Details
                </button>
                <button onclick="bookEvent('${event._id}')" 
                        class="bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg transition duration-300">
                    Book Now
                </button>
            </div>
        </div>
    `;
    
    return card;
}

async function viewEventDetails(eventId) {
    try {
        const response = await fetch(`${API_BASE_URL}/events/${eventId}`);
        const event = await response.json();
        
        if (response.ok) {
            // For now, just open booking modal
            bookEvent(eventId);
        } else {
            showNotification('Failed to load event details', 'error');
        }
    } catch (error) {
        showNotification('Failed to load event details', 'error');
    }
}

function bookEvent(eventId) {
    if (!currentUser) {
        showNotification('Please login to book events', 'error');
        showModal('loginModal');
        return;
    }
    
    selectedEvent = events.find(event => event._id === eventId);
    if (!selectedEvent) {
        showNotification('Event not found', 'error');
        return;
    }
    
    const bookingEventDetails = document.getElementById('bookingEventDetails');
    bookingEventDetails.innerHTML = `
        <h4 class="font-semibold text-lg mb-2">${selectedEvent.title}</h4>
        <p class="text-gray-600 mb-2">${selectedEvent.description}</p>
        <div class="text-sm text-gray-600">
            <p><i class="fas fa-calendar mr-1"></i> ${formatDate(selectedEvent.date)}</p>
            <p><i class="fas fa-clock mr-1"></i> ${formatTime(selectedEvent.time)}</p>
            <p><i class="fas fa-map-marker-alt mr-1"></i> ${selectedEvent.venue}</p>
            <p><i class="fas fa-dollar-sign mr-1"></i> ${formatPrice(selectedEvent.price)} per ticket</p>
        </div>
    `;
    
    updateTotalAmount();
    showModal('bookingModal');
}

function updateTotalAmount() {
    if (!selectedEvent) return;
    
    const ticketCount = parseInt(document.getElementById('ticketCount').value) || 1;
    const total = ticketCount * selectedEvent.price;
    document.getElementById('totalAmount').textContent = `Total: ${formatPrice(total)}`;
}

async function createBooking(bookingData) {
    try {
        const response = await fetch(`${API_BASE_URL}/bookings`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify(bookingData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Booking successful!');
            hideModal('bookingModal');
            loadEvents(); // Refresh events to update capacity
        } else {
            showNotification(data.error, 'error');
        }
    } catch (error) {
        showNotification('Booking failed. Please try again.', 'error');
    }
}

// Filter functions
function filterEvents() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const date = document.getElementById('dateFilter').value;
    const priceRange = document.getElementById('priceFilter').value;
    
    let filteredEvents = events.filter(event => {
        // Search filter
        const matchesSearch = !searchTerm || 
            event.title.toLowerCase().includes(searchTerm) ||
            event.venue.toLowerCase().includes(searchTerm) ||
            event.description.toLowerCase().includes(searchTerm);
        
        // Category filter
        const matchesCategory = !category || event.category === category;
        
        // Date filter
        const matchesDate = !date || event.date.startsWith(date);
        
        // Price filter
        let matchesPrice = true;
        if (priceRange) {
            const price = event.price;
            switch (priceRange) {
                case '0-50':
                    matchesPrice = price >= 0 && price <= 50;
                    break;
                case '50-100':
                    matchesPrice = price > 50 && price <= 100;
                    break;
                case '100-200':
                    matchesPrice = price > 100 && price <= 200;
                    break;
                case '200+':
                    matchesPrice = price > 200;
                    break;
            }
        }
        
        return matchesSearch && matchesCategory && matchesDate && matchesPrice;
    });
    
    displayEvents(filteredEvents);
}

// UI update functions
function updateUIAfterAuth() {
    const navButtons = document.querySelector('nav .flex.items-center.space-x-4');
    
    if (currentUser) {
        navButtons.innerHTML = `
            <span class="text-gray-700">Welcome, ${currentUser.name}</span>
            <button onclick="logout()" class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition duration-300">
                <i class="fas fa-sign-out-alt mr-2"></i>Logout
            </button>
            ${currentUser.role === 'admin' ? `
                <button onclick="window.location.href='admin.html'" class="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition duration-300">
                    <i class="fas fa-user-shield mr-2"></i>Admin Panel
                </button>
            ` : ''}
        `;
    } else {
        navButtons.innerHTML = `
            <button id="loginBtn" class="bg-primary hover:bg-secondary text-white px-4 py-2 rounded-lg transition duration-300">
                <i class="fas fa-sign-in-alt mr-2"></i>Login
            </button>
            <button id="registerBtn" class="bg-accent hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition duration-300">
                <i class="fas fa-user-plus mr-2"></i>Register
            </button>
            <button id="adminBtn" class="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition duration-300">
                <i class="fas fa-user-shield mr-2"></i>Admin
            </button>
        `;
        
        // Reattach event listeners
        attachEventListeners();
    }
}

// Event listeners
function attachEventListeners() {
    // Modal triggers
    document.getElementById('loginBtn')?.addEventListener('click', () => showModal('loginModal'));
    document.getElementById('registerBtn')?.addEventListener('click', () => showModal('registerModal'));
    document.getElementById('adminBtn')?.addEventListener('click', () => showModal('adminModal'));
    // Create Event (homepage hero button)
    document.getElementById('createEventBtn')?.addEventListener('click', () => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            const user = JSON.parse(savedUser);
            if (user.role === 'admin') {
                window.location.href = 'admin.html';
                return;
            }
        }
        showModal('adminModal');
    });
    
    // Modal close buttons
    document.getElementById('closeLoginModal')?.addEventListener('click', () => hideModal('loginModal'));
    document.getElementById('closeRegisterModal')?.addEventListener('click', () => hideModal('registerModal'));
    document.getElementById('closeAdminModal')?.addEventListener('click', () => hideModal('adminModal'));
    document.getElementById('closeBookingModal')?.addEventListener('click', () => hideModal('bookingModal'));
    
    // Modal switches
    document.getElementById('switchToRegister')?.addEventListener('click', () => {
        hideModal('loginModal');
        showModal('registerModal');
    });
    
    document.getElementById('switchToLogin')?.addEventListener('click', () => {
        hideModal('registerModal');
        showModal('loginModal');
    });
    
    document.getElementById('adminRegister')?.addEventListener('click', () => {
        // Show admin registration form
        const adminForm = document.getElementById('adminForm');
        const adminRegisterForm = document.createElement('form');
        adminRegisterForm.id = 'adminRegisterForm';
        adminRegisterForm.className = 'space-y-4';
        adminRegisterForm.innerHTML = `
            <div>
                <label class="block text-sm font-medium text-gray-700">Full Name</label>
                <input type="text" id="adminRegisterName" required 
                       class="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary">
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700">Email</label>
                <input type="email" id="adminRegisterEmail" required 
                       class="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary">
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700">Password</label>
                <input type="password" id="adminRegisterPassword" required 
                       class="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary">
            </div>
            <button type="submit" class="w-full bg-gray-800 hover:bg-gray-700 text-white py-2 px-4 rounded-md transition duration-300">
                Register as Admin
            </button>
        `;
        
        adminForm.parentNode.replaceChild(adminRegisterForm, adminForm);
        
        // Add event listener for admin registration
        document.getElementById('adminRegisterForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const adminData = {
                name: document.getElementById('adminRegisterName').value,
                email: document.getElementById('adminRegisterEmail').value,
                password: document.getElementById('adminRegisterPassword').value
            };
            await registerAdmin(adminData);
        });
    });
    
    // Form submissions
    document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const credentials = {
            email: document.getElementById('loginEmail').value,
            password: document.getElementById('loginPassword').value
        };
        await loginUser(credentials);
    });
    
    document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userData = {
            name: document.getElementById('registerName').value,
            email: document.getElementById('registerEmail').value,
            password: document.getElementById('registerPassword').value
        };
        await registerUser(userData);
    });
    
    document.getElementById('adminForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const credentials = {
            email: document.getElementById('adminEmail').value,
            password: document.getElementById('adminPassword').value
        };
        await adminLogin(credentials);
    });
    
    document.getElementById('bookingForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const bookingData = {
            event_id: selectedEvent._id,
            tickets: parseInt(document.getElementById('ticketCount').value)
        };
        await createBooking(bookingData);
    });
    
    // Filter inputs
    document.getElementById('searchInput')?.addEventListener('input', filterEvents);
    document.getElementById('categoryFilter')?.addEventListener('change', filterEvents);
    document.getElementById('dateFilter')?.addEventListener('change', filterEvents);
    document.getElementById('priceFilter')?.addEventListener('change', filterEvents);
    
    // Ticket count change
    document.getElementById('ticketCount')?.addEventListener('input', updateTotalAmount);
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('fixed')) {
            hideAllModals();
        }
    });
}

// Initialize app
function initApp() {
    // Check for existing session
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
        currentToken = savedToken;
        currentUser = JSON.parse(savedUser);
        updateUIAfterAuth();
    }
    
    // Load events
    loadEvents();
    
    // Attach event listeners
    attachEventListeners();
}

// Start the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp); 