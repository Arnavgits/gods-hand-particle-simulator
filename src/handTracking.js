import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

export class HandTracker {
  constructor(video, onResult, setStatus) {
    this.video = video;
    this.onResult = onResult;
    this.setStatus = setStatus;
    this.landmarker = null;
    this.stream = null;
    this.running = false;
    this.lastVideoTime = -1;
  }

  async init() {
    this.setStatus("Loading model");
    const vision = await FilesetResolver.forVisionTasks("/assets/mediapipe");
    this.landmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: "/assets/mediapipe/hand_landmarker.task",
        delegate: "GPU"
      },
      runningMode: "VIDEO",
      numHands: 2,
      minHandDetectionConfidence: 0.58,
      minHandPresenceConfidence: 0.55,
      minTrackingConfidence: 0.55
    });
  }

  async start() {
    if (!this.landmarker) await this.init();
    this.setStatus("Requesting");
    this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 960, height: 720, facingMode: "user" }, audio: false });
    this.video.srcObject = this.stream;
    await this.video.play();
    this.running = true;
    this.setStatus("Tracking");
    this.loop();
  }

  stop() {
    this.running = false;
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
      this.stream = null;
    }
    this.video.srcObject = null;
    this.setStatus("Stopped");
    this.onResult(null, null);
  }

  loop = () => {
    if (!this.running) return;
    if (this.video.currentTime !== this.lastVideoTime) {
      this.lastVideoTime = this.video.currentTime;
      const result = this.landmarker.detectForVideo(this.video, performance.now());
      const hand = result.landmarks?.[0] || null;
      const handedness = result.handednesses?.[0]?.[0]?.categoryName || null;
      this.onResult(hand, handedness);
    }
    requestAnimationFrame(this.loop);
  };
}

export function drawSkeleton(ctx, hand, width, height) {
  if (!hand) return;
  
  const connections = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],
    [13,17],[0,17],[17,18],[18,19],[19,20]
  ];
  
  ctx.strokeStyle = "rgba(73, 208, 255, 0.6)";
  ctx.lineWidth = 3;
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  
  ctx.beginPath();
  for (const [i, j] of connections) {
    const p1 = hand[i];
    const p2 = hand[j];
    // x is inverted (1 - x) to match the mirror view of the webcam
    ctx.moveTo((1 - p1.x) * width, p1.y * height);
    ctx.lineTo((1 - p2.x) * width, p2.y * height);
  }
  ctx.stroke();
  
  for (const p of hand) {
    ctx.beginPath();
    ctx.arc((1 - p.x) * width, p.y * height, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}


