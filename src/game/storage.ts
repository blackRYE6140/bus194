import {
  ACHIEVEMENTS,
  HORN_PRESETS,
  LED_LIGHTS_COST,
  ROOF_RACK_COST,
  STICKER_PRESETS,
  UPGRADE_DEFS,
  type AchievementId,
  type BusProfile,
  type HornPresetKey,
  type RouteKey,
  type StickerPresetKey,
  type UpgradeKey,
} from './config';

export const SAVE_STORAGE_KEY = 'bus194_save_v1';

export interface AudioSettings {
  engineVol: number; // 0..1
  voiceVol: number; // 0..1
  radioVol: number; // 0..1
  radioEnabled: boolean;
}

export interface SaveData {
  ariary: number;
  bestTimesSec: Partial<Record<RouteKey, number>>;
  bestTimesByMode: Record<string, number>;
  totalRaces: number;
  totalWins: number;
  totalKo: number;
  totalPassengers: number;
  bestCombo: number;
  unlockedAchievements: AchievementId[];
  upgrades: Record<UpgradeKey, number>;
  unlockedHorns: HornPresetKey[];
  activeHorn: HornPresetKey;
  unlockedStickers: StickerPresetKey[];
  activeSticker: StickerPresetKey;
  hasRoofRack: boolean;
  roofRackEnabled: boolean;
  hasLedLights: boolean;
  ledLightsEnabled: boolean;
  audio: AudioSettings;
}

export function createDefaultSave(): SaveData {
  return {
    ariary: 1500, // Petit pécule de départ pour tester le Garage
    bestTimesSec: {},
    bestTimesByMode: {},
    totalRaces: 0,
    totalWins: 0,
    totalKo: 0,
    totalPassengers: 0,
    bestCombo: 1,
    unlockedAchievements: [],
    upgrades: {
      engine: 0,
      bumper: 0,
      handling: 0,
      armor: 0,
    },
    unlockedHorns: ['classic'],
    activeHorn: 'classic',
    unlockedStickers: ['classic'],
    activeSticker: 'classic',
    hasRoofRack: false,
    roofRackEnabled: false,
    hasLedLights: false,
    ledLightsEnabled: false,
    audio: {
      engineVol: 0.8,
      voiceVol: 0.95,
      radioVol: 0.55,
      radioEnabled: true,
    },
  };
}

export function loadSaveData(): SaveData {
  const def = createDefaultSave();
  if (typeof window === 'undefined' || !window.localStorage) return def;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...def,
      ...parsed,
      bestTimesSec: { ...def.bestTimesSec, ...(parsed.bestTimesSec ?? {}) },
      bestTimesByMode: { ...def.bestTimesByMode, ...(parsed.bestTimesByMode ?? {}) },
      upgrades: { ...def.upgrades, ...(parsed.upgrades ?? {}) },
      unlockedHorns: Array.isArray(parsed.unlockedHorns) && parsed.unlockedHorns.length > 0
        ? Array.from(new Set(['classic', ...parsed.unlockedHorns])) as HornPresetKey[]
        : def.unlockedHorns,
      unlockedStickers: Array.isArray(parsed.unlockedStickers) && parsed.unlockedStickers.length > 0
        ? Array.from(new Set(['classic', ...parsed.unlockedStickers])) as StickerPresetKey[]
        : def.unlockedStickers,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? Array.from(new Set(parsed.unlockedAchievements)) as AchievementId[]
        : [],
      bestCombo: typeof parsed.bestCombo === 'number' && parsed.bestCombo >= 1 ? parsed.bestCombo : 1,
      audio: { ...def.audio, ...(parsed.audio ?? {}) },
    };
  } catch {
    return def;
  }
}

export function persistSaveData(save: SaveData): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors
  }
}

export function getNextUpgradeCost(save: SaveData, key: UpgradeKey): number | null {
  const def = UPGRADE_DEFS.find((d) => d.key === key);
  if (!def) return null;
  const lvl = save.upgrades[key] ?? 0;
  if (lvl >= def.maxLevel) return null;
  return def.costs[lvl] ?? null;
}

export function getModeRecordKey(routeKey: string, modeKey: string, diffKey: string): string {
  return `${routeKey}:${modeKey}:${diffKey}`;
}

export function computeEffectiveBusStats(
  base: BusProfile,
  upgrades: Record<UpgradeKey, number>
): { speed: number; armor: number; handling: number; hasBoost: boolean } {
  const eng = upgrades.engine ?? 0;
  const arm = upgrades.armor ?? 0;
  const hdl = upgrades.handling ?? 0;
  const bmp = upgrades.bumper ?? 0;
  return {
    speed: Math.min(100, Math.round(base.stats.speed + eng * 3.5)),
    armor: Math.min(100, Math.round(base.stats.armor + arm * 4 + bmp * 1.5)),
    handling: Math.min(100, Math.round(base.stats.handling + hdl * 4)),
    hasBoost: eng > 0 || arm > 0 || hdl > 0 || bmp > 0,
  };
}

