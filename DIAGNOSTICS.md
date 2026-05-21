# ProctorAI v2.0 — Production Diagnostics & Troubleshooting

## 🔍 Browser Console Diagnostics

1. **Open Browser Console** (F12 or Cmd+Option+J)
2. **Look for Connection Status:**
   - ✅ `✓ Connected to proctoring server` = Good
   - ❌ `✗ Disconnected from server` = Connection issue

3. **Check API Connection:**
   ```javascript
   // Paste in console:
   fetch('http://localhost:5000/api/health')
     .then(r => r.json())
     .then(d => console.log(d))
   ```

4. **View Debug Logs:**
   ```javascript
   // In console:
   Logger.logs.slice(-20)  // Last 20 events
   ```

---

## 🚨 Common Issues & Solutions

### Issue 1: Camera Not Showing Live Feed

**Symptoms:**
- Camera placeholder still visible
- No annotated video frame
- "START EXAM SESSION" visible

**Solutions:**

```
1. Check Browser Permissions
   ├─ Click camera icon in URL bar
   ├─ Select "Allow" for camera access
   └─ Refresh page

2. Check Device
   ├─ Ensure webcam is not in use
   ├─ Try: taskkill /F /IM skype.exe (if Skype is using it)
   └─ Test camera in other app first

3. Try Different Browser
   ├─ Chrome/Chromium (Recommended)
   ├─ Firefox
   ├─ Safari (Mac/iOS)
   └─ Edge

4. Check Console for Errors
   ├─ Open F12 → Console tab
   ├─ Look for red "Camera permission denied" messages
   └─ Report specific error message
```

### Issue 2: Backend Connection Failed

**Symptoms:**
- Toast message: "Cannot reach exam server"
- Canvas area stays black
- "Connecting to server..." appears then fails

**Solutions:**

```
1. Verify Server is Running
   └─ Check terminal where python app.py was started
   └─ Should show: "🚀 Server Status: STARTING"

2. Restart Server
   ├─ Stop the server (Ctrl+C)
   ├─ Wait 2 seconds
   ├─ Run: python app.py
   └─ Refresh browser (Ctrl+R or Cmd+R)

3. Check Firewall
   ├─ Windows: Add python.exe to firewall exceptions
   ├─ Mac: System Preferences → Security & Privacy
   ├─ Linux: sudo ufw allow 5000
   └─ Try: telnet localhost 5000

4. Try Different Port
   ├─ Edit app.py: socketio.run(..., port=5001, ...)
   ├─ Edit script.js: API_BASE: "http://localhost:5001"
   ├─ Restart server
   └─ Access: http://localhost:5001

5. Check System Logs
   └─ Run: python app.py 2>&1 | tee server.log
   └─ Check for error messages
```

### Issue 3: No Alerts Being Detected

**Symptoms:**
- No "Phone Detected" or "Face Not Visible" messages
- Behavior chip shows "Attentive" regardless of activity
- Analytics not updating

**Solutions:**

```
1. Frame Processing Check
   ├─ Open console
   ├─ Check: Logger.logs - should show "Frame processed" entries
   ├─ If empty: Frame processing isn't running

2. Backend Response Check
   ├─ Network tab (F12 → Network)
   ├─ Look for /api/process_frame requests
   ├─ Should see 200 responses with {"annotated": "data..."}
   ├─ If 400/500: Check server logs

3. Model Issues
   ├─ YOLOv8 might not have downloaded
   ├─ Run: python -c "from ultralytics import YOLO; YOLO('yolov8n.pt')"
   ├─ Should download model (~80MB)
   └─ Wait for completion, then restart

4. Increase Sensitivity
   ├─ Edit app.py:
   ├─ Change EAR_THRESH from 0.22 → 0.28 (less drowsy detection)
   ├─ Change ALERT_COOLDOWN from 3.0 → 1.0 (more frequent alerts)
   └─ Restart and test

5. Test with Real Objects
   ├─ Show phone to camera - should detect immediately
   ├─ Look away from screen - should detect head movement
   ├─ Close eyes slightly - should detect drowsiness
```

### Issue 4: High CPU/Memory Usage

**Symptoms:**
- Computer fan running loud
- System becomes sluggish
- Frame rate dropping

**Solutions:**

```
1. Reduce Frame Rate
   ├─ Edit script.js:
   ├─ FRAME_INTERVAL: 1000 → 2000 (1 fps → 0.5 fps)
   ├─ Or: 1000 → 1500 (1 fps → 0.67 fps)
   └─ Restart exam

2. Check Running Processes
   ├─ Windows: Ctrl+Shift+Esc → Task Manager
   ├─ Sort by CPU
   ├─ Close unnecessary apps
   └─ Especially: Chrome tabs, Zoom, etc.

3. Browser Optimization
   ├─ Close other browser tabs
   ├─ Clear browser cache: Ctrl+Shift+Delete
   ├─ Restart browser
   └─ Open ONLY ProctorAI tab

4. System Resource Check
   ├─ Windows: Resource Monitor (Win+R → resmon)
   ├─ Mac: Activity Monitor (Cmd+Space → Activity Monitor)
   ├─ Ensure 2+ GB RAM available
   └─ Close virtual machines if running

5. Model Optimization
   ├─ Already using YOLOv8n (fastest)
   ├─ Cannot optimize further without code changes
```

