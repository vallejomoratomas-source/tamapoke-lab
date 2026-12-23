// Original elemental monster data, type chart, moves, gyms, expeditions, and shop items.
// Designed to recreate the full TamaPoke + Precious Edition gameplay loop on an iPhone PWA.

export const TYPE_META = {
  fuego: { label: "Fuego", color: "#ff6b3d", bg: "#4d1d12", emoji: "🔥" },
  planta: { label: "Planta", color: "#4ed97c", bg: "#123f24", emoji: "🌿" },
  agua: { label: "Agua", color: "#3eb8ff", bg: "#10324d", emoji: "💧" },
  electrico: { label: "Eléctrico", color: "#ffd84d", bg: "#45380d", emoji: "⚡" },
  roca: { label: "Roca", color: "#d6b08c", bg: "#3b2c1d", emoji: "🪨" },
  normal: { label: "Normal", color: "#d8dee9", bg: "#2e3440", emoji: "✨" }
};

export const TYPE_CHART = {
  fuego: { planta: 1.6, agua: 0.65, roca: 0.7, fuego: 0.75 },
  planta: { agua: 1.6, roca: 1.5, fuego: 0.65, planta: 0.75 },
  agua: { fuego: 1.6, roca: 1.5, planta: 0.65, electrico: 0.8, agua: 0.75 },
  electrico: { agua: 1.6, electrico: 0.7, planta: 0.75, roca: 0.75 },
  roca: { fuego: 1.5, electrico: 1.4, planta: 0.7, agua: 0.75 },
  normal: { roca: 0.75 }
};

export const MOVES = {
  placaje: { id: "placaje", name: "Placaje", type: "normal", power: 36, acc: 0.96, desc: "Carga directa y rápida" },
  zarpazo: { id: "zarpazo", name: "Zarpazo", type: "normal", power: 44, acc: 0.95, desc: "Ataque afilado" },
  brillo: { id: "brillo", name: "Destello", type: "normal", power: 52, acc: 0.92, desc: "Golpe de energía pura" },

  ascuas: { id: "ascuas", name: "Ascuas", type: "fuego", power: 42, acc: 0.95, desc: "Lanza chispas ardientes" },
  llamaclaw: { id: "llamaclaw", name: "Garra Ígnea", type: "fuego", power: 58, acc: 0.92, desc: "Corte envuelto en fuego" },
  lanzallamas: { id: "lanzallamas", name: "Llamarada", type: "fuego", power: 78, acc: 0.9, desc: "Torrente solar devastador" },
  sol_nova: { id: "sol_nova", name: "Nova Solar", type: "fuego", power: 92, acc: 0.86, desc: "Explosión estelar" },

  látigo: { id: "látigo", name: "Látigo Vid", type: "planta", power: 42, acc: 0.95, desc: "Golpea con enredaderas" },
  hoja_filo: { id: "hoja_filo", name: "Hoja Filo", type: "planta", power: 58, acc: 0.93, desc: "Hojas cortantes con alto crítico", critBonus: 0.12 },
  tormenta_hoja: { id: "tormenta_hoja", name: "Tormenta", type: "planta", power: 78, acc: 0.9, desc: "Remolino vegetal" },
  raiz_vital: { id: "raiz_vital", name: "Drena Raíz", type: "planta", power: 50, acc: 0.95, healPct: 0.35, desc: "Ataca y recupera HP" },

  chorro: { id: "chorro", name: "Chorro", type: "agua", power: 42, acc: 0.96, desc: "Disparo a presión" },
  ola_azul: { id: "ola_azul", name: "Ola Azul", type: "agua", power: 58, acc: 0.92, desc: "Onda marina veloz" },
  hidro_pulso: { id: "hidro_pulso", name: "Hidropulso", type: "agua", power: 78, acc: 0.9, desc: "Chorro abisal de choque" },
  marea_sol: { id: "marea_sol", name: "Marea Alta", type: "agua", power: 90, acc: 0.88, desc: "Furia del océano" },

  chispa: { id: "chispa", name: "Chispa", type: "electrico", power: 44, acc: 0.95, desc: "Descarga ágil" },
  rayo_vivo: { id: "rayo_vivo", name: "Rayo Vivo", type: "electrico", power: 68, acc: 0.92, desc: "Relámpago certero" },
  pedrada: { id: "pedrada", name: "Pedrada", type: "roca", power: 46, acc: 0.92, desc: "Lanza roca dura" },
  avalancha: { id: "avalancha", name: "Avalancha", type: "roca", power: 70, acc: 0.88, desc: "Derrumbe pesado" },
  pulso_estelar: { id: "pulso_estelar", name: "Pulso Éter", type: "electrico", power: 82, acc: 0.9, desc: "Energía cósmica" }
};

