#!/usr/bin/env python3
"""
ProctorAI v2.0 - Pre-Exam System Check
Verifies all components are working before exam starts
"""

import sys
import subprocess
import platform
from pathlib import Path

class bcolors:
    OK = '\033[92m'
    WARN = '\033[93m'
    FAIL = '\033[91m'
    BOLD = '\033[1m'
    END = '\033[0m'

def print_header(msg):
    print(f"\n{bcolors.BOLD}{'='*60}{bcolors.END}")
    print(f"{bcolors.BOLD}{msg}{bcolors.END}")
    print(f"{bcolors.BOLD}{'='*60}{bcolors.END}\n")

def check_mark(condition, msg):
    symbol = f"{bcolors.OK}✓{bcolors.END}" if condition else f"{bcolors.FAIL}✗{bcolors.END}"
    print(f"  {symbol} {msg}")
    return condition

def print_section(name):
    print(f"\n{bcolors.BOLD}{name}{bcolors.END}")
    print("-" * 40)

# ═══════════════════════════════════════════════════════════════
# CHECKS
# ═══════════════════════════════════════════════════════════════

print_header("🎓 ProctorAI v2.0 - Pre-Exam System Check")

# Check 1: Python Version
print_section("1️⃣ Python Environment")
python_version = sys.version_info
python_ok = python_version.major == 3 and python_version.minor >= 8
check_mark(python_ok, f"Python {python_version.major}.{python_version.minor}.{python_version.micro} (Required: 3.8+)")

# Check 2: OS
print_section("2️⃣ Operating System")
os_type = platform.system()
os_ok = os_type in ["Windows", "Darwin", "Linux"]
check_mark(os_ok, f"{os_type} ({platform.release()})")

# Check 3: Required Packages
print_section("3️⃣ Python Dependencies")

required_packages = {
    'flask': 'Flask',
    'flask_socketio': 'Flask-SocketIO',
    'flask_cors': 'Flask-CORS',
    'cv2': 'OpenCV',
    'mediapipe': 'MediaPipe',
    'ultralytics': 'YOLOv8',
    'numpy': 'NumPy',
    'pandas': 'Pandas',
}

missing_packages = []
for import_name, display_name in required_packages.items():
    try:
        __import__(import_name)
        check_mark(True, f"{display_name} installed")
    except ImportError:
        check_mark(False, f"{display_name} NOT installed")
        missing_packages.append(display_name)

if missing_packages:
    print(f"\n{bcolors.WARN}⚠ Install missing packages:{bcolors.END}")
    print(f"  pip install -r requirements.txt\n")

# Check 4: Files
print_section("4️⃣ Required Files")

required_files = {
    'app.py': 'Flask Backend',
    'script.js': 'Frontend JavaScript',
    'index.html': 'HTML Interface',
    'style.css': 'CSS Styling',
    'requirements.txt': 'Dependencies',
}

missing_files = []
for filename, description in required_files.items():
    path = Path(filename)
    exists = path.exists()
    check_mark(exists, f"{filename} ({description})")
    if not exists:
        missing_files.append(filename)

if missing_files:
    print(f"\n{bcolors.FAIL}✗ Missing files: {', '.join(missing_files)}{bcolors.END}\n")
    sys.exit(1)

# Check 5: Models
print_section("5️⃣ ML Models")

try:
    from ultralytics import YOLO
    print("  Checking YOLOv8 model...")
    model = YOLO('yolov8n.pt')
    check_mark(True, "YOLOv8 Nano model loaded")
    print(f"  └─ Model size: ~6.3MB")
except Exception as e:
    check_mark(False, f"YOLOv8 model failed: {e}")
    print(f"\n{bcolors.WARN}⚠ First-time setup will download model (~80MB){bcolors.END}")

try:
    import mediapipe as mp
    mp_face_mesh = mp.solutions.face_mesh
    check_mark(True, "MediaPipe Face Mesh loaded")
except Exception as e:
    check_mark(False, f"MediaPipe failed: {e}")

# Check 6: Port Availability
print_section("6️⃣ Network Configuration")

import socket

def is_port_available(port):
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(1)
        result = sock.connect_ex(('localhost', port))
        sock.close()
        return result != 0
    except:
        return True

port_5000_available = is_port_available(5000)
check_mark(port_5000_available, 
    f"Port 5000: {'Available' if port_5000_available else 'IN USE (another app running)'}")

if not port_5000_available:
    print(f"\n{bcolors.WARN}⚠ Port 5000 is in use. Use different port:{bcolors.END}")
    print(f"  Edit app.py: socketio.run(..., port=5001, ...)")
    print(f"  Edit script.js: API_BASE: 'http://localhost:5001'\n")

# Check 7: Camera (if on Linux/Mac)
print_section("7️⃣ Hardware")

if os_type == "Linux":
    camera_ok = Path("/dev/video0").exists()
    check_mark(camera_ok, f"Camera device: {'/dev/video0' if camera_ok else 'NOT FOUND'}")
elif os_type == "Darwin":
    print("  ℹ macOS: Camera permissions managed by system")
    print("  → Grant permission in System Preferences when prompted")
    check_mark(True, "macOS detected (camera prompt on demand)")
else:
    print("  ℹ Windows: Camera auto-detected by browser")
    check_mark(True, "Windows detected (camera auto-discovery)")

# Final Report
print_section("📊 System Check Summary")

all_ok = python_ok and os_ok and not missing_packages and not missing_files
if all_ok:
    print(f"{bcolors.OK}{bcolors.BOLD}✓ All systems ready!{bcolors.END}")
    print(f"\n{bcolors.BOLD}Next steps:{bcolors.END}")
    print(f"1. Start server: {bcolors.BOLD}python app.py{bcolors.END}")
    print(f"2. Open browser: {bcolors.BOLD}http://localhost:5000{bcolors.END}")
    print(f"3. Click 'START EXAM SESSION'")
    print(f"4. Grant camera permission when prompted")
    print(f"5. Begin exam\n")
    sys.exit(0)
else:
    print(f"{bcolors.FAIL}{bcolors.BOLD}✗ Issues detected - fix above before starting{bcolors.END}\n")
    print(f"{bcolors.BOLD}Quick fixes:{bcolors.END}")
    if missing_packages:
        print(f"  • Install packages: pip install -r requirements.txt")
    if missing_files:
        print(f"  • Download/create missing files")
    if not port_5000_available:
        print(f"  • Stop other processes using port 5000")
    print()
    sys.exit(1)
