// A miniature landscape drawn into the CPU screen's emissive texture.
export function drawBroadcast(ctx: CanvasRenderingContext2D, passed: number[], t: number) {
  const { width: w, height: h } = ctx.canvas;
  const count = passed.length;
  const restored = count === 8;
  ctx.save();
  ctx.scale(w / 960, h / 480);
  ctx.fillStyle = "#102641";
  ctx.fillRect(0, 0, 960, 480);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 80, 960, 304);
  ctx.clip();
  const gradient = ctx.createLinearGradient(0, 80, 0, 358);
  gradient.addColorStop(0, "#4f4cc5");
  gradient.addColorStop(0.54, "#dd74ba");
  gradient.addColorStop(1, "#ffbb65");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 80, 960, 304);
  ctx.fillStyle = "#fff390";
  ctx.beginPath();
  ctx.arc(640, 224, 94, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 32; i++) {
    const x = (i * 373 + 31) % 960,
      y = 95 + ((i * 43) % 108);
    ctx.fillStyle = "#fff4b9";
    ctx.fillRect(x, y, 5, 5);
  }
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i ? "#216293" : "#6762b4";
    ctx.beginPath();
    ctx.moveTo(0, 390);
    for (let x = 0; x <= 968; x += 8) {
      const offset = x + t * 18 * (i + 1);
      ctx.lineTo(x, 245 + i * 70 + Math.cos(offset * 0.012) * 42 + Math.sin(offset * 0.033) * 17);
    }
    ctx.lineTo(968, 390);
    ctx.fill();
  }
  for (let i = 0; i < 16; i++) {
    const x = ((i * 67 + 1100 - ((t * 76) % 1072)) % 1072) - 66,
      y = 314 - ((i * i * 57) % 81);
    ctx.fillStyle = "#123c5b";
    ctx.fillRect(x, y, 57, 162);
    ctx.fillStyle = "#6ad7bc";
    ctx.fillRect(x, y, 57, 5);
    ctx.fillStyle = "#ffee9c";
    for (let j = 0; j < 6; j++)
      if ((i + j) % 3) ctx.fillRect(x + 8 + 16 * (j % 3), y + 14 + 17 * Math.floor(j / 3), 9, 10);
  }
  // A toy airship follows the valley when the broadcast is restored.
  ctx.translate(290 + Math.sin(t * 0.65) * 88, 186 + Math.sin(t * 2.1) * 22);
  ctx.fillStyle = "#133452";
  ctx.fillRect(-32, 20, 69, 44);
  ctx.fillStyle = "#a8f2ff";
  ctx.fillRect(-16, 43, 35, 12);
  ctx.fillStyle = "#ff795f";
  ctx.fillRect(-118, -34, 45, 68);
  for (const [rx, ry, color] of [
    [106, 47, "#fff8d7"],
    [106, 25, "#ff825a"],
    [31, 47, "#ffd266"],
  ] as const) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (!restored) {
    for (let j = 0; j < 8; j++) {
      if (passed.includes(j)) continue;
      ctx.fillStyle = "#041b34aa";
      ctx.fillRect(j * 120, 80, 120, 304);
      for (let y = 84; y < 382; y += 13) {
        ctx.fillStyle = "#ffffff13";
        ctx.fillRect(j * 120 + 4, y, 110, 3);
      }
    }
  }
  ctx.font = "bold 44px system-ui";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f0fffa";
  ctx.fillText(restored ? "생중계 복구 완료" : "생중계 복구 중", 26, 40);
  ctx.textAlign = "right";
  ctx.fillStyle = restored ? "#ff8b78" : "#95efde";
  ctx.fillText(restored ? "● LIVE" : count + " / 8", 932, 40);
  ctx.textAlign = "center";
  ctx.font = "bold 41px system-ui";
  for (let j = 0; j < 8; j++) {
    ctx.fillStyle = passed.includes(j) ? "#57edc3" : "#36516b";
    ctx.fillRect(j * 118 + 13, 400, 108, 62);
    ctx.fillStyle = passed.includes(j) ? "#103a43" : "#e1f3ff";
    ctx.fillText(String(j + 1), j * 118 + 67, 432);
  }
  ctx.restore();
}
