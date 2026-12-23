// Animated pixel-styled living scenery rendered behind the creature inside the round 466x466 AMOLED screen.

let canvas = null;
let ctx = null;
let currentMode = "meadow";
let rafId = null;
let startTs = 0;

const STARS = Array.from({ length: 28 }, (_, i) => ({
  x: ((i * 89 + 37) % 420) + 23,
  y: ((i * 53 + 19) % 190) + 18,
  r: (i % 3 === 0 ? 2.5 : 1.5),
  phase: i * 0.9
}));

const MOTES = Array.from({ length: 16 }, (_, i) => ({
  x: ((i * 67 + 23) % 400) + 33,
  y: ((i * 41 + 90) % 320) + 80,
  spd: 0.25 + (i % 4) * 0.14,
  phase: i * 1.15
}));

export function initBiomeCanvas(el) {
  canvas = el;
  if (!canvas) return;
  ctx = canvas.getContext("2d");
  startTs = performance.now();
  if (rafId) cancelAnimationFrame(rafId);
  const tick = (now) => {
    drawFrame((now - startTs) / 1000);
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

export function setBiomeMode(mode) {
  currentMode = mode || "meadow";
}

function drawCloud(x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, s * 6, s * 2);
  ctx.fillRect(x + s, y - s, s * 4, s);
  ctx.fillRect(x + s * 2, y - s * 1.6, s * 2, s);
}

function drawFrame(t) {
  if (!ctx || !canvas) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  if (currentMode === "meadow") {
    // Soft sun halo
    const sunGrad = ctx.createRadialGradient(320, 108, 8, 320, 108, 90);
    sunGrad.addColorStop(0, "rgba(255, 248, 196, 0.72)");
    sunGrad.addColorStop(1, "rgba(255, 248, 196, 0)");
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, W, H);

    // Drifting clouds
    const cx1 = ((t * 10 + 40) % (W + 120)) - 60;
    const cx2 = ((t * 6 + 240) % (W + 120)) - 60;
    drawCloud(cx1, 88, 9, "rgba(255,255,255,0.48)");
    drawCloud(cx2, 134, 7, "rgba(255,255,255,0.34)");

    // Distant rolling hills
    ctx.fillStyle = "rgba(42, 145, 78, 0.55)";
    ctx.beginPath();
    ctx.arc(120, 290, 155, Math.PI, 0);
    ctx.arc(365, 295, 165, Math.PI, 0);
    ctx.fill();

    // Grass tufts swaying
    ctx.fillStyle = "rgba(150, 242, 163, 0.42)";
    for (let i = 0; i < 8; i++) {
      const gx = 56 + i * 52;
      const gy = 305 + (i % 2) * 32;
      const sw = Math.sin(t * 2 + i) * 3;
      ctx.fillRect(gx, gy, 3, 12);
      ctx.fillRect(gx + 5 + sw, gy - 3, 3, 14);
      ctx.fillRect(gx + 10, gy + 2, 3, 10);
    }

    // Floating warm pollen
    ctx.fillStyle = "rgba(255, 250, 190, 0.55)";
    for (const m of MOTES) {
      const my = ((m.y - t * m.spd * 18) % H + H) % H;
      const mx = m.x + Math.sin(t + m.phase) * 14;
      ctx.fillRect(mx, my, 3, 3);
    }
  } else if (currentMode === "volcano") {
    // Distant volcanic ridges
    ctx.fillStyle = "rgba(38, 16, 26, 0.62)";
    ctx.beginPath();
    ctx.moveTo(0, 255);
    ctx.lineTo(110, 175);
    ctx.lineTo(205, 235);
    ctx.lineTo(330, 165);
    ctx.lineTo(W, 255);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.fill();

    // Lava rim pulse
    const pulse = 0.25 + 0.12 * Math.sin(t * 2.4);
    const lg = ctx.createRadialGradient(233, 275, 20, 233, 275, 210);
    lg.addColorStop(0, `rgba(255, 118, 42, ${pulse})`);
    lg.addColorStop(1, "rgba(255, 80, 0, 0)");
    ctx.fillStyle = lg;
    ctx.fillRect(0, 0, W, H);

    // Rising embers
    for (const m of MOTES) {
      const my = ((m.y - t * m.spd * 48) % H + H) % H;
      const mx = m.x + Math.sin(t * 2 + m.phase) * 12;
      ctx.fillStyle = m.phase > 8 ? "rgba(255,232,102,0.8)" : "rgba(255,107,53,0.75)";
      ctx.fillRect(mx, my, 3.5, 3.5);
    }
  } else if (currentMode === "lagoon") {
    const cx = ((t * 8 + 70) % (W + 100)) - 50;
    drawCloud(cx, 92, 8, "rgba(255,255,255,0.42)");

    // Rippling water highlights
    ctx.fillStyle = "rgba(191, 242, 255, 0.28)";
    for (let i = 0; i < 9; i++) {
      const rx = ((i * 63 + Math.sin(t * 1.4 + i) * 18) % 390) + 38;
      const ry = 250 + (i % 4) * 34;
      ctx.fillRect(rx, ry, 26 + (i % 2) * 14, 3);
    }

    // Floating bubbles
    for (let i = 0; i < 10; i++) {
      const m = MOTES[i];
      const by = ((m.y - t * m.spd * 26) % H + H) % H;
      const bx = m.x + Math.sin(t * 1.5 + m.phase) * 10;
      ctx.strokeStyle = "rgba(224,247,255,0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(bx, by, 4 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (currentMode === "arena") {
    // Soft spotlights from top corners
    const spL = ctx.createLinearGradient(90, 0, 220, 320);
    spL.addColorStop(0, "rgba(125, 211, 252, 0.2)");
    spL.addColorStop(1, "rgba(125, 211, 252, 0)");
    ctx.fillStyle = spL;
    ctx.beginPath();
    ctx.moveTo(60, 0); ctx.lineTo(150, 0); ctx.lineTo(290, 350); ctx.lineTo(120, 350);
    ctx.fill();

    // Stadium ring on ground
    ctx.strokeStyle = `rgba(196, 181, 253, ${0.22 + 0.08 * Math.sin(t * 2)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(233, 292, 140, 36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(233, 292, 72, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    for (const m of MOTES) {
      const my = ((m.y - t * m.spd * 22) % H + H) % H;
      ctx.fillStyle = "rgba(253, 224, 71, 0.45)";
      ctx.fillRect(m.x, my, 3, 3);
    }
  } else if (currentMode === "night") {
    // Twinkling stars
    for (const s of STARS) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + s.phase));
      ctx.fillStyle = `rgba(255, 250, 220, ${a.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.r, s.r);
    }
    // Crescent moon
    ctx.fillStyle = "rgba(255, 246, 198, 0.9)";
    ctx.beginPath();
    ctx.arc(328, 102, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0e193d";
    ctx.beginPath();
    ctx.arc(336, 97, 19, 0, Math.PI * 2);
    ctx.fill();

    // Soft fireflies
    for (let i = 0; i < 10; i++) {
      const m = MOTES[i];
      const fx = m.x + Math.sin(t * 0.9 + m.phase) * 22;
      const fy = 225 + (i % 5) * 32 + Math.cos(t * 1.1 + m.phase) * 10;
      const glow = 0.4 + 0.5 * Math.abs(Math.sin(t * 2 + m.phase));
      ctx.fillStyle = `rgba(217, 255, 130, ${glow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Subtle tech grid particles on menus
    ctx.fillStyle = "rgba(125, 211, 252, 0.14)";
    for (let i = 0; i < 10; i++) {
      const m = MOTES[i];
      const my = ((m.y - t * m.spd * 12) % H + H) % H;
      ctx.fillRect(m.x, my, 2, 2);
    }
  }
}
