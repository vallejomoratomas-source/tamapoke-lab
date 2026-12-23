// High-detail 32x32 pixel-art procedural renderer with selective 1px auto-outlines,
// 3-tone cel shading, blinking/mood eyes, evolutionary anatomy, and elemental VFX.
// Zero external images, razor-sharp crisp pixels at any AMOLED resolution.

const GRID = 32;

export const HD_PALETTES = {
  brasita: {
    normal: { o: "#2f110b", d: "#c93b1a", b: "#ff6b35", l: "#ffab66", belly: "#ffe8b6", bellyD: "#e8be7a", f1: "#ff4800", f2: "#ffd166", f3: "#fff7cc", eye: "#1b0b08", blush: "#ff8fa3", extra: "#ffbe0b" },
    shiny: { o: "#241338", d: "#d97706", b: "#fbbf24", l: "#fde68a", belly: "#ecfeff", bellyD: "#a5f3fc", f1: "#06b6d4", f2: "#67e8f9", f3: "#ffffff", eye: "#160a24", blush: "#f9a8d4", extra: "#22d3ee" }
  },
  pirodrac: {
    normal: { o: "#290e09", d: "#9e1c14", b: "#e63922", l: "#ff8243", belly: "#ffe0a3", bellyD: "#d9a966", f1: "#ff4d00", f2: "#ffe066", f3: "#fffbe0", eye: "#160805", blush: "#ff7b89", extra: "#ffd166" },
    shiny: { o: "#14162b", d: "#1d4ed8", b: "#38bdf8", l: "#bae6fd", belly: "#fef3c7", bellyD: "#fcd34d", f1: "#6366f1", f2: "#fde047", f3: "#ffffff", eye: "#0f1021", blush: "#f472b6", extra: "#fde047" }
  },
  solardragon: {
    normal: { o: "#240b07", d: "#8a1510", b: "#dc2626", l: "#fb923c", belly: "#fef08a", bellyD: "#eab308", f1: "#f97316", f2: "#fde047", f3: "#ffffff", eye: "#110504", blush: "#fb7185", extra: "#facc15" },
    shiny: { o: "#0d0f1a", d: "#1e293b", b: "#334155", l: "#64748b", belly: "#fed7aa", bellyD: "#fb923c", f1: "#ec4899", f2: "#fbbf24", f3: "#fffbeb", eye: "#facc15", blush: "#f43f5e", extra: "#38bdf8" }
  },
  brote: {
    normal: { o: "#0e2918", d: "#237a45", b: "#3ec470", l: "#96f0aa", belly: "#d8f5a2", bellyD: "#9fd665", f1: "#1f9d55", f2: "#74e888", f3: "#fff3a3", eye: "#0c1f14", blush: "#ff8fab", extra: "#ffd166" },
    shiny: { o: "#24192e", d: "#65a30d", b: "#a3e635", l: "#e4ff9e", belly: "#fce7f3", bellyD: "#f9a8d4", f1: "#db2777", f2: "#f472b6", f3: "#fff1f2", eye: "#1a1124", blush: "#fb7185", extra: "#f472b6" }
  },
  hojavera: {
    normal: { o: "#0c2415", d: "#1b6938", b: "#2eb860", l: "#83e896", belly: "#e9fac8", bellyD: "#a8d873", f1: "#e6396b", f2: "#ff8fab", f3: "#fff0f5", eye: "#0a1c11", blush: "#ff8fab", extra: "#ff5c8a" },
    shiny: { o: "#24180d", d: "#c2410c", b: "#f97316", l: "#fdba74", belly: "#fef3c7", bellyD: "#fcd34d", f1: "#dc2626", f2: "#fde047", f3: "#ffffff", eye: "#1c1008", blush: "#fb7185", extra: "#facc15" }
  },
  silvanox: {
    normal: { o: "#0a1f13", d: "#14532d", b: "#1e9b4e", l: "#6ee797", belly: "#fef3c7", bellyD: "#d4c37a", f1: "#db2777", f2: "#f9a8d4", f3: "#fff9db", eye: "#fde047", blush: "#fb7185", extra: "#fde047" },
    shiny: { o: "#17142e", d: "#4338ca", b: "#6366f1", l: "#a5b4fc", belly: "#ccfbf1", bellyD: "#5eead4", f1: "#14b8a6", f2: "#fde047", f3: "#ffffff", eye: "#5eead4", blush: "#f472b6", extra: "#fde047" }
  },
  gotita: {
    normal: { o: "#0a2138", d: "#1565b8", b: "#32a6f5", l: "#96dcff", belly: "#e0f7ff", bellyD: "#9bd7f2", f1: "#0284c7", f2: "#7dd3fc", f3: "#ffffff", eye: "#081726", blush: "#ff99b8", extra: "#ffe066" },
    shiny: { o: "#240e33", d: "#7e22ce", b: "#b967ff", l: "#ebd1ff", belly: "#ccfbf1", bellyD: "#5eead4", f1: "#9333ea", f2: "#5eead4", f3: "#ffffff", eye: "#190924", blush: "#f9a8d4", extra: "#5eead4" }
  },
  olaflin: {
    normal: { o: "#091b30", d: "#114e94", b: "#2189e0", l: "#7dc9ff", belly: "#eefaff", bellyD: "#95cfed", f1: "#0ea5e9", f2: "#bae6fd", f3: "#ffffff", eye: "#081321", blush: "#ff8fab", extra: "#fde047" },
    shiny: { o: "#0a2623", d: "#0f766e", b: "#2dd4bf", l: "#99f6e4", belly: "#fef9c3", bellyD: "#fde047", f1: "#14b8a6", f2: "#fde047", f3: "#ffffff", eye: "#071a18", blush: "#fb7185", extra: "#fde047" }
  },
  mareasol: {
    normal: { o: "#061529", d: "#0c3d7a", b: "#1976d2", l: "#64b5f6", belly: "#fff8dc", bellyD: "#d8c78b", f1: "#06b6d4", f2: "#fef08a", f3: "#ffffff", eye: "#05101f", blush: "#ff99b8", extra: "#facc15" },
    shiny: { o: "#1f0a26", d: "#9d174d", b: "#ec4899", l: "#f9a8d4", belly: "#fef9c3", bellyD: "#eab308", f1: "#f43f5e", f2: "#fde047", f3: "#ffffff", eye: "#17071c", blush: "#fda4af", extra: "#fde047" }
  },
  brisita: {
    normal: { o: "#282236", d: "#c6bdd9", b: "#ece8f5", l: "#ffffff", belly: "#fff7fb", bellyD: "#e0d4ea", f1: "#f472b6", f2: "#fbcfe8", f3: "#ffffff", eye: "#241d30", blush: "#ff99b8", extra: "#fde047" },
    shiny: { o: "#172624", d: "#5eead4", b: "#ccfbf1", l: "#ffffff", belly: "#fefce8", bellyD: "#fde68a", f1: "#facc15", f2: "#fef08a", f3: "#ffffff", eye: "#121f1d", blush: "#fb7185", extra: "#facc15" }
  },
  chispin: {
    normal: { o: "#332204", d: "#d99100", b: "#ffd43b", l: "#fff39c", belly: "#fffdf0", bellyD: "#f5dc82", f1: "#ef4444", f2: "#fde047", f3: "#ffffff", eye: "#211502", blush: "#ff6b6b", extra: "#38bdf8" },
    shiny: { o: "#1f1233", d: "#c2410c", b: "#fb923c", l: "#fed7aa", belly: "#ecfdf5", bellyD: "#6ee7b7", f1: "#14b8a6", f2: "#5eead4", f3: "#ffffff", eye: "#140b24", blush: "#34d399", extra: "#38bdf8" }
  },
  rocopuff: {
    normal: { o: "#211711", d: "#6c4830", b: "#9c7252", l: "#cfa882", belly: "#ead6be", bellyD: "#bfa17e", f1: "#f59e0b", f2: "#fde68a", f3: "#fffbeb", eye: "#1a110b", blush: "#fb923c", extra: "#facc15" },
    shiny: { o: "#141d26", d: "#334e68", b: "#5d7c9c", l: "#a5c0d8", belly: "#e0f2fe", bellyD: "#90c2e7", f1: "#2dd4bf", f2: "#99f6e4", f3: "#ffffff", eye: "#0e151c", blush: "#67e8f9", extra: "#5eead4" }
  },
  umbrio: {
    normal: { o: "#120c18", d: "#312340", b: "#4d3861", l: "#7c6196", belly: "#d8b4fe", bellyD: "#9333ea", f1: "#f97316", f2: "#fde047", f3: "#ffffff", eye: "#facc15", blush: "#f97316", extra: "#f97316" },
    shiny: { o: "#0e181f", d: "#164e63", b: "#0e7490", l: "#22d3ee", belly: "#fef08a", bellyD: "#eab308", f1: "#ec4899", f2: "#f9a8d4", f3: "#ffffff", eye: "#fb7185", blush: "#f472b6", extra: "#facc15" }
  },
  aetherion: {
    normal: { o: "#130f2b", d: "#4338ca", b: "#6d5ef7", l: "#a5b4fc", belly: "#ecfeff", bellyD: "#7dd3fc", f1: "#06b6d4", f2: "#fde047", f3: "#ffffff", eye: "#5eead4", blush: "#f472b6", extra: "#fde047" },
    shiny: { o: "#241305", d: "#b45309", b: "#f59e0b", l: "#fde68a", belly: "#fff1f2", bellyD: "#fda4af", f1: "#e11d48", f2: "#fde047", f3: "#ffffff", eye: "#67e8f9", blush: "#fb7185", extra: "#22d3ee" }
  },
  egg: {
    normal: { o: "#25232e", d: "#d6cec3", b: "#faf6f0", l: "#ffffff", belly: "#ff6b35", bellyD: "#d93c1e", f1: "#ff6b35", f2: "#ffe066", f3: "#ffffff", eye: "#25232e", blush: "#ff8fab", extra: "#ffe066" },
    fuego: { o: "#33140e", d: "#e8cbb8", b: "#fff3e8", l: "#ffffff", belly: "#ff6b35", bellyD: "#c93b1a", f1: "#ff4800", f2: "#ffd166", f3: "#ffffff", eye: "#33140e", blush: "#ff8fab", extra: "#ffd166" },
    planta: { o: "#102919", d: "#c1e3bd", b: "#f2fff0", l: "#ffffff", belly: "#3ec470", bellyD: "#1e8246", f1: "#22c55e", f2: "#bef264", f3: "#ffffff", eye: "#102919", blush: "#ff8fab", extra: "#fde047" },
    agua: { o: "#0d243b", d: "#b6d8f2", b: "#eef8ff", l: "#ffffff", belly: "#32a6f5", bellyD: "#1565b8", f1: "#0284c7", f2: "#7dd3fc", f3: "#ffffff", eye: "#0d243b", blush: "#ff99b8", extra: "#7dd3fc" }
  }
};