### Issue 5: Exam Timer Shows Wrong Time

**Symptoms:**
- Timer counting too fast/slow
- "01:30:00" appears stuck
- Auto-submit doesn't trigger

**Solutions:**

```
1. Check System Clock
   ├─ Ensure system time is correct
   ├─ Windows: Settings → Time & Language → Date & Time
   ├─ Mac: System Preferences → Date & Time
   └─ Should have "Set time automatically" enabled

2. Browser DevTools Check
   ├─ Open F12 → Console
   ├─ Check: new Date().toISOString()
   ├─ Should match system time
   └─ If different: Restart browser

3. Timer Logic Issue
   ├─ In browser console:
   ├─ Check: state.timeRemaining
   ├─ Should decrease by 1 every second
   ├─ If not: Timer interval may not have started
```

### Issue 6: Report Generation Failed

**Symptoms:**
- "Error generating report" message
- Modal doesn't appear after exam ends
- "Loading report..." shows indefinitely

**Solutions:**

```
1. Check Backend Status
   ├─ Terminal should show exam frames being processed
   ├─ If no output: Backend isn't receiving frames

2. Verify Report Endpoint
   ├─ In console: fetch('http://localhost:5000/api/report')
   ├─ .then(r => r.json()).then(d => console.log(d))
   ├─ Should show report data or error message

3. Session Data Check
   ├─ Exam duration: 60+ seconds (needed for valid report)
   ├─ Frame count: Should show frame numbers
   ├─ If frame_count = 0: No frames were processed
```

---

## 🔧 Advanced Diagnostics

### Enable Verbose Logging

**Frontend:**
```javascript
// In browser console:
Logger.info = function(msg, data) { 
  Logger.log("INFO", msg, data); 
  console.table(data); 
}
```

**Backend:**
```python
# In app.py, change line:
socketio.run(app, host="0.0.0.0", port=5000, debug=True)
# Shows detailed Flask logs
```

### Network Troubleshooting

**Check WebSocket Connection:**
```javascript
// In console:
socket.connected  // Should be: true
socket.id         // Should show a unique ID
```

**Check Frame Queue:**
```javascript
// In console:
state.frameQueue.length  // Should be 0-3 (not growing)
state.processingFrame    // Should be false (not stuck)
state.fps                // Should show current FPS
```

### Performance Monitoring

**Real-time Stats:**
```javascript
// In console, create dashboard:
setInterval(() => {
  console.clear();
  console.log("=== ProctorAI Stats ===");
  console.log(`FPS: ${state.fps}`);
  console.log(`Attention Score: ${state.attentionScore}`);
  console.log(`Queue Size: ${state.frameQueue.length}`);
  console.log(`Total Frames: ${state.frameCount}`);
  console.log(`Alerts: ${state.alerts.length}`);
}, 1000);
```

---

## 📊 Server Health Endpoint

**Check server status:**
```bash
curl http://localhost:5000/api/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "service": "ProctorAI Backend v2.0",
  "timestamp": "2026-05-21T10:30:45.123456",
  "models": {
    "yolo": "YOLOv8n loaded",
    "mediapipe": "Face Mesh v0.8+ loaded"
  },
  "version": "2.0"
}
```

---

## 🆘 Emergency Troubleshooting

**Complete Reset:**
```bash
# 1. Stop all processes
Ctrl+C  # in all terminals

# 2. Clear cache
rm -rf __pycache__
rm -rf .pytest_cache

# 3. Reinstall dependencies
pip install --upgrade --force-reinstall -r requirements.txt

# 4. Restart server
python app.py

# 5. Open fresh browser tab
# Don't use back button, manually type: http://localhost:5000
```

**If Still Failing:**
```bash
# Get detailed error logs
python app.py 2>&1 | tee debug.log

# Check Python version (should be 3.8+)
python --version

# Verify YOLO download
python -c "from ultralytics import YOLO; print(YOLO('yolov8n.pt'))"

# Check GPU (if available)
python -c "import torch; print(torch.cuda.is_available())"
```

---

## 📞 Support Information

**Required Information for Debug:**
1. Browser type and version
2. Operating system
3. Console error messages (screenshot or copy)
4. Network tab responses
5. Server terminal output
6. System resource usage

**Quick Test Checklist:**
- [ ] Server running (shows "Starting Backend Server")
- [ ] Browser shows "✓ Connected to server"
- [ ] Camera shows live feed with "● LIVE"
- [ ] Frame counter incrementing
- [ ] Alerts appearing on screen
- [ ] Report generates on submit

---

**Last Updated:** May 2026 | Version: 2.0 | Status: Production Ready
