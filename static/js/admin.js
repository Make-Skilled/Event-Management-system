// Global variables
let currentUser = null;
let currentToken = null;
let events = [];
let bookings = [];
let users = [];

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

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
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

// Authentication check
function checkAuth() {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (!savedToken || !savedUser) {
        window.location.href = '/';
        return;
    }
    
    const user = JSON.parse(savedUser);
    if (user.role !== 'admin') {
        showNotification('Access denied. Admin privileges required.', 'error');
        window.location.href = '/';
        return;
    }
    
    currentToken = savedToken;
    currentUser = user;
    document.getElementById('adminName').textContent = currentUser.name;
}

// Dashboard functions
async function loadDashboard() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            updateDashboardStats(data.stats);
            updateRecentEvents(data.recent_events);
            updateRecentBookings(data.recent_bookings);
        } else {
            showNotification('Failed to load dashboard data', 'error');
        }
    } catch (error) {
        showNotification('Failed to load dashboard data', 'error');
    }
}

function updateDashboardStats(stats) {
    document.getElementById('totalEvents').textContent = stats.total_events;
    document.getElementById('totalUsers').textContent = stats.total_users;
    document.getElementById('totalBookings').textContent = stats.total_bookings;
    document.getElementById('pendingBookings').textContent = stats.pending_bookings;
}

function updateRecentEvents(recentEvents) {
    const container = document.getElementById('recentEvents');
    container.innerHTML = '';
    
    if (recentEvents.length === 0) {
        container.innerHTML = '<p class="text-gray-500">No recent events</p>';
        return;
    }
    
    recentEvents.forEach(event => {
        const eventItem = document.createElement('div');
        eventItem.className = 'flex items-center justify-between p-3 bg-gray-50 rounded-lg';
        eventItem.innerHTML = `
            <div>
                <h4 class="font-semibold text-gray-900">${event.title}</h4>
                <p class="text-sm text-gray-600">${formatDate(event.date)}</p>
            </div>
            <span class="text-xs bg-primary text-white px-2 py-1 rounded-full">${event.category}</span>
        `;
        container.appendChild(eventItem);
    });
}

function updateRecentBookings(recentBookings) {
    const container = document.getElementById('recentBookings');
    container.innerHTML = '';
    
    if (recentBookings.length === 0) {
        container.innerHTML = '<p class="text-gray-500">No recent bookings</p>';
        return;
    }
    
    recentBookings.forEach(booking => {
        const bookingItem = document.createElement('div');
        bookingItem.className = 'flex items-center justify-between p-3 bg-gray-50 rounded-lg';
        bookingItem.innerHTML = `
            <div>
                <h4 class="font-semibold text-gray-900">${booking.event_title || 'Event'}</h4>
                <p class="text-sm text-gray-600">${booking.tickets} tickets</p>
            </div>
            <span class="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">${formatPrice(booking.total_amount)}</span>
        `;
        container.appendChild(bookingItem);
    });
}

// Events management
async function loadEvents() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/events`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        const data = await response.json();
        
        if (response.ok) {
            events = data;
            displayEventsTable(events);
        } else {
            showNotification('Failed to load events', 'error');
        }
    } catch (error) {
        showNotification('Failed to load events', 'error');
    }
}

function displayEventsTable(eventsToDisplay) {
    const tbody = document.getElementById('eventsTableBody');
    tbody.innerHTML = '';
    
    if (eventsToDisplay.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="px-6 py-4 text-center text-gray-500">No events found</td>
            </tr>
        `;
        return;
    }
    
    eventsToDisplay.forEach(event => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                    <div class="flex-shrink-0 h-10 w-10">
                        <img class="h-10 w-10 rounded-full object-cover" src="${event.image_url || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80'}" alt="">
                    </div>
                    <div class="ml-4">
                        <div class="text-sm font-medium text-gray-900">${event.title}</div>
                        <div class="text-sm text-gray-500">${event.category}</div>
                    </div>
                </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${formatDate(event.date)}</div>
                <div class="text-sm text-gray-500">${event.time}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${event.venue}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${formatPrice(event.price)}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    event.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }">
                    ${event.status}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button onclick="editEvent('${event._id}')" class="text-primary hover:text-secondary mr-3">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteEvent('${event._id}')" class="text-red-600 hover:text-red-900">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function createEvent(eventData) {
    try {
        console.log('Sending event data to server:', eventData);
        const response = await fetch(`${API_BASE_URL}/admin/events`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify(eventData)
        });
        
        const data = await response.json();
        console.log('Server response:', data);
        
        if (response.ok) {
            showNotification('Event created successfully!');
            hideModal('createEventModal');
            // Reset the form
            document.getElementById('createEventForm').reset();
            loadEvents();
            loadDashboard();
        } else {
            showNotification(data.error, 'error');
        }
    } catch (error) {
        console.error('Error creating event:', error);
        showNotification('Failed to create event', 'error');
    }
}

