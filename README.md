# ProctorAI — Secure Examination Platform

A real-time exam proctoring system using YOLOv8 and MediaPipe for live behavioral analysis and monitoring.

## Features

✅ **Real-time Webcam Monitoring** — Continuous face detection and analysis  
✅ **YOLOv8 Object Detection** — Detects phones, laptops, books, and other distractions  
✅ **MediaPipe Face Analysis** — Monitors head position, eye aspect ratio, and mouth movement  
✅ **Live Alerts Dashboard** — Real-time behavioral alerts and analytics  
✅ **Attention Scoring** — Dynamic attention score based on behavior  
✅ **Session Reports** — Comprehensive exam reports with CSV export  
✅ **WebSocket Real-time Updates** — Live streaming of proctor data  
✅ **Responsive UI** — Dark theme tactical interface with smooth animations  

## Project Structure

```
SEM 4 PROJECT/
├── app.py                 # Flask backend with YOLOv8 + MediaPipe
├── index.html             # Frontend UI
├── script.js              # Frontend JavaScript (event handling, camera, API)
├── style.css              # Styling (dark theme)
├── requirements.txt       # Python dependencies
└── README.md             # This file
```

## Prerequisites

- Python 3.8+
- Modern web browser with webcam support
- Windows/Mac/Linux

## Installation

### 1. Install Python Dependencies

```bash
pip install -r requirements.txt
```

**Note:** First time YOLOv8 setup will download the model (~80 MB). This may take a few minutes.

### 2. Verify Camera Access

Ensure your system allows Python camera access. When you start the exam, your browser will request camera permission — grant it to proceed.

## Running the Application

### Start the Flask Server

```bash
python app.py
```

Expected output:
```
🎓 ProctorAI — Starting server on http://localhost:5000
 * Running on http://0.0.0.0:5000
```

### Open in Browser

Navigate to: **http://localhost:5000**

### Start Exam Session

1. Click **"Start Exam Session"** button
2. Grant camera permission when prompted
3. Answer 10 questions in the exam panel
4. Monitor real-time proctoring data in the analytics dashboard
5. Submit exam when complete (or timer expires)
6. View comprehensive session report

## Configuration

### Frame Processing Rate

In `script.js`, adjust the frame capture interval:

```javascript
const config = {
  FRAME_INTERVAL: 1000, // milliseconds between frame captures (1 fps)
};
```

- `1000` = 1 frame per second (CPU efficient)
- `500` = 2 frames per second (balanced)
- `250` = 4 frames per second (more responsive, higher CPU)

### Exam Duration

Default: 90 minutes. To change, edit in `script.js`:

```javascript
state.timeRemaining = 90 * 60; // seconds
```

### Detection Thresholds

In `app.py`, adjust sensitivity:

```python
EAR_THRESH    = 0.22       # Eye Aspect Ratio (drowsiness)
HEAD_THRESH   = 18         # Head turn angle (degrees)
ALERT_COOLDOWN = 3.0       # Seconds between repeated alerts
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/start_session` | Initialize exam session |
| POST | `/api/process_frame` | Send webcam frame for analysis |
| GET | `/api/report` | Get session report |

## WebSocket Events

| Event | Data | Description |
|-------|------|-------------|
| `proctor_alert` | `{alerts, behavior, timestamp}` | Real-time behavioral alert |
| `exam_started` | `{timestamp}` | Exam session initiated |
| `connect` | — | Client connected to server |

## Monitoring Metrics

### Behavioral Analysis

- **Attentive** — Looking at screen, calm
- **Distracted** — Not focused on exam
- **Phone Detected** — Phone/mobile device visible
- **Drowsiness** — Eye closure detected
- **Head Movement** — Excessive head turning
- **Face Not Visible** — Person out of frame
- **Talking/Mouth Open** — Potential collusion

### Attention Score

- **80-100** — Low Risk (✅ Green)
- **55-79** — Medium Risk (⚠️ Orange)
- **0-54** — High Risk (❌ Red)

## Troubleshooting

### Camera Not Working

1. Check browser permissions (Settings → Privacy → Camera)
2. Ensure no other app is using the camera
3. Try a different browser
4. Restart the Flask server

### YOLOv8 Model Not Downloading

```bash
python -m ultralytics.hub.checks  # Verify installation
pip install --upgrade ultralytics
```

### Port Already in Use

```bash
# Change port in app.py:
socketio.run(app, host="0.0.0.0", port=5001, debug=False)

# Then access: http://localhost:5001
```

### Socket.IO Connection Fails

1. Ensure Flask server is running
2. Check firewall settings
3. Verify `socket.io.min.js` is loaded (check browser console)

## Performance Tips

- Use YOLOv8n (nano) for faster processing on slower machines
- Reduce frame capture rate for lower CPU usage
- Close other applications to free up resources
- Use hardwired internet connection for stable WebSocket

## Security Notes

⚠️ This is a demonstration system. For production use:

- Implement authentication and authorization
- Encrypt webcam frames in transit
- Store session reports securely
- Implement rate limiting on API endpoints
- Add HTTPS/TLS encryption
- Implement proper session management

## Development

### Modify Detection Logic

Edit `ProctoringEngine.process_frame()` in `app.py`

### Customize UI

Edit styling in `style.css`  
Edit layout in `index.html`  
Edit interactions in `script.js`

### Add Custom Questions

Edit `examQuestions` array in `script.js`

## Performance

- **Inference Time:** ~30-50ms per frame (YOLOv8n on CPU)
- **Frame Rate:** 1-4 FPS configurable
- **Browser Memory:** ~150-300 MB
- **Backend Memory:** ~400-600 MB

## License

Educational Use Only

## Support

For issues or questions, check:
1. Browser console for errors (F12 → Console)
2. Flask server logs for backend errors
3. Camera and microphone permissions

---

**ProctorAI v1.0** — Built with ❤️ for secure online examinations
