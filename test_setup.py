#!/usr/bin/env python3
"""
Test script for EventHub - Event Management Platform
This script tests the basic functionality of the application.
"""

import requests
import json
import time
import sys
from datetime import datetime, timedelta

# Configuration
BASE_URL = "http://localhost:5000/api"
TEST_ADMIN = {
    "name": "Test Admin",
    "email": "admin@test.com",
    "password": "admin123"
}

TEST_USER = {
    "name": "Test User",
    "email": "user@test.com",
    "password": "user123"
}

TEST_EVENT = {
    "title": "Test Event",
    "description": "This is a test event for testing purposes",
    "date": (datetime.now() + timedelta(days=7)).strftime("%Y-%m-%d"),
    "time": "18:00",
    "venue": "Test Venue",
    "capacity": 100,
    "price": 25.00,
    "category": "conference",
    "image_url": ""
}

def print_status(message, status="INFO"):
    """Print a formatted status message."""
    timestamp = datetime.now().strftime("%H:%M:%S")
    if status == "SUCCESS":
        print(f"[{timestamp}] ✅ {message}")
    elif status == "ERROR":
        print(f"[{timestamp}] ❌ {message}")
    elif status == "WARNING":
        print(f"[{timestamp}] ⚠️  {message}")
    else:
        print(f"[{timestamp}] ℹ️  {message}")

def test_server_connection():
    """Test if the server is running."""
    try:
        response = requests.get(f"{BASE_URL}/events", timeout=5)
        if response.status_code == 200:
            print_status("Server is running and accessible", "SUCCESS")
            return True
        else:
            print_status(f"Server responded with status code: {response.status_code}", "ERROR")
            return False
    except requests.exceptions.ConnectionError:
        print_status("Cannot connect to server. Make sure the Flask app is running.", "ERROR")
        return False
    except Exception as e:
        print_status(f"Error connecting to server: {e}", "ERROR")
        return False

def test_admin_registration():
    """Test admin registration."""
    try:
        response = requests.post(f"{BASE_URL}/admin/register", json=TEST_ADMIN)
        if response.status_code == 201:
            print_status("Admin registration successful", "SUCCESS")
            return response.json().get('token')
        elif response.status_code == 400:
            print_status("Admin already exists, proceeding with login", "WARNING")
            return test_admin_login()
        else:
            print_status(f"Admin registration failed: {response.text}", "ERROR")
            return None
    except Exception as e:
        print_status(f"Error during admin registration: {e}", "ERROR")
        return None

def test_admin_login():
    """Test admin login."""
    try:
        response = requests.post(f"{BASE_URL}/login", json={
            "email": TEST_ADMIN["email"],
            "password": TEST_ADMIN["password"]
        })
        if response.status_code == 200:
            data = response.json()
            if data.get('user', {}).get('role') == 'admin':
                print_status("Admin login successful", "SUCCESS")
                return data.get('token')
            else:
                print_status("User is not an admin", "ERROR")
                return None
        else:
            print_status(f"Admin login failed: {response.text}", "ERROR")
            return None
    except Exception as e:
        print_status(f"Error during admin login: {e}", "ERROR")
        return None

def test_user_registration():
    """Test user registration."""
    try:
        response = requests.post(f"{BASE_URL}/register", json=TEST_USER)
        if response.status_code == 201:
            print_status("User registration successful", "SUCCESS")
            return response.json().get('token')
        elif response.status_code == 400:
            print_status("User already exists, proceeding with login", "WARNING")
            return test_user_login()
        else:
            print_status(f"User registration failed: {response.text}", "ERROR")
            return None
    except Exception as e:
        print_status(f"Error during user registration: {e}", "ERROR")
        return None

def test_user_login():
    """Test user login."""
    try:
        response = requests.post(f"{BASE_URL}/login", json={
            "email": TEST_USER["email"],
            "password": TEST_USER["password"]
        })
        if response.status_code == 200:
            print_status("User login successful", "SUCCESS")
            return response.json().get('token')
        else:
            print_status(f"User login failed: {response.text}", "ERROR")
            return None
    except Exception as e:
        print_status(f"Error during user login: {e}", "ERROR")
        return None

