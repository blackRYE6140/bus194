export type BusKey = 'sprinter' | 'mazda' | 'boeing';
export type RouteKey = 'bleu' | 'rouge' | 'vert';
export type DifficultyKey = 'fluide' | 'rush' | 'infernal';
export type PowerupId = 'missile' | 'shockwave' | 'nitro' | 'shield' | 'smoke';
export type GamePhase = 'MENU' | 'COUNTDOWN' | 'RACING' | 'PAUSED' | 'FINISHED';
export type CountdownStep = '3' | '2' | '1' | 'GO' | null;
export type WeatherKey = 'day' | 'sunset' | 'rain' | 'night';
export type GameModeKey = 'course' | 'express' | 'elimination';
export type CameraViewKey = 'chase' | 'close' | 'hood';
export type AchievementId =
  | 'first_race'
  | 'first_win'
  | 'combo_4'
  | 'ko_hunter'
  | 'full_service'
  | 'rain_survivor'
  | 'ariary_10k';
export type UpgradeKey = 'engine' | 'bumper' | 'handling' | 'armor';
export type HornPresetKey = 'classic' | 'air' | 'melody';
export type StickerPresetKey = 'classic' | 'fihavanana' | 'tsara';

export interface WeatherPreset {
  key: WeatherKey;
  label: string;
  shortLabel: string;
  skyHex: number;
  fogHex: number;
  fogDensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  sunHex: number;
  sunIntensity: number;
  rimHex: number;
  rimIntensity: number;
  exposure: number;
  gripFactor: number;
  headlightsOn: boolean;
  rainOn: boolean;
  accentCss: string;
}

export interface UpgradeDef {
  key: UpgradeKey;
  label: string;
  description: string;
  maxLevel: number;
  costs: number[];
}

export interface CosmeticDef<K extends string> {
  key: K;
  label: string;
  cost: number;
  description: string;
}

export interface RouteDefinition {
  key: RouteKey;
  busKey: BusKey;
  label: string;
  shortLabel: string;
  axis: string;
  terminusShort: string;
  lowerColorHex: number;
  lowerColorCss: string;
  upperColorHex: number;
  upperColorCss: string;
  stops: string[];
  quartiers: string[];
}

export interface BusProfile {
  key: BusKey;
  routeKey: RouteKey;
  name: string;
  line: string;
  description: string;
  badgeColor: string;
  stats: {
    speed: number;
    armor: number;
    handling: number;
  };
  color: number; // Partie supérieure Jaune bouton d'or (#F4C414)
  stripeColor: number; // Partie inférieure variante (#1557B0 / #C81D25 / #1B7A43)
  accentStripe: number;
  maxSpeed: number;
  accel: number;
  handling: number;
  maxHp: number;
  ramPower: number;
  scale: { w: number; h: number; l: number };
}

export interface RivalSpec {
  id: string;
  name: string;
  line: string;
  terminus: string;
  key: BusKey;
  upperColor: number;
  lowerColor: number;
  stripeCss: string;
  laneX: number;
  startDist: number;
}

export interface DifficultySetting {
  key: DifficultyKey;
  title: string;
  label: string;
  subtitle: string;
  trafficCount: number;
  aiAggression: number;
  accentColor: string;
}

export interface PowerupType {
  id: PowerupId;
  label: string;
  shortLabel: string;
  color: number;
  borderCss: string;
  textCss: string;
}

export const ROUTE_ORDER: RouteKey[] = ['bleu', 'rouge', 'vert'];

