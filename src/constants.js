export const BOARD_SIZE = 32;
export const MAX_ROUNDS = 12;
export const FINAL_SPRINT_ROUNDS = 3;
export const STARTING_MONEY = 500;

export const PLAYER_COLORS = [
  { name: "Cyan", hex: "#00F0FF", glow: "0 0 20px #00F0FF" },
  { name: "Magenta", hex: "#FF2E9A", glow: "0 0 20px #FF2E9A" },
  { name: "Gull", hex: "#FFD447", glow: "0 0 20px #FFD447" },
  { name: "Grønn", hex: "#3EFF8B", glow: "0 0 20px #3EFF8B" },
  { name: "Oransje", hex: "#FF6B35", glow: "0 0 20px #FF6B35" },
  { name: "Lilla", hex: "#B84EFF", glow: "0 0 20px #B84EFF" },
];

export const FIELD_TYPES = {
  START: { label: "START", color: "#FFD447", icon: "◆", desc: "Samle 200 ved passering" },
  INCOME: { label: "INNTEKT", color: "#3EFF8B", icon: "$", desc: "Tjen penger basert på terning" },
  CHANCE: { label: "SJANSE", color: "#B84EFF", icon: "?", desc: "Trekk et sjansekort" },
  PRISON: { label: "FENGSEL", color: "#FF6B35", icon: "▢", desc: "Mist 2 runder eller betal 300" },
  TELEPORT: { label: "TELEPORT", color: "#00F0FF", icon: "↯", desc: "Hopp fremover eller bakover" },
  SHOP: { label: "BUTIKK", color: "#FF2E9A", icon: "★", desc: "Kjøp bonuser her" },
  DUEL: { label: "DUELL", color: "#FFFFFF", icon: "⚔", desc: "Utfordre nærmeste spiller" },
  MYSTERY: { label: "MYSTERIUM", color: "#7B61FF", icon: "◈", desc: "Skjult effekt" },
  BOOST: { label: "BOOST", color: "#00FFB8", icon: "▲", desc: "Gratis ekstra kast" },
  THIEF: { label: "TYVERI", color: "#FF4747", icon: "✦", desc: "Stjel fra leder" },
};

export const INITIAL_BOARD = [
  "START", "INCOME", "CHANCE", "SHOP", "INCOME", "MYSTERY",
  "PRISON", "INCOME", "BOOST", "CHANCE", "TELEPORT", "INCOME",
  "SHOP", "DUEL", "INCOME", "THIEF", "CHANCE", "INCOME",
  "MYSTERY", "BOOST", "INCOME", "SHOP", "PRISON", "INCOME",
  "TELEPORT", "CHANCE", "INCOME", "DUEL", "MYSTERY", "INCOME",
  "SHOP", "CHANCE",
];

export const BONUSES = {
  EXTRA_DICE: { name: "Ekstra terning", cost: 400, icon: "⚃", desc: "+1 terning i 3 runder", color: "#00F0FF" },
  MULTIPLIER: { name: "Multiplikator x2", cost: 300, icon: "×2", desc: "Dobler neste kast", color: "#FF2E9A" },
  SHIELD: { name: "Skjold", cost: 250, icon: "◉", desc: "Beskytter mot neste straff", color: "#3EFF8B" },
  TELEPORT_TOKEN: { name: "Teleport-brikke", cost: 350, icon: "↯", desc: "Hopp til valgt felt", color: "#B84EFF" },
  REROLL: { name: "Omkast", cost: 200, icon: "↻", desc: "Kast terningen på nytt", color: "#FFD447" },
  JAIL_KEY: { name: "Fengselsnøkkel", cost: 300, icon: "⚿", desc: "Slipp fri umiddelbart", color: "#FF6B35" },
  DOUBLE_INCOME: { name: "Dobbel inntekt", cost: 250, icon: "$$", desc: "Neste inntekt dobles", color: "#00FFB8" },
};

export const CHANCE_CARDS = [
  { text: "Bonus fra oraklet! +300", effect: (p) => ({ money: p.money + 300 }) },
  { text: "Skattepliktig inntekt. -200", effect: (p) => ({ money: Math.max(0, p.money - 200) }) },
  { text: "Hopp 3 felt fremover!", effect: (p) => ({ pos: (p.pos + 3) % BOARD_SIZE }) },
  { text: "Gå 2 felt tilbake.", effect: (p) => ({ pos: (p.pos - 2 + BOARD_SIZE) % BOARD_SIZE }) },
  { text: "Gratis multiplikator!", effect: (p) => ({ buffs: { ...p.buffs, multiplier: true } }) },
  { text: "Kosmisk lottogevinst! +500", effect: (p) => ({ money: p.money + 500 }) },
  { text: "Reparasjonsregning. -150", effect: (p) => ({ money: Math.max(0, p.money - 150) }) },
  { text: "Skjold aktivert!", effect: (p) => ({ buffs: { ...p.buffs, shield: true } }) },
];

export const MYSTERY_OUTCOMES = [
  { text: "Portalen åpnet seg! Teleport tilbake til start.", effect: (p) => ({ pos: 0, money: p.money + 200 }) },
  { text: "Kosmisk gave! +400 og ekstra kast neste runde.", effect: (p) => ({ money: p.money + 400, buffs: { ...p.buffs, extraRoll: true } }) },
  { text: "Forbannelse! Mist halvparten av pengene.", effect: (p) => ({ money: Math.floor(p.money / 2) }) },
  { text: "Tidsvirvel! Hopp 5 felt fremover.", effect: (p) => ({ pos: (p.pos + 5) % BOARD_SIZE }) },
];

export const WAGER_MODES = {
  SAFE: { label: "Trygt", minRoll: 3, multiplier: 1.5, chance: "67%", color: "#3EFF8B", desc: "Høyeste terning ≥ 3" },
  MEDIUM: { label: "Middels", minRoll: 4, multiplier: 2.5, chance: "50%", color: "#FFD447", desc: "Høyeste terning ≥ 4" },
  RISKY: { label: "Vågalt", minRoll: 5, multiplier: 4, chance: "33%", color: "#FF2E9A", desc: "Høyeste terning ≥ 5" },
};

export const rollDice = (count = 1) => {
  const rolls = Array.from({ length: count }, () => Math.floor(Math.random() * 6) + 1);
  return { rolls, total: rolls.reduce((a, b) => a + b, 0) };
};

export const getFieldCoordinates = (index, size = 360) => {
  const perSide = BOARD_SIZE / 4;
  const side = Math.floor(index / perSide);
  const offset = index % perSide;
  const step = size / perSide;
  const margin = 20;

  if (side === 0) return { x: margin + offset * step, y: margin };
  if (side === 1) return { x: size - margin + 20, y: margin + offset * step };
  if (side === 2) return { x: size - margin - offset * step + 20, y: size - margin + 20 };
  return { x: margin, y: size - margin - offset * step + 20 };
};
