import { audio } from "./audio.js";
import {
  SPECIES,
  STARTER_IDS,
  WILD_POOL,
  GYMS,
  ITEMS,
  MOVES,
  EXPEDITIONS,
  TYPE_META,
  computeStats,
  xpNeeded,
  getTypeEffectiveness
} from "./data.js";
import { drawSpriteToCanvas } from "./sprites.js";
import { initBiomeCanvas, setBiomeMode } from "./biomeFx.js";
import {
  initCustomSprites,
  hasCustomSprite,
  getCustomSpriteCount,
  saveCustomSprite,
  deleteCustomSprite,
  clearAllCustomSprites,
  matchSpeciesFromFilename
} from "./customSprites.js";

const STORAGE_KEY = "tamapoke_lab_save_v1";
const RING_CIRCUMFERENCE = 2 * Math.PI * 224; // ~1407.4

const $ = (sel) => document.querySelector(sel);
const elRoot = $("#screenRoot");
const elBiome = $("#biomeLayer");
const elParticles = $("#particleLayer");
const elToast = $("#screenToast");
const elRingArc = $("#xpRingArc");
const elSleep = $("#sleepOverlay");
const elSleepClock = $("#sleepClock");

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[m]);
}

function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, v));
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function defaultState() {
  return {
    version: 1,
    screen: "STARTER_SELECT",
    muted: false,
    screenOff: false,
    forceNight: false,
    coins: 90,
    wins: 0,
    totalBattles: 0,
    badges: [],
    dex: {}, // { speciesId: { seen: true, shiny: bool } }
    inventory: {
      baya: 4,
      pastel: 1,
      pocion: 2,
      caramelo: 0,
      amuleto: 0
    },
    egg: null, // { speciesId, isShiny, taps, maxTaps }
    pet: null, // { speciesId, nickname, level, xp, hp, isShiny, hun, joy, eng, hyg, sleeping, poopCount, bornAt }
    expedition: null, // { id, startedAt, endsAt, claimed }
    lastTick: Date.now(),
    lastSave: Date.now()
  };
}

let state = loadState();
let battleCtx = null;
let pendingEvolution = null;
let miniState = null;
let miniRaf = null;
let animFrame = 0;
let tickCount = 0;
let petMoodOverride = null;
let petMoodTimer = null;
let toastTimer = null;
let tickTimer = null;

function setTempMood(mood, ms = 1100) {
  petMoodOverride = mood;
  clearTimeout(petMoodTimer);
  petMoodTimer = setTimeout(() => {
    petMoodOverride = null;
  }, ms);
}

function currentPetMood() {
  if (petMoodOverride) return petMoodOverride;
  if (!state.pet) return "idle";
  if (state.pet.sleeping) return "sleep";
  if (state.pet.hun < 22 || state.pet.eng < 20) return "hurt";
  if (state.pet.joy > 82 && state.pet.hun > 65) return "idle";
  return "idle";
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const merged = { ...defaultState(), ...parsed };
    merged.inventory = { ...defaultState().inventory, ...(parsed.inventory || {}) };
    merged.dex = parsed.dex || {};
    merged.badges = Array.isArray(parsed.badges) ? parsed.badges : [];
    // Never restore transient sub-screens without context
    if (merged.screen === "BATTLE" || merged.screen === "MINIGAME" || merged.screen === "EVOLVE") {
      merged.screen = merged.pet ? "HOME" : merged.egg ? "EGG" : "STARTER_SELECT";
    }
    return merged;
  } catch {
    return defaultState();
  }
}

function saveState() {
  state.lastSave = Date.now();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  updateCompanionPanel();
}

function showToast(msg) {
  elToast.textContent = msg;
  elToast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => elToast.classList.remove("show"), 2000);
}

function spawnParticles(emojis, count = 4) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    p.textContent = Array.isArray(emojis) ? emojis[i % emojis.length] : emojis;
    p.style.left = `${34 + Math.random() * 32}%`;
    p.style.top = `${36 + Math.random() * 20}%`;
    p.style.animationDelay = `${i * 0.08}s`;
    elParticles.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}

function markDex(speciesId, isShiny = false) {
  const prev = state.dex[speciesId] || { seen: false, shiny: false };
  state.dex[speciesId] = { seen: true, shiny: prev.shiny || isShiny };
}

function applyTimeDelta(elapsedSec) {
  if (!state.pet || elapsedSec <= 0) return;
  const pet = state.pet;
  const mins = elapsedSec / 60;
  const st = computeStats(pet.speciesId, pet.level, pet.isShiny);

  if (pet.sleeping) {
    pet.eng = clamp(pet.eng + mins * 6.5);
    pet.hun = clamp(pet.hun - mins * 0.35);
    pet.hyg = clamp(pet.hyg - mins * 0.15);
    pet.hp = Math.min(st.maxHp, pet.hp + Math.round(st.maxHp * 0.05 * mins));
    if (pet.eng >= 100) {
      pet.sleeping = false;
      showToast(`${pet.nickname} despertó lleno de energía`);
    }
  } else {
    pet.hun = clamp(pet.hun - mins * 0.9);
    pet.joy = clamp(pet.joy - mins * 0.65);
    pet.eng = clamp(pet.eng - mins * 0.45);
    pet.hyg = clamp(pet.hyg - mins * 0.55);
    if (pet.hyg < 62 && pet.poopCount < 2 && Math.random() < Math.min(0.45, mins * 0.06)) {
      pet.poopCount += 1;
    }
    if (pet.poopCount > 0) {
      pet.hyg = clamp(pet.hyg - mins * 0.25 * pet.poopCount);
    }
    // Gentle HP recovery when well cared for
    if (pet.hun > 55 && pet.joy > 45 && pet.hp < st.maxHp) {
      pet.hp = Math.min(st.maxHp, pet.hp + Math.max(1, Math.round(mins * 1.2)));
    }
  }
}

function isNightNow() {
  if (state.forceNight) return true;
  if (state.pet?.sleeping) return true;
  const h = new Date().getHours();
  return h >= 20 || h < 6;
}

function updateBiome() {
  elBiome.className = "biome-layer";
  let mode = "ui";
  if (state.screen === "BATTLE" && battleCtx) {
    mode = battleCtx.biome || "arena";
  } else if (state.screen === "HOME" && state.pet) {
    if (isNightNow()) {
      mode = "night";
    } else {
      const sp = SPECIES[state.pet.speciesId] || SPECIES.brasita;
      mode = sp.biome || "meadow";
    }
  } else if (state.screen === "EGG" || state.screen === "STARTER_SELECT") {
    mode = "meadow";
  }
  elBiome.classList.add(`biome-${mode}`);
  setBiomeMode(mode);
}

function updateRingHud() {
  if (!state.pet) {
    elRingArc.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
    return;
  }
  const need = xpNeeded(state.pet.level);
  const pct = clamp((state.pet.xp / need) * 100, 0, 100) / 100;
  elRingArc.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - pct));
}

function updateCompanionPanel() {
  $("#kpiCoins").textContent = String(state.coins);
  $("#kpiBadges").textContent = `${state.badges.length}/${GYMS.length}`;
  $("#kpiDex").textContent = `${Object.keys(state.dex).length}/${Object.keys(SPECIES).length}`;
  $("#kpiWins").textContent = String(state.wins);
  $("#audioIcon").textContent = state.muted ? "🔇" : "🔊";
}

