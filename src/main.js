import "./styles.css";
import { ParticleSystem } from "./particleSystem.js";
import { GestureEngine } from "./gestureEngine.js";
import { HandTracker, drawSkeleton } from "./handTracking.js";
import { bindUi } from "./ui.js";
import { audioReactive } from "./audioReactive.js";
import { takeSnapshot } from "./exportFeature.js";
import { VideoExporter } from "./videoExport.js";
import { audioSynth } from "./audioSynth.js";

const canvas = document.getElementById("stage");
const skeletonOverlay = document.getElementById("skeletonOverlay");
const skeletonCtx = skeletonOverlay?.getContext("2d", { alpha: true }) ?? null;

let skeletonMetrics = { w: 0, h: 0, dpr: 1 };

function syncSkeletonOverlaySize() {
  if (!skeletonOverlay || !skeletonCtx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (skeletonMetrics.w === w && skeletonMetrics.h === h && skeletonMetrics.dpr === dpr) return;
  skeletonMetrics = { w, h, dpr };
  skeletonOverlay.width = Math.round(w * dpr);
  skeletonOverlay.height = Math.round(h * dpr);
  skeletonOverlay.style.width = `${w}px`;
  skeletonOverlay.style.height = `${h}px`;
}

const video = document.getElementById("camera");
const cameraStatus = document.getElementById("cameraStatus");
const gestureStatus = document.getElementById("gestureStatus");
const particleStatus = document.getElementById("particleStatus");
const hintText = document.getElementById("hintText");

let cameraActive = false;
let lastPointer = null;

const particles = new ParticleSystem(canvas, particleStatus);
const gestures = new GestureEngine(() => window.innerWidth, () => window.innerHeight);
const videoExporter = new VideoExporter(canvas);

syncSkeletonOverlaySize();

const tracker = new HandTracker(
  video,
  (hand, handedness) => {
    if (skeletonCtx && skeletonOverlay) {
      const { w, h, dpr } = skeletonMetrics;
      skeletonCtx.setTransform(1, 0, 0, 1, 0, 0);
      skeletonCtx.clearRect(0, 0, skeletonOverlay.width, skeletonOverlay.height);
      skeletonCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (hand) drawSkeleton(skeletonCtx, hand, w, h);
    }

    const gesture = gestures.analyze(hand, handedness);
    particles.applyGesture(gesture);
    audioSynth.updateFromGesture(gesture);
    cameraActive = Boolean(gesture);
    if (gesture) {
      gestureStatus.textContent = gesture.shockwave ? "Swipe" : gesture.gesture;
      if (gesture.shockwave) hintText.textContent = "Shockwave released.";
    } else {
      gestureStatus.textContent = "None";
    }
  },
  (status) => {
    cameraStatus.textContent = status;
  }
);

bindUi({
  particleSystem: particles,
  tracker,
  canvas,
  onMode: (mode) => {
    hintText.textContent = mode === "orbit" ? "Orbit mode bends particles around your hand." : "Sculpt mode pushes, pulls, and bursts the field.";
  }
});

window.addEventListener("resize", () => {
  particles.resize();
  syncSkeletonOverlaySize();
});

let previous = performance.now();
function animate(now) {
  const dt = Math.min(0.033, (now - previous) / 1000);
  previous = now;
  
  if (audioReactive.isAudioActive()) {
    audioReactive.update();
  }
  const audioData = audioReactive.isAudioActive() ? audioReactive.getAudioData() : null;
  
  particles.step(dt, audioData);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

window.addEventListener("pointermove", (event) => {
  if (cameraActive) return;
  const now = performance.now();
  const previousPointer = lastPointer;
  const speed = previousPointer ? Math.hypot(event.clientX - previousPointer.x, event.clientY - previousPointer.y) / Math.max(16, now - previousPointer.t) * 1000 : 0;
  lastPointer = { x: event.clientX, y: event.clientY, t: now };
  const gesture = event.altKey ? "Pinch" : event.buttons ? "Fist" : "Open Palm";
  const gestureObj = {
    x: event.clientX,
    y: event.clientY,
    openness: event.buttons ? 0.08 : 0.82,
    pinch: event.altKey ? 0.2 : 1,
    speed,
    shockwave: speed > 1700,
    gesture,
    handedness: "Pointer"
  };
  particles.applyGesture(gestureObj);
  audioSynth.updateFromGesture(gestureObj);
  gestureStatus.textContent = speed > 1700 ? "Swipe" : event.altKey ? "Pinch" : event.buttons ? "Fist" : "Pointer";
});

window.addEventListener("pointerleave", () => {
  if (!cameraActive) {
    lastPointer = null;
    particles.applyGesture(null);
    gestureStatus.textContent = "None";
  }
});

// Start Audio on first interaction
window.addEventListener("click", () => {
  if (!audioReactive.isInitialized) {
    audioReactive.initialize();
  } else {
    audioReactive.resume();
  }
  
  if (!audioSynth.isPlaying) {
    audioSynth.start();
  }
}, { once: true });

// Export Snapshot and Video
window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === 's') {
    takeSnapshot(canvas);
    hintText.textContent = "Snapshot saved as sculpture.png!";
  } else if (e.key.toLowerCase() === 'r') {
    const started = videoExporter.toggleRecording();
    hintText.textContent = started ? "Recording started! Press R again to stop." : "Recording stopped! Video saved as sculpture.webm!";
  }
});
