/**
 * ProctorAI — Frontend Logic v2.0 (Production Grade)
 * Real-time exam proctoring with YOLOv8 + MediaPipe
 * Enhanced error handling, diagnostics, and performance optimization
 */

// ═══════════════════════════════════════════════════
// LOGGER & DIAGNOSTICS
// ═══════════════════════════════════════════════════
const Logger = {
  logs: [],
  maxLogs: 1000,
  
  log: (level, msg, data = null) => {
    const timestamp = new Date().toISOString();
    const entry = { timestamp, level, msg, data };
    Logger.logs.push(entry);
    if (Logger.logs.length > Logger.maxLogs) Logger.logs.shift();
    
    const prefix = `[${level}] ${msg}`;
    if (data) {
      console.log(prefix, data);
    } else {
      console.log(prefix);
    }
  },
  
  info: (msg, data) => Logger.log("INFO", msg, data),
  warn: (msg, data) => Logger.log("WARN", msg, data),
  error: (msg, data) => Logger.log("ERROR", msg, data),
  debug: (msg, data) => Logger.log("DEBUG", msg, data),
};

// ═══════════════════════════════════════════════════
// STATE & CONFIG
// ═══════════════════════════════════════════════════
const state = {
  sessionActive: false,
  examRunning: false,
  currentQuestion: 0,
  totalQuestions: 10,
  timeRemaining: 90 * 60, // 90 minutes in seconds
  frameCount: 0,
  attentionScore: 100,
  riskLevel: "Low",
  alerts: [],
  behaviorStats: {
    attentive: 0,
    distracted: 0,
    phoneUse: 0,
    away: 0,
  },
  answers: {},
  videoStream: null,
  processingFrame: false,
  connectionStatus: "disconnected",
  frameQueue: [],
  fps: 0,
  lastFrameTime: Date.now(),
};

const config = {
  API_BASE: window.location.origin || "http://localhost:5000",
  FRAME_INTERVAL: 800, // ms between frame captures (optimized)
  SOCKET_SERVER: window.location.origin || "http://localhost:5000",
  MAX_FRAME_QUEUE: 3,
  FRAME_TIMEOUT: 5000,
  CONNECTION_TIMEOUT: 10000,
  RETRY_ATTEMPTS: 5,
  RETRY_DELAY: 2000,
};

// Sample exam questions
const examQuestions = [
  {
    id: 1,
    text: "Which of the following best describes the time complexity of binary search on a sorted array of <em>n</em> elements?",
    options: ["O(n)", "O(log n)", "O(n log n)", "O(n²)"],
    correct: 1,
  },
  {
    id: 2,
    text: "What is the primary purpose of a hash table?",
    options: ["Sorting data", "Fast lookup with O(1) average time", "Storing sorted sequences", "Recursive operations"],
    correct: 1,
  },
  {
    id: 3,
    text: "Which sorting algorithm has O(n²) worst-case time complexity?",
    options: ["Quick Sort", "Merge Sort", "Bubble Sort", "Heap Sort"],
    correct: 2,
  },
  {
    id: 4,
    text: "What does DFS stand for in graph algorithms?",
    options: ["Depth First Search", "Data Flow System", "Dynamic Function Stack", "Directed Finite State"],
    correct: 0,
  },
  {
    id: 5,
    text: "Which of these is NOT a characteristic of a B-tree?",
    options: ["Balanced", "Multiple keys per node", "Always binary", "Sorted order"],
    correct: 2,
  },
  {
    id: 6,
    text: "What is the space complexity of merge sort?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
    correct: 1,
  },
  {
    id: 7,
    text: "In a min-heap, the parent is always _____ than its children.",
    options: ["Greater", "Lesser", "Equal", "Different"],
    correct: 1,
  },
  {
    id: 8,
    text: "What is the maximum number of edges in a simple undirected graph with n vertices?",
    options: ["n", "n(n-1)/2", "n²", "2^n"],
    correct: 1,
  },
  {
    id: 9,
    text: "Which traversal gives elements in sorted order for a BST?",
    options: ["In-order", "Pre-order", "Post-order", "Level-order"],
    correct: 0,
  },
  {
    id: 10,
    text: "What is the time complexity of accessing an element by index in an ArrayList?",
    options: ["O(n)", "O(log n)", "O(1)", "O(n log n)"],
    correct: 2,
  },
];