function updateSleepOverlay() {
  elSleep.hidden = !state.screenOff;
  const d = new Date();
  elSleepClock.textContent = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function stopMinigame() {
  if (miniRaf) {
    cancelAnimationFrame(miniRaf);
    miniRaf = null;
  }
  miniState = null;
}

function go(screen) {
  if (state.screen === "MINIGAME" && screen !== "MINIGAME") {
    stopMinigame();
  }
  if (screen === "BATTLE") {
    clearTimeout(toastTimer);
    elToast.classList.remove("show");
  }
  state.screen = screen;
  saveState();
  render();
}

function getPetMoodText() {
  const p = state.pet;
  if (!p) return "";
  if (state.expedition && Date.now() < state.expedition.endsAt) return "En expedición…";
  if (p.sleeping) return "Durmiendo Zzz";
  if (p.poopCount > 0) return "¡Necesita limpieza!";
  if (p.hun < 25) return "Tiene mucha hambre";
  if (p.eng < 22) return "Muy cansado";
  if (p.joy < 28) return "Quiere jugar o mimos";
  if (p.hun > 75 && p.joy > 75) return "¡Radiante y feliz!";
  return "Tranquilo · tócalo para acariciar";
}

function statColor(v) {
  if (v >= 60) return "#4ed97c";
  if (v >= 32) return "#ffd166";
  return "#ff5d5d";
}

function grantXp(amount) {
  const pet = state.pet;
  if (!pet) return;
  pet.xp += Math.round(amount);
  let leveled = false;
  while (pet.xp >= xpNeeded(pet.level)) {
    pet.xp -= xpNeeded(pet.level);
    pet.level += 1;
    leveled = true;
    const st = computeStats(pet.speciesId, pet.level, pet.isShiny);
    pet.hp = st.maxHp;
    const sp = SPECIES[pet.speciesId];
    if (sp && sp.evolvesTo && pet.level >= sp.evolveLv) {
      pendingEvolution = { from: pet.speciesId, to: sp.evolvesTo };
    }
  }
  if (leveled) {
    audio.play("levelUp");
    showToast(`¡Nivel ${pet.level}!`);
    spawnParticles(["⭐", "✨"], 6);
  }
  saveState();
}

function checkEvolutionAfterScreen() {
  if (pendingEvolution && state.pet) {
    state.screen = "EVOLVE";
    render();
    return true;
  }
  return false;
}

// =========================================================================
// RENDERERS
// =========================================================================

function render() {
  updateBiome();
  updateRingHud();
  updateCompanionPanel();
  updateSleepOverlay();

  switch (state.screen) {
    case "STARTER_SELECT":
      return renderStarterSelect();
    case "EGG":
      return renderEgg();
    case "HOME":
      return renderHome();
    case "FEED":
      return renderFeed();
    case "MINIGAME":
      return renderMinigame();
    case "BATTLE_HUB":
      return renderBattleHub();
    case "GYMS":
      return renderGyms();
    case "BATTLE":
      return renderBattle();
    case "EXPEDITION":
      return renderExpedition();
    case "DEX":
      return renderDex();
    case "MORE":
      return renderMore();
    case "SHOP":
      return renderShop();
    case "TRADE":
      return renderTrade();
    case "SETTINGS":
      return renderSettings();
    case "CUSTOM_SPRITES":
      return renderCustomSprites();
    case "EVOLVE":
      return renderEvolve();
    default:
      state.screen = state.pet ? "HOME" : "STARTER_SELECT";
      return render();
  }
}

function renderStarterSelect() {
  elRoot.innerHTML = `
    <div class="sub-screen" style="justify-content:center; gap:12px;">
      <div class="sub-head">
        <h1 class="px-title">TAMAPOKE LAB</h1>
        <small style="font-size:11px; color:rgba(255,255,255,0.88); text-shadow:0 1px 4px rgba(0,0,0,0.5);">
          Elige tu huevo inicial
        </small>
      </div>
      <div class="starter-grid">
        ${STARTER_IDS.map((id) => {
          const sp = SPECIES[id];
          const t = TYPE_META[sp.type];
          return `
            <button class="starter-card" data-starter="${id}" type="button">
              <canvas id="st_${id}" width="64" height="64"></canvas>
              <strong>${sp.name}</strong>
              <span class="type-tag" style="background:${t.bg}; color:${t.color}; border:1px solid ${t.color}66;">
                ${t.emoji} ${t.label}
              </span>
            </button>
          `;
        }).join("")}
      </div>
      <p style="font-size:10px; color:rgba(255,255,255,0.92); max-width:72%; margin:0; padding:6px 11px; border-radius:12px; background:rgba(9,14,28,0.48);">
        Cada huevo tiene chance de nacer <strong>Shiny ✨</strong>. Luego podrás evolucionarlo, pelear gimnasios e intercambiar.
      </p>
    </div>
  `;

  STARTER_IDS.forEach((id) => {
    const c = $(`#st_${id}`);
    drawSpriteToCanvas(c, id, { frame: animFrame, mood: "happy" });
  });

  elRoot.querySelectorAll("[data-starter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.unlock();
      audio.play("confirm");
      const speciesId = btn.dataset.starter;
      const shinyChance = state.inventory.amuleto > 0 ? 0.35 : 0.14;
      state.egg = {
        speciesId,
        isShiny: Math.random() < shinyChance,
        taps: 0,
        maxTaps: 4
      };
      go("EGG");
    });
  });
}

function renderEgg() {
  const egg = state.egg;
  if (!egg) return go("STARTER_SELECT");
  const sp = SPECIES[egg.speciesId];
  const progress = Math.round((egg.taps / egg.maxTaps) * 100);
  const cracking = egg.taps >= 2;

  elRoot.innerHTML = `
    <div class="sub-screen" style="justify-content:center; gap:10px;">
      <div class="sub-head">
        <h2 class="px-title">INCUBANDO</h2>
        <small style="font-size:10.5px; color:rgba(255,255,255,0.9); text-shadow:0 1px 3px rgba(0,0,0,0.5);">
          Toca el huevo (${egg.taps}/${egg.maxTaps})
        </small>
      </div>
      <div class="sprite-stage" id="eggStage">
        <div class="sprite-shadow"></div>
        <canvas id="eggCanvas" class="pet-canvas" width="160" height="160"></canvas>
      </div>
      <div style="width:52%; height:8px; border-radius:999px; background:rgba(0,0,0,0.45); overflow:hidden; border:1px solid rgba(255,255,255,0.25);">
        <div style="width:${progress}%; height:100%; background:linear-gradient(90deg,#ffe066,#52f296); transition:width 0.25s;"></div>
      </div>
      <button class="round-btn primary" id="eggTapBtn" type="button">Dar toquecito</button>
    </div>
  `;

  drawSpriteToCanvas($("#eggCanvas"), "egg", {
    frame: cracking ? 1 : 0,
    eggVariant: sp.type,
    scale: 10
  });

  const handleTap = () => {
    audio.unlock();
    egg.taps += 1;
    const c = $("#eggCanvas");
    c.classList.remove("wobble");
    void c.offsetWidth;
    c.classList.add("wobble");
    if (egg.taps >= egg.maxTaps) {
      const bornStats = computeStats(egg.speciesId, 1, egg.isShiny);
      state.pet = {
        speciesId: egg.speciesId,
        nickname: sp.name,
        level: 1,
        xp: 0,
        hp: bornStats.maxHp,
        isShiny: egg.isShiny,
        hun: 86,
        joy: 90,
        eng: 92,
        hyg: 95,
        sleeping: false,
        poopCount: 0,
        bornAt: Date.now()
      };
      markDex(egg.speciesId, egg.isShiny);
      state.egg = null;
      audio.play(egg.isShiny ? "shiny" : "hatch");
      spawnParticles(egg.isShiny ? ["✨", "🌟", "💫"] : ["🎉", "✨", "💛"], 8);
      showToast(egg.isShiny ? `¡${sp.name} SHINY ha nacido! ✨` : `¡${sp.name} ha nacido!`);
      setTimeout(() => go("HOME"), 420);
    } else {
      audio.play("eggCrack");
      spawnParticles("✨", 3);
      saveState();
      render();
    }
  };

  $("#eggStage").addEventListener("click", handleTap);
  $("#eggTapBtn").addEventListener("click", handleTap);
}