async function editEvent(eventId) {
    const event = events.find(e => e._id === eventId);
    if (!event) {
        showNotification('Event not found', 'error');
        return;
    }
    
    // Populate edit form
    document.getElementById('editEventId').value = event._id;
    document.getElementById('editEventTitle').value = event.title;
    document.getElementById('editEventCategory').value = event.category;
    document.getElementById('editEventDescription').value = event.description;
    document.getElementById('editEventDate').value = event.date.split('T')[0];
    document.getElementById('editEventTime').value = event.time;
    document.getElementById('editEventVenue').value = event.venue;
    document.getElementById('editEventCapacity').value = event.capacity;
    document.getElementById('editEventPrice').value = event.price;
    document.getElementById('editEventImageUrl').value = event.image_url || '';
    
    showModal('editEventModal');
}

async function updateEvent(eventId, eventData) {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/events/${eventId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            },
            body: JSON.stringify(eventData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Event updated successfully!');
            hideModal('editEventModal');
            loadEvents();
            loadDashboard();
        } else {
            showNotification(data.error, 'error');
        }
    } catch (error) {
        showNotification('Failed to update event', 'error');
    }
}

async function deleteEvent(eventId) {
    if (!confirm('Are you sure you want to delete this event?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/events/${eventId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Event deleted successfully!');
            loadEvents();
            loadDashboard();
        } else {
            showNotification(data.error, 'error');
        }
    } catch (error) {
        showNotification('Failed to delete event', 'error');
    }
}