// ═══════════════════════════════════════════════════
// DOM ELEMENTS
// ═══════════════════════════════════════════════════
const elements = {
  videoEl: document.getElementById("videoEl"),
  captureCanvas: document.getElementById("captureCanvas"),
  annotatedFrame: document.getElementById("annotatedFrame"),
  camPlaceholder: document.getElementById("camPlaceholder"),
  startBtn: document.getElementById("startBtn"),
  camBadge: document.getElementById("camBadge"),
  camStatusOverlay: document.getElementById("camStatusOverlay"),
  behaviorChip: document.getElementById("behaviorChip"),
  alertFlash: document.getElementById("alertFlash"),

  examTimer: document.getElementById("examTimer"),
  sessionStatus: document.getElementById("sessionStatus"),
  sessionBadge: document.getElementById("sessionBadge"),
  badgeDot: document.querySelector(".badge-dot"),

  questionArea: document.getElementById("questionArea"),
  qNum: document.getElementById("qNum"),
  questionText: document.getElementById("questionText"),
  optionsGrid: document.getElementById("optionsGrid"),
  questionCounter: document.getElementById("questionCounter"),
  questionDots: document.getElementById("questionDots"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),

  metHead: document.getElementById("metHead"),
  metEar: document.getElementById("metEar"),
  metMouth: document.getElementById("metMouth"),
  metFrames: document.getElementById("metFrames"),

  attentionScore: document.getElementById("attentionScore"),
  ringFg: document.getElementById("ringFg"),
  riskPill: document.getElementById("riskPill"),
  alertFeed: document.getElementById("alertFeed"),
  alertCount: document.getElementById("alertCount"),
  toastContainer: document.getElementById("toastContainer"),

  barAttentive: document.getElementById("barAttentive"),
  barDistracted: document.getElementById("barDistracted"),
  barPhone: document.getElementById("barPhone"),
  barAway: document.getElementById("barAway"),
  pctAttentive: document.getElementById("pctAttentive"),
  pctDistracted: document.getElementById("pctDistracted"),
  pctPhone: document.getElementById("pctPhone"),
  pctAway: document.getElementById("pctAway"),

  submitBtn: document.getElementById("submitBtn"),
  reportBtn: document.getElementById("reportBtn"),

  modalBackdrop: document.getElementById("modalBackdrop"),
  modalBody: document.getElementById("modalBody"),
  modalClose: document.getElementById("modalClose"),
  modalClose2: document.getElementById("modalClose2"),
  downloadCsvBtn: document.getElementById("downloadCsvBtn"),
};

// ═══════════════════════════════════════════════════
// CAMERA & PERMISSIONS (Enhanced)
// ═══════════════════════════════════════════════════

/**
 * Check if browser supports getUserMedia
 */
function isCameraSupported() {
  return !!(
    navigator.mediaDevices &&
    navigator.mediaDevices.getUserMedia
  );
}

/**
 * Request camera permission with enhanced error handling
 */
