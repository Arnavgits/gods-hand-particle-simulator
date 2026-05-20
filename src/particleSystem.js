import * as THREE from 'three';

const TAU = Math.PI * 2;

/** HSL ranges + scene background per preset (keys match `select` values lowercased). */
const THEME_PALETTES = {
  cyberpunk: { bg: 0x04060b, hueMin: 0.52, hueMax: 0.78, sat: 0.96, light: 0.62 },
  fire: { bg: 0x120502, hueMin: 0.02, hueMax: 0.12, sat: 0.95, light: 0.56 },
  matrix: { bg: 0x020802, hueMin: 0.26, hueMax: 0.38, sat: 0.98, light: 0.44 },
  ocean: { bg: 0x020a14, hueMin: 0.52, hueMax: 0.66, sat: 0.84, light: 0.54 }
};

const _themeColor = new THREE.Color();

export class ParticleSystem {
  constructor(canvas, statusEl) {
    this.canvas = canvas;
    this.statusEl = statusEl;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false, powerPreference: "high-performance" });
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x04060b);
    
    // Orthographic camera maps 1:1 to pixel coordinates easily. Top=0, Bottom=height.
    this.camera = new THREE.OrthographicCamera(0, this.width, 0, this.height, 0.1, 1000);
    this.camera.position.z = 100;
    
    this.count = 50000; // Massive upgrade from 3k
    this.mode = "sculpt";
    this.time = 0;
    this.pointer = null;
    this.shocks = [];
    
    this.initParticles();
    this.resize();
  }

  initParticles() {
    if (this.points) this.scene.remove(this.points);
    if (this.geometry) this.geometry.dispose();
    if (this.material) this.material.dispose();

    this.geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.count * 3);
    this.velocities = new Float32Array(this.count * 3);
    this.colors = new Float32Array(this.count * 3);
    this.sizes = new Float32Array(this.count);
    this.lifes = new Float32Array(this.count);

    const colorObj = new THREE.Color();

    for (let i = 0; i < this.count; i++) {
      this.positions[i * 3] = Math.random() * this.width;
      this.positions[i * 3 + 1] = Math.random() * this.height;
      this.positions[i * 3 + 2] = 0;

      const angle = Math.random() * TAU;
      const speed = 0.2 + Math.random() * 1.4;
      this.velocities[i * 3] = Math.cos(angle) * speed;
      this.velocities[i * 3 + 1] = Math.sin(angle) * speed;
      this.velocities[i * 3 + 2] = 0;

      const hue = 0.52 + (Math.random() * 0.24); // 188 to 274 range in HSL (normalized)
      colorObj.setHSL(hue, 0.96, 0.64);
      this.colors[i * 3] = colorObj.r;
      this.colors[i * 3 + 1] = colorObj.g;
      this.colors[i * 3 + 2] = colorObj.b;

      this.sizes[i] = 1.0 + Math.random() * 2.5;
      this.lifes[i] = Math.random();
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colors, 3));
    this.geometry.setAttribute('size', new THREE.BufferAttribute(this.sizes, 1));

    // Custom Shader for glowing particles
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        dpr: { value: window.devicePixelRatio }
      },
      vertexShader: `
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        uniform float dpr;
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * dpr * (100.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float alpha = 1.0 - (dist * 2.0);
          gl_FragColor = vec4(vColor, alpha * 0.8);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.points = new THREE.Points(this.geometry, this.material);
    this.scene.add(this.points);
    if (this.statusEl) this.statusEl.textContent = String(this.count);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    
    this.camera.right = this.width;
    this.camera.bottom = this.height;
    this.camera.updateProjectionMatrix();
    if (this.material) this.material.uniforms.dpr.value = this.renderer.getPixelRatio();
  }

  setCount(count) {
    if (count === this.count) return;
    this.count = count;
    this.initParticles();
  }

  setTrail(value) {
    // WebGL trails typically need a render target. For now, additive blending gives a good effect.
    // In a full WebGL pipeline, we'd use an FBO here.
  }

  setMode(mode) {
    this.mode = mode;
  }

  /**
   * Recolors all particles and the scene backdrop without reallocating geometry.
   * @param {string} themeName One of: Cyberpunk, Fire, Matrix, Ocean (case-insensitive).
   */
  setTheme(themeName) {
    const key = String(themeName ?? "cyberpunk")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "");
    const t = THEME_PALETTES[key] ?? THEME_PALETTES.cyberpunk;
    this.scene.background.setHex(t.bg);

    const colorAttr = this.geometry?.attributes?.color;
    if (!colorAttr?.array) return;

    const arr = colorAttr.array;
    const n = this.count;
    const hueSpan = t.hueMax - t.hueMin;
    for (let i = 0; i < n; i++) {
      const h = t.hueMin + Math.random() * hueSpan;
      _themeColor.setHSL(h, t.sat, t.light);
      const i3 = i * 3;
      arr[i3] = _themeColor.r;
      arr[i3 + 1] = _themeColor.g;
      arr[i3 + 2] = _themeColor.b;
    }
    colorAttr.needsUpdate = true;
  }

  applyGesture(gesture) {
    this.pointer = gesture;
    if (gesture?.shockwave) {
      this.shocks.push({ x: gesture.x, y: gesture.y, radius: 4, strength: gesture.speed, life: 1 });
    }
  }

  step(dt, audioData) {
    this.time += dt;
    if (this.material) this.material.uniforms.time.value = this.time;

    const pos = this.geometry.attributes.position.array;
    const vel = this.velocities;
    const count = this.count;
    const width = this.width;
    const height = this.height;
    const pointer = this.pointer;
    const mode = this.mode;
    const shocks = this.shocks;
    const time = this.time;
    
    const audioBoost = audioData ? (audioData.bass * 2.5) : 0;
    const dt60 = dt * 60;
    const dt18 = dt * 18;
    const orbitMultiplier = 0.68 * dt60;
    
    for (let i = 0; i < count; i++) {
      const idx3 = i * 3;
      let px = pos[idx3];
      let py = pos[idx3 + 1];
      let vx = vel[idx3];
      let vy = vel[idx3 + 1];
      const life = this.lifes[i];

      vx += Math.sin((py * 0.008) + time * 0.0014 + life * TAU) * (0.12 + audioBoost);
      vy += Math.cos((px * 0.006) + time * 0.0012) * (0.06 + audioBoost);

      if (pointer) {
        const dx = pointer.x - px;
        const dy = pointer.y - py;
        const distSq = dx * dx + dy * dy + 160;
        const dist = Math.sqrt(distSq);
        const nx = dx / dist;
        const ny = dy / dist;

        if (pointer.gesture === "Thumbs Up") {
          vx *= 0.85;
          vy *= 0.85;
        } else if (pointer.gesture === "Peace Sign") {
          vy -= 1.2 * dt60;
          vx += (Math.random() - 0.5) * 0.4 * dt60;
        } else if (pointer.gesture === "Point") {
          const force = Math.min(18.0, 35000 / distSq);
          vx += nx * force * dt60;
          vy += ny * force * dt60;
        } else if (pointer.gesture === "Fist") {
          const force = Math.min(5.8, 13000 / distSq) * (1.2 - pointer.openness);
          const forceScaled = force * dt60;
          vx += nx * forceScaled;
          vy += ny * forceScaled;
        } else if (pointer.gesture === "Pinch") {
          const tangent = Math.min(4.2, 9000 / distSq);
          const scaled = tangent * dt60;
          const offset = 0.35 * dt60;
          vx += (-ny * scaled + nx * offset);
          vy += (nx * scaled + ny * offset);
        } else {
          const reach = 0.0008 + pointer.openness * 0.0022;
          const force = Math.min(4.4, distSq * reach);
          const forceScaled = force * dt18;
          vx -= nx * forceScaled;
          vy -= ny * forceScaled;
        }

        if (mode === "orbit") {
          vx += -ny * orbitMultiplier;
          vy += nx * orbitMultiplier;
        }
      }

      for (let s = 0, slen = shocks.length; s < slen; s++) {
        const shock = shocks[s];
        const dx = px - shock.x;
        const dy = py - shock.y;
        const dist = Math.sqrt(dx * dx + dy * dy) + 0.001;
        const band = Math.abs(dist - shock.radius);
        if (band < 38) {
          const pulse = (1 - band / 38) * shock.life * 12;
          vx += (dx / dist) * pulse;
          vy += (dy / dist) * pulse;
        }
      }

      vx *= 0.93;
      vy *= 0.93;
      
      px += vx * dt60;
      py += vy * dt60;

      if (px < -20 || px > width + 20 || py < -20 || py > height + 20) {
        const edge = Math.floor(Math.random() * 4);
        px = edge === 0 ? 0 : edge === 1 ? width : Math.random() * width;
        py = edge === 2 ? 0 : edge === 3 ? height : Math.random() * height;
        vx *= -0.25;
        vy *= -0.25;
      }

      pos[idx3] = px;
      pos[idx3 + 1] = py;
      vel[idx3] = vx;
      vel[idx3 + 1] = vy;
    }
    
    for (let s = shocks.length - 1; s >= 0; s--) {
      const shock = shocks[s];
      shock.radius += (420 + shock.strength * 0.5) * dt;
      shock.life -= dt * 1.35;
      if (shock.life <= 0) shocks.splice(s, 1);
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }
}
