import { getCustomSpriteUrl, getCachedImage } from "./customSprites.js";

// Crisp original pixel-art creature sprites (16x16 matrices) rendered to Canvas.
// Every species has 2 animated idle frames + distinct Normal & Shiny palettes.
// Also supports user-loaded local PNG/GIF/WebP overrides from IndexedDB.

const PALETTES = {
  brasita: {
    normal: { o: "#3b1710", b: "#ff6e3a", l: "#ffae6e", y: "#ffe46b", w: "#fff8eb", e: "#230f0a", c: "#d93c1e" },
    shiny: { o: "#2c1842", b: "#ffb703", l: "#ffe57f", y: "#64dfdf", w: "#ffffff", e: "#1b1026", c: "#fb5607" }
  },
  pirodrac: {
    normal: { o: "#36120c", b: "#f04923", l: "#ff9b52", y: "#fff066", w: "#fff5e6", e: "#210c07", c: "#b52512" },
    shiny: { o: "#1f1c2e", b: "#4cc9f0", l: "#a9eaff", y: "#ffd166", w: "#ffffff", e: "#13111c", c: "#4361ee" }
  },
  solardragon: {
    normal: { o: "#2d0e0a", b: "#e63917", l: "#ff9240", y: "#ffe866", w: "#fffbe8", e: "#1c0804", c: "#ffbe0b" },
    shiny: { o: "#14141f", b: "#2b2d42", l: "#6c7596", y: "#ff5c8a", w: "#fff3f8", e: "#ffd166", c: "#ff9f1c" }
  },
  brote: {
    normal: { o: "#102e1a", b: "#47cc72", l: "#96f2a3", y: "#ffe066", w: "#f4fff7", e: "#14261a", c: "#2b8a4e" },
    shiny: { o: "#291c33", b: "#9be564", l: "#d9ff9c", y: "#ff70a6", w: "#ffffff", e: "#21152b", c: "#6ea832" }
  },
  hojavera: {
    normal: { o: "#0f2b17", b: "#32b35d", l: "#89eb99", y: "#ff8fab", w: "#f6fff8", e: "#0e1f14", c: "#1e7a3d" },
    shiny: { o: "#292014", b: "#f4a261", l: "#ffd59e", y: "#e63946", w: "#fff9f0", e: "#24190f", c: "#d67733" }
  },
  silvanox: {
    normal: { o: "#0c2415", b: "#26994d", l: "#7de894", y: "#ff758f", w: "#f5fffa", e: "#ffe066", c: "#165e30" },
    shiny: { o: "#1b1c36", b: "#6c5ce7", l: "#b8b0ff", y: "#ffe066", w: "#ffffff", e: "#55efc4", c: "#3c2fb5" }
  },
  gotita: {
    normal: { o: "#0d2540", b: "#3db4ff", l: "#9ce0ff", y: "#ffe57d", w: "#f2fbff", e: "#0c1c30", c: "#1e74c9" },
    shiny: { o: "#2c1138", b: "#c77dff", l: "#f0c8ff", y: "#72efdd", w: "#ffffff", e: "#210c2b", c: "#9d4edd" }
  },
  olaflin: {
    normal: { o: "#0b2038", b: "#2596e8", l: "#8cd5ff", y: "#fff080", w: "#f2fbff", e: "#0b1a2d", c: "#165ea8" },
    shiny: { o: "#0f2e2b", b: "#2ec4b6", l: "#9cf2e8", y: "#ffd166", w: "#ffffff", e: "#0a211f", c: "#188a7f" }
  },
  mareasol: {
    normal: { o: "#081930", b: "#187bcd", l: "#70c9ff", y: "#ffe45e", w: "#eef9ff", e: "#0a1626", c: "#0e4d92" },
    shiny: { o: "#210e2e", b: "#ff5c8a", l: "#ffb3c8", y: "#ffe45e", w: "#fff7fa", e: "#1c0a26", c: "#b5179e" }
  },
  brisita: {
    normal: { o: "#2e2c3b", b: "#f0edf5", l: "#ffffff", y: "#ff99b8", w: "#ffffff", e: "#2b2436", c: "#cfc7de" },
    shiny: { o: "#1f2e2c", b: "#c4fff9", l: "#ffffff", y: "#ffd166", w: "#ffffff", e: "#1b2826", c: "#72efdd" }
  },
  chispin: {
    normal: { o: "#382807", b: "#ffd43b", l: "#fff08a", y: "#ff6b6b", w: "#fffdf0", e: "#241904", c: "#e6a800" },
    shiny: { o: "#211638", b: "#ff922b", l: "#ffd8a8", y: "#38d9a9", w: "#ffffff", e: "#160e26", c: "#d96b00" }
  },
  rocopuff: {
    normal: { o: "#261d17", b: "#b08968", l: "#ddb892", y: "#ffbe55", w: "#fff4e6", e: "#1c130e", c: "#7f5539" },
    shiny: { o: "#1c242e", b: "#6c8ba8", l: "#b8d0e6", y: "#72efdd", w: "#f5fbff", e: "#111720", c: "#435c75" }
  },
  umbrio: {
    normal: { o: "#14101a", b: "#47374f", l: "#826b8c", y: "#ff6b3d", w: "#fff0e8", e: "#ffbe0b", c: "#2b1d33" },
    shiny: { o: "#121a21", b: "#264653", l: "#2a9d8f", y: "#ffd166", w: "#ffffff", e: "#ff5c8a", c: "#1a303a" }
  },
  aetherion: {
    normal: { o: "#181330", b: "#6c5ce7", l: "#a29bfe", y: "#ffe066", w: "#ffffff", e: "#55efc4", c: "#00cec9" },
    shiny: { o: "#241508", b: "#f7b731", l: "#ffe57f", y: "#ff5c8a", w: "#ffffff", e: "#72efdd", c: "#eb3b5a" }
  },
  egg: {
    normal: { o: "#2b2a33", b: "#fff9f0", l: "#ffffff", y: "#ff6b3d", w: "#fffdf8", e: "#ff6b3d", c: "#e6dcd0" },
    fuego: { o: "#381812", b: "#fff2e6", l: "#ffffff", y: "#ff6b3d", w: "#ffe46b", e: "#d93c1e", c: "#f2cbb1" },
    planta: { o: "#14301d", b: "#f2fff0", l: "#ffffff", y: "#4ed97c", w: "#b8ff8a", e: "#2b8a4e", c: "#c7e8c3" },
    agua: { o: "#112842", b: "#eef8ff", l: "#ffffff", y: "#3eb8ff", w: "#9ce0ff", e: "#1e74c9", c: "#bedef5" }
  }
};

