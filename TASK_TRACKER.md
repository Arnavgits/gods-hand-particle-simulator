# Active Task Queue

*Last Updated by Cursor: Color theme dropdown + `particleSystem.setTheme()`*

## Current Project Goal
Upgrade the gesture-particle-sculptor app by rewriting the physics engine in WebGL (Three.js) for massive particle counts, and build a beautiful, glassmorphic UI control panel to tweak physics properties in real-time.

## Active File Boundaries
- **Antigravity**: `src/particleSystem.js`, `src/main.js`
- **Cursor**: `index.html`, `src/styles.css`, `src/ui.js`
- **VS Code AI**: `src/audioReactive.js` (New file)
- **Trae**: `src/exportFeature.js`, `src/particleSystem.js`, `src/videoExport.js`

## Task Backlog (Phase 3: Expanded Features)

### Antigravity (Architect)
- [ ] Implement Generative Audio engine (`src/audioSynth.js`) using Web Audio oscillators mapped to particle velocity.

### Cursor (Frontend Developer)
- [x] Color theme dropdown (Cyberpunk, Fire, Matrix, Ocean) in `index.html` / `ui.js`, wired to `particleSystem.setTheme()`; `setTheme` + palette table in `particleSystem.js`; UI accents + `#stage` CSS fallbacks via `#app[data-color-theme]`.

### VS Code AI (Gesture Engineer)
- [x] Assist Architect with `audioSynth.js`: map the 'Speed' and 'Openness' metrics from `gestureEngine.js` to synth parameters (pitch, filter cutoff). Leave notes for the Architect here when done.

### Trae (Performance Engineer)
- [x] Implement Video Recording: Add `src/videoExport.js` using `MediaRecorder` on the canvas stream. Expose `startRecording()` and `stopRecording()`. Wire it to the 'R' key in `main.js`. 

*(Note to tactical agents: Do NOT ask the User for permission to write code. Auto-execute local changes and leave a status update here.)*

## Completed
- [x] Cursor: Color theme presets (particles + scene + UI chrome variables).
- [x] Cursor: Hand skeleton overlay (`#skeletonOverlay` + `main.js` integration).
- [x] Phase 1 Full Stack Implementation (WebGL, Audio, Export, UI).
- [x] VS Code AI: Gesture engine updated to detect Peace Sign, Point, and Thumbs Up.
- [x] Trae: Particle system step function optimization - pre-calculated constants (dt60, dt18, orbitMultiplier), cached object properties, optimized array indexing and loops.
- [x] Trae: Video Recording feature complete - created VideoExporter class in `src/videoExport.js` with start/stop/toggle recording, and wired to the 'R' key with hint text feedback!
- [x] VS Code AI: Audio synth gesture mapping complete - enhanced `audioSynth.js` with 3-oscillator bank, mapped Speed→Pitch (frequency) and Openness→Filter Cutoff. Added `updateFromGesture()` method for direct gesture object integration. Notes for Architect: Synth ready for particle velocity mapping in `src/particleSystem.js` - call `audioSynth.updateFromGesture(gesture)` in physics loop.