function renderHome() {
  const p = state.pet;
  if (!p) return go(state.egg ? "EGG" : "STARTER_SELECT");
  const sp = SPECIES[p.speciesId] || SPECIES.brasita;
  const st = computeStats(p.speciesId, p.level, p.isShiny);
  const exp = state.expedition;
  const expActive = exp && Date.now() < exp.endsAt;
  const expReady = exp && !exp.claimed && Date.now() >= exp.endsAt;
  const expLeftSec = expActive ? Math.max(0, Math.ceil((exp.endsAt - Date.now()) / 1000)) : 0;

  elRoot.innerHTML = `
    <div class="home-header">
      <div class="home-name-row">
        <span>${escapeHtml(p.nickname)}</span>
        ${p.isShiny ? `<span class="shiny-badge" title="Shiny">✨</span>` : ""}
        <span class="lv-pill">Nv.${p.level}</span>
      </div>
      <div class="stat-pills">
        ${[
          ["🍖", "COM", Math.round(p.hun)],
          ["💛", "ÁNI", Math.round(p.joy)],
          ["⚡", "ENE", Math.round(p.eng)],
          ["🫧", "HIG", Math.round(p.hyg)]
        ].map(([ico, lbl, val]) => `
          <div class="stat-mini">
            <div class="stat-mini-top">${ico}<span>${val}</span></div>
            <div class="stat-bar"><span style="width:${val}%; background:${statColor(val)};"></span></div>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="home-center">
      ${expReady ? `<button class="exp-banner" id="btnClaimExp" type="button">🎁 ¡Reclamar expedición!</button>` : ""}
      ${expActive ? `<div class="mood-chip">🧭 Explorando… ${expLeftSec}s</div>` : `<div class="mood-chip">${getPetMoodText()}</div>`}
      <div class="sprite-stage" id="petStage" title="Toca para acariciar">
        <div class="sprite-shadow"></div>
        <canvas id="petCanvas" class="pet-canvas ${p.sleeping ? "sleeping" : ""}" width="160" height="160"></canvas>
      </div>
      ${p.poopCount > 0 ? `<button class="poop-btn" id="btnCleanPoop" type="button" title="Limpiar">💩</button>` : ""}
      <div style="font-size:9.5px; opacity:0.85; text-shadow:0 1px 4px rgba(0,0,0,0.6);">
        HP ${p.hp}/${st.maxHp} · XP ${p.xp}/${xpNeeded(p.level)} · 🪙 ${state.coins}
      </div>
    </div>

    <div class="home-dock">
      <button class="dock-btn ${p.hun < 35 ? "alert" : ""}" data-act="feed" type="button"><span class="ico">🍽</span>Comer</button>
      <button class="dock-btn ${p.hyg < 45 || p.poopCount > 0 ? "alert" : ""}" data-act="wash" type="button"><span class="ico">🧼</span>Bañar</button>
      <button class="dock-btn ${p.eng < 30 && !p.sleeping ? "alert" : ""}" data-act="sleep" type="button"><span class="ico">${p.sleeping ? "☀️" : "💤"}</span>${p.sleeping ? "Desp." : "Dormir"}</button>
      <button class="dock-btn" data-act="play" type="button"><span class="ico">🎮</span>Jugar</button>
    </div>
    <div class="dock-row-2">
      <button class="dock-btn" data-act="battle" type="button"><span class="ico">⚔️</span>Batalla</button>
      <button class="dock-btn ${expReady ? "alert" : ""}" data-act="exp" type="button"><span class="ico">🧭</span>Viaje</button>
      <button class="dock-btn" data-act="dex" type="button"><span class="ico">📖</span>Dex</button>
      <button class="dock-btn" data-act="more" type="button"><span class="ico">⚙️</span>Más</button>
    </div>
  `;

  drawSpriteToCanvas($("#petCanvas"), p.speciesId, {
    frame: animFrame,
    isShiny: p.isShiny,
    mood: currentPetMood(),
    blink: !p.sleeping && !petMoodOverride && tickCount % 5 === 4
  });

  $("#petStage").addEventListener("click", () => {
    audio.unlock();
    if (p.sleeping) {
      audio.play("tap");
      showToast("Shhh… está durmiendo Zzz");
      spawnParticles("💤", 2);
      return;
    }
    p.joy = clamp(p.joy + 6);
    setTempMood("happy", 1200);
    audio.play("pet");
    spawnParticles(["💗", "✨"], 3);
    const c = $("#petCanvas");
    c.classList.remove("hop");
    void c.offsetWidth;
    c.classList.add("hop");
    saveState();
    render();
  });

  const poopBtn = $("#btnCleanPoop");
  if (poopBtn) {
    poopBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      washPet();
    });
  }

  const claimBtn = $("#btnClaimExp");
  if (claimBtn) {
    claimBtn.addEventListener("click", claimExpedition);
  }

  elRoot.querySelectorAll("[data-act]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.unlock();
      const act = btn.dataset.act;
      if (act === "feed") {
        audio.play("tap");
        go("FEED");
      } else if (act === "wash") {
        washPet();
      } else if (act === "sleep") {
        p.sleeping = !p.sleeping;
        audio.play(p.sleeping ? "sleep" : "tap");
        spawnParticles(p.sleeping ? "💤" : "☀️", 3);
        showToast(p.sleeping ? "A dormir…" : "¡Buenos días!");
        saveState();
        render();
      } else if (act === "play") {
        if (p.sleeping) return showToast("Despiértalo primero");
        if (p.eng < 10) return showToast("Muy cansado para jugar");
        audio.play("confirm");
        go("MINIGAME");
      } else if (act === "battle") {
        if (p.sleeping) return showToast("Despiértalo primero");
        audio.play("tap");
        go("BATTLE_HUB");
      } else if (act === "exp") {
        audio.play("tap");
        go("EXPEDITION");
      } else if (act === "dex") {
        audio.play("tap");
        go("DEX");
      } else if (act === "more") {
        audio.play("tap");
        go("MORE");
      }
    });
  });
}

function washPet() {
  const p = state.pet;
  if (!p) return;
  p.hyg = clamp(p.hyg + 35);
  p.joy = clamp(p.joy + 8);
  p.poopCount = Math.max(0, p.poopCount - 1);
  audio.play("wash");
  spawnParticles(["🫧", "✨", "💧"], 6);
  showToast("¡Reluciente y limpio!");
  saveState();
  render();
}

function renderFeed() {
  const usable = ["baya", "pastel", "pocion", "caramelo"];
  elRoot.innerHTML = `
    <div class="sub-screen">
      <div class="sub-head">
        <h2 class="px-title">MOCHILA</h2>
        <small style="font-size:10px; opacity:0.8;">🪙 ${state.coins} monedas</small>
      </div>
      <div class="sub-body">
        ${usable.map((id) => {
          const it = ITEMS[id];
          const qty = state.inventory[id] || 0;
          return `
            <button class="list-item" data-use="${id}" type="button" ${qty <= 0 ? "disabled" : ""}>
              <div class="list-item-main">
                <span style="font-size:20px;">${it.emoji}</span>
                <div>
                  <strong>${it.name} ×${qty}</strong>
                  <small>${it.desc}</small>
                </div>
              </div>
              <span class="lv-pill">Usar</span>
            </button>
          `;
        }).join("")}
        <button class="list-item" id="btnGoShop" type="button">
          <div class="list-item-main">
            <span style="font-size:20px;">🛒</span>
            <div><strong>Ir a la Tienda</strong><small>Compra más bayas y pociones</small></div>
          </div>
          <span>›</span>
        </button>
      </div>
      <button class="round-btn" id="backHome" type="button">← Volver</button>
    </div>
  `;

  elRoot.querySelectorAll("[data-use]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.use;
      if ((state.inventory[id] || 0) <= 0) return;
      const it = ITEMS[id];
      const p = state.pet;
      const st = computeStats(p.speciesId, p.level, p.isShiny);
      state.inventory[id] -= 1;
      if (it.hun) p.hun = clamp(p.hun + it.hun);
      if (it.joy) p.joy = clamp(p.joy + it.joy);
      if (it.eng) p.eng = clamp(p.eng + it.eng);
      if (it.hpPct) {
        p.hp = Math.min(st.maxHp, p.hp + Math.round(st.maxHp * it.hpPct));
        audio.play("heal");
        spawnParticles(["💚", "✨"], 5);
        showToast(`${p.nickname} recuperó HP`);
      } else if (it.xp) {
        showToast(`+${it.xp} XP`);
        grantXp(it.xp);
        if (checkEvolutionAfterScreen()) return;
      } else {
        audio.play("eat");
        spawnParticles([it.emoji, "💛"], 5);
        showToast(`¡Ñam! ${it.name}`);
      }
      saveState();
      render();
    });
  });

  $("#btnGoShop").addEventListener("click", () => {
    audio.play("tap");
    go("SHOP");
  });
  $("#backHome").addEventListener("click", () => {
    audio.play("cancel");
    go("HOME");
  });
}

// =========================================================================
// PLAYABLE MINIGAME: Atrapa las Bayas (dodging meteors)
// =========================================================================
function renderMinigame() {
  elRoot.innerHTML = `
    <div class="sub-screen" style="padding:0; justify-content:center;">
      <div style="position:absolute; top:9%; left:50%; transform:translateX(-50%); z-index:6; display:flex; gap:10px; align-items:center; background:rgba(9,14,28,0.68); padding:4px 12px; border-radius:999px; font-size:10.5px; font-weight:700;">
        <span id="mgScore">🍓 0</span>
        <span id="mgLives">❤️❤️❤️</span>
        <span id="mgTime">25s</span>
      </div>
      <div class="mini-canvas-wrap">
        <canvas id="miniCanvas" width="420" height="420"></canvas>
      </div>
      <button class="round-btn" id="mgExit" type="button" style="position:absolute; bottom:8%; z-index:6;">Salir</button>
    </div>
  `;

  const canvas = $("#miniCanvas");
  const ctx = canvas.getContext("2d");
  const pet = state.pet;
  const spriteCache = document.createElement("canvas");
  spriteCache.width = 64;
  spriteCache.height = 64;
  drawSpriteToCanvas(spriteCache, pet.speciesId, { frame: 0, isShiny: pet.isShiny });

  miniState = {
    x: 210,
    targetX: 210,
    score: 0,
    lives: 3,
    timeLeft: 25,
    drops: [],
    spawnAcc: 0,
    lastTs: performance.now(),
    over: false
  };

  const setPointerX = (clientX) => {
    const rect = canvas.getBoundingClientRect();
    const rel = ((clientX - rect.left) / rect.width) * 420;
    miniState.targetX = clamp(rel, 68, 352);
  };

  canvas.addEventListener("pointerdown", (e) => {
    audio.unlock();
    setPointerX(e.clientX);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.buttons || e.pointerType === "touch") setPointerX(e.clientX);
  });

  $("#mgExit").addEventListener("click", () => {
    audio.play("cancel");
    finishMinigame(false);
  });

  const loop = (ts) => {
    if (!miniState || state.screen !== "MINIGAME") return;
    const dt = Math.min(0.05, (ts - miniState.lastTs) / 1000);
    miniState.lastTs = ts;

    if (!miniState.over) {
      miniState.timeLeft = Math.max(0, miniState.timeLeft - dt);
      miniState.x += (miniState.targetX - miniState.x) * Math.min(1, dt * 14);
      miniState.spawnAcc += dt;
      if (miniState.spawnAcc >= 0.58) {
        miniState.spawnAcc = 0;
        const r = Math.random();
        const kind = r < 0.25 ? "meteor" : r > 0.88 ? "star" : "berry";
        miniState.drops.push({
          x: randInt(72, 348),
          y: 28,
          vy: kind === "meteor" ? randInt(165, 225) : randInt(125, 175),
          kind
        });
      }

      for (let i = miniState.drops.length - 1; i >= 0; i--) {
        const d = miniState.drops[i];
        d.y += d.vy * dt;
        const dist = Math.hypot(d.x - miniState.x, d.y - 312);
        if (dist < 32) {
          miniState.drops.splice(i, 1);
          if (d.kind === "meteor") {
            miniState.lives -= 1;
            audio.play("hit");
          } else if (d.kind === "star") {
            miniState.score += 3;
            audio.play("coin");
          } else {
            miniState.score += 1;
            audio.play("tap");
          }
          continue;
        }
        if (d.y > 410) miniState.drops.splice(i, 1);
      }

      $("#mgScore").textContent = `🍓 ${miniState.score}`;
      $("#mgLives").textContent = "❤️".repeat(Math.max(0, miniState.lives));
      $("#mgTime").textContent = `${Math.ceil(miniState.timeLeft)}s`;

      if (miniState.lives <= 0 || miniState.timeLeft <= 0) {
        miniState.over = true;
        finishMinigame(true);
        return;
      }
    }

    ctx.clearRect(0, 0, 420, 420);
    // Subtle play guide line
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(210, 210, 185, 0, Math.PI * 2);
    ctx.stroke();

    // Drops
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "28px sans-serif";
    for (const d of miniState.drops) {
      ctx.fillText(d.kind === "meteor" ? "☄️" : d.kind === "star" ? "⭐" : "🍓", d.x, d.y);
    }

    // Player shadow & sprite
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(miniState.x, 336, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(spriteCache, miniState.x - 28, 286, 56, 56);

    miniRaf = requestAnimationFrame(loop);
  };

  miniRaf = requestAnimationFrame(loop);
}

function finishMinigame(completed) {
  const score = miniState ? miniState.score : 0;
  stopMinigame();
  const pet = state.pet;
  if (completed && pet) {
    const coins = Math.max(8, score * 4);
    const xp = Math.max(10, score * 3);
    state.coins += coins;
    pet.joy = clamp(pet.joy + 18 + Math.min(18, score));
    pet.eng = clamp(pet.eng - 10);
    pet.hun = clamp(pet.hun - 6);
    audio.play("victory");
    showToast(`+${coins}🪙 · +${xp} XP · +Ánimo`);
    grantXp(xp);
    if (checkEvolutionAfterScreen()) return;
  }
  go("HOME");
}

// =========================================================================
// BATTLE HUB, GYMS & TURN-BASED ENGINE
// =========================================================================
function renderBattleHub() {
  elRoot.innerHTML = `
    <div class="sub-screen">
      <div class="sub-head">
        <h2 class="px-title">COMBATE</h2>
        <small style="font-size:10px; opacity:0.8;">${state.badges.length}/${GYMS.length} medallas · ${state.wins} victorias</small>
      </div>
      <div class="sub-body">
        <button class="list-item" id="btnWildBattle" type="button">
          <div class="list-item-main">
            <span style="font-size:22px;">🌿</span>
            <div><strong>Batalla Salvaje</strong><small>Rival aleatorio · gana XP y monedas</small></div>
          </div>
          <span>›</span>
        </button>
        <button class="list-item" id="btnGyms" type="button">
          <div class="list-item-main">
            <span style="font-size:22px;">🏟️</span>
            <div><strong>Liga y Gimnasios</strong><small>4 líderes + Campeón Aether</small></div>
          </div>
          <span>›</span>
        </button>
        <button class="list-item" id="btnGoTradeBattle" type="button">
          <div class="list-item-main">
            <span style="font-size:22px;">📡</span>
            <div><strong>Intercambio / Código</strong><small>Comparte o reta el código de un amigo</small></div>
          </div>
          <span>›</span>
        </button>
      </div>
      <button class="round-btn" id="backHome" type="button">← Volver</button>
    </div>
  `;

  $("#btnWildBattle").addEventListener("click", () => {
    const lv = state.pet.level;
    const pool = WILD_POOL.filter((w) => w.minLv <= lv + 2 && w.maxLv >= Math.max(1, lv - 3));
    const pick = pool[randInt(0, pool.length - 1)] || WILD_POOL[0];
    const enemyLv = clamp(lv + randInt(-1, 1), 1, 20);
    startBattle({
      kind: "wild",
      enemySpecies: pick.speciesId,
      enemyName: SPECIES[pick.speciesId].name,
      enemyLv,
      isShiny: Math.random() < 0.08,
      biome: SPECIES[pick.speciesId].biome || "meadow",
      rewardCoins: 24 + enemyLv * 5,
      rewardXp: 28 + enemyLv * 6
    });
  });

  $("#btnGyms").addEventListener("click", () => {
    audio.play("tap");
    go("GYMS");
  });
  $("#btnGoTradeBattle").addEventListener("click", () => {
    audio.play("tap");
    go("TRADE");
  });
  $("#backHome").addEventListener("click", () => {
    audio.play("cancel");
    go("HOME");
  });
}

function renderGyms() {
  elRoot.innerHTML = `
    <div class="sub-screen">
      <div class="sub-head">
        <h2 class="px-title">GIMNASIOS</h2>
        <small style="font-size:10px; opacity:0.8;">${state.badges.length}/${GYMS.length} medallas</small>
      </div>
      <div class="sub-body">
        ${GYMS.map((g, i) => {
          const cleared = state.badges.includes(g.id);
          return `
            <button class="list-item ${cleared ? "cleared" : ""}" data-gym="${g.id}" type="button">
              <div class="list-item-main">
                <span style="width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:${g.badgeColor}33;border:2px solid ${g.badgeColor};font-size:10px;font-weight:700;">
                  ${cleared ? "✓" : i + 1}
                </span>
                <div>
                  <strong>${g.title}</strong>
                  <small>${g.leader} · Nv.${g.enemyLv} · +${g.rewardCoins}🪙</small>
                </div>
              </div>
              <span class="lv-pill">${cleared ? "Revancha" : "Retar"}</span>
            </button>
          `;
        }).join("")}
      </div>
      <button class="round-btn" id="backHub" type="button">← Volver</button>
    </div>
  `;

  elRoot.querySelectorAll("[data-gym]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const g = GYMS.find((x) => x.id === btn.dataset.gym);
      if (!g) return;
      startBattle({
        kind: "gym",
        gymId: g.id,
        badge: g.badge,
        enemySpecies: g.enemySpecies,
        enemyName: `${g.leader} · ${SPECIES[g.enemySpecies].name}`,
        enemyLv: g.enemyLv,
        isShiny: g.id === "campeon",
        biome: g.biome,
        rewardCoins: g.rewardCoins,
        rewardXp: g.rewardXp,
        intro: g.quote
      });
    });
  });

  $("#backHub").addEventListener("click", () => {
    audio.play("cancel");
    go("BATTLE_HUB");
  });
}

function startBattle(cfg) {
  const p = state.pet;
  const pStats = computeStats(p.speciesId, p.level, p.isShiny);
  if (p.hp <= 0) p.hp = Math.max(1, Math.round(pStats.maxHp * 0.4));
  const eStats = computeStats(cfg.enemySpecies, cfg.enemyLv, cfg.isShiny);
  markDex(cfg.enemySpecies, Boolean(cfg.isShiny));

  battleCtx = {
    ...cfg,
    busy: false,
    over: false,
    log: cfg.intro || `¡Un ${cfg.enemyName} salvaje apareció!`,
    playerMaxHp: pStats.maxHp,
    enemyMaxHp: eStats.maxHp,
    enemyHp: eStats.maxHp,
    pStats,
    eStats
  };
  audio.play("confirm");
  go("BATTLE");
}

function hpBarColor(pct) {
  if (pct > 50) return "#4ed97c";
  if (pct > 25) return "#ffd166";
  return "#ff5d5d";
}

function renderBattle() {
  const b = battleCtx;
  const p = state.pet;
  if (!b || !p) return go("HOME");
  const sp = SPECIES[p.speciesId];
  const pPct = clamp((p.hp / b.playerMaxHp) * 100);
  const ePct = clamp((b.enemyHp / b.enemyMaxHp) * 100);
  const potions = state.inventory.pocion || 0;

  elRoot.innerHTML = `
    <div class="sub-screen" style="gap:5px;">
      <div class="battle-stage">
        <div class="battler-row">
          <div class="battler-info">
            <div class="battler-info-top">
              <span>${escapeHtml(b.enemyName)}${b.isShiny ? " ✨" : ""}</span>
              <span>Nv.${b.enemyLv}</span>
            </div>
            <div class="hp-track"><div class="hp-fill" style="width:${ePct}%; background:${hpBarColor(ePct)};"></div></div>
            <small style="font-size:8.5px; opacity:0.8;">HP ${b.enemyHp}/${b.enemyMaxHp}</small>
          </div>
          <canvas id="enemySprite" class="battle-sprite" width="96" height="96"></canvas>
        </div>

        <div class="battler-row">
          <canvas id="playerSprite" class="battle-sprite" width="96" height="96"></canvas>
          <div class="battler-info">
            <div class="battler-info-top">
              <span>${escapeHtml(p.nickname)}${p.isShiny ? " ✨" : ""}</span>
              <span>Nv.${p.level}</span>
            </div>
            <div class="hp-track"><div class="hp-fill" style="width:${pPct}%; background:${hpBarColor(pPct)};"></div></div>
            <small style="font-size:8.5px; opacity:0.8;">HP ${p.hp}/${b.playerMaxHp}</small>
          </div>
        </div>
      </div>

      <div class="battle-log" id="battleLog">${escapeHtml(b.log)}</div>

      ${b.over ? `
        <button class="round-btn primary" id="btnBattleDone" type="button">Continuar</button>
      ` : `
        <div class="move-grid">
          ${sp.moves.slice(0, 4).map((mId) => {
            const m = MOVES[mId];
            const tm = TYPE_META[m.type] || TYPE_META.normal;
            return `
              <button class="move-btn" data-move="${mId}" type="button" style="border-color:${tm.color}88;" ${b.busy ? "disabled" : ""}>
                <span>${m.name}</span>
                <small style="color:${tm.color};">${tm.emoji} ${m.power} pow</small>
              </button>
            `;
          }).join("")}
        </div>
        <div style="display:flex; gap:8px;">
          <button class="round-btn" id="btnBattlePotion" type="button" ${b.busy || potions <= 0 ? "disabled" : ""}>🧪 Poción (${potions})</button>
          <button class="round-btn" id="btnFlee" type="button" ${b.busy ? "disabled" : ""}>Huir</button>
        </div>
      `}
    </div>
  `;

  drawSpriteToCanvas($("#enemySprite"), b.enemySpecies, {
    frame: animFrame,
    isShiny: b.isShiny,
    flip: true,
    mood: b.enemyHp <= b.enemyMaxHp * 0.25 ? "hurt" : "idle"
  });
  drawSpriteToCanvas($("#playerSprite"), p.speciesId, {
    frame: animFrame,
    isShiny: p.isShiny,
    mood: p.hp <= b.playerMaxHp * 0.25 ? "hurt" : "idle"
  });

  if (b.over) {
    $("#btnBattleDone").addEventListener("click", () => {
      battleCtx = null;
      if (checkEvolutionAfterScreen()) return;
      go("HOME");
    });
    return;
  }

  elRoot.querySelectorAll("[data-move]").forEach((btn) => {
    btn.addEventListener("click", () => performPlayerMove(btn.dataset.move));
  });

  $("#btnBattlePotion").addEventListener("click", () => {
    if (b.busy || (state.inventory.pocion || 0) <= 0) return;
    b.busy = true;
    state.inventory.pocion -= 1;
    const heal = Math.round(b.playerMaxHp * 0.55);
    p.hp = Math.min(b.playerMaxHp, p.hp + heal);
    b.log = `¡Usaste Poción Viva! +${heal} HP.`;
    audio.play("heal");
    spawnParticles("💚", 5);
    renderBattle();
    setTimeout(() => enemyTurn(), 750);
  });

  $("#btnFlee").addEventListener("click", () => {
    audio.play("cancel");
    battleCtx = null;
    go("HOME");
  });
}

function calcDamage(attackerStats, atkType, defenderStats, defType, move, level) {
  const stab = atkType === move.type ? 1.2 : 1;
  const eff = getTypeEffectiveness(move.type, defType);
  const crit = Math.random() < (0.09 + (move.critBonus || 0)) ? 1.4 : 1;
  const variance = 0.9 + Math.random() * 0.2;
  const raw = ((level * 0.48 + 3.2) * (move.power / 22) * (attackerStats.atk / Math.max(8, defenderStats.def))) + 3;
  return { dmg: Math.max(3, Math.round(raw * stab * eff * crit * variance)), eff, crit: crit > 1 };
}

function flashHit(id) {
  const el = $(id);
  if (!el) return;
  el.classList.remove("hurt");
  void el.offsetWidth;
  el.classList.add("hurt");
}

function performPlayerMove(moveId) {
  const b = battleCtx;
  const p = state.pet;
  if (!b || b.busy || b.over) return;
  b.busy = true;
  const move = MOVES[moveId];
  const pSp = SPECIES[p.speciesId];
  const eSp = SPECIES[b.enemySpecies];

  if (Math.random() > move.acc) {
    b.log = `${p.nickname} falló ${move.name}…`;
    audio.play("cancel");
    renderBattle();
    setTimeout(() => enemyTurn(), 700);
    return;
  }

  const { dmg, eff, crit } = calcDamage(b.pStats, pSp.type, b.eStats, eSp.type, move, p.level);
  b.enemyHp = Math.max(0, b.enemyHp - dmg);
  let extra = "";
  if (eff > 1.2) extra += " ¡Súper eficaz!";
  else if (eff < 0.85) extra += " Poco eficaz.";
  if (crit) extra += " ¡Crítico!";
  if (move.healPct) {
    const healed = Math.max(4, Math.round(dmg * move.healPct));
    p.hp = Math.min(b.playerMaxHp, p.hp + healed);
    extra += ` +${healed} HP.`;
  }

  b.log = `${p.nickname} usó ${move.name} (-${dmg}).${extra}`;
  audio.play(eff > 1.2 ? "super" : "hit");
  renderBattle();
  flashHit("#enemySprite");

  if (b.enemyHp <= 0) {
    b.over = true;
    state.wins += 1;
    state.totalBattles += 1;
    state.coins += b.rewardCoins;
    p.eng = clamp(p.eng - 10);
    p.joy = clamp(p.joy + 12);
    let winMsg = `¡Victoria! +${b.rewardCoins}🪙 · +${b.rewardXp} XP.`;
    if (b.kind === "gym" && b.gymId && !state.badges.includes(b.gymId)) {
      state.badges.push(b.gymId);
      winMsg = `¡Ganaste la ${b.badge}! +${b.rewardCoins}🪙`;
    }
    b.log = winMsg;
    audio.play("victory");
    spawnParticles(["🏆", "✨", "🎉"], 7);
    grantXp(b.rewardXp);
    saveState();
    renderBattle();
    return;
  }

  setTimeout(() => enemyTurn(), 800);
}

function enemyTurn() {
  const b = battleCtx;
  const p = state.pet;
  if (!b || b.over) return;
  const eSp = SPECIES[b.enemySpecies];
  const pSp = SPECIES[p.speciesId];
  const moveId = eSp.moves[randInt(0, eSp.moves.length - 1)];
  const move = MOVES[moveId];

  const { dmg, eff } = calcDamage(b.eStats, eSp.type, b.pStats, pSp.type, move, b.enemyLv);
  p.hp = Math.max(0, p.hp - dmg);
  b.log = `${b.enemyName} usó ${move.name} (-${dmg}).${eff > 1.2 ? " ¡Súper eficaz!" : ""}`;
  audio.play("hit");
  renderBattle();
  flashHit("#playerSprite");

  if (p.hp <= 0) {
    b.over = true;
    state.totalBattles += 1;
    p.hp = Math.max(1, Math.round(b.playerMaxHp * 0.25));
    p.joy = clamp(p.joy - 8);
    b.log = `${p.nickname} quedó debilitado. Vuelve a casa para curarlo.`;
    audio.play("defeat");
    saveState();
    renderBattle();
    return;
  }

  setTimeout(() => {
    if (!battleCtx) return;
    battleCtx.busy = false;
    renderBattle();
  }, 450);
}

// =========================================================================
// EXPEDITIONS, DEX, SHOP, TRADE, SETTINGS, EVOLVE
// =========================================================================
function renderExpedition() {
  const exp = state.expedition;
  const now = Date.now();
  const active = exp && now < exp.endsAt;
  const ready = exp && !exp.claimed && now >= exp.endsAt;

  elRoot.innerHTML = `
    <div class="sub-screen">
      <div class="sub-head">
        <h2 class="px-title">EXPEDICIÓN</h2>
        <small style="font-size:10px; opacity:0.8;">Envía a explorar y gana botín</small>
      </div>
      <div class="sub-body">
        ${ready ? `
          <div class="list-item cleared" style="flex-direction:column; align-items:center; text-align:center; padding:14px;">
            <strong style="font-size:13px;">🎁 ¡Expedición completada!</strong>
            <small>Tu compañero regresó con tesoros.</small>
            <button class="round-btn primary" id="claimNow" type="button" style="margin-top:6px;">Reclamar botín</button>
          </div>
        ` : active ? `
          <div class="list-item" style="flex-direction:column; align-items:center; text-align:center; padding:14px;">
            <strong style="font-size:13px;">🧭 Explorando…</strong>
            <small>Regresa en ${Math.ceil((exp.endsAt - now) / 1000)} segundos</small>
          </div>
        ` : EXPEDITIONS.map((e) => `
          <button class="list-item" data-exp="${e.id}" type="button">
            <div class="list-item-main">
              <span style="font-size:20px;">${e.emoji}</span>
              <div>
                <strong>${e.name}</strong>
                <small>${e.durationSec}s · -${e.energyCost} ENE · ${e.coins[0]}-${e.coins[1]}🪙</small>
              </div>
            </div>
            <span class="lv-pill">Ir</span>
          </button>
        `).join("")}
      </div>
      <button class="round-btn" id="backHome" type="button">← Volver</button>
    </div>
  `;

  const claim = $("#claimNow");
  if (claim) claim.addEventListener("click", claimExpedition);

  elRoot.querySelectorAll("[data-exp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const e = EXPEDITIONS.find((x) => x.id === btn.dataset.exp);
      if (!e) return;
      if (state.pet.eng < e.energyCost) return showToast("Falta energía para salir");
      state.pet.eng = clamp(state.pet.eng - e.energyCost);
      state.expedition = {
        id: e.id,
        startedAt: Date.now(),
        endsAt: Date.now() + e.durationSec * 1000,
        claimed: false
      };
      audio.play("confirm");
      showToast(`Salió hacia ${e.name}`);
      saveState();
      go("HOME");
    });
  });

  $("#backHome").addEventListener("click", () => {
    audio.play("cancel");
    go("HOME");
  });
}

function claimExpedition() {
  const exp = state.expedition;
  if (!exp || exp.claimed) return;
  const def = EXPEDITIONS.find((x) => x.id === exp.id) || EXPEDITIONS[0];
  const coins = randInt(def.coins[0], def.coins[1]);
  state.coins += coins;
  state.inventory[def.lootItem] = (state.inventory[def.lootItem] || 0) + 1;
  state.expedition = null;
  audio.play("expeditionDone");
  spawnParticles(["🎁", "🪙", "✨"], 6);
  showToast(`+${coins}🪙 · +1 ${ITEMS[def.lootItem].name}`);
  grantXp(def.xp);
  if (checkEvolutionAfterScreen()) return;
  saveState();
  go("HOME");
}

function renderDex() {
  const ids = Object.keys(SPECIES);
  const seenCount = Object.keys(state.dex).length;
  elRoot.innerHTML = `
    <div class="sub-screen">
      <div class="sub-head">
        <h2 class="px-title">POKÉDEX</h2>
        <small style="font-size:10px; opacity:0.8;">${seenCount}/${ids.length} descubiertas</small>
      </div>
      <div class="sub-body">
        <div class="dex-grid">
          ${ids.map((id) => {
            const sp = SPECIES[id];
            const entry = state.dex[id];
            const unlocked = Boolean(entry?.seen);
            return `
              <div class="dex-card ${unlocked ? "" : "locked"}">
                <canvas id="dex_${id}" width="64" height="64"></canvas>
                <span>${unlocked ? `${sp.name}${entry.shiny ? "✨" : ""}` : `#${sp.dexNo}`}</span>
              </div>
            `;
          }).join("")}
        </div>
      </div>
      <button class="round-btn" id="backHome" type="button">← Volver</button>
    </div>
  `;

  ids.forEach((id) => {
    const entry = state.dex[id];
    drawSpriteToCanvas($(`#dex_${id}`), id, { frame: 0, isShiny: Boolean(entry?.shiny) });
  });

  $("#backHome").addEventListener("click", () => {
    audio.play("cancel");
    go("HOME");
  });
}

function renderMore() {
  const customCount = getCustomSpriteCount();
  elRoot.innerHTML = `
    <div class="sub-screen">
      <div class="sub-head">
        <h2 class="px-title">MENÚ</h2>
        <small style="font-size:10px; opacity:0.8;">Extras y ajustes</small>
      </div>
      <div class="sub-body">
        <button class="list-item" id="mSprites" type="button">
          <div class="list-item-main"><span style="font-size:20px;">🖼️</span><div><strong>Sprites propios</strong><small>${customCount > 0 ? `${customCount} cargados en tu dispositivo` : "Usa tus PNG/GIF locales sin subir nada"}</small></div></div><span>›</span>
        </button>
        <button class="list-item" id="mShop" type="button">
          <div class="list-item-main"><span style="font-size:20px;">🛒</span><div><strong>Tienda</strong><small>Bayas, pociones, Amuleto Shiny</small></div></div><span>›</span>
        </button>
        <button class="list-item" id="mTrade" type="button">
          <div class="list-item-main"><span style="font-size:20px;">📡</span><div><strong>Intercambio / Código</strong><small>Comparte tu criatura o reta a un amigo</small></div></div><span>›</span>
        </button>
        <button class="list-item" id="mSettings" type="button">
          <div class="list-item-main"><span style="font-size:20px;">⚙️</span><div><strong>Ajustes</strong><small>Sonido, noche, apodo, reset</small></div></div><span>›</span>
        </button>
      </div>
      <button class="round-btn" id="backHome" type="button">← Volver</button>
    </div>
  `;

  $("#mSprites").addEventListener("click", () => { audio.play("tap"); go("CUSTOM_SPRITES"); });
  $("#mShop").addEventListener("click", () => { audio.play("tap"); go("SHOP"); });
  $("#mTrade").addEventListener("click", () => { audio.play("tap"); go("TRADE"); });
  $("#mSettings").addEventListener("click", () => { audio.play("tap"); go("SETTINGS"); });
  $("#backHome").addEventListener("click", () => { audio.play("cancel"); go("HOME"); });
}

function renderShop() {
  elRoot.innerHTML = `
    <div class="sub-screen">
      <div class="sub-head">
        <h2 class="px-title">TIENDA</h2>
        <small style="font-size:10px; opacity:0.8;">🪙 ${state.coins} monedas</small>
      </div>
      <div class="sub-body">
        ${Object.values(ITEMS).map((it) => {
          const owned = state.inventory[it.id] || 0;
          const soldOut = it.oneTime && owned > 0;
          return `
            <button class="list-item" data-buy="${it.id}" type="button" ${soldOut || state.coins < it.price ? "disabled" : ""}>
              <div class="list-item-main">
                <span style="font-size:20px;">${it.emoji}</span>
                <div>
                  <strong>${it.name} ${owned > 0 ? `(×${owned})` : ""}</strong>
                  <small>${it.desc}</small>
                </div>
              </div>
              <span class="lv-pill">${soldOut ? "Listo" : `${it.price}🪙`}</span>
            </button>
          `;
        }).join("")}
      </div>
      <button class="round-btn" id="backMore" type="button">← Volver</button>
    </div>
  `;

  elRoot.querySelectorAll("[data-buy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const it = ITEMS[btn.dataset.buy];
      if (!it || state.coins < it.price) return;
      state.coins -= it.price;
      state.inventory[it.id] = (state.inventory[it.id] || 0) + 1;
      audio.play("coin");
      showToast(`Compraste ${it.name}`);
      saveState();
      render();
    });
  });

  $("#backMore").addEventListener("click", () => { audio.play("cancel"); go("MORE"); });
}

