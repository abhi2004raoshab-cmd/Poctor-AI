"""
ProctorAI v2.1 — Debug Edition
Flask + YOLOv8 + MediaPipe + Full Diagnostics
"""

# ─────────────────────────────────────────────
# Imports
# ─────────────────────────────────────────────
import os
import cv2
import time
import base64
import traceback
import threading
import numpy as np
import pandas as pd
import mediapipe as mp

from collections import defaultdict
from datetime import datetime

from flask import Flask, jsonify, render_template, request
from flask_cors import CORS
from flask_socketio import SocketIO, emit

from ultralytics import YOLO

# ─────────────────────────────────────────────
# SYSTEM DIAGNOSTICS
# ─────────────────────────────────────────────
print("\n" + "=" * 70)
print("🎓 PROCTORAI v2.1 DEBUG INITIALIZATION")
print("=" * 70)

print("\n📦 Checking Dependencies...\n")

try:
    print(f"✅ OpenCV Version: {cv2.__version__}")
except Exception as e:
    print(f"❌ OpenCV Error: {e}")

try:
    print(f"✅ MediaPipe Loaded")
except Exception as e:
    print(f"❌ MediaPipe Error: {e}")

try:
    print(f"✅ NumPy Version: {np.__version__}")
except Exception as e:
    print(f"❌ NumPy Error: {e}")

try:
    print(f"✅ Pandas Version: {pd.__version__}")
except Exception as e:
    print(f"❌ Pandas Error: {e}")

try:
    print("⏳ Loading YOLOv8 model...")
    test_model = YOLO("yolov8n.pt")
    print("✅ YOLOv8 Model Loaded Successfully")
except Exception as e:
    print(f"❌ YOLO Error: {e}")
    traceback.print_exc()

print("\n" + "=" * 70)

# ─────────────────────────────────────────────
# Flask App Setup
# ─────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

print(f"\n📁 Base Directory: {BASE_DIR}")

app = Flask(
    __name__,
    template_folder=BASE_DIR,
    static_folder=BASE_DIR,
    static_url_path="/"
)

app.config["SECRET_KEY"] = "proctorAI-secret"

CORS(app)

socketio = SocketIO(
    app,
    cors_allowed_origins="*",
    async_mode="threading",
    logger=True,
    engineio_logger=True
)