// Pixel grid helper with automatic 1px selective outline
class PxBuf {
  constructor(size = GRID) {
    this.size = size;
    this.data = new Array(size * size).fill(null);
  }

  set(x, y, color) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.size || iy >= this.size || !color) return;
    this.data[iy * this.size + ix] = color;
  }

  get(x, y) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.size || iy >= this.size) return null;
    return this.data[iy * this.size + ix];
  }

  rect(x, y, w, h, color) {
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) this.set(x + dx, y + dy, color);
    }
  }

  ellipse(cx, cy, rx, ry, color, shadeColor = null, lightColor = null) {
    const x0 = Math.floor(cx - rx - 1);
    const x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1);
    const y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1.0) {
          let c = color;
          if (lightColor && nx + ny < -0.58 && d > 0.14) c = lightColor;
          else if (shadeColor && (ny > 0.48 || nx > 0.58)) c = shadeColor;
          this.set(x, y, c);
        }
      }
    }
  }

  tri(x1, y1, x2, y2, x3, y3, color) {
    const minX = Math.floor(Math.min(x1, x2, x3));
    const maxX = Math.ceil(Math.max(x1, x2, x3));
    const minY = Math.floor(Math.min(y1, y2, y3));
    const maxY = Math.ceil(Math.max(y1, y2, y3));
    const edge = (ax, ay, bx, by, px, py) => (px - ax) * (by - ay) - (py - ay) * (bx - ax);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const e1 = edge(x1, y1, x2, y2, x, y);
        const e2 = edge(x2, y2, x3, y3, x, y);
        const e3 = edge(x3, y3, x1, y1, x, y);
        const hasNeg = e1 < -0.01 || e2 < -0.01 || e3 < -0.01;
        const hasPos = e1 > 0.01 || e2 > 0.01 || e3 > 0.01;
        if (!(hasNeg && hasPos)) this.set(x, y, color);
      }
    }
  }

  line(x0, y0, x1, y1, color, thick = 1) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 2;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      if (thick <= 1) this.set(x, y, color);
      else this.ellipse(x, y, thick * 0.5, thick * 0.5, color);
    }
  }

  applyOutline(outlineColor) {
    const out = this.data.slice();
    const s = this.size;
    for (let y = 1; y < s - 1; y++) {
      for (let x = 1; x < s - 1; x++) {
        if (this.data[y * s + x]) continue;
        if (
          this.data[(y - 1) * s + x] ||
          this.data[(y + 1) * s + x] ||
          this.data[y * s + (x - 1)] ||
          this.data[y * s + (x + 1)]
        ) {
          out[y * s + x] = outlineColor;
        }
      }
    }
    this.data = out;
  }

  flush(ctx, ox, oy, pxSize, flip = false) {
    const s = this.size;
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const c = this.data[y * s + x];
        if (!c) continue;
        ctx.fillStyle = c;
        const dx = flip ? ox + (s - 1 - x) * pxSize : ox + x * pxSize;
        ctx.fillRect(dx, oy + y * pxSize, pxSize, pxSize);
      }
    }
  }
}