export const ROUTES_194: Record<RouteKey, RouteDefinition> = {
  bleu: {
    key: 'bleu',
    busKey: 'sprinter',
    label: '194 BLEU',
    shortLabel: 'Bleu',
    axis: 'Andranomena ↔ Mausolée via Analamahitsy & Nanisana',
    terminusShort: 'MAUSOLÉE',
    lowerColorHex: 0x1557b0,
    lowerColorCss: '#1557B0',
    upperColorHex: 0xf4c414,
    upperColorCss: '#F4C414',
    stops: [
      'Terminus Andranomena',
      'Ambodimita (Tetezana / Antanimalalaka)',
      'Anosisoa (Magasin M / Pompe)',
      'Ambohimanandray',
      'Antanety (Fokontany)',
      'Ambohimanarina (Pharmacie)',
      'Anosivavaka (Bassin / Sampanana)',
      'Alarobia (Tsarasaotra / Sanifer / Morarano)',
      'Analamahitsy (Cité / Percepteur)',
      'Nanisana (Capitonnage / PMU / Pompe / Sapin)',
      'Ampasampito (Assurance / Rond-Point / Météo)',
      'Fort Duchesne (Gendarmerie / Tsenakely)',
      'Terminus Primus Mausolée',
    ],
    quartiers: [
      'Andranomena',
      'Ambodimita',
      'Anosisoa',
      'Ambohimanandray',
      'Antanety',
      'Ambohimanarina',
      'Anosivavaka',
      'Alarobia',
      'Analamahitsy',
      'Nanisana',
      'Ampasampito',
      'Fort Duchesne',
      'Mausolée',
    ],
  },
  rouge: {
    key: 'rouge',
    busKey: 'mazda',
    label: '194 ROUGE',
    shortLabel: 'Rouge',
    axis: 'Andranomena ↔ Mausolée via Ankorondrano & Ambodivona',
    terminusShort: 'MAUSOLÉE · ANKOR.',
    lowerColorHex: 0xc81d25,
    lowerColorCss: '#C81D25',
    upperColorHex: 0xf4c414,
    upperColorCss: '#F4C414',
    stops: [
      'Terminus Andranomena',
      'Ambodimita (Tetezana / Antanimalalaka)',
      'Anosisoa',
      'Ambohimanarina',
      'Anosivavaka',
      'Alarobia (Andraharo / STAR)',
      'Ankorondrano (Tour Redland / Savonnerie / Yas / Orange)',
      'Ambodivona (Tana Water Front / BFV-SG)',
      'Manjakaray / Anjanahary',
      'Behoririka / Andravoahangy',
      'Ampasampito',
      'Terminus Primus Mausolée',
    ],
    quartiers: [
      'Andranomena',
      'Ambodimita',
      'Anosisoa',
      'Ambohimanarina',
      'Anosivavaka',
      'Andraharo',
      'Ankorondrano',
      'Ambodivona',
      'Manjakaray',
      'Behoririka',
      'Ampasampito',
      'Mausolée',
    ],
  },
  vert: {
    key: 'vert',
    busKey: 'boeing',
    label: '194 VERT',
    shortLabel: 'Vert',
    axis: 'Andranomena ↔ Antanimora via Route Digue & Anosy',
    terminusShort: 'ANTANIMORA · DIGUE',
    lowerColorHex: 0x1b7a43,
    lowerColorCss: '#1B7A43',
    upperColorHex: 0xf4c414,
    upperColorCss: '#F4C414',
    stops: [
      'Terminus 194 — Andranomena',
      'Ambodimita (Tetezana — Bifurcation Digue)',
      'Ambodihady — Route Digue (Ikopa)',
      'Score Digue — Route Digue',
      'Gare Maki (Andohatapenaka / 67 Ha)',
      'Anosy / Mahamasina (Lac Anosy)',
      'Soarano / ODC Orange',
      "Analakely (Kianja de l'Indépendance)",
      'Ambanidia (Pompe)',
      'Ambatoroka (Fiangonana / Sampanana)',
      'Antsakaviro',
      'Terminus 194 — Antanimora',
    ],
    quartiers: [
      'Andranomena',
      'Ambodimita',
      'Route Digue',
      'Route Digue',
      'Andohatapenaka',
      'Lac Anosy',
      'Soarano',
      'Analakely',
      'Ambanidia',
      'Ambatoroka',
      'Antsakaviro',
      'Antanimora',
    ],
  },
};