// Bookings management
async function loadBookings() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/bookings`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            bookings = data;
            displayBookingsTable(bookings);
        } else {
            showNotification('Failed to load bookings', 'error');
        }
    } catch (error) {
        showNotification('Failed to load bookings', 'error');
    }
}

function displayBookingsTable(bookingsToDisplay) {
    const tbody = document.getElementById('bookingsTableBody');
    tbody.innerHTML = '';
    
    if (bookingsToDisplay.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="px-6 py-4 text-center text-gray-500">No bookings found</td>
            </tr>
        `;
        return;
    }
    
    bookingsToDisplay.forEach(booking => {
        const row = document.createElement('tr');
        const statusClass = booking.status === 'confirmed' ? 'bg-green-100 text-green-800' : 
                           booking.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800';
        
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${booking._id}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${booking.event?.title || 'Event'}</div>
                <div class="text-sm text-gray-500">${booking.event?.venue || 'Venue'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${booking.user?.name || 'User'}</div>
                <div class="text-sm text-gray-500">${booking.user?.email || 'Email'}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${booking.tickets}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${formatPrice(booking.total_amount)}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}">
                    ${booking.status}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${formatDateTime(booking.booking_date)}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                ${booking.status === 'pending' ? `
                    <button onclick="approveBooking('${booking._id}')" class="text-green-600 hover:text-green-900 mr-2">
                        <i class="fas fa-check"></i> Approve
                    </button>
                    <button onclick="rejectBooking('${booking._id}')" class="text-red-600 hover:text-red-900">
                        <i class="fas fa-times"></i> Reject
                    </button>
                ` : `
                    <span class="text-gray-400">${booking.status === 'confirmed' ? 'Approved' : 'Rejected'}</span>
                `}
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Booking approval/rejection functions
async function approveBooking(bookingId) {
    if (!confirm('Are you sure you want to approve this booking?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/bookings/${bookingId}/approve`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Booking approved successfully!');
            loadBookings();
            loadDashboard();
        } else {
            showNotification(data.error || 'Failed to approve booking', 'error');
        }
    } catch (error) {
        showNotification('Failed to approve booking', 'error');
    }
}

async function rejectBooking(bookingId) {
    if (!confirm('Are you sure you want to reject this booking?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/admin/bookings/${bookingId}/reject`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification('Booking rejected successfully!');
            loadBookings();
            loadDashboard();
        } else {
            showNotification(data.error || 'Failed to reject booking', 'error');
        }
    } catch (error) {
        showNotification('Failed to reject booking', 'error');
    }
}

// Users management
async function loadUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/users`, {
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            users = data;
            displayUsersTable(users);
        } else {
            showNotification('Failed to load users', 'error');
        }
    } catch (error) {
        showNotification('Failed to load users', 'error');
    }
}

function displayUsersTable(usersToDisplay) {
    const tbody = document.getElementById('usersTableBody');
    tbody.innerHTML = '';
    
    if (usersToDisplay.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="px-6 py-4 text-center text-gray-500">No users found</td>
            </tr>
        `;
        return;
    }
    
    usersToDisplay.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">${user.name}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">${user.email}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    ${user.role}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${formatDate(user.created_at)}</td>
        `;
        tbody.appendChild(row);
    });
}

// Tab management
function showSection(sectionId) {
    // Hide all sections
    ['dashboardSection', 'eventsSection', 'bookingsSection', 'usersSection'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
    
    // Remove active class from all tabs
    ['dashboardTab', 'eventsTab', 'bookingsTab', 'usersTab'].forEach(id => {
        document.getElementById(id).classList.remove('bg-primary', 'text-white');
        document.getElementById(id).classList.add('text-gray-700', 'hover:bg-gray-100');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.remove('hidden');
    
    // Add active class to selected tab
    const activeTabId = sectionId.replace('Section', 'Tab');
    document.getElementById(activeTabId).classList.add('bg-primary', 'text-white');
    document.getElementById(activeTabId).classList.remove('text-gray-700', 'hover:bg-gray-100');
    
    // Load data for the section
    switch (sectionId) {
        case 'dashboardSection':
            loadDashboard();
            break;
        case 'eventsSection':
            loadEvents();
            break;
        case 'bookingsSection':
            loadBookings();
            break;
        case 'usersSection':
            loadUsers();
            break;
    }
}

// Filter functions
function filterEvents() {
    const searchTerm = document.getElementById('eventSearch').value.toLowerCase();
    const statusFilter = document.getElementById('eventStatusFilter').value;
    
    let filteredEvents = events.filter(event => {
        const matchesSearch = !searchTerm || 
            event.title.toLowerCase().includes(searchTerm) ||
            event.venue.toLowerCase().includes(searchTerm) ||
            event.description.toLowerCase().includes(searchTerm);
        
        const matchesStatus = !statusFilter || event.status === statusFilter;
        
        return matchesSearch && matchesStatus;
    });
    
    displayEventsTable(filteredEvents);
}

function filterBookings() {
    const searchTerm = document.getElementById('bookingSearch').value.toLowerCase();
    const statusFilter = document.getElementById('bookingStatusFilter').value;
    
    let filteredBookings = bookings.filter(booking => {
        const matchesSearch = !searchTerm || 
            booking.event?.title.toLowerCase().includes(searchTerm) ||
            booking.user?.name.toLowerCase().includes(searchTerm) ||
            booking.user?.email.toLowerCase().includes(searchTerm);
        
        const matchesStatus = !statusFilter || booking.status === statusFilter;
        
        return matchesSearch && matchesStatus;
    });
    
    displayBookingsTable(filteredBookings);
}

function filterUsers() {
    const searchTerm = document.getElementById('userSearch').value.toLowerCase();
    
    let filteredUsers = users.filter(user => {
        return !searchTerm || 
            user.name.toLowerCase().includes(searchTerm) ||
            user.email.toLowerCase().includes(searchTerm);
    });
    
    displayUsersTable(filteredUsers);
}

// Event listeners
function attachEventListeners() {
    // Tab navigation
    document.getElementById('dashboardTab').addEventListener('click', () => showSection('dashboardSection'));
    document.getElementById('eventsTab').addEventListener('click', () => showSection('eventsSection'));
    document.getElementById('bookingsTab').addEventListener('click', () => showSection('bookingsSection'));
    document.getElementById('usersTab').addEventListener('click', () => showSection('usersSection'));
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
    });
    
    // Create event modal
    document.getElementById('createEventBtn').addEventListener('click', () => showModal('createEventModal'));
    document.getElementById('closeCreateEventModal').addEventListener('click', () => hideModal('createEventModal'));
    document.getElementById('cancelCreateEvent').addEventListener('click', () => hideModal('createEventModal'));
    
    // Edit event modal
    document.getElementById('closeEditEventModal').addEventListener('click', () => hideModal('editEventModal'));
    document.getElementById('cancelEditEvent').addEventListener('click', () => hideModal('editEventModal'));
    
    // Form submissions
    document.getElementById('createEventForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        console.log('Create event form submitted');
        
        // Basic validation
        const title = document.getElementById('eventTitle').value.trim();
        const description = document.getElementById('eventDescription').value.trim();
        const date = document.getElementById('eventDate').value;
        const time = document.getElementById('eventTime').value;
        const venue = document.getElementById('eventVenue').value.trim();
        const capacity = parseInt(document.getElementById('eventCapacity').value);
        const price = parseFloat(document.getElementById('eventPrice').value);
        const category = document.getElementById('eventCategory').value;
        
        if (!title || !description || !date || !time || !venue || !capacity || !price || !category) {
            showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        if (capacity <= 0) {
            showNotification('Capacity must be greater than 0', 'error');
            return;
        }
        
        if (price < 0) {
            showNotification('Price cannot be negative', 'error');
            return;
        }
        
        const eventData = {
            title: title,
            description: description,
            date: date,
            time: time,
            venue: venue,
            capacity: capacity,
            price: price,
            category: category,
            image_url: '' // Default empty string since the field is commented out
        };
        console.log('Event data:', eventData);
        await createEvent(eventData);
    });
    
    document.getElementById('editEventForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const eventId = document.getElementById('editEventId').value;
        const eventData = {
            title: document.getElementById('editEventTitle').value,
            description: document.getElementById('editEventDescription').value,
            date: document.getElementById('editEventDate').value,
            time: document.getElementById('editEventTime').value,
            venue: document.getElementById('editEventVenue').value,
            capacity: parseInt(document.getElementById('editEventCapacity').value),
            price: parseFloat(document.getElementById('editEventPrice').value),
            category: document.getElementById('editEventCategory').value,
            image_url: document.getElementById('editEventImageUrl').value || ''
        };
        await updateEvent(eventId, eventData);
    });
    
    // Filter inputs
    document.getElementById('eventSearch').addEventListener('input', filterEvents);
    document.getElementById('eventStatusFilter').addEventListener('change', filterEvents);
    document.getElementById('bookingSearch').addEventListener('input', filterBookings);
    document.getElementById('bookingStatusFilter').addEventListener('change', filterBookings);
    document.getElementById('userSearch').addEventListener('input', filterUsers);
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('fixed')) {
            hideModal('createEventModal');
            hideModal('editEventModal');
        }
    });
}

// Initialize admin panel
function initAdminPanel() {
    checkAuth();
    attachEventListeners();
    showSection('dashboardSection'); // Start with dashboard
}

// Start the admin panel when DOM is loaded
document.addEventListener('DOMContentLoaded', initAdminPanel); 