# ─────────────────────────────────────────────
# Proctoring Engine
# ─────────────────────────────────────────────
class ProctoringEngine:

    PHONE_CLASS_ID = 67
    BOOK_CLASS_ID = 73
    LAPTOP_CLASS_ID = 63

    DISTRACTION_CLASSES = {
        PHONE_CLASS_ID: "Phone Detected",
        BOOK_CLASS_ID: "Book Detected",
        LAPTOP_CLASS_ID: "Laptop Detected",
    }

    LEFT_EYE = [362, 385, 387, 263, 373, 380]
    RIGHT_EYE = [33, 160, 158, 133, 153, 144]

    EAR_THRESH = 0.22
    HEAD_THRESH = 18

    def __init__(self):

        print("\n🚀 Initializing Proctoring Engine...")

        try:
            self.yolo = YOLO("yolov8n.pt")
            print("✅ YOLO Engine Ready")
        except Exception as e:
            print("❌ Failed to load YOLO")
            traceback.print_exc()
            raise e

        try:
            self.mp_face_mesh = mp.solutions.face_mesh

            self.face_mesh = self.mp_face_mesh.FaceMesh(
                max_num_faces=1,
                refine_landmarks=True,
                min_detection_confidence=0.5,
                min_tracking_confidence=0.5
            )

            print("✅ MediaPipe FaceMesh Ready")

        except Exception as e:
            print("❌ MediaPipe Initialization Failed")
            traceback.print_exc()
            raise e

        self.session_logs = []
        self.alert_counts = defaultdict(int)
        self.last_alert_time = {}
        self.frame_count = 0
        self.lock = threading.Lock()

        print("✅ Engine Initialized Successfully")

    # ─────────────────────────────────────────
    # Eye Aspect Ratio
    # ─────────────────────────────────────────
    @staticmethod
    def eye_aspect_ratio(landmarks, eye_indices, w, h):

        try:
            pts = []

            for idx in eye_indices:
                x = int(landmarks[idx].x * w)
                y = int(landmarks[idx].y * h)
                pts.append((x, y))

            A = np.linalg.norm(np.array(pts[1]) - np.array(pts[5]))
            B = np.linalg.norm(np.array(pts[2]) - np.array(pts[4]))
            C = np.linalg.norm(np.array(pts[0]) - np.array(pts[3]))

            ear = (A + B) / (2.0 * C + 1e-6)

            return ear

        except Exception:
            traceback.print_exc()
            return 1.0

    # ─────────────────────────────────────────
    # Head Direction
    # ─────────────────────────────────────────
    def head_direction(self, landmarks, w):

        try:
            nose_x = landmarks[1].x * w
            left_eye_x = landmarks[33].x * w
            right_eye_x = landmarks[263].x * w

            center_x = (left_eye_x + right_eye_x) / 2

            diff = nose_x - center_x

            if diff > self.HEAD_THRESH:
                return "Looking Left"

            elif diff < -self.HEAD_THRESH:
                return "Looking Right"

            return "Forward"

        except Exception:
            traceback.print_exc()
            return "Unknown"

    # ─────────────────────────────────────────
    # Main Frame Processing
    # ─────────────────────────────────────────
    def process_frame(self, frame):

        try:

            # Validate frame
            if frame is None:
                raise ValueError("Frame is None")

            if not isinstance(frame, np.ndarray):
                raise TypeError("Frame is not numpy ndarray")

            if frame.size == 0:
                raise ValueError("Frame is empty")

            h, w = frame.shape[:2]

            alerts = []
            behavior = "Attentive"

            # Convert to RGB
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

            # ─────────────────────────────────
            # YOLO Detection
            # ─────────────────────────────────
            try:

                results = self.yolo(frame, conf=0.45, verbose=False)

                for r in results:

                    for box in r.boxes:

                        cls_id = int(box.cls[0])
                        conf = float(box.conf[0])

                        x1, y1, x2, y2 = map(int, box.xyxy[0])

                        label = self.yolo.names[cls_id]

                        color = (0, 255, 0)

                        if cls_id in self.DISTRACTION_CLASSES:
                            alerts.append(
                                self.DISTRACTION_CLASSES[cls_id]
                            )
                            color = (0, 0, 255)

                        cv2.rectangle(
                            frame,
                            (x1, y1),
                            (x2, y2),
                            color,
                            2
                        )

                        cv2.putText(
                            frame,
                            f"{label} {conf:.2f}",
                            (x1, y1 - 10),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.5,
                            color,
                            2
                        )

            except Exception:
                print("\n❌ YOLO Processing Error")
                traceback.print_exc()
                alerts.append("YOLO Error")

            # ─────────────────────────────────
            # Face Analysis
            # ─────────────────────────────────
            try:

                results = self.face_mesh.process(rgb)

                if results.multi_face_landmarks:

                    lm = results.multi_face_landmarks[0].landmark

                    # Head direction
                    direction = self.head_direction(lm, w)

                    if direction != "Forward":
                        alerts.append(direction)

                    # EAR
                    left_ear = self.eye_aspect_ratio(
                        lm,
                        self.LEFT_EYE,
                        w,
                        h
                    )

                    right_ear = self.eye_aspect_ratio(
                        lm,
                        self.RIGHT_EYE,
                        w,
                        h
                    )

                    ear = (left_ear + right_ear) / 2

                    if ear < self.EAR_THRESH:
                        alerts.append("Drowsiness")

                    # Mouth open
                    mouth_gap = abs(lm[13].y - lm[14].y)

                    if mouth_gap > 0.018:
                        alerts.append("Talking")

                else:
                    alerts.append("Face Not Visible")

            except Exception:
                print("\n❌ FaceMesh Processing Error")
                traceback.print_exc()
                alerts.append("Face Analysis Error")

            # ─────────────────────────────────
            # Behavior Logic
            # ─────────────────────────────────
            if alerts:
                behavior = alerts[0]

            # HUD
            cv2.rectangle(frame, (0, 0), (w, 60), (0, 0, 0), -1)

            cv2.putText(
                frame,
                f"STATUS: {behavior}",
                (20, 40),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.9,
                (0, 255, 255),
                2
            )

            # Encode JPEG
            try:

                success, buffer = cv2.imencode(".jpg", frame)

                if not success:
                    raise Exception("JPEG Encoding Failed")

                jpg_b64 = base64.b64encode(buffer).decode()

            except Exception:
                print("\n❌ JPEG Encoding Error")
                traceback.print_exc()
                jpg_b64 = ""

            # Logging
            with self.lock:

                self.frame_count += 1

                self.session_logs.append({
                    "time": datetime.now().isoformat(),
                    "frame": self.frame_count,
                    "behavior": behavior,
                    "alerts": alerts
                })

            return {
                "behavior": behavior,
                "alerts": alerts,
                "frame_count": self.frame_count,
                "annotated": jpg_b64
            }

        except Exception:

            print("\n❌ CRITICAL FRAME ERROR")
            traceback.print_exc()

            return {
                "behavior": "System Error",
                "alerts": ["Critical Processing Error"],
                "frame_count": self.frame_count,
                "annotated": ""
            }

    # ─────────────────────────────────────────
    # Report Generator
    # ─────────────────────────────────────────
    def generate_report(self):

        try:

            if not self.session_logs:
                return {"error": "No session data"}

            df = pd.DataFrame(self.session_logs)

            report = {
                "total_frames": self.frame_count,
                "behavior_counts":
                    df["behavior"].value_counts().to_dict()
            }

            df.to_csv("proctor_report.csv", index=False)

            return report

        except Exception:
            traceback.print_exc()
            return {"error": "Report generation failed"}