export const BUS_PROFILES: Record<BusKey, BusProfile> = {
  sprinter: {
    key: 'sprinter',
    routeKey: 'bleu',
    name: '194 Bleu',
    line: 'LIGNE 194',
    description: 'Andranomena ↔ Mausolée via Analamahitsy & Nanisana. Sprinter W903 agile et nerveux.',
    badgeColor: '#1557B0',
    stats: { speed: 92, armor: 68, handling: 94 },
    color: 0xf4c414,
    stripeColor: 0x1557b0,
    accentStripe: 0xf4c414,
    maxSpeed: 68,
    accel: 36,
    handling: 32,
    maxHp: 100,
    ramPower: 1.0,
    scale: { w: 2.1, h: 2.48, l: 5.55 },
  },
  mazda: {
    key: 'mazda',
    routeKey: 'rouge',
    name: '194 Rouge',
    line: 'LIGNE 194',
    description: 'Andranomena ↔ Mausolée via Ankorondrano & Ambodivona. Équilibré et endurant.',
    badgeColor: '#C81D25',
    stats: { speed: 82, armor: 84, handling: 80 },
    color: 0xf4c414,
    stripeColor: 0xc81d25,
    accentStripe: 0xf4c414,
    maxSpeed: 63,
    accel: 33,
    handling: 28,
    maxHp: 125,
    ramPower: 1.35,
    scale: { w: 2.18, h: 2.54, l: 5.7 },
  },
  boeing: {
    key: 'boeing',
    routeKey: 'vert',
    name: '194 Vert',
    line: 'LIGNE 194',
    description: 'Andranomena ↔ Antanimora via Route Digue & Anosy. Robuste et redoutable.',
    badgeColor: '#1B7A43',
    stats: { speed: 74, armor: 96, handling: 70 },
    color: 0xf4c414,
    stripeColor: 0x1b7a43,
    accentStripe: 0xf4c414,
    maxSpeed: 59,
    accel: 30,
    handling: 24,
    maxHp: 160,
    ramPower: 1.8,
    scale: { w: 2.28, h: 2.62, l: 5.9 },
  },
};

export const RIVAL_SPECS: RivalSpec[] = [
  {
    id: 'rival-192',
    name: '194 Bleu',
    line: '194',
    terminus: 'MAUSOLÉE',
    key: 'sprinter',
    upperColor: 0xf4c414,
    lowerColor: 0x1557b0,
    stripeCss: '#1557B0',
    laneX: -9.4,
    startDist: 16,
  },
  {
    id: 'rival-135',
    name: '194 Rouge',
    line: '194',
    terminus: 'MAUSOLÉE',
    key: 'mazda',
    upperColor: 0xf4c414,
    lowerColor: 0xc81d25,
    stripeCss: '#C81D25',
    laneX: -4.6,
    startDist: 23,
  },
  {
    id: 'rival-114',
    name: '194 Vert',
    line: '194',
    terminus: 'DIGUE',
    key: 'boeing',
    upperColor: 0xf4c414,
    lowerColor: 0x1b7a43,
    stripeCss: '#1B7A43',
    laneX: 0.8,
    startDist: 17,
  },
  {
    id: 'rival-187',
    name: '194 Express',
    line: '194',
    terminus: 'ANKORONDRANO',
    key: 'sprinter',
    upperColor: 0xf4c414,
    lowerColor: 0xc81d25,
    stripeCss: '#e65100',
    laneX: 6.4,
    startDist: 33,
  },
  {
    id: 'rival-144',
    name: '194 Digue',
    line: '194',
    terminus: 'ANOSY',
    key: 'mazda',
    upperColor: 0xf4c414,
    lowerColor: 0x1b7a43,
    stripeCss: '#1B7A43',
    laneX: 9.8,
    startDist: 13,
  },
];

export const DIFFICULTY_SETTINGS: Record<DifficultyKey, DifficultySetting> = {
  fluide: {
    key: 'fluide',
    title: 'Fluide',
    label: 'Fluide',
    subtitle: 'Dimanche matin · Trafic léger',
    trafficCount: 14,
    aiAggression: 0.7,
    accentColor: '#10b981',
  },
  rush: {
    key: 'rush',
    title: 'Heure de pointe',
    label: 'Heure de pointe',
    subtitle: 'Trafic dense & klaxons',
    trafficCount: 26,
    aiAggression: 1.0,
    accentColor: '#f59e0b',
  },
  infernal: {
    key: 'infernal',
    title: 'Infernal',
    label: 'Infernal',
    subtitle: 'Embouteillage total & chaos',
    trafficCount: 40,
    aiAggression: 1.35,
    accentColor: '#ef4444',
  },
};

