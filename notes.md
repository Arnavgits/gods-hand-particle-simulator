# Gesture Particle Sculptor Notes

Location: D:\Ai agents\projects\gesture-particle-sculptor

## Run

Double-click:

```text
D:\Ai agents\projects\gesture-particle-sculptor\Open Gesture Particle Sculptor.bat
```

Or run manually:

```powershell
npm run dev -- --port 5174
```

Then open:

```text
http://127.0.0.1:5174/
```

## Current Features

- Canvas particle field with thousands of particles.
- Pointer demo mode before camera starts.
- Local MediaPipe WASM/model assets under `public/assets/mediapipe`.
- CPU hand tracking for better compatibility when WebGL/GPU is restricted.
- Open palm, fist, pinch, and swipe gesture mappings.
- Sculpt/orbit mode toggle.

## Pointer Demo

- Move pointer: bloom particles.
- Hold left click: collapse particles.
- Hold Alt while moving: vortex.
- Fast movement: shockwave.

## Camera

Click `Start Camera` in the app and approve browser camera permission. Webcam frames are processed in the browser.
