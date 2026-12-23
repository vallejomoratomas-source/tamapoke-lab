// Private, browser-local sprite pack storage using IndexedDB.
// Images never leave the user's device and are never uploaded anywhere.

const DB_NAME = "tamapoke_lab_sprites_v1";
const STORE_NAME = "sprites";

let dbPromise = null;
const memoryCache = new Map(); // key -> dataUrl
const imageCache = new Map(); // dataUrl -> HTMLImageElement

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) {
      resolve(null);
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

export function spriteKey(speciesId, isShiny = false) {
  return `${speciesId}_${isShiny ? "shiny" : "normal"}`;
}

export async function initCustomSprites() {
  try {
    const db = await openDb();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        memoryCache.clear();
        for (const row of req.result || []) {
          if (row?.key && row?.dataUrl) {
            memoryCache.set(row.key, row.dataUrl);
          }
        }
        resolve();
      };
      req.onerror = () => resolve();
    });
  } catch {
    // Graceful fallback if private browsing blocks IndexedDB
  }
}

export function getCustomSpriteUrl(speciesId, isShiny = false) {
  const exact = memoryCache.get(spriteKey(speciesId, isShiny));
  if (exact) return exact;
  if (isShiny) {
    return memoryCache.get(spriteKey(speciesId, false)) || null;
  }
  return null;
}

export function hasCustomSprite(speciesId, isShiny = false) {
  return memoryCache.has(spriteKey(speciesId, isShiny));
}

export function getCustomSpriteCount() {
  return memoryCache.size;
}

export function getCachedImage(dataUrl, onLoad) {
  let img = imageCache.get(dataUrl);
  if (img) {
    if (img.complete && img.naturalWidth > 0) return img;
    if (onLoad) img.addEventListener("load", onLoad, { once: true });
    return null;
  }
  img = new Image();
  if (onLoad) img.addEventListener("load", onLoad, { once: true });
  img.src = dataUrl;
  imageCache.set(dataUrl, img);
  return null;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error || new Error("No se pudo leer el archivo"));
    reader.readAsDataURL(file);
  });
}

export async function saveCustomSprite(speciesId, isShiny, file) {
  if (!file || !/^image\/(png|gif|webp|jpeg|jpg)$/i.test(file.type)) {
    throw new Error("Usa archivos PNG, GIF, WebP o JPG.");
  }
  const dataUrl = await readFileAsDataUrl(file);
  const key = spriteKey(speciesId, isShiny);
  memoryCache.set(key, dataUrl);
  imageCache.delete(dataUrl);

  const db = await openDb();
  if (db) {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put({ key, dataUrl, updatedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
  return dataUrl;
}

export async function deleteCustomSprite(speciesId, isShiny = false) {
  const key = spriteKey(speciesId, isShiny);
  memoryCache.delete(key);
  const db = await openDb();
  if (db) {
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }
}

export async function clearAllCustomSprites() {
  memoryCache.clear();
  imageCache.clear();
  const db = await openDb();
  if (db) {
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }
}

// Auto-map common filenames like "001.png", "004_shiny.gif", "brasita.png", "bulbasaur.png"
export function matchSpeciesFromFilename(filename, speciesMap) {
  const clean = String(filename || "").toLowerCase().replace(/\.[^.]+$/, "");
  const isShiny = /(shiny|variocolor|_s\b|-s\b)/.test(clean);

  // Match explicit dex number 001..014 or 1..14
  const numMatch = clean.match(/(?:^|[^0-9])0*([1-9]|1[0-4])(?:[^0-9]|$)/);
  if (numMatch) {
    const dex = String(numMatch[1]).padStart(3, "0");
    for (const sp of Object.values(speciesMap)) {
      if (sp.dexNo === dex) return { speciesId: sp.id, isShiny };
    }
  }

  // Match by internal species id or display name
  for (const sp of Object.values(speciesMap)) {
    const n = sp.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const c = clean.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (c.includes(sp.id) || c.includes(n)) {
      return { speciesId: sp.id, isShiny };
    }
  }
  return null;
}