function drawEyes(buf, lx, rx, y, p, { mood = "idle", big = false, blink = false } = {}) {
  if (mood === "sleep" || blink) {
    buf.line(lx - 1, y, lx + 1, y, p.eye, 1);
    buf.line(rx - 1, y, rx + 1, y, p.eye, 1);
    return;
  }
  if (mood === "happy") {
    buf.set(lx - 1, y, p.eye); buf.set(lx, y - 1, p.eye); buf.set(lx + 1, y, p.eye);
    buf.set(rx - 1, y, p.eye); buf.set(rx, y - 1, p.eye); buf.set(rx + 1, y, p.eye);
    buf.set(lx - 2, y + 2, p.blush); buf.set(rx + 2, y + 2, p.blush);
    return;
  }
  if (mood === "hurt") {
    buf.set(lx - 1, y - 1, p.eye); buf.set(lx + 1, y + 1, p.eye); buf.set(lx + 1, y - 1, p.eye); buf.set(lx - 1, y + 1, p.eye);
    buf.set(rx - 1, y - 1, p.eye); buf.set(rx + 1, y + 1, p.eye); buf.set(rx + 1, y - 1, p.eye); buf.set(rx - 1, y + 1, p.eye);
    return;
  }
  if (big) {
    buf.rect(lx - 1, y - 1, 3, 3, p.eye);
    buf.rect(rx - 1, y - 1, 3, 3, p.eye);
    buf.set(lx - 1, y - 1, "#ffffff");
    buf.set(rx - 1, y - 1, "#ffffff");
    buf.set(lx + 1, y + 1, p.l);
    buf.set(rx + 1, y + 1, p.l);
  } else {
    buf.rect(lx, y - 1, 2, 3, p.eye);
    buf.rect(rx, y - 1, 2, 3, p.eye);
    buf.set(lx, y - 1, "#ffffff");
    buf.set(rx, y - 1, "#ffffff");
  }
  // Subtle blush
  buf.set(lx - 2, y + 2, p.blush);
  buf.set(rx + (big ? 2 : 3), y + 2, p.blush);
}

