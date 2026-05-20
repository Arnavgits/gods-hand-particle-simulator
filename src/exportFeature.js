export function takeSnapshot(canvas) {
  const dataURL = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.download = "sculpture.png";
  link.href = dataURL;
  link.click();
}
