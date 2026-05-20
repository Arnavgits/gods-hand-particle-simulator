import { takeSnapshot } from "./exportFeature.js";

/**
 * Binds DOM controls to the particle field and camera tracker.
 * Simulation speed is applied by scaling the timestep passed into `particleSystem.step`
 * (no changes required inside the WebGL / physics module).
 */
export function bindUi({ particleSystem, tracker, onMode, canvas }) {
  const cameraToggle = document.getElementById("cameraToggle");
  const snapshotToggle = document.getElementById("snapshotToggle");
  const density = document.getElementById("density");
  const speed = document.getElementById("speed");
  const mode = document.getElementById("mode");
  const densityValue = document.getElementById("densityValue");
  const speedValue = document.getElementById("speedValue");
  const modeValue = document.getElementById("modeValue");
  const modeBadge = document.getElementById("modeBadge");
  const colorTheme = document.getElementById("colorTheme");
  const hintText = document.getElementById("hintText");
  const appRoot = document.getElementById("app");

  let cameraOn = false;
  let interactionMode = "sculpt";

  const innerStep = particleSystem.step.bind(particleSystem);
  let speedMultiplier = 1;

  particleSystem.step = (dt) => innerStep(dt * speedMultiplier);

  const setModeUi = (next) => {
    const label = next === "sculpt" ? "Sculpt" : "Orbit";
    interactionMode = next;
    mode.value = next === "sculpt" ? "0" : "1";
    mode.setAttribute("aria-valuetext", label);
    modeValue.textContent = label;
    modeBadge.textContent = label;
  };

  const syncDensityLabel = () => {
    densityValue.textContent = density.value;
  };

  const syncSpeedLabel = () => {
    speedMultiplier = Number(speed.value) / 100;
    speedValue.textContent = `${speedMultiplier.toFixed(2)}×`;
  };

  setModeUi("sculpt");
  syncDensityLabel();
  syncSpeedLabel();

  const applyColorTheme = (name) => {
    const key = String(name ?? "Cyberpunk")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");
    appRoot?.setAttribute("data-color-theme", key);
    particleSystem.setTheme(name);
  };

  if (colorTheme) {
    colorTheme.addEventListener("change", () => applyColorTheme(colorTheme.value));
    applyColorTheme(colorTheme.value);
  }

  cameraToggle.addEventListener("click", async () => {
    try {
      if (cameraOn) {
        tracker.stop();
        cameraToggle.textContent = "Start camera";
        hintText.textContent = "Camera stopped. The particle field keeps drifting locally.";
        cameraOn = false;
      } else {
        await tracker.start();
        cameraToggle.textContent = "Stop camera";
        hintText.textContent = "Move your hand through the field. Open palm, fist, pinch, or swipe.";
        cameraOn = true;
      }
    } catch (error) {
      console.error(error);
      hintText.textContent = "Camera could not start. Check browser permission and try again.";
    }
  });

  snapshotToggle.addEventListener("click", () => {
    takeSnapshot(canvas);
    hintText.textContent = "Snapshot saved as sculpture.png!";
  });

  mode.addEventListener("input", () => {
    const next = mode.value === "1" ? "orbit" : "sculpt";
    particleSystem.setMode(next);
    setModeUi(next);
    onMode(next);
  });

  density.addEventListener("input", () => {
    syncDensityLabel();
    particleSystem.setCount(Number(density.value));
  });

  speed.addEventListener("input", () => {
    syncSpeedLabel();
  });
}