export const SPECIES = {
  // Starter 1: Fuego
  brasita: {
    id: "brasita",
    dexNo: "001",
    name: "Brasita",
    type: "fuego",
    stage: 1,
    evolvesTo: "pirodrac",
    evolveLv: 5,
    baseHp: 56,
    baseAtk: 15,
    baseDef: 11,
    baseSpd: 14,
    moves: ["ascuas", "placaje", "zarpazo", "llamaclaw"],
    biome: "volcano",
    desc: "Su cola brilla más cuando está feliz y bien alimentada."
  },
  pirodrac: {
    id: "pirodrac",
    dexNo: "002",
    name: "Pirodrac",
    type: "fuego",
    stage: 2,
    evolvesTo: "solardragon",
    evolveLv: 11,
    baseHp: 82,
    baseAtk: 22,
    baseDef: 16,
    baseSpd: 19,
    moves: ["llamaclaw", "lanzallamas", "zarpazo", "brillo"],
    biome: "volcano",
    desc: "Guarda chispas en su cresta para desatar ataques veloces."
  },
  solardragon: {
    id: "solardragon",
    dexNo: "003",
    name: "Solardragon",
    type: "fuego",
    stage: 3,
    evolvesTo: null,
    evolveLv: null,
    baseHp: 118,
    baseAtk: 31,
    baseDef: 22,
    baseSpd: 25,
    moves: ["lanzallamas", "sol_nova", "llamaclaw", "brillo"],
    biome: "volcano",
    desc: "Su fuego dorado ilumina la noche como un pequeño sol."
  },

  // Starter 2: Planta
  brote: {
    id: "brote",
    dexNo: "004",
    name: "Brote",
    type: "planta",
    stage: 1,
    evolvesTo: "hojavera",
    evolveLv: 5,
    baseHp: 62,
    baseAtk: 13,
    baseDef: 14,
    baseSpd: 12,
    moves: ["látigo", "placaje", "raiz_vital", "hoja_filo"],
    biome: "meadow",
    desc: "Ama tomar el sol de la mañana y absorber rocío fresco."
  },
  hojavera: {
    id: "hojavera",
    dexNo: "005",
    name: "Hojavera",
    type: "planta",
    stage: 2,
    evolvesTo: "silvanox",
    evolveLv: 11,
    baseHp: 90,
    baseAtk: 19,
    baseDef: 21,
    baseSpd: 16,
    moves: ["hoja_filo", "raiz_vital", "tormenta_hoja", "zarpazo"],
    biome: "meadow",
    desc: "Su melena de hojas libera un aroma relajante al combatir."
  },
  silvanox: {
    id: "silvanox",
    dexNo: "006",
    name: "Silvanox",
    type: "planta",
    stage: 3,
    evolvesTo: null,
    evolveLv: null,
    baseHp: 126,
    baseAtk: 27,
    baseDef: 28,
    baseSpd: 21,
    moves: ["tormenta_hoja", "raiz_vital", "hoja_filo", "brillo"],
    biome: "meadow",
    desc: "Guardián sereno del bosque capaz de regenerarse en combate."
  },

  // Starter 3: Agua
  gotita: {
    id: "gotita",
    dexNo: "007",
    name: "Gotita",
    type: "agua",
    stage: 1,
    evolvesTo: "olaflin",
    evolveLv: 5,
    baseHp: 59,
    baseAtk: 14,
    baseDef: 13,
    baseSpd: 13,
    moves: ["chorro", "placaje", "zarpazo", "ola_azul"],
    biome: "lagoon",
    desc: "Salta formando burbujas brillantes cuando la acaricias."
  },
  olaflin: {
    id: "olaflin",
    dexNo: "008",
    name: "Olaflín",
    type: "agua",
    stage: 2,
    evolvesTo: "mareasol",
    evolveLv: 11,
    baseHp: 86,
    baseAtk: 21,
    baseDef: 19,
    baseSpd: 18,
    moves: ["ola_azul", "hidro_pulso", "zarpazo", "brillo"],
    biome: "lagoon",
    desc: "Surfea corrientes de aire y agua con elegancia natural."
  },
  mareasol: {
    id: "mareasol",
    dexNo: "009",
    name: "Mareasol",
    type: "agua",
    stage: 3,
    evolvesTo: null,
    evolveLv: null,
    baseHp: 122,
    baseAtk: 29,
    baseDef: 25,
    baseSpd: 24,
    moves: ["hidro_pulso", "marea_sol", "ola_azul", "brillo"],
    biome: "lagoon",
    desc: "Domina la marea y brilla como espuma bajo la luna."
  },

  // Rivals & wild creatures
  brisita: {
    id: "brisita",
    dexNo: "010",
    name: "Brisita",
    type: "normal",
    stage: 1,
    baseHp: 54,
    baseAtk: 13,
    baseDef: 11,
    baseSpd: 16,
    moves: ["placaje", "zarpazo", "brillo"],
    biome: "meadow",
    desc: "Pequeño espíritu esponjoso y veloz de las praderas."
  },
  chispin: {
    id: "chispin",
    dexNo: "011",
    name: "Chispín",
    type: "electrico",
    stage: 2,
    baseHp: 72,
    baseAtk: 21,
    baseDef: 14,
    baseSpd: 22,
    moves: ["chispa", "rayo_vivo", "zarpazo"],
    biome: "meadow",
    desc: "Almacena electricidad estática en sus orejas triangulares."
  },
  rocopuff: {
    id: "rocopuff",
    dexNo: "012",
    name: "Rocopuff",
    type: "roca",
    stage: 2,
    baseHp: 92,
    baseAtk: 22,
    baseDef: 25,
    baseSpd: 12,
    moves: ["pedrada", "avalancha", "placaje"],
    biome: "volcano",
    desc: "Duro como obsidiana pero sorpresivamente cariñoso."
  },
  umbrio: {
    id: "umbrio",
    dexNo: "013",
    name: "Umbrío",
    type: "fuego",
    stage: 2,
    baseHp: 96,
    baseAtk: 26,
    baseDef: 20,
    baseSpd: 20,
    moves: ["llamaclaw", "avalancha", "lanzallamas"],
    biome: "volcano",
    desc: "Nacido cerca de cráteres antiguos, ama los duelos intensos."
  },
  aetherion: {
    id: "aetherion",
    dexNo: "014",
    name: "Aetherion",
    type: "electrico",
    stage: 3,
    baseHp: 132,
    baseAtk: 31,
    baseDef: 26,
    baseSpd: 27,
    moves: ["pulso_estelar", "marea_sol", "tormenta_hoja", "sol_nova"],
    biome: "arena",
    desc: "Emblema mítico del Campeón; equilibra todas las energías."
  }
};

