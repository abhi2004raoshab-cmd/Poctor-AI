#!/bin/bash

echo ""
echo "===================================="
echo "  ProctorAI — Starting Application"
echo "===================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed"
    echo "Please install Python 3.8+ from https://www.python.org/"
    exit 1
fi

# Check Python version
python_version=$(python3 --version 2>&1 | grep -oP '3\.\d+' | cut -d. -f1,2)
echo "✓ Python $python_version found"
echo ""

# Check if requirements are installed
echo "Checking dependencies..."
python3 -c "import flask, flask_socketio, ultralytics" 2>/dev/null
if [ $? -ne 0 ]; then
    echo ""
    echo "Installing required packages..."
    pip3 install -r requirements.txt
    if [ $? -ne 0 ]; then
        echo "ERROR: Failed to install dependencies"
        exit 1
    fi
fi

echo ""
echo "✓ All dependencies ready"
echo ""
echo "Starting Flask server..."
echo ""
echo "🎓 Server will be available at: http://localhost:5000"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

python3 app.py