function drawMouth(buf, cx, y, p, mood = "idle") {
  if (mood === "happy" || mood === "eat") {
    buf.rect(cx - 1, y, 3, 2, p.o);
    buf.set(cx, y + 1, p.blush);
  } else if (mood === "sleep") {
    buf.set(cx, y, p.o);
  } else {
    buf.set(cx - 1, y, p.o);
    buf.set(cx, y + 1, p.o);
    buf.set(cx + 1, y, p.o);
  }
}

function drawFlame(buf, cx, cy, size, frame, p) {
  const f = frame % 2;
  const rx = size * (f ? 1.08 : 0.94);
  const ry = size * (f ? 1.35 : 1.15);
  buf.ellipse(cx, cy, rx, ry, p.f1);
  buf.tri(cx - rx, cy, cx + (f ? 0.6 : -0.6), cy - ry - 2, cx + rx, cy, p.f1);
  buf.ellipse(cx, cy + 0.5, rx * 0.66, ry * 0.72, p.f2);
  buf.set(cx, cy + 0.4, p.f3);
  buf.set(cx, cy - 0.5, p.f3);
}

export function buildHdSprite(speciesId, { frame = 0, isShiny = false, eggVariant = "normal", mood = "idle", blink = false } = {}) {
  const buf = new PxBuf(GRID);
  const palSet = HD_PALETTES[speciesId] || HD_PALETTES.brasita;
  const p = speciesId === "egg" ? (palSet[eggVariant] || palSet.normal) : (isShiny ? palSet.shiny : palSet.normal);
  const bob = mood === "sleep" ? 2 : frame % 2;

  switch (speciesId) {
    case "egg": {
      buf.ellipse(16, 18, 8.2, 9.6, p.b, p.d, p.l);
      // Decorative elemental spots
      buf.ellipse(12, 16, 2.2, 2.4, p.belly, p.bellyD);
      buf.ellipse(20, 19, 2.0, 2.2, p.belly, p.bellyD);
      buf.ellipse(16, 12, 2.0, 1.5, p.extra);
      buf.ellipse(15, 24, 2.5, 1.7, p.belly, p.bellyD);
      // Specular highlight
      buf.set(12, 11, "#ffffff"); buf.set(11, 12, "#ffffff"); buf.set(13, 11, "#ffffff");
      // Crack lines on frame 1
      if (frame % 2 === 1) {
        buf.line(10, 16, 13, 18, p.o, 1);
        buf.line(13, 18, 16, 15, p.o, 1);
        buf.line(16, 15, 19, 18, p.o, 1);
        buf.line(19, 18, 22, 16, p.o, 1);
      }
      break;
    }

    case "brasita": {
      // Tail + glowing animated flame
      buf.line(19, 22 + bob, 25, 19 + bob, p.b, 3);
      buf.line(25, 19 + bob, 26, 15 + bob, p.d, 2);
      drawFlame(buf, 26, 11 + (frame % 2), 2.8, frame, p);
      // Feet
      buf.ellipse(11, 27, 2.8, 1.9, p.d);
      buf.ellipse(18, 27, 2.8, 1.9, p.d);
      // Body + warm cream belly
      buf.ellipse(14.5, 21 + bob, 6.2, 6.1, p.b, p.d, p.l);
      buf.ellipse(14, 22 + bob, 3.8, 4.1, p.belly, p.bellyD);
      // Stubby arms
      buf.ellipse(8.2, 20 + bob, 2.1, 1.7, p.b, p.d);
      buf.ellipse(20.5, 20 + bob, 2.1, 1.7, p.b, p.d);
      // Big expressive head
      buf.ellipse(14.5, 12 + bob, 6.8, 6.2, p.b, p.d, p.l);
      buf.set(11, 8 + bob, p.l); buf.set(12, 7 + bob, p.l);
      drawEyes(buf, 11.5, 17, 12 + bob, p, { mood, big: true, blink });
      drawMouth(buf, 14.5, 14.5 + bob, p, mood);
      break;
    }

    case "pirodrac": {
      // Tail + bigger flame
      buf.line(18, 23 + bob, 26, 21 + bob, p.b, 3.2);
      buf.line(26, 21 + bob, 27, 15 + bob, p.d, 2.4);
      drawFlame(buf, 27, 10 + bob, 3.2, frame, p);
      // Back fin / horn crest
      buf.tri(15, 3 + bob, 19, 8 + bob, 13, 9 + bob, p.d);
      buf.tri(10, 4 + bob, 13, 9 + bob, 9, 9 + bob, p.extra);
      // Small fiery wing stubs
      buf.tri(6, 13 + bob, 11, 18 + bob, 7, 21 + bob, p.d);
      buf.tri(21, 13 + bob, 18, 19 + bob, 23, 20 + bob, p.d);
      // Legs & claws
      buf.ellipse(11, 27, 3.1, 2.2, p.d);
      buf.ellipse(18.5, 27, 3.1, 2.2, p.d);
      buf.set(9, 28, p.f3); buf.set(16, 28, p.f3);
      // Body & chest plate
      buf.ellipse(14.5, 20 + bob, 6.6, 6.7, p.b, p.d, p.l);
      buf.ellipse(14, 21.5 + bob, 4.1, 4.7, p.belly, p.bellyD);
      // Arms
      buf.ellipse(7.5, 19 + bob, 2.4, 1.8, p.b, p.d);
      buf.ellipse(21.2, 19 + bob, 2.4, 1.8, p.b, p.d);
      // Head
      buf.ellipse(14.2, 11 + bob, 6.9, 5.7, p.b, p.d, p.l);
      drawEyes(buf, 11, 16.5, 11 + bob, p, { mood, big: false, blink });
      drawMouth(buf, 14, 13.5 + bob, p, mood);
      break;
    }

    case "solardragon": {
      // Majestic dragon wings
      const wy = frame % 2 === 0 ? 0 : 1;
      buf.tri(2, 7 + wy, 12, 16 + bob, 3, 20 + wy, p.d);
      buf.tri(4, 9 + wy, 11, 16 + bob, 6, 18 + wy, p.extra);
      buf.tri(29, 7 + wy, 19, 16 + bob, 28, 20 + wy, p.d);
      buf.tri(27, 9 + wy, 20, 16 + bob, 25, 18 + wy, p.extra);
      // Tail & blazing crown flame
      buf.line(18, 24 + bob, 27, 25 + bob, p.d, 2.8);
      drawFlame(buf, 28, 20 + bob, 2.7, frame, p);
      // Horns
      buf.tri(9, 2 + bob, 13, 8 + bob, 10, 9 + bob, p.extra);
      buf.tri(21, 2 + bob, 19, 9 + bob, 17, 8 + bob, p.extra);
      // Legs
      buf.ellipse(11, 27.5, 3.3, 2.3, p.d);
      buf.ellipse(20, 27.5, 3.3, 2.3, p.d);
      // Muscular torso
      buf.ellipse(15.5, 20 + bob, 7.2, 7.2, p.b, p.d, p.l);
      buf.ellipse(15.5, 21.5 + bob, 4.4, 5.2, p.belly, p.bellyD);
      // Solar chest gem
      buf.ellipse(15.5, 18.5 + bob, 1.8, 1.8, p.f2);
      // Head
      buf.ellipse(15.5, 10.5 + bob, 6.8, 5.6, p.b, p.d, p.l);
      drawEyes(buf, 12, 18, 10.5 + bob, p, { mood, big: false, blink });
      drawMouth(buf, 15.5, 13 + bob, p, mood);
      break;
    }

    case "brote": {
      // Sprouting twin leaves swaying softly
      const sw = frame % 2 === 0 ? 0 : 1;
      buf.ellipse(13 - sw, 6 + bob, 4.2, 2.3, p.l, p.f1);
      buf.ellipse(19 + sw, 6.5 + bob, 4.0, 2.2, p.b, p.d);
      buf.line(16, 8 + bob, 16, 12 + bob, p.d, 1.6);
      // Little bulb backpack
      buf.ellipse(16, 15 + bob, 5.2, 4.2, p.f1, p.d, p.f2);
      // Legs
      buf.ellipse(11, 26.5, 2.8, 2.2, p.d);
      buf.ellipse(20, 26.5, 2.8, 2.2, p.d);
      // Round cozy body
      buf.ellipse(15.5, 20.5 + bob, 7.2, 6.4, p.b, p.d, p.l);
      buf.ellipse(15.5, 22 + bob, 4.5, 3.8, p.belly, p.bellyD);
      // Tiny cute head spots
      buf.set(10, 16 + bob, p.d); buf.set(21, 16 + bob, p.d);
      drawEyes(buf, 12, 18.5, 19.5 + bob, p, { mood, big: true, blink });
      drawMouth(buf, 15.5, 22.2 + bob, p, mood);
      break;
    }

    case "hojavera": {
      // Blooming blossom crown
      buf.ellipse(11, 8 + bob, 3.8, 2.8, p.f1, p.extra);
      buf.ellipse(21, 8 + bob, 3.8, 2.8, p.f1, p.extra);
      buf.ellipse(16, 6 + bob, 3.8, 3.0, p.f2, p.f1);
      buf.ellipse(16, 8 + bob, 2.0, 1.8, p.f3);
      // Leaf cape
      buf.ellipse(8.5, 19 + bob, 3.6, 5.2, p.f2, p.d);
      buf.ellipse(23.5, 19 + bob, 3.6, 5.2, p.f2, p.d);
      // Legs
      buf.ellipse(11.5, 27, 3.0, 2.4, p.d);
      buf.ellipse(20.5, 27, 3.0, 2.4, p.d);
      // Body
      buf.ellipse(16, 20 + bob, 7.5, 6.8, p.b, p.d, p.l);
      buf.ellipse(16, 21.8 + bob, 4.8, 4.4, p.belly, p.bellyD);
      // Face
      drawEyes(buf, 12.2, 19, 17.5 + bob, p, { mood, big: true, blink });
      drawMouth(buf, 16, 20.5 + bob, p, mood);
      break;
    }

    case "silvanox": {
      // Grand forest tree-crown & blossoms
      buf.ellipse(16, 7 + bob, 10.5, 5.2, p.d, p.o, p.l);
      buf.ellipse(11, 6 + bob, 4.5, 3.5, p.b, p.d, p.l);
      buf.ellipse(21, 6 + bob, 4.5, 3.5, p.b, p.d, p.l);
      buf.ellipse(16, 4 + bob, 4.0, 3.0, p.l);
      buf.ellipse(10, 6 + bob, 2.0, 2.0, p.f1, p.f2);
      buf.ellipse(22, 6 + bob, 2.0, 2.0, p.f1, p.f2);
      buf.ellipse(16, 7 + bob, 2.2, 2.2, p.extra);
      // Side vine wings
      buf.line(5, 14 + bob, 8, 22 + bob, p.l, 2.5);
      buf.line(27, 14 + bob, 24, 22 + bob, p.l, 2.5);
      // Sturdy legs
      buf.ellipse(11, 27, 3.5, 2.6, p.d);
      buf.ellipse(21, 27, 3.5, 2.6, p.d);
      // Guardian body
      buf.ellipse(16, 20 + bob, 8.2, 7.6, p.b, p.d, p.l);
      buf.ellipse(16, 22 + bob, 5.2, 4.8, p.belly, p.bellyD);
      drawEyes(buf, 12, 19.5, 17 + bob, p, { mood, big: false, blink });
      drawMouth(buf, 16, 19.8 + bob, p, mood);
      break;
    }

    case "gotita": {
      // Cute floating bubble crown
      buf.ellipse(16, 7 + bob, 3.4, 3.4, p.l, p.b, "#ffffff");
      buf.set(14.5, 5.5 + bob, "#ffffff");
      // Tiny fins
      buf.tri(7, 19 + bob, 11, 16 + bob, 9, 23 + bob, p.d);
      buf.tri(25, 19 + bob, 21, 16 + bob, 23, 23 + bob, p.d);
      // Feet
      buf.ellipse(12, 27, 2.6, 2.0, p.d);
      buf.ellipse(20, 27, 2.6, 2.0, p.d);
      // Dewdrop plump body
      buf.ellipse(16, 19.5 + bob, 7.0, 7.6, p.b, p.d, p.l);
      buf.ellipse(16, 22 + bob, 4.5, 4.3, p.belly, p.bellyD);
      // Big shimmering water crest
      buf.tri(16, 8 + bob, 12, 14 + bob, 20, 14 + bob, p.l);
      drawEyes(buf, 12.2, 19.2, 17 + bob, p, { mood, big: true, blink });
      drawMouth(buf, 16, 19.8 + bob, p, mood);
      if (frame % 2 === 0) {
        buf.set(25, 10, "#e0f7ff");
        buf.set(6, 13, "#bae6fd");
      } else {
        buf.set(26, 8, "#ffffff");
        buf.set(5, 11, "#e0f7ff");
      }
      break;
    }

    case "olaflin": {
      // Wave crest mane
      buf.ellipse(16, 8 + bob, 7.2, 3.8, p.l, p.b, "#ffffff");
      buf.tri(9, 6 + bob, 14, 10 + bob, 9, 12 + bob, p.f2);
      buf.tri(23, 6 + bob, 18, 10 + bob, 23, 12 + bob, p.f2);
      // Hydro tail curving behind
      buf.line(21, 23 + bob, 27, 19 + bob, p.d, 3);
      buf.ellipse(27, 16 + bob, 3.2, 2.2, p.l, p.b);
      // Fins / arms
      buf.ellipse(7.5, 20 + bob, 2.8, 1.8, p.d);
      buf.ellipse(23.5, 20 + bob, 2.8, 1.8, p.d);
      // Legs
      buf.ellipse(12, 27, 3.0, 2.1, p.d);
      buf.ellipse(19.5, 27, 3.0, 2.1, p.d);
      // Torso + Head
      buf.ellipse(15.5, 20 + bob, 6.8, 6.9, p.b, p.d, p.l);
      buf.ellipse(15.5, 21.8 + bob, 4.4, 4.5, p.belly, p.bellyD);
      buf.ellipse(15.5, 12 + bob, 6.6, 5.8, p.b, p.d, p.l);
      drawEyes(buf, 12, 18.2, 12 + bob, p, { mood, big: true, blink });
      drawMouth(buf, 15.5, 14.5 + bob, p, mood);
      break;
    }

    case "mareasol": {
      // Ocean crest aura wings
      const wy = frame % 2 === 0 ? 0 : 1;
      buf.ellipse(6, 15 + wy, 4.5, 7.5, p.f1, p.d, p.l);
      buf.ellipse(26, 15 + wy, 4.5, 7.5, p.f1, p.d, p.l);
      // Trident golden crown
      buf.tri(16, 2 + bob, 13, 8 + bob, 19, 8 + bob, p.extra);
      buf.tri(10, 4 + bob, 11, 9 + bob, 14, 9 + bob, p.extra);
      buf.tri(22, 4 + bob, 21, 9 + bob, 18, 9 + bob, p.extra);
      // Legs
      buf.ellipse(12, 27.5, 3.3, 2.2, p.d);
      buf.ellipse(20, 27.5, 3.3, 2.2, p.d);
      // Majestic body & pearl orb
      buf.ellipse(16, 20 + bob, 7.6, 7.3, p.b, p.d, p.l);
      buf.ellipse(16, 21.8 + bob, 4.8, 5.0, p.belly, p.bellyD);
      buf.ellipse(16, 18.5 + bob, 1.9, 1.9, p.f2);
      buf.ellipse(16, 11.2 + bob, 6.8, 5.6, p.b, p.d, p.l);
      drawEyes(buf, 12.5, 19, 11 + bob, p, { mood, big: false, blink });
      drawMouth(buf, 16, 13.5 + bob, p, mood);
      break;
    }

    case "brisita": {
      // Fluffy ears
      buf.ellipse(10, 9 + bob, 3.2, 5.5, p.b, p.d, p.l);
      buf.ellipse(22, 9 + bob, 3.2, 5.5, p.b, p.d, p.l);
      buf.ellipse(10, 9.5 + bob, 1.5, 3.2, p.f1);
      buf.ellipse(22, 9.5 + bob, 1.5, 3.2, p.f1);
      // Puffy tail
      buf.ellipse(24, 23 + bob, 3.8, 3.2, p.l, p.d);
      // Cloud body
      buf.ellipse(16, 20 + bob, 7.6, 6.8, p.b, p.d, p.l);
      buf.ellipse(16, 22 + bob, 4.8, 3.6, p.belly, p.bellyD);
      buf.ellipse(12, 26.8, 2.5, 1.8, p.d);
      buf.ellipse(20, 26.8, 2.5, 1.8, p.d);
      drawEyes(buf, 12.2, 19.2, 18 + bob, p, { mood, big: true, blink });
      drawMouth(buf, 16, 20.5 + bob, p, mood);
      break;
    }

    case "chispin": {
      // Sharp lightning ears
      buf.tri(6, 3 + bob, 13, 10 + bob, 9, 13 + bob, p.b);
      buf.tri(6, 3 + bob, 10, 7 + bob, 8, 9 + bob, p.o);
      buf.tri(26, 3 + bob, 19, 10 + bob, 23, 13 + bob, p.b);
      buf.tri(26, 3 + bob, 22, 7 + bob, 24, 9 + bob, p.o);
      // Zigzag lightning tail
      buf.line(22, 23 + bob, 27, 19 + bob, p.extra, 2.4);
      buf.line(27, 19 + bob, 24, 15 + bob, p.f2, 2.4);
      buf.line(24, 15 + bob, 29, 11 + bob, p.extra, 2.2);
      // Feet & body
      buf.ellipse(11.5, 27, 2.7, 1.9, p.d);
      buf.ellipse(19.5, 27, 2.7, 1.9, p.d);
      buf.ellipse(15.5, 20 + bob, 6.8, 6.8, p.b, p.d, p.l);
      buf.ellipse(15.5, 12 + bob, 6.9, 6.0, p.b, p.d, p.l);
      drawEyes(buf, 12, 18.4, 12 + bob, p, { mood, big: true, blink });
      // Electric cheek circles
      buf.ellipse(10.2, 14.2 + bob, 1.7, 1.5, p.f1);
      buf.ellipse(20.8, 14.2 + bob, 1.7, 1.5, p.f1);
      drawMouth(buf, 15.5, 14.4 + bob, p, mood);
      break;
    }

    case "rocopuff": {
      // Crystal spikes on back
      buf.tri(10, 7 + bob, 14, 12 + bob, 8, 13 + bob, p.f1);
      buf.tri(16, 4 + bob, 19, 11 + bob, 13, 11 + bob, p.f2);
      buf.tri(22, 7 + bob, 24, 13 + bob, 18, 12 + bob, p.f1);
      // Heavy stone fists
      buf.ellipse(6.5, 21 + bob, 3.3, 3.0, p.d, p.o, p.b);
      buf.ellipse(25.5, 21 + bob, 3.3, 3.0, p.d, p.o, p.b);
      // Feet
      buf.ellipse(11.5, 27.5, 3.4, 2.3, p.d);
      buf.ellipse(20.5, 27.5, 3.4, 2.3, p.d);
      // Boulder torso
      buf.ellipse(16, 19 + bob, 8.6, 8.0, p.b, p.d, p.l);
      buf.ellipse(16, 22 + bob, 5.2, 4.2, p.belly, p.bellyD);
      drawEyes(buf, 12.2, 19.2, 16.5 + bob, p, { mood, big: false, blink });
      drawMouth(buf, 16, 19.8 + bob, p, mood);
      break;
    }

    case "umbrio": {
      // Ember halo horns
      buf.tri(7, 4 + bob, 13, 11 + bob, 8, 12 + bob, p.f1);
      buf.tri(25, 4 + bob, 24, 12 + bob, 19, 11 + bob, p.f1);
      // Shadow smoke tail
      buf.ellipse(25, 20 + bob, 4.0, 3.4, p.f1, p.d);
      buf.ellipse(27, 15 + bob, 2.4, 2.2, p.f2);
      // Claws & body
      buf.ellipse(11.5, 27, 3.1, 2.1, p.d);
      buf.ellipse(20.5, 27, 3.1, 2.1, p.d);
      buf.ellipse(16, 20 + bob, 7.6, 7.0, p.b, p.d, p.l);
      buf.ellipse(16, 22 + bob, 4.4, 4.2, p.belly, p.bellyD);
      buf.ellipse(16, 12 + bob, 6.8, 5.6, p.b, p.d, p.l);
      drawEyes(buf, 12.2, 19, 12 + bob, p, { mood, big: true, blink });
      buf.set(12.2, 11.8 + bob, p.extra);
      buf.set(19, 11.8 + bob, p.extra);
      drawMouth(buf, 16, 14.5 + bob, p, mood);
      break;
    }

    case "aetherion": {
      // Radiant cosmic halo & wings
      const wy = frame % 2 === 0 ? 0 : 1;
      buf.ellipse(16, 14, 13.0, 3.0, p.extra);
      buf.ellipse(16, 14, 10.5, 1.6, p.f3);
      buf.tri(1, 6 + wy, 12, 16 + bob, 3, 21 + wy, p.f1);
      buf.tri(3, 8 + wy, 11, 16 + bob, 5, 19 + wy, p.l);
      buf.tri(31, 6 + wy, 20, 16 + bob, 29, 21 + wy, p.f1);
      buf.tri(29, 8 + wy, 21, 16 + bob, 27, 19 + wy, p.l);
      // Floating star crown
      buf.tri(16, 1 + bob, 13.5, 6 + bob, 18.5, 6 + bob, p.extra);
      buf.ellipse(16, 27.2, 3.2, 1.8, p.f1);
      // Cosmic core torso
      buf.ellipse(16, 19 + bob, 7.2, 7.4, p.b, p.d, p.l);
      buf.ellipse(16, 20.5 + bob, 4.4, 4.8, p.belly, p.bellyD);
      buf.ellipse(16, 18 + bob, 2.0, 2.0, p.extra);
      buf.ellipse(16, 10.8 + bob, 6.4, 5.5, p.b, p.d, p.l);
      drawEyes(buf, 12.6, 18.8, 10.8 + bob, p, { mood, big: false, blink });
      drawMouth(buf, 16, 13.2 + bob, p, mood);
      break;
    }

    default: {
      buf.ellipse(16, 19 + bob, 7.5, 7.5, p.b, p.d, p.l);
      drawEyes(buf, 12.5, 19, 17 + bob, p, { mood, big: true, blink });
      drawMouth(buf, 16, 20 + bob, p, mood);
    }
  }

  // Shiny sparkles baked cleanly onto corners on alternating frames
  if (isShiny && speciesId !== "egg") {
    const sy = frame % 2 === 0 ? 5 : 7;
    buf.set(5, sy, "#fff7a8"); buf.set(4, sy + 1, "#ffe066"); buf.set(6, sy + 1, "#ffe066"); buf.set(5, sy + 2, "#fff7a8");
    buf.set(27, 25 - sy + 5, "#ffffff"); buf.set(26, 26 - sy + 5, "#67e8f9"); buf.set(28, 26 - sy + 5, "#67e8f9");
  }

  buf.applyOutline(p.o);
  return buf;
}

export function drawHdSprite(canvas, speciesId, opts = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = false;
  const pxSize = Math.max(1, Math.floor(Math.min(w, h) / GRID));
  const drawSize = pxSize * GRID;
  const ox = Math.floor((w - drawSize) / 2);
  const oy = Math.floor((h - drawSize) / 2);
  const buf = buildHdSprite(speciesId, opts);
  buf.flush(ctx, ox, oy, pxSize, Boolean(opts.flip));
}