export function applyUpgradesToProfile(base: BusProfile, upgrades: Record<UpgradeKey, number>): BusProfile {
  const eng = upgrades.engine ?? 0;
  const bmp = upgrades.bumper ?? 0;
  const hdl = upgrades.handling ?? 0;
  const arm = upgrades.armor ?? 0;
  return {
    ...base,
    maxSpeed: base.maxSpeed * (1 + eng * 0.06),
    accel: base.accel * (1 + eng * 0.08),
    ramPower: base.ramPower * (1 + bmp * 0.2),
    handling: base.handling * (1 + hdl * 0.1),
    maxHp: Math.round(base.maxHp + arm * 20),
  };
}

export function buyUpgrade(save: SaveData, key: UpgradeKey): { save: SaveData; ok: boolean } {
  const cost = getNextUpgradeCost(save, key);
  if (cost === null || save.ariary < cost) return { save, ok: false };
  return {
    ok: true,
    save: {
      ...save,
      ariary: save.ariary - cost,
      upgrades: {
        ...save.upgrades,
        [key]: (save.upgrades[key] ?? 0) + 1,
      },
    },
  };
}

export function buyOrSelectHorn(save: SaveData, key: HornPresetKey): { save: SaveData; ok: boolean } {
  if (save.unlockedHorns.includes(key)) {
    return { ok: true, save: { ...save, activeHorn: key } };
  }
  const def = HORN_PRESETS.find((h) => h.key === key);
  if (!def || save.ariary < def.cost) return { save, ok: false };
  return {
    ok: true,
    save: {
      ...save,
      ariary: save.ariary - def.cost,
      unlockedHorns: [...save.unlockedHorns, key],
      activeHorn: key,
    },
  };
}

export function buyOrSelectSticker(save: SaveData, key: StickerPresetKey): { save: SaveData; ok: boolean } {
  if (save.unlockedStickers.includes(key)) {
    return { ok: true, save: { ...save, activeSticker: key } };
  }
  const def = STICKER_PRESETS.find((s) => s.key === key);
  if (!def || save.ariary < def.cost) return { save, ok: false };
  return {
    ok: true,
    save: {
      ...save,
      ariary: save.ariary - def.cost,
      unlockedStickers: [...save.unlockedStickers, key],
      activeSticker: key,
    },
  };
}

export function toggleOrBuyRoofRack(save: SaveData): { save: SaveData; ok: boolean } {
  if (save.hasRoofRack) {
    return { ok: true, save: { ...save, roofRackEnabled: !save.roofRackEnabled } };
  }
  if (save.ariary < ROOF_RACK_COST) return { save, ok: false };
  return {
    ok: true,
    save: {
      ...save,
      ariary: save.ariary - ROOF_RACK_COST,
      hasRoofRack: true,
      roofRackEnabled: true,
    },
  };
}

export function toggleOrBuyLedLights(save: SaveData): { save: SaveData; ok: boolean } {
  if (save.hasLedLights) {
    return { ok: true, save: { ...save, ledLightsEnabled: !save.ledLightsEnabled } };
  }
  if (save.ariary < LED_LIGHTS_COST) return { save, ok: false };
  return {
    ok: true,
    save: {
      ...save,
      ariary: save.ariary - LED_LIGHTS_COST,
      hasLedLights: true,
      ledLightsEnabled: true,
    },
  };
}

export function computeRaceAriaryReward(params: {
  survived: boolean;
  rankIndexZeroBased: number;
  koCount: number;
  passengersBoarded: number;
  raceAriaryCollected: number;
}): number {
  const rankBonus = params.survived
    ? [2500, 1600, 1100, 750, 500, 350][params.rankIndexZeroBased] ?? 350
    : 200;
  return rankBonus + params.koCount * 450 + params.passengersBoarded * 100 + params.raceAriaryCollected;
}

export function evaluateNewAchievements(
  save: SaveData,
  raceContext: {
    survived: boolean;
    rankLabel: string;
    weatherKey: string;
    maxComboInRace: number;
  }
): { newlyUnlocked: AchievementId[]; bonusAriary: number } {
  const has = new Set<AchievementId>(save.unlockedAchievements);
  const newlyUnlocked: AchievementId[] = [];
  let bonusAriary = 0;

  const grant = (id: AchievementId) => {
    if (has.has(id)) return;
    has.add(id);
    newlyUnlocked.push(id);
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (def) bonusAriary += def.rewardAriary;
  };

  if (save.totalRaces >= 1) grant('first_race');
  if (save.totalWins >= 1 || (raceContext.survived && raceContext.rankLabel === '1er')) grant('first_win');
  if (Math.max(save.bestCombo, raceContext.maxComboInRace) >= 4) grant('combo_4');
  if (save.totalKo >= 3) grant('ko_hunter');
  if (save.totalPassengers >= 20) grant('full_service');
  if (raceContext.survived && raceContext.weatherKey === 'rain') grant('rain_survivor');
  if (save.ariary + bonusAriary >= 10000) grant('ariary_10k');

  return { newlyUnlocked, bonusAriary };
}

export function formatAriary(amount: number): string {
  return `${Math.max(0, Math.round(amount)).toLocaleString('fr-FR')} Ar`;
}
