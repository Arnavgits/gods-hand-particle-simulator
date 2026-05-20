const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const dist3D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));

export class GestureEngine {
  constructor(widthFn, heightFn) {
    this.widthFn = widthFn;
    this.heightFn = heightFn;
    this.prev = null;
    this.lastShock = 0;
  }

  analyze(hand, handedness) {
    if (!hand) return null;

    const w = this.widthFn();
    const h = this.heightFn();
    const wrist = hand[0];
    const thumbTip = hand[4];
    const indexTip = hand[8];
    const middleTip = hand[12];
    const ringTip = hand[16];
    const pinkyTip = hand[20];
    const palm = hand[9];

    const x = (1 - palm.x) * w;
    const y = palm.y * h;
    
    // We use 2D dist for screen mapping, but 3D dist for gesture heuristics
    const palmSize3D = Math.max(0.04, dist3D(wrist, palm));

    // A finger is extended if its tip is further from the wrist than its PIP joint in 3D space
    const isExtended = (tipIdx, pipIdx) => dist3D(hand[tipIdx], wrist) > dist3D(hand[pipIdx], wrist);

    const thumbExtended = isExtended(4, 3);
    const indexExtended = isExtended(8, 6);
    const middleExtended = isExtended(12, 10);
    const ringExtended = isExtended(16, 14);
    const pinkyExtended = isExtended(20, 18);

    const pinch = dist3D(thumbTip, indexTip) / palmSize3D;
    
    const fist = !indexExtended && !middleExtended && !ringExtended && !pinkyExtended;
    const openPalm = indexExtended && middleExtended && ringExtended && pinkyExtended;
    const point = indexExtended && !middleExtended && !ringExtended && !pinkyExtended;
    const peaceSign = indexExtended && middleExtended && !ringExtended && !pinkyExtended;
    
    // Thumbs up: thumb is extended, other fingers folded
    const thumbUp = thumbExtended && fist;

    const now = performance.now();
    let speed = 0;
    let shockwave = false;
    if (this.prev) {
      const elapsed = Math.max(16, now - this.prev.t);
      speed = Math.hypot(x - this.prev.x, y - this.prev.y) / elapsed * 1000;
      shockwave = speed > 1500 && now - this.lastShock > 650;
      if (shockwave) this.lastShock = now;
    }
    this.prev = { x, y, t: now };

    let gesture = "Open Palm"; // Fallback
    
    // Priority evaluation
    if (fist) {
      gesture = "Fist";
    } else if (thumbUp) {
      gesture = "Thumbs Up";
    } else if (peaceSign) {
      gesture = "Peace Sign";
    } else if (point) {
      gesture = "Point";
    } else if (pinch < 0.8) {
      // Pinch takes precedence over open palm if thumb and index are close
      gesture = "Pinch";
    } else if (openPalm) {
      gesture = "Open Palm";
    }

    // Openness mapped using 3D distances
    const avgTipDist = (dist3D(indexTip, wrist) + dist3D(middleTip, wrist) + dist3D(ringTip, wrist) + dist3D(pinkyTip, wrist)) / 4;
    const openness = Math.max(0, Math.min(1, avgTipDist / palmSize3D / 1.5));

    return { x, y, openness, pinch, speed, shockwave, gesture, handedness };
  }
}