export const STARTER_IDS = ["brasita", "brote", "gotita"];

export const WILD_POOL = [
  { speciesId: "brisita", minLv: 1, maxLv: 4 },
  { speciesId: "brote", minLv: 2, maxLv: 5 },
  { speciesId: "gotita", minLv: 2, maxLv: 5 },
  { speciesId: "brasita", minLv: 2, maxLv: 5 },
  { speciesId: "chispin", minLv: 4, maxLv: 8 },
  { speciesId: "rocopuff", minLv: 6, maxLv: 10 },
  { speciesId: "hojavera", minLv: 7, maxLv: 12 },
  { speciesId: "olaflin", minLv: 7, maxLv: 12 },
  { speciesId: "pirodrac", minLv: 7, maxLv: 12 }
];

export const GYMS = [
  {
    id: "brote",
    badge: "Medalla Hoja",
    badgeColor: "#4ed97c",
    leader: "Lía",
    title: "Gimnasio Brote",
    enemySpecies: "brote",
    enemyLv: 3,
    rewardCoins: 65,
    rewardXp: 55,
    biome: "meadow",
    quote: "Veamos si sabes cuidar y entrenar tu primer vínculo."
  },
  {
    id: "marea",
    badge: "Medalla Ola",
    badgeColor: "#3eb8ff",
    leader: "Mateo",
    title: "Gimnasio Marea",
    enemySpecies: "olaflin",
    enemyLv: 6,
    rewardCoins: 95,
    rewardXp: 85,
    biome: "lagoon",
    quote: "La calma supera a la fuerza bruta."
  },
  {
    id: "chispa",
    badge: "Medalla Voltio",
    badgeColor: "#ffd84d",
    leader: "Nora",
    title: "Gimnasio Chispa",
    enemySpecies: "chispin",
    enemyLv: 9,
    rewardCoins: 130,
    rewardXp: 120,
    biome: "meadow",
    quote: "¿Listo para seguirle el ritmo al rayo?"
  },
  {
    id: "obsidiana",
    badge: "Medalla Cráter",
    badgeColor: "#ff6b3d",
    leader: "Dante",
    title: "Gimnasio Obsidiana",
    enemySpecies: "rocopuff",
    enemyLv: 12,
    rewardCoins: 175,
    rewardXp: 160,
    biome: "volcano",
    quote: "Solo los que no se rinden rompen esta defensa."
  },
  {
    id: "campeon",
    badge: "Corona Éter",
    badgeColor: "#f7c948",
    leader: "Campeón Aether",
    title: "Arena Campeón",
    enemySpecies: "aetherion",
    enemyLv: 15,
    rewardCoins: 300,
    rewardXp: 260,
    biome: "arena",
    quote: "Llegaste a la cima. ¡Demuestra todo tu progreso!"
  }
];