# ─────────────────────────────────────────────
# Engine Initialization
# ─────────────────────────────────────────────
try:
    engine = ProctoringEngine()
except Exception:
    print("\n❌ ENGINE INITIALIZATION FAILED")
    traceback.print_exc()
    exit(1)

# ─────────────────────────────────────────────
# Routes
# ─────────────────────────────────────────────
@app.route("/")
def home():

    try:

        print("\n📄 Loading index.html")

        return render_template("index.html")

    except Exception:

        print("\n❌ TEMPLATE ERROR")
        traceback.print_exc()

        return """
        <h1>Template Error</h1>
        <p>index.html not found</p>
        """

@app.route("/api/health")
def health():

    return jsonify({
        "status": "OK",
        "time": datetime.now().isoformat(),
        "frames_processed": engine.frame_count
    })

@app.route("/api/process_frame", methods=["POST"])
def process_frame_api():

    try:

        data = request.get_json(force=True)

        if not data:
            return jsonify({
                "error": "No JSON received"
            }), 400

        if "frame" not in data:
            return jsonify({
                "error": "Frame key missing"
            }), 400

        try:

            img_bytes = base64.b64decode(data["frame"])

            np_arr = np.frombuffer(img_bytes, np.uint8)

            frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        except Exception:

            print("\n❌ FRAME DECODE ERROR")
            traceback.print_exc()

            return jsonify({
                "error": "Frame decode failed"
            }), 400

        result = engine.process_frame(frame)

        # WebSocket alerts
        try:

            if result["alerts"]:

                socketio.emit(
                    "proctor_alert",
                    {
                        "alerts": result["alerts"],
                        "behavior": result["behavior"],
                        "time": datetime.now().isoformat()
                    }
                )

        except Exception:

            print("\n❌ SOCKET EMIT ERROR")
            traceback.print_exc()

        return jsonify(result)

    except Exception:

        print("\n❌ API ERROR")
        traceback.print_exc()

        return jsonify({
            "error": "Internal Server Error"
        }), 500

@app.route("/api/report")
def report():

    try:
        return jsonify(engine.generate_report())

    except Exception:
        traceback.print_exc()

        return jsonify({
            "error": "Report generation failed"
        }), 500

# ─────────────────────────────────────────────
# Socket Events
# ─────────────────────────────────────────────
@socketio.on("connect")
def on_connect():

    print("🔌 Client Connected")

    emit("connected", {
        "message": "Connected to ProctorAI"
    })

@socketio.on("disconnect")
def on_disconnect():

    print("❌ Client Disconnected")

# ─────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────
if __name__ == "__main__":

    print("\n" + "=" * 70)
    print("🚀 STARTING PROCTORAI SERVER")
    print("=" * 70)

    print("\n📡 URL:")
    print("http://localhost:5000")

    print("\n⚡ Press CTRL + C to stop server\n")

    try:

        socketio.run(
            app,
            host="0.0.0.0",
            port=5000,
            debug=False,
            allow_unsafe_werkzeug=True
        )

    except Exception:

        print("\n❌ SERVER STARTUP FAILED")
        traceback.print_exc()