// Each string is 16 characters wide, '.' = transparent.
const SPRITES = {
  egg: [
    [
      "................",
      "......oooo......",
      "....oobllboo....",
      "...obllwllbbo...",
      "..oblyybbbybbo..",
      "..obyybbbbyybo..",
      ".obbbllbbbbbcco.",
      ".obbbbbyybbbcco.",
      ".obbbbyyyybbcco.",
      ".obbbbbyybbbcco.",
      ".ocbbbbbbbbccco.",
      "..ocbbbyybbcco..",
      "..occcbbbcccco..",
      "...occcccccco...",
      ".....oooooo.....",
      "................"
    ],
    [
      "................",
      "......oooo......",
      "....oobllboo....",
      "...obllwllbbo...",
      "..oblyybbbybbo..",
      "..obyooyoooybo..",
      ".obbboobbbbocco.",
      ".obbbbbbybbbcco.",
      ".obbbbyyyybbcco.",
      ".obbbbbyybbbcco.",
      ".ocbbbbbbbbccco.",
      "..ocbbbyybbcco..",
      "..occcbbbcccco..",
      "...occcccccco...",
      ".....oooooo.....",
      "................"
    ]
  ],

  brasita: [
    [
      "................",
      ".....ooo........",
      "....obbbo....y..",
      "...obllbb...yyy.",
      "...obbbbb...yby.",
      "..obebbbeo..obo.",
      "..obbbbbbo..obo.",
      "...obllbo..obbo.",
      "..obllllboobbo..",
      "..obllllbbcco...",
      "...obllbbcco....",
      "...ocb..bco.....",
      "...ooo..ooo.....",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      "................",
      ".....ooo.....y..",
      "....obbbo...yby.",
      "...obllbb...yyy.",
      "...obbbbb...obo.",
      "..obebbbeo..obo.",
      "..obbbbbbo.obbo.",
      "...obllbo.obbo..",
      "..obllllbbcco...",
      "..obllllbcco....",
      "...ocbb..bco....",
      "...ooo...ooo....",
      "................",
      "................",
      "................"
    ]
  ],

  pirodrac: [
    [
      "...oo.....o..y..",
      "..oybo...o..yyy.",
      "..obbbo.oo..yby.",
      "..obllbbbo..obo.",
      ".obebbbebo..obo.",
      ".obbbbbbo..obbo.",
      "..obllllboobbo..",
      ".occblllbbbcco..",
      ".occbllbbccco...",
      "..occbllbbco....",
      "...ocb..bco.....",
      "..obbo..obbo....",
      "..oooo..oooo....",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      "...oo.....o..y..",
      "..oybo...o..yby.",
      "..obbbo.oo..yyy.",
      "..obllbbbo..obo.",
      ".obebbbebo..obo.",
      ".obbbbbbo..obbo.",
      "..obllllboobbo..",
      ".occblllbbbcco..",
      "..ccbllbbccco...",
      "...ocbllbbco....",
      "...ocb..bco.....",
      "..obbo..obbo....",
      "..oooo..oooo....",
      "................",
      "................"
    ]
  ],

  solardragon: [
    [
      ".oo..oo..oo...y.",
      "oyyoooyoooyo.yyy",
      ".oobbllbbbo..yby",
      ".obebbbebbo..obo",
      ".obwbbbbwbo.obbo",
      "oyyobllboyyobbo.",
      "oyobllllbbyycco.",
      "oocbllllbbbccco.",
      ".occbllbbbccco..",
      "..occbllbbcco...",
      "...ocbb.bbco....",
      "..ocbo...ocbo...",
      "..oooo...oooo...",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      ".oo..oo..oo..yy.",
      "oyyoooyoooyoybyy",
      ".oobbllbbbo..yy.",
      ".obebbbebbo..obo",
      ".obwbbbbwbo.obbo",
      "oyyobllboyyobbo.",
      "oyobllllbbyycco.",
      ".ocbllllbbbccco.",
      ".occbllbbbccco..",
      "..occbllbbcco...",
      "...ocbb.bbco....",
      "..ocbo...ocbo...",
      "..oooo...oooo...",
      "................",
      "................"
    ]
  ],

  brote: [
    [
      "........oo......",
      "......oollo.....",
      ".....oolblloo...",
      "......obbbbo....",
      "....ooobllbooo..",
      "...obllbbbbllbo.",
      "..obebbbbbbbbeo.",
      "..obbbbbllbbbbo.",
      "..obbbbyyyybbbo.",
      "...ocbbllllbco..",
      "...ocbbllllbco..",
      "...occb.bbcco...",
      "...ooo...ooo....",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      ".......oo.......",
      ".....oolloo.....",
      "....oolblllo....",
      "......obbbbo....",
      "....ooobllbooo..",
      "...obllbbbbllbo.",
      "..obebbbbbbbbeo.",
      "..obbbbbllbbbbo.",
      "..obbbbyyyybbbo.",
      "...ocbbllllbco..",
      "...ocbbllllbco..",
      "...occb.bbcco...",
      "...ooo...ooo....",
      "................",
      "................"
    ]
  ],

  hojavera: [
    [
      "...oo..oo..oo...",
      "..oyyoollooyyo..",
      "...oobbbllboo...",
      "..oolbllllbloo..",
      "..obebbbbbbebo..",
      ".obllbbllbbllbo.",
      ".obbbbyyyybbbbo.",
      "..ocbbllllbbco..",
      "..occbllllbcco..",
      "..occbllllbcco..",
      "...occb..bcco...",
      "...obbo..obbo...",
      "...oooo..oooo...",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      "...oo..oo..oo...",
      "..oyyoollooyyo..",
      "...oobbbllboo...",
      "..oolbllllbloo..",
      "..obebbbbbbebo..",
      ".obllbbllbbllbo.",
      ".obbbbyyyybbbbo.",
      "..ocbbllllbbco..",
      "..occbllllbcco..",
      "..occbllllbcco..",
      "...occb..bcco...",
      "..obbo...obbo...",
      "..oooo...oooo...",
      "................",
      "................"
    ]
  ],

  silvanox: [
    [
      "..oo.oo..oo.oo..",
      ".oyyolloolloyyo.",
      "oolbbllbbllblloo",
      ".ooblbyyyyblboo.",
      ".obebbbllbbbebo.",
      "oolbbbllllbbbloo",
      ".ocbbbllllbbbco.",
      ".ocbllbbbbllbco.",
      ".occbbllllbbcco.",
      "..occbllllbcco..",
      "..occcbbbbccco..",
      "..ocbo.oo.obco..",
      "..oooo....oooo..",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      "..oo.oo..oo.oo..",
      ".oyyolloolloyyo.",
      "oolbbllbbllblloo",
      ".ooblbyyyyblboo.",
      ".obebbbllbbbebo.",
      "oolbbbllllbbbloo",
      ".ocbbbllllbbbco.",
      ".ocbllbbbbllbco.",
      ".occbbllllbbcco.",
      "..occbllllbcco..",
      "..occcbbbbccco..",
      "..ocbo.oo.obco..",
      "..oooo....oooo..",
      "................",
      "................"
    ]
  ],

  gotita: [
    [
      ".......oo.......",
      "......ollo......",
      ".....obllbo.....",
      "....obbwwbbo....",
      "...obllbbbbbo...",
      "...obebbbbebo...",
      "...obbbllbbbo...",
      "..ocbbllllbbco..",
      "..ocbbllllbbco..",
      "..occbbbbbbcco..",
      "...occcbbccco...",
      "...ooo....ooo...",
      "................",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      ".......oo.......",
      "......ollo......",
      ".....obllbo.....",
      "....obbwwbbo....",
      "...obllbbbbbo...",
      "...obebbbbebo...",
      "...obbbllbbbo...",
      "..ocbbllllbbco..",
      "..ocbbllllbbco..",
      "..occbbbbbbcco..",
      "...occcbbccco...",
      "...ooo....ooo...",
      "................",
      "................",
      "................"
    ]
  ],

  olaflin: [
    [
      "......oooo......",
      "....oolwlloo....",
      "...obllbbllbo...",
      "..obbbwbbwbbbo..",
      "..obebbbbbbebo..",
      ".occbllbbllbcco.",
      ".ocbbllllllbbco.",
      "oobbbllllllbbboo",
      ".occbllllllbcco.",
      "..occcbbbbccco..",
      "...occ.oo.cco...",
      "..obbo....obbo..",
      "..oooo....oooo..",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      "......oooo......",
      "....oolwlloo....",
      "...obllbbllbo...",
      "..obbbwbbwbbbo..",
      "..obebbbbbbebo..",
      ".occbllbbllbcco.",
      "oobbbllllllbbboo",
      ".ocbbllllllbbco.",
      ".occbllllllbcco.",
      "..occcbbbbccco..",
      "...occ.oo.cco...",
      "..obbo....obbo..",
      "..oooo....oooo..",
      "................",
      "................"
    ]
  ],

  mareasol: [
    [
      "...o..oooo..o...",
      "..oyoolwllooyo..",
      "..obllbbbbllbo..",
      ".obbbwbyywbbo...",
      ".obebbbbbbbebo..",
      "oocbllbbllbllcoo",
      "ocbbllllllllbbco",
      ".ocbllllllllbco.",
      ".occbllbbllbcco.",
      "..occcbbbbccco..",
      "..occc.oo.ccco..",
      ".ocbo..oo..obco.",
      ".oooo......oooo.",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      "...o..oooo..o...",
      "..oyoolwllooyo..",
      "..obllbbbbllbo..",
      ".obbbwbyywbbo...",
      ".obebbbbbbbebo..",
      "oocbllbbllbllcoo",
      "ocbbllllllllbbco",
      ".ocbllllllllbco.",
      ".occbllbbllbcco.",
      "..occcbbbbccco..",
      "..occc.oo.ccco..",
      ".ocbo..oo..obco.",
      ".oooo......oooo.",
      "................",
      "................"
    ]
  ],

  brisita: [
    [
      "................",
      "...oo......oo...",
      "..oblo....olbo..",
      "..obbbllllbbbo..",
      "..obllbbbbllbo..",
      "..obebbyybbebo..",
      "..obbbbbbbbbbo..",
      "..ocbbllllbbco..",
      "...occcbbccco...",
      "...obbo..obbo...",
      "...oooo..oooo...",
      "................",
      "................",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      "................",
      "...oo......oo...",
      "..oblo....olbo..",
      "..obbbllllbbbo..",
      "..obllbbbbllbo..",
      "..obebbyybbebo..",
      "..obbbbbbbbbbo..",
      "..ocbbllllbbco..",
      "...occcbbccco...",
      "...obbo..obbo...",
      "...oooo..oooo...",
      "................",
      "................",
      "................",
      "................"
    ]
  ],

  chispin: [
    [
      "..oo........oo..",
      ".oblo......olbo.",
      ".ocbbo.oo.obbco.",
      "..obbllllllboo..",
      "..obllbbbbllbo..",
      "..obyebbbebybo..",
      "..obbbbllbbbbo..",
      "..ocbbllllbbco..",
      "...ocbb..bbco.o.",
      "...obbo..obboo..",
      "...oooo..oooo...",
      "................",
      "................",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      "..oo........oo..",
      ".oblo......olbo.",
      ".ocbbo.oo.obbco.",
      "..obbllllllboo..",
      "..obllbbbbllbo..",
      "..obyebbbebybo..",
      "..obbbbllbbbbo..",
      "..ocbbllllbbco..",
      "...ocbb..bbco.oo",
      "...obbo..obboo..",
      "...oooo..oooo...",
      "................",
      "................",
      "................",
      "................"
    ]
  ],

  rocopuff: [
    [
      "................",
      ".....oooooo.....",
      "...ooccllccoo...",
      "..oclbbbbbbclo..",
      ".oclbbllbblbclo.",
      ".ocbebbbbbebcbo.",
      ".ocbbbyyybbbcbo.",
      ".occbbllllbbcco.",
      ".occcbbbbbbccco.",
      "..occc.oo.ccco..",
      "..occo....occo..",
      "..oooo....oooo..",
      "................",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      "................",
      ".....oooooo.....",
      "...ooccllccoo...",
      "..oclbbbbbbclo..",
      ".oclbbllbblbclo.",
      ".ocbebbbbbebcbo.",
      ".ocbbbyyybbbcbo.",
      ".occbbllllbbcco.",
      ".occcbbbbbbccco.",
      "..occc.oo.ccco..",
      "..occo....occo..",
      "..oooo....oooo..",
      "................",
      "................",
      "................"
    ]
  ],

  umbrio: [
    [
      "..oo..oooo..oo..",
      ".oyyoollllooyyo.",
      ".obbllbbbbllbbo.",
      ".obbebbbbbebbbo.",
      ".obbbbyyyybbbbo.",
      ".ocbbllllllbbco.",
      "oocbllbbbbllbcoo",
      ".occbllllllbcco.",
      "..occcbbbbccco..",
      "..ocbb.oo.bbco..",
      "..oooo....oooo..",
      "................",
      "................",
      "................",
      "................",
      "................"
    ],
    [
      "................",
      "..oo..oooo..oo..",
      ".oyyoollllooyyo.",
      ".obbllbbbbllbbo.",
      ".obbebbbbbebbbo.",
      ".obbbbyyyybbbbo.",
      ".ocbbllllllbbco.",
      "oocbllbbbbllbcoo",
      ".occbllllllbcco.",
      "..occcbbbbccco..",
      "..ocbb.oo.bbco..",
      "..oooo....oooo..",
      "................",
      "................",
      "................",
      "................"
    ]
  ],

  aetherion: [
    [
      "o..oo..yy..oo..o",
      "oooyyoollooyyooo",
      ".ocbllwwwwllbc..",
      ".obbllbbbbllbbo.",
      ".obebbbwwbbbebo.",
      "ooybllbyybllbyoo",
      "occbbllllllbbcco",
      ".ocbbllllllbbco.",
      ".occbbllllbbcco.",
      "..occcbbbbccco..",
      "..ocbo.oo.obco..",
      ".oyoo..oo..ooyo.",
      ".oooo......oooo.",
      "................",
      "................",
      "................"
    ],
    [
      ".......yy.......",
      "o..oo.yyyy.oo..o",
      "oooyyoollooyyooo",
      ".ocbllwwwwllbc..",
      ".obbllbbbbllbbo.",
      ".obebbbwwbbbebo.",
      "ooybllbyybllbyoo",
      "occbbllllllbbcco",
      ".ocbbllllllbbco.",
      ".occbbllllbbcco.",
      "..occcbbbbccco..",
      "..ocbo.oo.obco..",
      ".oyoo..oo..ooyo.",
      ".oooo......oooo.",
      "................",
      "................"
    ]
  ]
};