function encodeTradeCode(pet) {
  const payload = {
    s: pet.speciesId,
    n: pet.nickname,
    l: pet.level,
    h: pet.isShiny ? 1 : 0
  };
  return "TPK1:" + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}

function decodeTradeCode(code) {
  const trimmed = String(code || "").trim();
  if (!trimmed.startsWith("TPK1:")) throw new Error("Formato inválido");
  const raw = decodeURIComponent(escape(atob(trimmed.slice(5))));
  const obj = JSON.parse(raw);
  if (!SPECIES[obj.s]) throw new Error("Especie desconocida");
  return {
    speciesId: obj.s,
    nickname: String(obj.n || SPECIES[obj.s].name).slice(0, 14),
    level: clamp(Number(obj.l) || 1, 1, 50),
    isShiny: Boolean(obj.h)
  };
}

function renderTrade() {
  const code = state.pet ? encodeTradeCode(state.pet) : "";
  elRoot.innerHTML = `
    <div class="sub-screen">
      <div class="sub-head">
        <h2 class="px-title">INTERCAMBIO</h2>
        <small style="font-size:9.5px; opacity:0.8;">Simula radio placa-a-placa</small>
      </div>
      <div class="sub-body" style="gap:6px;">
        <div style="font-size:9.5px; opacity:0.85; text-align:left;">Tu código de criatura:</div>
        <textarea class="trade-box" id="myCode" readonly>${escapeHtml(code)}</textarea>
        <button class="round-btn" id="btnCopyCode" type="button">📋 Copiar mi código</button>
        <div style="font-size:9.5px; opacity:0.85; text-align:left; margin-top:4px;">Pega el código de un amigo:</div>
        <textarea class="trade-box" id="friendCode" placeholder="TPK1:..."></textarea>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
          <button class="round-btn fire" id="btnChallengeCode" type="button">⚔️ Retar</button>
          <button class="round-btn primary" id="btnSwapCode" type="button">🔁 Cambiar</button>
        </div>
      </div>
      <button class="round-btn" id="backMore" type="button">← Volver</button>
    </div>
  `;

  $("#btnCopyCode").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code);
      audio.play("confirm");
      showToast("Código copiado");
    } catch {
      $("#myCode").select();
      showToast("Selecciona y copia el texto");
    }
  });

  $("#btnChallengeCode").addEventListener("click", () => {
    try {
      const f = decodeTradeCode($("#friendCode").value);
      startBattle({
        kind: "friend",
        enemySpecies: f.speciesId,
        enemyName: f.nickname,
        enemyLv: f.level,
        isShiny: f.isShiny,
        biome: "arena",
        rewardCoins: 45 + f.level * 5,
        rewardXp: 40 + f.level * 5,
        intro: `¡Duelo contra el código de ${f.nickname}!`
      });
    } catch {
      audio.play("error");
      showToast("Código TPK1 inválido");
    }
  });

  $("#btnSwapCode").addEventListener("click", () => {
    try {
      const f = decodeTradeCode($("#friendCode").value);
      const st = computeStats(f.speciesId, f.level, f.isShiny);
      state.pet = {
        ...state.pet,
        speciesId: f.speciesId,
        nickname: f.nickname,
        level: f.level,
        isShiny: f.isShiny,
        hp: st.maxHp,
        xp: 0
      };
      markDex(f.speciesId, f.isShiny);
      audio.play("evolve");
      spawnParticles(["🔁", "✨"], 6);
      showToast(`¡Recibiste a ${f.nickname}!`);
      saveState();
      go("HOME");
    } catch {
      audio.play("error");
      showToast("Código TPK1 inválido");
    }
  });

  $("#backMore").addEventListener("click", () => { audio.play("cancel"); go("MORE"); });
}