async function requestCameraPermission(retries = 0) {
  try {
    if (!isCameraSupported()) {
      throw new Error("Your browser does not support camera access. Please use Chrome, Firefox, Safari, or Edge.");
    }

    Logger.info("Requesting camera access...");

    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280, min: 640 },
        height: { ideal: 720, min: 480 },
        facingMode: "user",
      },
      audio: false,
    });

    if (!stream) {
      throw new Error("Camera stream is null or undefined");
    }

    state.videoStream = stream;
    elements.videoEl.srcObject = stream;

    // Wait for video to load metadata
    return new Promise((resolve) => {
      elements.videoEl.onloadedmetadata = () => {
        Logger.info("Video loaded", {
          width: elements.videoEl.videoWidth,
          height: elements.videoEl.videoHeight,
        });

        // Setup canvas to match video dimensions
        elements.captureCanvas.width = elements.videoEl.videoWidth;
        elements.captureCanvas.height = elements.videoEl.videoHeight;

        elements.videoEl.play().catch((e) => {
          Logger.error("Failed to play video", e);
        });

        showToast("✓ Camera connected successfully", "ok");
        resolve(true);
      };

      // Timeout if metadata doesn't load
      setTimeout(() => {
        if (!elements.videoEl.videoWidth) {
          Logger.error("Camera metadata timeout");
          showToast("⚠ Camera connected but metadata not available", "warn");
        }
        resolve(true);
      }, 3000);
    });

  } catch (error) {
    Logger.error("Camera permission error", {
      name: error.name,
      message: error.message,
      retries,
    });

    // Handle specific error types
    if (error.name === "NotAllowedError") {
      showToast("✗ Camera permission denied. Click the camera icon in URL bar to enable.", "danger");
    } else if (error.name === "NotFoundError") {
      showToast("✗ No camera device found. Please check your hardware.", "danger");
    } else if (error.name === "NotReadableError") {
      showToast("✗ Camera is in use by another application. Please close it.", "danger");
    } else {
      showToast(`✗ Camera Error: ${error.message}`, "danger");
    }

    // Auto-retry logic
    if (retries < config.RETRY_ATTEMPTS) {
      Logger.info(`Retrying camera access... (${retries + 1}/${config.RETRY_ATTEMPTS})`);
      await new Promise((resolve) => setTimeout(resolve, config.RETRY_DELAY));
      return requestCameraPermission(retries + 1);
    }

    return false;
  }
}

/**
 * Capture current frame from video stream with validation
 */
function captureFrame() {
  try {
    if (!elements.videoEl.srcObject) {
      Logger.warn("Video stream not available");
      return null;
    }

    if (elements.videoEl.readyState !== elements.videoEl.HAVE_ENOUGH_DATA) {
      Logger.debug("Video not ready for capture");
      return null;
    }

    const ctx = elements.captureCanvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas context not available");
    }

    ctx.drawImage(
      elements.videoEl,
      0,
      0,
      elements.captureCanvas.width,
      elements.captureCanvas.height
    );

    return elements.captureCanvas.toDataURL("image/jpeg", 0.85);
  } catch (error) {
    Logger.error("Frame capture error", error);
    return null;
  }
}

/**
 * Stop camera stream safely
 */
function stopCameraStream() {
  try {
    if (state.videoStream) {
      state.videoStream.getTracks().forEach((track) => {
        track.stop();
        Logger.info("Stopped camera track", { kind: track.kind });
      });
      state.videoStream = null;
      elements.videoEl.srcObject = null;
    }
  } catch (error) {
    Logger.error("Error stopping camera", error);
  }
}

// ═══════════════════════════════════════════════════
// FRAME PROCESSING & API (Optimized & Enhanced)
// ═══════════════════════════════════════════════════

/**
 * Verify backend connection
 */