export function drawSpriteToCanvas(canvas, speciesId, { frame = 0, isShiny = false, eggVariant = "normal", flip = false, scale = null } = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Clean up any prior animated GIF overlay sibling unless still needed
  const parent = canvas.parentElement;
  const prevOverlay = parent ? parent.querySelector(`img[data-overlay-for="${canvas.id}"]`) : null;

  // Check if user imported a private local sprite for this species
  const customUrl = speciesId !== "egg" ? getCustomSpriteUrl(speciesId, isShiny) : null;
  if (customUrl) {
    // Animated GIFs keep animating only inside an <img> element (not a static canvas draw)
    if (customUrl.startsWith("data:image/gif") && parent && canvas.id) {
      if (getComputedStyle(parent).position === "static") {
        parent.style.position = "relative";
      }
      let imgEl = prevOverlay;
      if (!imgEl) {
        imgEl = document.createElement("img");
        imgEl.setAttribute("data-overlay-for", canvas.id);
        imgEl.className = "custom-sprite-overlay";
        imgEl.alt = speciesId;
        parent.appendChild(imgEl);
      }
      if (imgEl.src !== customUrl) imgEl.src = customUrl;
      const rect = canvas.getBoundingClientRect();
      imgEl.style.width = `${canvas.offsetWidth || rect.width || w}px`;
      imgEl.style.height = `${canvas.offsetHeight || rect.height || h}px`;
      imgEl.style.left = `${canvas.offsetLeft}px`;
      imgEl.style.top = `${canvas.offsetTop}px`;
      imgEl.style.transform = flip ? "scaleX(-1)" : "none";
      canvas.style.opacity = "0";
      return;
    }

    if (prevOverlay) prevOverlay.remove();
    canvas.style.opacity = "";

    const img = getCachedImage(customUrl, () => {
      drawSpriteToCanvas(canvas, speciesId, { frame, isShiny, eggVariant, flip, scale });
    });
    if (img) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      const ratio = Math.min(w / img.naturalWidth, h / img.naturalHeight) * 0.94;
      const dw = Math.round(img.naturalWidth * ratio);
      const dh = Math.round(img.naturalHeight * ratio);
      const ox = Math.floor((w - dw) / 2);
      // Anchor to bottom like TamaPoke sprites so creatures sit on the ground
      const oy = Math.floor(h - dh - Math.max(2, h * 0.04));
      if (flip) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, w - ox - dw, oy, dw, dh);
      } else {
        ctx.drawImage(img, ox, oy, dw, dh);
      }
      ctx.restore();
      return;
    }
  } else {
    if (prevOverlay) prevOverlay.remove();
    canvas.style.opacity = "";
  }

  const grid = (SPRITES[speciesId] || SPRITES.brasita)[frame % 2];
  const paletteSet = PALETTES[speciesId] || PALETTES.brasita;
  const palette = speciesId === "egg" ? (paletteSet[eggVariant] || paletteSet.normal) : (isShiny ? paletteSet.shiny : paletteSet.normal);

  ctx.imageSmoothingEnabled = false;

  const pxSize = scale || Math.floor(Math.min(w, h) / 16);
  const drawW = pxSize * 16;
  const drawH = pxSize * 16;
  const ox = Math.floor((w - drawW) / 2);
  const oy = Math.floor((h - drawH) / 2);

  for (let y = 0; y < 16; y++) {
    const row = grid[y];
    for (let x = 0; x < 16; x++) {
      const ch = row[x];
      if (ch === ".") continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawX = flip ? ox + (15 - x) * pxSize : ox + x * pxSize;
      ctx.fillRect(drawX, oy + y * pxSize, pxSize, pxSize);
    }
  }
}

export function renderSpriteDataUrl(speciesId, options = {}) {
  const c = document.createElement("canvas");
  c.width = options.size || 64;
  c.height = options.size || 64;
  drawSpriteToCanvas(c, speciesId, options);
  return c.toDataURL();
}