def test_event_creation(admin_token):
    """Test event creation."""
    try:
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.post(f"{BASE_URL}/admin/events", json=TEST_EVENT, headers=headers)
        if response.status_code == 201:
            print_status("Event creation successful", "SUCCESS")
            return response.json().get('event', {}).get('_id')
        else:
            print_status(f"Event creation failed: {response.text}", "ERROR")
            return None
    except Exception as e:
        print_status(f"Error during event creation: {e}", "ERROR")
        return None

def test_event_retrieval():
    """Test event retrieval."""
    try:
        response = requests.get(f"{BASE_URL}/events")
        if response.status_code == 200:
            events = response.json()
            print_status(f"Retrieved {len(events)} events", "SUCCESS")
            return len(events) > 0
        else:
            print_status(f"Event retrieval failed: {response.text}", "ERROR")
            return False
    except Exception as e:
        print_status(f"Error during event retrieval: {e}", "ERROR")
        return False

def test_booking_creation(user_token, event_id):
    """Test booking creation."""
    try:
        headers = {"Authorization": f"Bearer {user_token}"}
        booking_data = {
            "event_id": event_id,
            "tickets": 2
        }
        response = requests.post(f"{BASE_URL}/bookings", json=booking_data, headers=headers)
        if response.status_code == 201:
            print_status("Booking creation successful", "SUCCESS")
            return True
        else:
            print_status(f"Booking creation failed: {response.text}", "ERROR")
            return False
    except Exception as e:
        print_status(f"Error during booking creation: {e}", "ERROR")
        return False

def test_admin_dashboard(admin_token):
    """Test admin dashboard."""
    try:
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/admin/dashboard", headers=headers)
        if response.status_code == 200:
            data = response.json()
            stats = data.get('stats', {})
            print_status(f"Dashboard stats - Events: {stats.get('total_events', 0)}, Users: {stats.get('total_users', 0)}, Bookings: {stats.get('total_bookings', 0)}", "SUCCESS")
            return True
        else:
            print_status(f"Dashboard access failed: {response.text}", "ERROR")
            return False
    except Exception as e:
        print_status(f"Error accessing dashboard: {e}", "ERROR")
        return False

def run_all_tests():
    """Run all tests."""
    print("🧪 Starting EventHub Test Suite")
    print("=" * 50)
    
    # Test 1: Server connection
    if not test_server_connection():
        print_status("Cannot proceed with tests. Please start the server first.", "ERROR")
        return False
    
    # Test 2: Admin registration/login
    admin_token = test_admin_registration()
    if not admin_token:
        print_status("Admin authentication failed. Cannot proceed.", "ERROR")
        return False
    
    # Test 3: User registration/login
    user_token = test_user_registration()
    if not user_token:
        print_status("User authentication failed. Cannot proceed.", "ERROR")
        return False
    
    # Test 4: Event creation
    event_id = test_event_creation(admin_token)
    if not event_id:
        print_status("Event creation failed. Cannot proceed.", "ERROR")
        return False
    
    # Test 5: Event retrieval
    if not test_event_retrieval():
        print_status("Event retrieval failed.", "ERROR")
        return False
    
    # Test 6: Booking creation
    if not test_booking_creation(user_token, event_id):
        print_status("Booking creation failed.", "ERROR")
        return False
    
    # Test 7: Admin dashboard
    if not test_admin_dashboard(admin_token):
        print_status("Admin dashboard access failed.", "ERROR")
        return False
    
    print("\n" + "=" * 50)
    print_status("All tests completed successfully! 🎉", "SUCCESS")
    print_status("The EventHub platform is working correctly.", "SUCCESS")
    return True

def main():
    """Main function."""
    try:
        success = run_all_tests()
        if success:
            sys.exit(0)
        else:
            sys.exit(1)
    except KeyboardInterrupt:
        print_status("Tests interrupted by user.", "WARNING")
        sys.exit(1)
    except Exception as e:
        print_status(f"Unexpected error: {e}", "ERROR")
        sys.exit(1)

if __name__ == "__main__":
    main() 