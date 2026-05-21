# 🚀 ProctorAI v2.0 — Quick Start Guide (PRODUCTION)

## ⚡ Ultra-Fast Setup (2 minutes)

### Step 1: Install Dependencies (One-time)
```bash
pip install -r requirements.txt
```
**First time:** Will download YOLOv8 model (~80MB). Be patient ⏳

### Step 2: Start Server
```bash
python app.py
```

**You should see:**
```
╔════════════════════════════════════════════════════════════════╗
║         🎓 ProctorAI v2.0 — Secure Examination Platform       ║
║                  Starting Backend Server...                   ║
╚════════════════════════════════════════════════════════════════╝

📋 Configuration:
   • API Server: http://0.0.0.0:5000
   • WebSocket: Enabled (Socket.IO)
   • YOLOv8: Nano (Ultra-fast detection)
   • MediaPipe: Face Mesh (468 landmarks)
   • Debug Mode: OFF (Production ready)

🚀 Server Status: STARTING
📡 Access the application at: http://localhost:5000
```

### Step 3: Open Browser
Go to: **http://localhost:5000**

---

## 📋 Taking the Exam

### Before You Start
- ✅ Grant camera permission (browser will ask)
- ✅ Ensure good lighting
- ✅ Close other applications
- ✅ Position camera at eye level
- ✅ Stable internet connection

### Exam Flow

1. **Click "START EXAM SESSION"**
   - Browser asks: "Allow access to camera?" → Click **Allow**
   - Camera feed appears (● LIVE indicator turns red)
   - Timer starts counting down
   
2. **Answer Questions**
   - Question appears on left
   - Select one of 4 options per question
   - Navigation: Prev/Next buttons or click question dots
   - Submit button appears when all answered

3. **Monitor Proctoring**
   - **Center:** Live camera feed with real-time analysis
   - **Right:** Analytics dashboard
   - **Attention Score:** 0-100 (80+ is good)
   - **Risk Level:** Low/Medium/High
   - **Alerts:** Any suspicious behavior flagged

4. **Submit When Complete**
   - Time runs out → Auto-submits
   - OR click "Submit Exam" when ready
   - Report generates automatically

5. **Review Report**
   - Session summary appears
   - Download CSV for records

---

## 🎥 Camera & Detection Features

### What Gets Detected

| Detection | What Triggers | Alert |
|-----------|--------------|-------|
| **Phone** | Phone/mobile visible | 🔴 High Risk |
| **Laptop** | External laptop | 🔴 High Risk |
| **Book/Notes** | Physical materials | 🟠 Medium Risk |
| **Face Not Visible** | Head out of frame | 🟠 Medium Risk |
| **Drowsiness** | Eyes closing | 🟠 Medium Risk |
| **Head Turn** | Looking away >10s | 🟡 Low Risk |
| **Mouth Open** | Talking/eating | 🟡 Low Risk |
| **Attentive** | Looking at screen | ✅ Low Risk |

### Dashboard Metrics

```
ATTENTION SCORE
├─ 100: Perfect (all attentive)
├─ 80+: Good (low risk)
├─ 55-79: Medium (warning)
└─ <55: High (critical)

RISK LEVEL
├─ Low: Safe to proceed
├─ Medium: Monitor closely
└─ High: Immediate review needed

BEHAVIOR BREAKDOWN
├─ Attentive: % time focused
├─ Distracted: % time not focused
├─ Phone Use: % time on phone
└─ Away/Hidden: % time out of frame
```

---

## 🔧 Configuration (Optional)

### Adjust Detection Sensitivity

**Edit `app.py`:**
```python
# Line ~47
EAR_THRESH    = 0.22   # Drowsiness (lower = more sensitive)
HEAD_THRESH   = 18     # Head turn (lower = more sensitive)
ALERT_COOLDOWN = 3.0   # Alert delay (lower = more frequent)
```

### Adjust Frame Rate

**Edit `script.js`:**
```javascript
// Line ~71
FRAME_INTERVAL: 800,  // milliseconds
// 800 = 1.25 fps, 1000 = 1 fps, 2000 = 0.5 fps
```

### Change Exam Duration

**Edit `script.js`:**
```javascript
// Line ~61
state.timeRemaining = 90 * 60,  // 90 minutes
// 45 * 60 = 45 minutes, 30 * 60 = 30 minutes, etc.
```

### Customize Questions

**Edit `script.js`:**
```javascript
// Find: const examQuestions = [
// Add/edit questions in the array

const examQuestions = [
  {
    id: 1,
    text: "Your question here?",
    options: ["Option A", "Option B", "Option C", "Option D"],
    correct: 0,  // Index of correct answer
  },
  // ... more questions
];
```