function renderSettings() {
  const petName = state.pet?.nickname || "";
  elRoot.innerHTML = `
    <div class="sub-screen">
      <div class="sub-head">
        <h2 class="px-title">AJUSTES</h2>
      </div>
      <div class="sub-body">
        ${state.pet ? `
          <div class="list-item" style="flex-direction:column; align-items:stretch; gap:5px;">
            <strong style="font-size:10.5px;">Apodo de tu criatura</strong>
            <div style="display:flex; gap:5px;">
              <input id="nickInput" class="name-input" maxlength="14" value="${escapeHtml(petName)}" placeholder="Nombre o apodo" />
              <button class="tiny-pill active" id="saveNick" type="button">Guardar</button>
            </div>
          </div>
        ` : ""}
        <button class="list-item" id="setSprites" type="button">
          <div class="list-item-main"><span>🖼️</span><div><strong>Sprites propios</strong><small>Carga PNG/GIF solo en tu navegador</small></div></div>
          <span>›</span>
        </button>
        <button class="list-item" id="setSound" type="button">
          <div class="list-item-main"><span>${state.muted ? "🔇" : "🔊"}</span><div><strong>Sonido chiptune</strong><small>${state.muted ? "Silenciado" : "Activo"}</small></div></div>
          <span class="lv-pill">${state.muted ? "OFF" : "ON"}</span>
        </button>
        <button class="list-item" id="setNight" type="button">
          <div class="list-item-main"><span>${state.forceNight ? "🌙" : "☀️"}</span><div><strong>Forzar cielo nocturno</strong><small>Prueba cómo luce la AMOLED de noche</small></div></div>
          <span class="lv-pill">${state.forceNight ? "ON" : "AUTO"}</span>
        </button>
        <button class="list-item" id="setNewEgg" type="button">
          <div class="list-item-main"><span>🥚</span><div><strong>Nuevo huevo</strong><small>Conserva Dex, monedas y medallas</small></div></div>
          <span>›</span>
        </button>
        <button class="list-item" id="setReset" type="button" style="border-color:rgba(255,93,93,0.4);">
          <div class="list-item-main"><span>🗑️</span><div><strong>Reiniciar todo</strong><small>Borra la partida guardada</small></div></div>
          <span>›</span>
        </button>
      </div>
      <button class="round-btn" id="backMore" type="button">← Volver</button>
    </div>
  `;

  const saveNick = $("#saveNick");
  if (saveNick) {
    saveNick.addEventListener("click", () => {
      const val = ($("#nickInput").value || "").trim().slice(0, 14);
      if (val && state.pet) {
        state.pet.nickname = val;
        audio.play("confirm");
        showToast(`Renombrado a ${val}`);
        saveState();
      }
    });
  }
  $("#setSprites").addEventListener("click", () => { audio.play("tap"); go("CUSTOM_SPRITES"); });
  $("#setSound").addEventListener("click", () => {
    state.muted = !state.muted;
    audio.setMuted(state.muted);
    if (!state.muted) audio.play("confirm");
    saveState();
    render();
  });
  $("#setNight").addEventListener("click", () => {
    state.forceNight = !state.forceNight;
    audio.play("tap");
    saveState();
    render();
  });
  $("#setNewEgg").addEventListener("click", () => {
    audio.play("confirm");
    state.pet = null;
    state.expedition = null;
    go("STARTER_SELECT");
  });
  $("#setReset").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
    audio.setMuted(false);
    audio.play("cancel");
    render();
  });
  $("#backMore").addEventListener("click", () => { audio.play("cancel"); go("MORE"); });
}