export const POWERUP_TYPES: PowerupType[] = [
  { id: 'missile', label: 'MISSILE EXPLOSIF', shortLabel: 'Missile', color: 0xef4444, borderCss: '#ef4444', textCss: '#f87171' },
  { id: 'shockwave', label: 'KLAXON ONDE DE CHOC', shortLabel: 'Onde', color: 0x3b82f6, borderCss: '#3b82f6', textCss: '#60a5fa' },
  { id: 'nitro', label: 'NITRO FANDEHANANA MAFY', shortLabel: 'Nitro', color: 0xfacc15, borderCss: '#eab308', textCss: '#facc15' },
  { id: 'shield', label: 'PARE-BUFFLE BÉLIER', shortLabel: 'Bélier', color: 0x10b981, borderCss: '#10b981', textCss: '#34d399' },
  { id: 'smoke', label: 'FUMÉE DIESEL NOIRE', shortLabel: 'Fumée', color: 0xa855f7, borderCss: '#a855f7', textCss: '#c084fc' },
];

export const TRACK_LENGTH = 840;
export const TOTAL_LAPS = 3;
export const ROAD_HALF_WIDTH = 13.5;

/** Durée d'un battement du compte à rebours Blur (3, 2, 1) en secondes */
export const COUNTDOWN_STEP_SEC = 0.92;
/** Durée totale avant le départ effectif ("GO !") */
export const COUNTDOWN_TOTAL_SEC = COUNTDOWN_STEP_SEC * 3;
/** Durée d'affichage du bandeau "GO !" après le départ */
export const COUNTDOWN_GO_BANNER_SEC = 0.85;

export const WEATHER_ORDER: WeatherKey[] = ['day', 'sunset', 'rain', 'night'];

export const WEATHER_PRESETS: Record<WeatherKey, WeatherPreset> = {
  day: {
    key: 'day',
    label: 'Soleil des Hautes Terres',
    shortLabel: 'Jour',
    skyHex: 0x7cc4f5,
    fogHex: 0xa5d8ff,
    fogDensity: 0.0021,
    hemiSkyHex: 0xbae6fd,
    hemiGroundHex: 0x92400e,
    hemiIntensity: 1.05,
    sunHex: 0xfffbeb,
    sunIntensity: 1.55,
    rimHex: 0x93c5fd,
    rimIntensity: 0.45,
    exposure: 1.08,
    gripFactor: 1.0,
    headlightsOn: false,
    rainOn: false,
    accentCss: '#38bdf8',
  },
  sunset: {
    key: 'sunset',
    label: 'Coucher de soleil sur le Rova',
    shortLabel: 'Soir',
    skyHex: 0xd96b43,
    fogHex: 0xe98d59,
    fogDensity: 0.0016,
    hemiSkyHex: 0xfdba74,
    hemiGroundHex: 0x6b2814,
    hemiIntensity: 0.88,
    sunHex: 0xffb703,
    sunIntensity: 1.55,
    rimHex: 0xfb7185,
    rimIntensity: 0.58,
    exposure: 1.04,
    gripFactor: 1.0,
    headlightsOn: true,
    rainOn: false,
    accentCss: '#fb923c',
  },
  rain: {
    key: 'rain',
    label: 'Pluie tropicale (chaussée glissante)',
    shortLabel: 'Pluie',
    skyHex: 0x56687c,
    fogHex: 0x64748b,
    fogDensity: 0.0032,
    hemiSkyHex: 0x94a3b8,
    hemiGroundHex: 0x334155,
    hemiIntensity: 0.95,
    sunHex: 0xcbd5e1,
    sunIntensity: 0.85,
    rimHex: 0x60a5fa,
    rimIntensity: 0.5,
    exposure: 0.98,
    gripFactor: 0.78,
    headlightsOn: true,
    rainOn: true,
    accentCss: '#60a5fa',
  },
  night: {
    key: 'night',
    label: 'Nuit sur Antananarivo',
    shortLabel: 'Nuit',
    skyHex: 0x0c1934,
    fogHex: 0x10203d,
    fogDensity: 0.0014,
    hemiSkyHex: 0x475e8a,
    hemiGroundHex: 0x0b1220,
    hemiIntensity: 0.56,
    sunHex: 0x93c5fd,
    sunIntensity: 0.36,
    rimHex: 0x38bdf8,
    rimIntensity: 0.48,
    exposure: 1.0,
    gripFactor: 1.0,
    headlightsOn: true,
    rainOn: false,
    accentCss: '#a78bfa',
  },
};