export const ITEMS = {
  baya: {
    id: "baya",
    name: "Baya Dulce",
    emoji: "🍓",
    price: 15,
    desc: "+28 Comida · +8 Ánimo",
    category: "food",
    hun: 28,
    joy: 8,
    hp: 0
  },
  pastel: {
    id: "pastel",
    name: "Pastel Gourmet",
    emoji: "🍰",
    price: 38,
    desc: "+55 Comida · +24 Ánimo · +12 Energía",
    category: "food",
    hun: 55,
    joy: 24,
    eng: 12
  },
  pocion: {
    id: "pocion",
    name: "Poción Viva",
    emoji: "🧪",
    price: 28,
    desc: "Cura +55% HP en combate o casa",
    category: "battle",
    hpPct: 0.55
  },
  caramelo: {
    id: "caramelo",
    name: "Caramelo XP",
    emoji: "🍬",
    price: 60,
    desc: "Sube +65 XP al instante",
    category: "boost",
    xp: 65
  },
  amuleto: {
    id: "amuleto",
    name: "Amuleto Shiny",
    emoji: "🌟",
    price: 160,
    desc: "Aumenta chance de Shiny al eclosionar",
    category: "relic",
    oneTime: true
  }
};

export const EXPEDITIONS = [
  {
    id: "bosque",
    name: "Bosque Esmeralda",
    emoji: "🌲",
    durationSec: 25, // Demo-friendly so Tom can feel it right away!
    energyCost: 14,
    coins: [22, 42],
    xp: 28,
    lootItem: "baya",
    desc: "Rápida · encuentra bayas y monedas."
  },
  {
    id: "laguna",
    name: "Laguna Cristal",
    emoji: "🌊",
    durationSec: 55,
    energyCost: 22,
    coins: [42, 75],
    xp: 52,
    lootItem: "pocion",
    desc: "Media · pociones y buena XP."
  },
  {
    id: "crater",
    name: "Gruta Ígnea",
    emoji: "🌋",
    durationSec: 95,
    energyCost: 30,
    coins: [70, 125],
    xp: 90,
    lootItem: "caramelo",
    desc: "Difícil · grandes tesoros y Caramelos XP."
  }
];

export function computeStats(speciesId, level, isShiny = false) {
  const sp = SPECIES[speciesId] || SPECIES.brasita;
  const shinyBonus = isShiny ? 1.08 : 1;
  return {
    maxHp: Math.round((sp.baseHp + (level - 1) * 9) * shinyBonus),
    atk: Math.round((sp.baseAtk + (level - 1) * 2.4) * shinyBonus),
    def: Math.round((sp.baseDef + (level - 1) * 2.0) * shinyBonus),
    spd: Math.round((sp.baseSpd + (level - 1) * 1.9) * shinyBonus)
  };
}

export function xpNeeded(level) {
  return Math.round(45 + (level - 1) * 26 + Math.pow(level - 1, 1.35) * 6);
}

export function getTypeEffectiveness(moveType, defType) {
  const row = TYPE_CHART[moveType];
  if (!row) return 1;
  return row[defType] ?? 1;
}