function renderCustomSprites() {
  const ids = Object.keys(SPECIES);
  const count = getCustomSpriteCount();
  elRoot.innerHTML = `
    <div class="sub-screen">
      <div class="sub-head">
        <h2 class="px-title">SPRITES</h2>
        <span class="privacy-chip">🔒 Solo en tu dispositivo (${count})</span>
      </div>
      <div class="sub-body" style="gap:6px;">
        <div class="list-item" style="flex-direction:column; align-items:stretch; gap:5px;">
          <small style="font-size:9px; color:rgba(255,255,255,0.88); line-height:1.3;">
            Elige <strong>PNG / GIF / WebP</strong> locales. No se suben a GitHub ni a ningún servidor.
            Para carga múltiple, nómbralos <code>001.png</code>..<code>014.png</code> (o <code>001_shiny.gif</code>).
          </small>
          <div style="display:flex; gap:6px;">
            <label class="round-btn primary" style="flex:1; text-align:center; cursor:pointer; font-size:10px; padding:6px 8px;">
              📂 Cargar varios
              <input id="bulkSpriteInput" type="file" accept="image/png,image/gif,image/webp,image/jpeg" multiple hidden />
            </label>
            ${count > 0 ? `<button class="tiny-pill danger" id="clearAllSprites" type="button">Limpiar</button>` : ""}
          </div>
        </div>

        ${ids.map((id) => {
          const sp = SPECIES[id];
          const hasN = hasCustomSprite(id, false);
          const hasS = hasCustomSprite(id, true);
          return `
            <div class="sprite-row">
              <div class="sprite-row-left">
                <canvas id="cs_${id}" width="64" height="64"></canvas>
                <div style="min-width:0;">
                  <strong style="font-size:10px; display:block;">#${sp.dexNo} ${sp.name}</strong>
                  <small style="font-size:8px; color:rgba(255,255,255,0.68);">${TYPE_META[sp.type].emoji} ${sp.stage ? `F${sp.stage}` : ""}</small>
                </div>
              </div>
              <div class="sprite-row-actions">
                <label class="tiny-pill ${hasN ? "active" : ""}" title="Subir sprite normal">
                  ${hasN ? "✓" : "+"} N
                  <input type="file" data-sp-file="${id}" data-shiny="0" accept="image/png,image/gif,image/webp,image/jpeg" hidden />
                </label>
                <label class="tiny-pill ${hasS ? "active" : ""}" title="Subir sprite Shiny">
                  ${hasS ? "✓" : "+"} ✨
                  <input type="file" data-sp-file="${id}" data-shiny="1" accept="image/png,image/gif,image/webp,image/jpeg" hidden />
                </label>
                ${(hasN || hasS) ? `<button class="tiny-pill danger" data-sp-del="${id}" type="button" title="Restaurar">↺</button>` : ""}
              </div>
            </div>
          `;
        }).join("")}
      </div>
      <button class="round-btn" id="backMore" type="button">← Volver</button>
    </div>
  `;

  ids.forEach((id) => {
    const c = $(`#cs_${id}`);
    if (c) drawSpriteToCanvas(c, id, { frame: 0, isShiny: false });
  });

  $("#bulkSpriteInput").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    let loaded = 0;
    for (const file of files) {
      const m = matchSpeciesFromFilename(file.name, SPECIES);
      if (m) {
        try {
          await saveCustomSprite(m.speciesId, m.isShiny, file);
          loaded += 1;
        } catch {
          // skip unreadable
        }
      }
    }
    if (loaded > 0) {
      audio.play("confirm");
      showToast(`${loaded} sprites cargados`);
    } else {
      audio.play("error");
      showToast("Usa nombres 001.png..014.png");
    }
    render();
  });

  elRoot.querySelectorAll("[data-sp-file]").forEach((input) => {
    input.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const speciesId = input.dataset.spFile;
      const isShiny = input.dataset.shiny === "1";
      try {
        await saveCustomSprite(speciesId, isShiny, file);
        audio.play("confirm");
        showToast(`Sprite de ${SPECIES[speciesId].name} listo`);
        render();
      } catch (err) {
        audio.play("error");
        showToast(err.message || "Error al cargar imagen");
      }
    });
  });

  elRoot.querySelectorAll("[data-sp-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.spDel;
      await deleteCustomSprite(id, false);
      await deleteCustomSprite(id, true);
      audio.play("cancel");
      showToast(`${SPECIES[id].name} restaurado`);
      render();
    });
  });

  const clearBtn = $("#clearAllSprites");
  if (clearBtn) {
    clearBtn.addEventListener("click", async () => {
      await clearAllCustomSprites();
      audio.play("cancel");
      showToast("Sprites locales borrados");
      render();
    });
  }

  $("#backMore").addEventListener("click", () => { audio.play("cancel"); go("MORE"); });
}

