# God's Hand- Particle Simulator

A local browser experiment where webcam hand tracking shapes a live WebGL particle field. Move your hand like a sculptor—open palm, fist, pinch, point, peace sign, and more—to bend tens of thousands of particles in real time.

## Requirements

See **[REQUIREMENTS.txt](REQUIREMENTS.txt)** for prerequisites (Node.js 18+, npm, browser) and install commands.

Quick start:

```powershell
npm install
npm run dev
```

Open the Vite URL (usually `http://127.0.0.1:5173`) and allow camera access when prompted.

## Controls

### Pointer (no camera)

- Move pointer: open-palm style bloom
- Hold left click: fist-style collapse
- Hold Alt while moving: pinch-style vortex
- Fast movement: shockwave

### Camera gestures

- **Open palm** — bloom / repel (palm sound plays once per palm show)
- **Fist** — collapse / attract
- **Pinch** — vortex
- **Point** — laser repulsion
- **Peace sign** — anti-gravity + chimes
- **Thumbs up** — slow / freeze + brass swell
- Fast swipe — shockwave

### UI & shortcuts

- **Color theme** — Cyberpunk, Fire, Matrix, Ocean
- **S** — snapshot (`sculpture.png`)
- **R** — start/stop video recording

Place gesture audio samples under `public/sounds/` (`palm.mp3`, `fist.mp3`, `pinch.mp3`, `point.mp3`). MediaPipe hand assets belong in `public/assets/mediapipe/` (see [MediaPipe Hand Landmarker](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker)).

## Stack

- [Vite](https://vitejs.dev/)
- [Three.js](https://threejs.org/) (WebGL particles)
- [MediaPipe Tasks Vision](https://developers.google.com/mediapipe) (hand tracking)

## Privacy

Processing runs entirely in the browser. Webcam frames are not sent to a custom backend.

## License

MIT