async function verifyBackendConnection() {
  try {
    Logger.info("Verifying backend connection...");
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.CONNECTION_TIMEOUT);

    const response = await fetch(`${config.API_BASE}/api/start_session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({}),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    Logger.info("Backend connection verified", { url: config.API_BASE });
    state.connectionStatus = "connected";
    return true;

  } catch (error) {
    Logger.error("Backend connection failed", {
      url: config.API_BASE,
      message: error.message,
    });

    if (error.name === "AbortError") {
      showToast("✗ Backend timeout. Is the server running?", "danger");
    } else {
      showToast(`✗ Backend connection failed: ${error.message}`, "danger");
    }

    state.connectionStatus = "disconnected";
    return false;
  }
}

/**
 * Process frame with queue management
 */
async function processFrame() {
  if (!state.examRunning || state.connectionStatus !== "connected") {
    return;
  }

  // Skip if already processing and queue is full
  if (state.processingFrame && state.frameQueue.length >= config.MAX_FRAME_QUEUE) {
    Logger.debug("Frame skipped - queue full", { queueSize: state.frameQueue.length });
    return;
  }

  const frameData = captureFrame();
  if (!frameData) {
    Logger.debug("Failed to capture frame");
    return;
  }

  // Add to queue
  state.frameQueue.push(frameData);

  // Process if not already processing
  if (!state.processingFrame) {
    processNextFrame();
  }
}

/**
 * Process frames from queue
 */
async function processNextFrame() {
  if (state.frameQueue.length === 0) {
    state.processingFrame = false;
    return;
  }

  state.processingFrame = true;
  const frameData = state.frameQueue.shift();

  try {
    // Extract base64 from data URL
    const base64 = frameData.split(",")[1];

    if (!base64 || base64.length === 0) {
      throw new Error("Invalid frame data");
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.FRAME_TIMEOUT);

    const response = await fetch(`${config.API_BASE}/api/process_frame`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({ frame: base64 }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const result = await response.json();

    // Calculate FPS
    const now = Date.now();
    const timeSinceLastFrame = (now - state.lastFrameTime) / 1000;
    state.fps = (1 / timeSinceLastFrame).toFixed(1);
    state.lastFrameTime = now;

    // Update UI with results
    updateProctorUI(result);

    Logger.debug("Frame processed", {
      frameCount: state.frameCount,
      fps: state.fps,
      queueSize: state.frameQueue.length,
    });

  } catch (error) {
    if (error.name === "AbortError") {
      Logger.warn("Frame processing timeout");
    } else {
      Logger.error("Frame processing error", error.message);
    }
  }

  state.processingFrame = false;

  // Process next frame if queue has items
  if (state.frameQueue.length > 0) {
    // Use setTimeout to allow UI updates
    setTimeout(processNextFrame, 50);
  }
}

/**
 * Update UI with proctoring results
 */
function updateProctorUI(result) {
  try {
    const { behavior, alerts, face_data, frame_count, annotated } = result;

    // Update frame counter and FPS
    state.frameCount = frame_count;
    elements.metFrames.textContent = `${frame_count} (${state.fps} fps)`;

    // Display annotated frame
    if (annotated) {
      elements.annotatedFrame.src = `data:image/jpeg;base64,${annotated}`;
      elements.annotatedFrame.classList.add("visible");
      elements.camPlaceholder.classList.add("hidden");
      elements.camBadge.textContent = "● LIVE";
      elements.camBadge.classList.add("live");
    }

    // Update behavior chip
    updateBehaviorChip(behavior);

    // Update face metrics
    if (face_data) {
      elements.metHead.textContent = face_data.head || "—";
      if (face_data.ear !== undefined) {
        elements.metEar.textContent = face_data.ear.toFixed(2);
      }
      if (face_data.mouth_open !== undefined) {
        elements.metMouth.textContent = face_data.mouth_open ? "OPEN" : "Closed";
      }
    }

    // Process alerts
    if (alerts && alerts.length > 0) {
      alerts.forEach((alert) => {
        addAlert(alert);
      });
    }

    // Update risk level based on attention score
    updateRiskLevel();

    // Update behavior breakdown
    updateBehaviorBreakdown(behavior);

  } catch (error) {
    Logger.error("UI update error", error);
  }
}

/**
 * Update behavior chip with dynamic styling
 */
function updateBehaviorChip(behavior) {
  elements.behaviorChip.textContent = behavior;
  elements.behaviorChip.classList.remove("alert", "warn");

  let scoreChange = 0;

  if (behavior.includes("Phone") || behavior.includes("Face Not")) {
    elements.behaviorChip.classList.add("alert");
    scoreChange = -8;
    triggerAlertFlash();
  } else if (
    behavior.includes("Distracted") ||
    behavior.includes("Drowsiness") ||
    behavior.includes("Head") ||
    behavior.includes("Mouth") ||
    behavior.includes("Laptop") ||
    behavior.includes("Book")
  ) {
    elements.behaviorChip.classList.add("warn");
    scoreChange = -3;
  } else if (behavior === "Attentive") {
    scoreChange = 1;
  }

  updateAttentionScore(state.attentionScore + scoreChange);
}

/**
 * Update attention score and ring animation
 */
function updateAttentionScore(newScore) {
  state.attentionScore = Math.max(0, Math.min(100, newScore));
  elements.attentionScore.textContent = Math.round(state.attentionScore);

  // Update SVG ring
  const circumference = 2 * Math.PI * 50; // radius = 50
  const offset = circumference * (1 - state.attentionScore / 100);
  elements.ringFg.style.strokeDashoffset = offset;

  // Change color based on score
  if (state.attentionScore > 80) {
    elements.ringFg.style.stroke = "var(--ok)";
  } else if (state.attentionScore > 55) {
    elements.ringFg.style.stroke = "var(--warn)";
  } else {
    elements.ringFg.style.stroke = "var(--danger)";
  }
}

/**
 * Update risk level badge
 */
function updateRiskLevel() {
  let level = "Low";

  if (state.attentionScore > 80) {
    level = "Low";
  } else if (state.attentionScore > 55) {
    level = "Medium";
  } else {
    level = "High";
  }

  if (state.riskLevel !== level) {
    state.riskLevel = level;
    elements.riskPill.textContent = level;
    elements.riskPill.classList.remove("low", "medium", "high");
    elements.riskPill.classList.add(level.toLowerCase());
  }
}

/**
 * Update behavior breakdown bars
 */
function updateBehaviorBreakdown(behavior) {
  if (behavior === "Attentive") {
    state.behaviorStats.attentive++;
  } else if (behavior.includes("Phone") || behavior.includes("Laptop")) {
    state.behaviorStats.phoneUse++;
  } else if (behavior.includes("Face Not") || behavior.includes("Away")) {
    state.behaviorStats.away++;
  } else {
    state.behaviorStats.distracted++;
  }

  const total = Object.values(state.behaviorStats).reduce((a, b) => a + b, 1);

  const attentivePct = ((state.behaviorStats.attentive / total) * 100).toFixed(0);
  const distractedPct = ((state.behaviorStats.distracted / total) * 100).toFixed(0);
  const phonePct = ((state.behaviorStats.phoneUse / total) * 100).toFixed(0);
  const awayPct = ((state.behaviorStats.away / total) * 100).toFixed(0);

  elements.barAttentive.style.width = attentivePct + "%";
  elements.pctAttentive.textContent = attentivePct + "%";

  elements.barDistracted.style.width = distractedPct + "%";
  elements.pctDistracted.textContent = distractedPct + "%";

  elements.barPhone.style.width = phonePct + "%";
  elements.pctPhone.textContent = phonePct + "%";

  elements.barAway.style.width = awayPct + "%";
  elements.pctAway.textContent = awayPct + "%";
}

/**
 * Add alert to feed with deduplication
 */
function addAlert(alertMsg) {
  const now = Date.now();

  // Check if similar alert was added recently
  const recentAlert = state.alerts.some(
    (a) => a.msg === alertMsg && now - a.time < 5000
  );

  if (recentAlert) {
    return;
  }

  state.alerts.push({ msg: alertMsg, time: now });

  // Keep only last 10 alerts
  if (state.alerts.length > 10) {
    state.alerts.shift();
  }

  elements.alertCount.textContent = state.alerts.length;

  // Update alert feed
  elements.alertFeed.innerHTML = "";
  state.alerts.forEach((alert) => {
    const item = document.createElement("div");
    item.className = "alert-item";
    item.innerHTML = `
      <div class="alert-dot"></div>
      <span class="alert-msg">${escapeHtml(alert.msg)}</span>
      <span class="alert-ts">${new Date(alert.time).toLocaleTimeString()}</span>
    `;
    elements.alertFeed.appendChild(item);
  });

  showToast(`⚠ ${alertMsg}`, "warn");

  Logger.info("Alert added", alertMsg);
}

/**
 * Trigger alert flash animation
 */
function triggerAlertFlash() {
  elements.alertFlash.classList.remove("flashing");
  // Trigger reflow
  void elements.alertFlash.offsetWidth;
  elements.alertFlash.classList.add("flashing");

  setTimeout(() => {
    elements.alertFlash.classList.remove("flashing");
  }, 150);
}

// ═══════════════════════════════════════════════════
// EXAM MANAGEMENT (Enhanced)
// ═══════════════════════════════════════════════════

/**
 * Initialize exam interface
 */
function initExam() {
  state.totalQuestions = examQuestions.length;
  state.currentQuestion = 0;
  state.answers = {};

  Logger.info("Initializing exam", { totalQuestions: state.totalQuestions });

  // Render question dots
  elements.questionDots.innerHTML = "";
  for (let i = 0; i < state.totalQuestions; i++) {
    const dot = document.createElement("div");
    dot.className = `q-dot ${i === 0 ? "current" : ""}`;
    dot.addEventListener("click", () => goToQuestion(i));
    elements.questionDots.appendChild(dot);
  }

  displayQuestion(0);
}

/**
 * Display question by index
 */
function displayQuestion(index) {
  if (index < 0 || index >= state.totalQuestions) return;

  state.currentQuestion = index;
  const q = examQuestions[index];

  elements.qNum.textContent = String(index + 1).padStart(2, "0");
  elements.questionText.innerHTML = q.text;
  elements.questionCounter.textContent = `Question ${index + 1} / ${state.totalQuestions}`;

  // Update dots
  document.querySelectorAll(".q-dot").forEach((dot, i) => {
    dot.classList.remove("current", "answered");
    if (i === index) dot.classList.add("current");
    if (state.answers[i] !== undefined) dot.classList.add("answered");
  });

  // Render options
  elements.optionsGrid.innerHTML = "";
  q.options.forEach((option, idx) => {
    const label = document.createElement("label");
    label.className = "option-card";
    label.dataset.idx = idx;

    const checked = state.answers[index] === idx ? "checked" : "";
    label.innerHTML = `
      <input type="radio" name="q${index}" value="${idx}" ${checked} />
      <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
      <span class="opt-text">${escapeHtml(option)}</span>
    `;

    label.addEventListener("change", () => {
      state.answers[index] = idx;
      document.querySelectorAll(".q-dot")[index].classList.add("answered");
      Logger.debug("Answer recorded", { question: index + 1, answer: idx });
    });

    elements.optionsGrid.appendChild(label);
  });

  // Update button states
  elements.prevBtn.disabled = index === 0;
  elements.nextBtn.disabled = index === state.totalQuestions - 1;

  // Enable submit if all questions answered
  const allAnswered = Object.keys(state.answers).length === state.totalQuestions;
  elements.submitBtn.disabled = !allAnswered;
  if (allAnswered) {
    elements.submitBtn.classList.add("ready");
  } else {
    elements.submitBtn.classList.remove("ready");
  }
}

/**
 * Navigate to question
 */
function goToQuestion(index) {
  displayQuestion(index);
}

// ═══════════════════════════════════════════════════
// TIMER & SESSION MANAGEMENT (Enhanced)
// ═══════════════════════════════════════════════════

/**
 * Format seconds to HH:MM:SS
 */
function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

let timerInterval = null;

/**
 * Update timer display
 */
function updateTimer() {
  if (!state.examRunning) return;

  state.timeRemaining--;
  elements.examTimer.textContent = formatTime(state.timeRemaining);

  // Add urgent class if < 5 minutes
  if (state.timeRemaining < 300) {
    elements.examTimer.classList.add("urgent");
    if (state.timeRemaining % 60 === 0 && state.timeRemaining > 0) {
      Logger.warn("Time warning", { minutesRemaining: state.timeRemaining / 60 });
      showToast(`⏱ ${state.timeRemaining / 60} minutes remaining`, "warn");
    }
  }

  // Auto-submit when time runs out
  if (state.timeRemaining <= 0) {
    Logger.warn("Time expired - auto submitting exam");
    submitExam();
  }
}

/**
 * Start exam session with validation
 */
async function startExam() {
  try {
    Logger.info("Starting exam...");

    // Step 1: Verify backend connection
    showToast("Connecting to server...", "ok");
    const connected = await verifyBackendConnection();

    if (!connected) {
      showToast("✗ Cannot reach exam server. Please check your connection.", "danger");
      Logger.error("Backend verification failed");
      return;
    }

    // Step 2: Request camera permission
    showToast("Requesting camera access...", "ok");
    const hasCamera = await requestCameraPermission();

    if (!hasCamera) {
      showToast("✗ Camera access required to start exam", "danger");
      Logger.error("Camera permission denied");
      return;
    }

    // Step 3: Update UI state
    state.sessionActive = true;
    state.examRunning = true;

    elements.startBtn.style.display = "none";
    elements.camPlaceholder.classList.add("hidden");
    elements.camBadge.classList.add("live");
    elements.camBadge.textContent = "● LIVE";
    elements.badgeDot.classList.add("active");
    elements.sessionStatus.textContent = "Exam Active";

    // Step 4: Initialize exam
    initExam();

    // Step 5: Start frame processing loop
    setInterval(processFrame, config.FRAME_INTERVAL);

    // Step 6: Start timer
    timerInterval = setInterval(updateTimer, 1000);

    Logger.info("Exam started successfully", {
      frameInterval: config.FRAME_INTERVAL,
      duration: state.timeRemaining,
    });

    showToast("✓ Exam started! Good luck! 📝", "ok");

  } catch (error) {
    Logger.error("Failed to start exam", error);
    showToast("✗ Error starting exam: " + error.message, "danger");
    state.examRunning = false;
    state.sessionActive = false;
  }
}

/**
 * Submit exam with cleanup
 */
async function submitExam() {
  try {
    Logger.info("Submitting exam...");

    state.examRunning = false;

    // Clear timer
    if (timerInterval) {
      clearInterval(timerInterval);
    }

    // Stop camera stream
    stopCameraStream();

    // Update UI
    elements.camBadge.classList.remove("live");
    elements.camBadge.textContent = "● OFFLINE";
    elements.badgeDot.classList.remove("active");
    elements.sessionStatus.textContent = "Session Ended";

    Logger.info("Generating report...");
    showToast("📄 Generating report...", "ok");

    // Fetch and display report
    const response = await fetch(`${config.API_BASE}/api/report`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const report = await response.json();
    displayReport(report);

    Logger.info("Report generated", report);

  } catch (error) {
    Logger.error("Failed to submit exam", error);
    showToast("✗ Error submitting exam: " + error.message, "danger");
  }
}

// ═══════════════════════════════════════════════════
// REPORT GENERATION
// ═══════════════════════════════════════════════════

/**
 * Display session report in modal
 */
function displayReport(report) {
  if (report.error) {
    showToast("✗ " + report.error, "danger");
    return;
  }

  let html = `
    <div class="report-score-big">
      <div class="num">${Math.round(report.attentive_score)}</div>
      <div class="lbl">Attentiveness Score</div>
    </div>
    <table class="report-table">
      <tr><th>Metric</th><th>Value</th></tr>
  `;

  if (report.session_start) {
    html += `<tr><td>Session Start</td><td>${new Date(report.session_start).toLocaleString()}</td></tr>`;
  }

  html += `<tr><td>Total Frames Processed</td><td>${report.total_frames}</td></tr>`;
  html += `<tr><td>Risk Level</td><td><strong>${report.risk_level}</strong></td></tr>`;

  html += "<tr><td colspan='2'><strong>Behavior Breakdown</strong></td></tr>";
  for (const [behavior, pct] of Object.entries(report.behavior_pct || {})) {
    html += `<tr><td>${behavior}</td><td>${pct.toFixed(1)}%</td></tr>`;
  }

  html += "<tr><td colspan='2'><strong>Alert Summary</strong></td></tr>";
  for (const [alert, count] of Object.entries(report.alert_summary || {})) {
    html += `<tr><td>${alert}</td><td>${count}</td></tr>`;
  }

  html += "</table>";

  elements.modalBody.innerHTML = html;
  elements.modalBackdrop.classList.add("open");
}

/**
 * Download report as CSV
 */
function downloadReport() {
  const link = document.createElement("a");
  link.href = `${config.API_BASE}/api/report`;
  link.download = `proctor_session_report_${Date.now()}.csv`;
  link.click();
}

// ═══════════════════════════════════════════════════
// TOAST NOTIFICATIONS
// ═══════════════════════════════════════════════════

/**
 * Show toast notification
 */
function showToast(message, type = "ok") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  elements.toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("fadeOut");
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// ═══════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════

/**
 * Escape HTML to prevent XSS
 */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ═══════════════════════════════════════════════════
// EVENT LISTENERS
// ═══════════════════════════════════════════════════

document.addEventListener("DOMContentLoaded", () => {
  Logger.info("ProctorAI initializing...", {
    apiBase: config.API_BASE,
    socketServer: config.SOCKET_SERVER,
  });

  // Initialize WebSocket
  initializeSocket();

  // Camera & Session
  elements.startBtn.addEventListener("click", startExam);

  // Question Navigation
  elements.prevBtn.addEventListener("click", () => {
    goToQuestion(state.currentQuestion - 1);
  });

  elements.nextBtn.addEventListener("click", () => {
    goToQuestion(state.currentQuestion + 1);
  });

  // Exam Submission
  elements.submitBtn.addEventListener("click", submitExam);

  // Report Modal
  elements.reportBtn.addEventListener("click", () => {
    Logger.info("Report requested");
    fetch(`${config.API_BASE}/api/report`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((report) => displayReport(report))
      .catch((e) => {
        Logger.error("Error loading report", e);
        showToast("✗ Error loading report: " + e.message, "danger");
      });
  });

  elements.modalClose.addEventListener("click", () => {
    elements.modalBackdrop.classList.remove("open");
  });

  elements.modalClose2.addEventListener("click", () => {
    elements.modalBackdrop.classList.remove("open");
  });

  elements.downloadCsvBtn.addEventListener("click", downloadReport);

  // Close modal on backdrop click
  elements.modalBackdrop.addEventListener("click", (e) => {
    if (e.target === elements.modalBackdrop) {
      elements.modalBackdrop.classList.remove("open");
    }
  });

  // Cleanup on page unload
  window.addEventListener("beforeunload", () => {
    if (state.examRunning) {
      Logger.warn("Page closing with exam active");
    }
    stopCameraStream();
    closeSocket();
  });

  Logger.info("ProctorAI Ready", {
    version: "2.0",
    environment: "Production",
  });

  showToast("🎓 ProctorAI Ready — Click 'Start Exam Session' to begin", "ok");
});

// ═══════════════════════════════════════════════════
// WEBSOCKET CONNECTION (Enhanced - Real-time alerts)
// ═══════════════════════════════════════════════════

let socket = null;
let socketRetries = 0;

function initializeSocket() {
  try {
    Logger.info("Initializing WebSocket...", { server: config.SOCKET_SERVER });

    socket = io(config.SOCKET_SERVER, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      Logger.info("✓ Connected to proctoring server");
      socketRetries = 0;
      state.connectionStatus = "connected";
      showToast("✓ Connected to server", "ok");
    });

    socket.on("proctor_alert", (data) => {
      Logger.info("Proctor alert received", data);
      if (data.alerts && data.alerts.length > 0) {
        data.alerts.forEach((alert) => {
          addAlert(alert);
        });
      }
    });

    socket.on("disconnect", (reason) => {
      Logger.warn("Disconnected from server", { reason });
      state.connectionStatus = "disconnected";
      if (reason !== "io client namespace disconnect") {
        showToast("⚠ Connection lost", "warn");
      }
    });

    socket.on("exam_started", (data) => {
      Logger.info("Exam session started", data);
    });

    socket.on("connect_error", (error) => {
      Logger.error("Socket connection error", error);
      socketRetries++;
      if (socketRetries > 3) {
        showToast("✗ Server connection unstable", "danger");
      }
    });

  } catch (error) {
    Logger.error("Failed to initialize socket", error);
  }
}

function closeSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
    Logger.info("Socket disconnected");
  }
}