function renderEvolve() {
  const ev = pendingEvolution;
  if (!ev || !state.pet) return go("HOME");
  const fromSp = SPECIES[ev.from];
  const toSp = SPECIES[ev.to];

  elRoot.innerHTML = `
    <div class="sub-screen" style="justify-content:center; gap:12px;">
      <div class="sub-head">
        <h2 class="px-title">¡EVOLUCIÓN!</h2>
        <small style="font-size:11px;">${fromSp.name} → <strong>${toSp.name}</strong></small>
      </div>
      <div class="sprite-stage">
        <canvas id="evCanvas" class="pet-canvas hop" width="160" height="160"></canvas>
      </div>
      <button class="round-btn primary" id="btnFinishEv" type="button">¡Genial!</button>
    </div>
  `;

  audio.play("evolve");
  spawnParticles(["✨", "🌟", "💫"], 9);
  drawSpriteToCanvas($("#evCanvas"), ev.to, { frame: 0, isShiny: state.pet.isShiny, scale: 10 });

  $("#btnFinishEv").addEventListener("click", () => {
    state.pet.speciesId = ev.to;
    state.pet.nickname = toSp.name;
    const st = computeStats(ev.to, state.pet.level, state.pet.isShiny);
    state.pet.hp = st.maxHp;
    markDex(ev.to, state.pet.isShiny);
    pendingEvolution = null;
    audio.play("confirm");
    saveState();
    go("HOME");
  });
}