---

## ⚠️ Troubleshooting 101

### Camera Not Working?

```bash
# 1. Check browser console (F12 → Console)
#    Should show: "✓ Camera connected successfully"
#    If not: Permission denied

# 2. Grant permission
#    Click camera icon in URL bar → Allow

# 3. Try different browser
#    Chrome > Firefox > Safari

# 4. Restart everything
#    Close browser, stop server (Ctrl+C), restart both
```

### Server Connection Failed?

```bash
# 1. Terminal running python app.py?
#    Should show: "Starting Backend Server..."

# 2. If not:
cd c:\Users\abhi2\OneDrive\Desktop\SEM\ 4\ PROJECT
python app.py

# 3. Firewall blocking?
#    Windows: Add Python to firewall exceptions
#    Or: Use different port (edit script.js & app.py)
```

### No Alerts/Detection?

```bash
# 1. Check console logs
#    F12 → Console → Logger.logs

# 2. Ensure good lighting
#    Face should be clearly visible

# 3. Move closer to camera
#    Person should be 12-24 inches away

# 4. Show phone to camera
#    Should immediately detect

# 5. Check server logs
#    Terminal where app.py is running
#    Should show: "Frame processed..."
```

### High CPU Usage?

```bash
# 1. Reduce frame rate (edit script.js)
FRAME_INTERVAL: 1000 → 2000

# 2. Close other apps
Windows: Ctrl+Shift+Esc (Task Manager)
Mac: Cmd+Space (Activity Monitor)

# 3. Restart browser
Close all tabs except ProctorAI
```

---

## 📊 Real-Time Monitoring

### Check Status in Browser

**Open Console (F12) and paste:**

```javascript
// Show current stats
setInterval(() => {
  console.clear();
  console.log("🎓 ProctorAI Stats");
  console.log(`FPS: ${state.fps}`);
  console.log(`Score: ${state.attentionScore}%`);
  console.log(`Risk: ${state.riskLevel}`);
  console.log(`Alerts: ${state.alerts.length}`);
  console.log(`Frames: ${state.frameCount}`);
}, 1000);
```

### Check Server Health

**In Terminal:**
```bash
curl http://localhost:5000/api/health
```

**Should return:**
```json
{
  "status": "ok",
  "service": "ProctorAI Backend v2.0",
  "version": "2.0"
}
```

---

## 🎯 Exam Tips

1. **Position Camera Well**
   - Eye level or slightly above
   - 12-24 inches away
   - Centered on your face

2. **Good Lighting**
   - Face clearly lit
   - Avoid backlighting
   - No harsh shadows

3. **Stay Focused**
   - Keep eyes on screen
   - Don't look away
   - Don't use phone

4. **Answer Efficiently**
   - Read questions carefully
   - Don't spend >2 min per question
   - Review before submitting

5. **Know Your Score**
   - Attention score updates live
   - Watch the ring indicator
   - High score = good session

---

## 📈 Understanding Your Report

### Session Report Contains

```
Session Start Time
Total Frames Processed
Risk Level Assessment

Behavior Statistics:
├─ Attentive: 85%
├─ Distracted: 10%
├─ Phone Use: 3%
└─ Away/Hidden: 2%

Alert Summary:
├─ Head Movement: 12
├─ Drowsiness: 3
├─ Mouth Open: 5
└─ etc...

Overall Score: 87/100
Status: APPROVED ✅
```

---

## 🔐 Security Features

- ✅ Live face detection (468 landmarks)
- ✅ Object detection (phones, laptops, books)
- ✅ Eye tracking (drowsiness detection)
- ✅ Head movement tracking
- ✅ Real-time alerts
- ✅ Complete audit trail
- ✅ CSV export for records
- ✅ 90-minute session support

---

## 🆘 Need Help?

1. **Check DIAGNOSTICS.md** for detailed troubleshooting
2. **Review README.md** for full documentation
3. **Check Browser Console** (F12 → Console) for error messages
4. **Check Server Terminal** for backend errors
5. **Try Fresh Restart:** Stop everything, restart both frontend & backend

---

## ✨ Quick Reference

| Action | Command |
|--------|---------|
| Start Server | `python app.py` |
| Open App | http://localhost:5000 |
| Check Server Status | curl http://localhost:5000/api/health |
| View Debug Logs | `Logger.logs` in console |
| Stop Server | Ctrl+C |
| Restart Browser | Ctrl+R (Windows) or Cmd+R (Mac) |

---

**Version:** 2.0  
**Status:** Production Ready ✅  
**Last Updated:** May 2026

Good luck with your exam! 🎓
