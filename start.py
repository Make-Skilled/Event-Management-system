#!/usr/bin/env python3
"""
EventHub - Event Management Platform Startup Script
This script helps you start the EventHub application with proper setup.
"""

import os
import sys
import subprocess
import webbrowser
import time
from pathlib import Path

def check_python_version():
    """Check if Python version is compatible."""
    if sys.version_info < (3, 8):
        print("❌ Error: Python 3.8 or higher is required.")
        print(f"Current version: {sys.version}")
        return False
    print(f"✅ Python version: {sys.version.split()[0]}")
    return True

def check_dependencies():
    """Check if required dependencies are installed."""
    try:
        import flask
        import pymongo
        import bcrypt
        import jwt
        print("✅ All required dependencies are installed.")
        return True
    except ImportError as e:
        print(f"❌ Missing dependency: {e}")
        print("Please run: pip install -r requirements.txt")
        return False

def check_mongodb():
    """Check if MongoDB is running."""
    try:
        from pymongo import MongoClient
        client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=2000)
        client.server_info()
        print("✅ MongoDB is running.")
        return True
    except Exception as e:
        print("❌ MongoDB is not running or not accessible.")
        print("Please start MongoDB first:")
        print("  Windows: mongod")
        print("  macOS/Linux: sudo systemctl start mongod")
        return False

def check_env_file():
    """Check if environment file exists."""
    env_file = Path('.env')
    if env_file.exists():
        print("✅ Environment file (.env) exists.")
        return True
    else:
        print("⚠️  Environment file (.env) not found.")
        print("Creating .env file with default values...")
        try:
            with open('.env', 'w') as f:
                f.write("SECRET_KEY=your-super-secret-key-change-this-in-production\n")
                f.write("JWT_SECRET=your-jwt-secret-key-change-this-in-production\n")
                f.write("MONGODB_URI=mongodb://localhost:27017/\n")
            print("✅ Created .env file with default values.")
            return True
        except Exception as e:
            print(f"❌ Failed to create .env file: {e}")
            return False

def install_dependencies():
    """Install required dependencies."""
    print("📦 Installing dependencies...")
    try:
        subprocess.check_call([sys.executable, '-m', 'pip', 'install', '-r', 'requirements.txt'])
        print("✅ Dependencies installed successfully.")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install dependencies: {e}")
        return False

def start_application():
    """Start the Flask application."""
    print("🚀 Starting EventHub application...")
    print("📱 The application will be available at: http://localhost:5000")
    print("🔧 Admin panel will be available at: http://localhost:5000/admin.html")
    print("⏹️  Press Ctrl+C to stop the application")
    print("-" * 50)
    
    try:
        # Start the Flask app
        subprocess.run([sys.executable, 'app.py'])
    except KeyboardInterrupt:
        print("\n👋 Application stopped by user.")
    except Exception as e:
        print(f"❌ Failed to start application: {e}")

def main():
    """Main function to run the startup process."""
    print("🎉 Welcome to EventHub - Event Management Platform!")
    print("=" * 50)
    
    # Check Python version
    if not check_python_version():
        return
    
    # Check if requirements.txt exists
    if not Path('requirements.txt').exists():
        print("❌ requirements.txt not found. Please ensure you're in the correct directory.")
        return
    
    # Check dependencies
    if not check_dependencies():
        print("\n📦 Installing dependencies...")
        if not install_dependencies():
            return
        if not check_dependencies():
            return
    
    # Check MongoDB
    if not check_mongodb():
        print("\n💡 Please start MongoDB and run this script again.")
        return
    
    # Check environment file
    if not check_env_file():
        return
    
    print("\n✅ All checks passed!")
    print("\n🎯 Ready to start EventHub!")
    
    # Ask user if they want to start the application
    response = input("\n🚀 Start the application now? (y/n): ").lower().strip()
    if response in ['y', 'yes']:
        start_application()
    else:
        print("👋 You can start the application manually by running: python app.py")

if __name__ == "__main__":
    main() 