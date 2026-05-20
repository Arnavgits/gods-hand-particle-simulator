export class VideoExporter {
  constructor(canvas) {
    this.canvas = canvas;
    this.mediaRecorder = null;
    this.chunks = [];
    this.isRecording = false;
  }

  startRecording() {
    if (this.isRecording) return;
    
    const stream = this.canvas.captureStream(60);
    const options = { mimeType: "video/webm;codecs=vp9" };
    
    try {
      this.mediaRecorder = new MediaRecorder(stream, options);
    } catch (e) {
      try {
        this.mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp8" });
      } catch (e2) {
        try {
          this.mediaRecorder = new MediaRecorder(stream);
        } catch (e3) {
          console.error("MediaRecorder not supported", e3);
          return;
        }
      }
    }
    
    this.chunks = [];
    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) this.chunks.push(event.data);
    };
    
    this.mediaRecorder.onstop = () => {
      const blob = new Blob(this.chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "sculpture.webm";
      a.click();
      URL.revokeObjectURL(url);
    };
    
    this.mediaRecorder.start();
    this.isRecording = true;
  }

  stopRecording() {
    if (!this.isRecording) return;
    this.mediaRecorder.stop();
    this.isRecording = false;
  }

  toggleRecording() {
    if (this.isRecording) {
      this.stopRecording();
      return false;
    } else {
      this.startRecording();
      return true;
    }
  }
}