// =========================================================================
// GLOBAL CONTROLS & LOOPS
// =========================================================================
$("#btnAudio").addEventListener("click", () => {
  audio.unlock();
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  if (!state.muted) audio.play("tap");
  saveState();
  updateCompanionPanel();
});

$("#btnFocus").addEventListener("click", () => {
  audio.unlock();
  audio.play("tap");
  document.body.classList.toggle("focus-mode");
});

$("#btnPwr").addEventListener("click", () => {
  audio.unlock();
  state.screenOff = !state.screenOff;
  audio.play(state.screenOff ? "sleep" : "boot");
  updateSleepOverlay();
  saveState();
});

elSleep.addEventListener("click", () => {
  audio.unlock();
  state.screenOff = false;
  audio.play("boot");
  updateSleepOverlay();
  saveState();
});

$("#btnHelp").addEventListener("click", () => { $("#helpModal").hidden = false; });
$("#closeHelp").addEventListener("click", () => { $("#helpModal").hidden = true; });
$("#closeHelpBtn").addEventListener("click", () => { $("#helpModal").hidden = true; });
$("#helpModal").addEventListener("click", (e) => {
  if (e.target.id === "helpModal") $("#helpModal").hidden = true;
});

// Quick simulator controls
$("#quickSkipHour").addEventListener("click", () => {
  if (!state.pet) return showToast("Primero eclosiona un huevo");
  applyTimeDelta(2 * 3600);
  if (state.expedition) state.expedition.endsAt = Date.now() - 1000;
  audio.play("tap");
  showToast("⏩ Avanzaste 2 horas");
  saveState();
  render();
});

$("#quickGainXp").addEventListener("click", () => {
  if (!state.pet) return showToast("Primero eclosiona un huevo");
  grantXp(60);
  if (checkEvolutionAfterScreen()) return;
  render();
});

$("#quickCoins").addEventListener("click", () => {
  state.coins += 100;
  audio.play("coin");
  showToast("+100 monedas");
  saveState();
  render();
});

$("#quickHeal").addEventListener("click", () => {
  if (!state.pet) return showToast("Primero eclosiona un huevo");
  const st = computeStats(state.pet.speciesId, state.pet.level, state.pet.isShiny);
  state.pet.hp = st.maxHp;
  state.pet.hun = 100;
  state.pet.joy = 100;
  state.pet.eng = 100;
  state.pet.hyg = 100;
  state.pet.poopCount = 0;
  audio.play("heal");
  spawnParticles(["💚", "✨"], 5);
  showToast("¡Todo al 100%!");
  saveState();
  render();
});

// Startup offline catch-up, animated biome scenery & private IndexedDB sprites
audio.setMuted(state.muted);
initBiomeCanvas($("#biomeCanvas"));
const nowInit = Date.now();
const offlineSec = Math.max(0, (nowInit - (state.lastTick || nowInit)) / 1000);
if (offlineSec > 5 && state.pet) {
  applyTimeDelta(Math.min(offlineSec, 86400));
}
state.lastTick = nowInit;
render();
initCustomSprites().then(() => {
  if (getCustomSpriteCount() > 0) render();
});

// Periodic live tick & sprite animation (with natural blinking)
tickTimer = setInterval(() => {
  tickCount += 1;
  animFrame = (animFrame + 1) % 2;
  const now = Date.now();
  const dt = Math.max(0, (now - state.lastTick) / 1000);
  state.lastTick = now;

  if (state.pet) {
    applyTimeDelta(dt);
    const c = $("#petCanvas");
    if (c && state.screen === "HOME") {
      drawSpriteToCanvas(c, state.pet.speciesId, {
        frame: animFrame,
        isShiny: state.pet.isShiny,
        mood: currentPetMood(),
        blink: !state.pet.sleeping && !petMoodOverride && tickCount % 5 === 4
      });
    }
    const eC = $("#enemySprite");
    const pC = $("#playerSprite");
    if (eC && pC && state.screen === "BATTLE" && battleCtx) {
      drawSpriteToCanvas(eC, battleCtx.enemySpecies, {
        frame: animFrame,
        isShiny: battleCtx.isShiny,
        flip: true,
        mood: battleCtx.enemyHp <= battleCtx.enemyMaxHp * 0.25 ? "hurt" : "idle"
      });
      drawSpriteToCanvas(pC, state.pet.speciesId, {
        frame: animFrame,
        isShiny: state.pet.isShiny,
        mood: state.pet.hp <= battleCtx.playerMaxHp * 0.25 ? "hurt" : "idle"
      });
    }
    updateRingHud();
    if (state.screen === "EXPEDITION" || (state.screen === "HOME" && state.expedition)) {
      render();
    }
    saveState();
  } else if (state.screen === "STARTER_SELECT") {
    STARTER_IDS.forEach((id) => {
      const sc = $(`#st_${id}`);
      if (sc) drawSpriteToCanvas(sc, id, { frame: animFrame, mood: "happy" });
    });
  }
  updateSleepOverlay();
}, 750);

// Register offline Service Worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

// Unlock Web Audio on very first pointer gesture anywhere
window.addEventListener("pointerdown", () => audio.unlock(), { once: true });