export const UPGRADE_DEFS: UpgradeDef[] = [
  {
    key: 'engine',
    label: 'Moteur Diesel Turbo',
    description: '+6 % vitesse max & +8 % accélération par niveau',
    maxLevel: 3,
    costs: [1200, 2600, 4800],
  },
  {
    key: 'bumper',
    label: 'Pare-buffle Renforcé',
    description: '+20 % puissance d’impact & de bélier par niveau',
    maxLevel: 3,
    costs: [1000, 2200, 4000],
  },
  {
    key: 'handling',
    label: 'Pneus & Freins',
    description: '+10 % agilité et stabilité en drift par niveau',
    maxLevel: 3,
    costs: [900, 2000, 3600],
  },
  {
    key: 'armor',
    label: 'Carrosserie Acier',
    description: '+20 PV maximum par niveau',
    maxLevel: 3,
    costs: [1100, 2400, 4200],
  },
];

export const HORN_PRESETS: Array<CosmeticDef<HornPresetKey>> = [
  { key: 'classic', label: 'Klaxon Classique', cost: 0, description: 'Double ton urbain de Tana' },
  { key: 'air', label: 'Trompe Air Double', cost: 1500, description: 'Klaxon poids lourd grave' },
  { key: 'melody', label: 'Mélodie Taxi-be', cost: 2800, description: 'Fanfare rythmée malgache' },
];

export const STICKER_PRESETS: Array<CosmeticDef<StickerPresetKey>> = [
  { key: 'classic', label: 'Standard 194', cost: 0, description: 'Pancarte officielle ligne 194' },
  { key: 'fihavanana', label: 'Fihavanana', cost: 1200, description: 'Bandeau doré Fihavanana' },
  { key: 'tsara', label: 'Tsara Tsara', cost: 2000, description: 'Bandeau racing Tsara Tsara' },
];

export const ROOF_RACK_COST = 1800;
export const LED_LIGHTS_COST = 1400;

export interface GameModeDef {
  key: GameModeKey;
  label: string;
  shortLabel: string;
  description: string;
  accentCss: string;
}

export const MODE_ORDER: GameModeKey[] = ['course', 'express', 'elimination'];

export const GAME_MODES: Record<GameModeKey, GameModeDef> = {
  course: {
    key: 'course',
    label: 'Course 3 Tours',
    shortLabel: 'Course',
    description: '3 tours contre 5 rivaux Bus 194',
    accentCss: '#f59e0b',
  },
  express: {
    key: 'express',
    label: 'Service Express',
    shortLabel: 'Express',
    description: '75s · +8s par arrêt desservi !',
    accentCss: '#38bdf8',
  },
  elimination: {
    key: 'elimination',
    label: 'Élimination',
    shortLabel: 'Élimination',
    description: 'Le dernier sort toutes les 22s',
    accentCss: '#ef4444',
  },
};

export const EXPRESS_INITIAL_TIME_SEC = 75;
export const EXPRESS_PASSENGER_TIME_BONUS = 8;
export const ELIMINATION_INTERVAL_SEC = 22;

export const CAMERA_VIEW_ORDER: CameraViewKey[] = ['chase', 'close', 'hood'];

export const CAMERA_VIEW_LABELS: Record<CameraViewKey, string> = {
  chase: 'Poursuite',
  close: 'Proche',
  hood: 'Capot',
};

export interface AchievementDef {
  id: AchievementId;
  title: string;
  description: string;
  rewardAriary: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_race',
    title: 'Premier Service',
    description: 'Terminer une course Bus 194',
    rewardAriary: 500,
  },
  {
    id: 'first_win',
    title: 'Tompondaka de Tana',
    description: 'Finir 1er ou dernier survivant',
    rewardAriary: 1500,
  },
  {
    id: 'combo_4',
    title: 'As du Slalom',
    description: 'Atteindre un combo x4 en course',
    rewardAriary: 1200,
  },
  {
    id: 'ko_hunter',
    title: 'Pare-buffle Impitoyable',
    description: 'Mettre 3 rivaux K.O. au total',
    rewardAriary: 1800,
  },
  {
    id: 'full_service',
    title: 'Plein Complet',
    description: 'Embarquer 20 passagers au total',
    rewardAriary: 1400,
  },
  {
    id: 'rain_survivor',
    title: 'Cap sur la Pluie',
    description: 'Terminer une course sous la pluie',
    rewardAriary: 1300,
  },
  {
    id: 'ariary_10k',
    title: 'Patron de la Ligne',
    description: 'Accumuler 10 000 Ar en poche',
    rewardAriary: 2000,
  },
];
