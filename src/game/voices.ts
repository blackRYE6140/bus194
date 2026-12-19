/**
 * Catalogue des voix malgaches du chauffeur Bus 194.
 * Chaque état du jeu déclenche une réplique authentique en malgache (voix TTS + bulle HUD),
 * avec gestion pure des priorités et temps de recharge pour éviter le spam sonore.
 */

export type VoiceEventKey =
  | 'start'
  | 'traffic_jam'
  | 'enemy_fire'
  | 'enemy_hit'
  | 'player_fire'
  | 'shockwave'
  | 'horn'
  | 'nitro'
  | 'shield'
  | 'smoke'
  | 'ko'
  | 'repair'
  | 'crash'
  | 'low_hp'
  | 'route_switch'
  | 'bonus'
  | 'final_lap'
  | 'victory'
  | 'finish'
  | 'eliminated'
  | 'passenger'
  | 'pothole'
  | 'drift_boost'
  | 'weather_rain'
  | 'weather_night'
  | 'weather_sunset'
  | 'near_miss'
  | 'elimination_cut'
  | 'express_bonus'
  | 'pedestrian'
  | 'pedestrian_cleared'
  | 'roadwork'
  | 'speed_bump'
  | 'bridge';

export interface VoiceSpec {
  lines: string[];
  cooldownSec: number;
  priority: 1 | 2 | 3;
  tag: string;
  colorCss: string;
}

export interface VoiceCallout {
  text: string;
  tag: string;
  colorCss: string;
  key: number;
}

export interface VoiceGateState {
  lastGlobalMs: number;
  lastGlobalPriority: 0 | 1 | 2 | 3;
  lastByEventMs: Partial<Record<VoiceEventKey, number>>;
}

export const GLOBAL_VOICE_COOLDOWN_MS = 1850;

export const MALAGASY_VOICES: Record<VoiceEventKey, VoiceSpec> = {
  start: {
    lines: ['Lasa tsika zalah !', 'Alefa Bus 194 zalah !'],
    cooldownSec: 5.0,
    priority: 3,
    tag: 'Départ',
    colorCss: '#34d399',
  },
  traffic_jam: {
    lines: ['Trop be le embouteillage !', 'Bouchon be eto Tana e !'],
    cooldownSec: 14.0,
    priority: 1,
    tag: 'Bouchon',
    colorCss: '#fb923c',
  },
  enemy_fire: {
    lines: ['Marary litia !', 'Tandremo misy tifitra !'],
    cooldownSec: 4.5,
    priority: 2,
    tag: 'Alerte tir',
    colorCss: '#ef4444',
  },
  enemy_hit: {
    lines: ['Marary litia !', 'Aiza ny frein e !'],
    cooldownSec: 3.5,
    priority: 3,
    tag: 'Touché',
    colorCss: '#ef4444',
  },
  player_fire: {
    lines: ['Mikisaha fa zaho maika !', 'Miala eo fa tifiriko !'],
    cooldownSec: 3.0,
    priority: 2,
    tag: 'Tir',
    colorCss: '#facc15',
  },
  shockwave: {
    lines: ['Mikisaha fa zaho maika !', 'Miala daholo ry zareo !'],
    cooldownSec: 3.5,
    priority: 2,
    tag: 'Onde de choc',
    colorCss: '#38bdf8',
  },
  horn: {
    lines: ['Miala fa ho avy !', 'Mitanila ry zareo !'],
    cooldownSec: 3.5,
    priority: 1,
    tag: 'Klaxon',
    colorCss: '#fde047',
  },
  nitro: {
    lines: ['Fandehanana mafy !', 'Alefa fa maika !'],
    cooldownSec: 4.0,
    priority: 2,
    tag: 'Nitro',
    colorCss: '#60a5fa',
  },
  shield: {
    lines: ['Tsy matahotra !', 'Vy be ity bus ity !'],
    cooldownSec: 4.0,
    priority: 2,
    tag: 'Blindage',
    colorCss: '#2dd4bf',
  },
  smoke: {
    lines: ['Setroka be ao aoriana !', 'Tsy mahita lalana ry zareo !'],
    cooldownSec: 4.5,
    priority: 1,
    tag: 'Fumée',
    colorCss: '#a78bfa',
  },
  ko: {
    lines: ['Maty izy !', 'Voa ilay zalah !'],
    cooldownSec: 2.2,
    priority: 3,
    tag: 'K.O.',
    colorCss: '#f59e0b',
  },
  repair: {
    lines: ['Atao tsara ny bus !', 'Salama tsara indray !'],
    cooldownSec: 4.5,
    priority: 2,
    tag: 'Garage',
    colorCss: '#34d399',
  },
  crash: {
    lines: ['Aza voadona !', 'Misy loza !'],
    cooldownSec: 4.8,
    priority: 1,
    tag: 'Choc',
    colorCss: '#f87171',
  },
  low_hp: {
    lines: ['Potika ny bus e !', 'Mitandrema ry zalah !'],
    cooldownSec: 12.0,
    priority: 2,
    tag: 'Carrosserie',
    colorCss: '#ef4444',
  },
  route_switch: {
    lines: ['Niova lalana tsika !', 'Trajet vaovao zalah !'],
    cooldownSec: 2.0,
    priority: 2,
    tag: 'Trajet 194',
    colorCss: '#f4c414',
  },
  bonus: {
    lines: ['Bonus tsara be !', 'Misy fitaovana !'],
    cooldownSec: 4.2,
    priority: 1,
    tag: 'Bonus',
    colorCss: '#34d399',
  },
  final_lap: {
    lines: ['Fihodinana farany zalah !'],
    cooldownSec: 15.0,
    priority: 3,
    tag: 'Dernier tour',
    colorCss: '#facc15',
  },
  victory: {
    lines: ['Nandresy tsika ! Tompondaka !'],
    cooldownSec: 3.0,
    priority: 3,
    tag: 'Victoire',
    colorCss: '#34d399',
  },
  finish: {
    lines: ['Tonga ihany tsika zalah !'],
    cooldownSec: 3.0,
    priority: 3,
    tag: 'Arrivée',
    colorCss: '#60a5fa',
  },
  eliminated: {
    lines: ['Vita ny bus e...'],
    cooldownSec: 3.0,
    priority: 3,
    tag: 'Hors course',
    colorCss: '#ef4444',
  },
  passenger: {
    lines: ['Tongasoa ! Misy toerana !', 'Mandehana faingana zalah !'],
    cooldownSec: 3.8,
    priority: 2,
    tag: 'Passagers',
    colorCss: '#f4c414',
  },
  pothole: {
    lines: ['Lavaka be ny lalana !', 'Aza mandeha mafy eto e !'],
    cooldownSec: 5.5,
    priority: 1,
    tag: 'Nid-de-poule',
    colorCss: '#fb923c',
  },
  drift_boost: {
    lines: ['Mirehitra ny kodiarana !', 'Tsara be ny virage !'],
    cooldownSec: 4.5,
    priority: 2,
    tag: 'Turbo drift',
    colorCss: '#38bdf8',
  },
  weather_rain: {
    lines: ['Avy ny orana e, malama !'],
    cooldownSec: 5.0,
    priority: 2,
    tag: 'Météo',
    colorCss: '#60a5fa',
  },
  weather_night: {
    lines: ['Lasa alina tsika, areheto ny jiro !'],
    cooldownSec: 5.0,
    priority: 2,
    tag: 'Météo',
    colorCss: '#a78bfa',
  },
  weather_sunset: {
    lines: ['Tsara ny masoandro mody eo amin’ny Rova !'],
    cooldownSec: 5.0,
    priority: 2,
    tag: 'Météo',
    colorCss: '#fb923c',
  },
  near_miss: {
    lines: ['Voatazona tsara !', 'Kely sisa e !'],
    cooldownSec: 3.2,
    priority: 1,
    tag: 'Frôlement',
    colorCss: '#38bdf8',
  },
  elimination_cut: {
    lines: ['Misy voaroaka ! Alefa !', 'Aza mijanona farany !'],
    cooldownSec: 4.0,
    priority: 3,
    tag: 'Élimination',
    colorCss: '#ef4444',
  },
  express_bonus: {
    lines: ['Mbola manam-potoana tsika !', 'Faingana zalah !'],
    cooldownSec: 4.0,
    priority: 2,
    tag: 'Express +8s',
    colorCss: '#38bdf8',
  },
  pedestrian: {
    lines: ['Tandremo olona miampita !', 'Mitanila e !'],
    cooldownSec: 4.2,
    priority: 2,
    tag: 'Piéton !',
    colorCss: '#facc15',
  },
  pedestrian_cleared: {
    lines: ['Misaotra e ! Maika izahay !'],
    cooldownSec: 3.5,
    priority: 1,
    tag: 'Klaxon OK',
    colorCss: '#34d399',
  },
  roadwork: {
    lines: ['Misy asa lalana eto !', 'Déviation zalah !'],
    cooldownSec: 5.5,
    priority: 2,
    tag: 'Travaux',
    colorCss: '#fb923c',
  },
  speed_bump: {
    lines: ['Dos-d’âne be e !', 'Tsindrio ny frein !'],
    cooldownSec: 5.0,
    priority: 1,
    tag: 'Dos-d’âne',
    colorCss: '#f4c414',
  },
  bridge: {
    lines: ['Tetezana tery ny Ikopa !', 'Mitandrema eo ambonin’ny tetezana !'],
    cooldownSec: 12.0,
    priority: 2,
    tag: 'Pont Ikopa',
    colorCss: '#60a5fa',
  },
};

export function createVoiceGateState(): VoiceGateState {
  return {
    lastGlobalMs: -Infinity,
    lastGlobalPriority: 0,
    lastByEventMs: {},
  };
}

export function canTriggerVoice(
  state: VoiceGateState,
  event: VoiceEventKey,
  nowMs: number
): boolean {
  const spec = MALAGASY_VOICES[event];
  const lastEventMs = state.lastByEventMs[event] ?? -Infinity;
  if (nowMs - lastEventMs < spec.cooldownSec * 1000) {
    return false;
  }

  const sinceGlobal = nowMs - state.lastGlobalMs;
  if (sinceGlobal < GLOBAL_VOICE_COOLDOWN_MS) {
    // Une réplique prioritaire (ex. Départ, K.O., Touché, Victoire) peut interrompre une réplique mineure
    return spec.priority > state.lastGlobalPriority && spec.priority >= 2;
  }

  return true;
}

export function pickVoiceLine(
  event: VoiceEventKey,
  rngValue: number = Math.random()
): string {
  const lines = MALAGASY_VOICES[event].lines;
  const clamped = Math.max(0, Math.min(0.9999, rngValue));
  const idx = Math.floor(clamped * lines.length);
  return lines[idx];
}

export function recordVoiceTrigger(
  state: VoiceGateState,
  event: VoiceEventKey,
  nowMs: number
): void {
  state.lastGlobalMs = nowMs;
  state.lastGlobalPriority = MALAGASY_VOICES[event].priority;
  state.lastByEventMs[event] = nowMs;
}

export const VOICES_BASE_URL = '/voices';

export const MUSIC_TRACK_FILES = {
  menu: 'menu_music.mp3',
  garage: 'garage_music.mp3',
} as const;

export type MusicScene = 'menu' | 'garage' | 'off';

export interface VoiceFileEntry {
  event: VoiceEventKey;
  index: number;
  fileName: string;
  url: string;
  text: string;
  tag: string;
}

/** Renvoie le nom de fichier attendu dans public/voices/, ex. start_1.mp3 */
export function getVoiceClipFileName(event: VoiceEventKey, lineIndex: number): string {
  const safeIndex = Math.max(0, Math.floor(lineIndex));
  return `${event}_${safeIndex + 1}.mp3`;
}

/** Renvoie l'URL publique du clip vocal, ex. /voices/start_1.mp3 */
export function getVoiceClipUrl(event: VoiceEventKey, lineIndex: number): string {
  return `${VOICES_BASE_URL}/${getVoiceClipFileName(event, lineIndex)}`;
}

/** Choisit une réplique et renvoie aussi son index, nom de fichier et URL audio. */
export function pickVoiceLineWithIndex(
  event: VoiceEventKey,
  rngValue: number = Math.random()
): { text: string; index: number; fileName: string; url: string } {
  const lines = MALAGASY_VOICES[event].lines;
  const clamped = Math.max(0, Math.min(0.9999, rngValue));
  const index = Math.floor(clamped * lines.length);
  const fileName = getVoiceClipFileName(event, index);
  return {
    text: lines[index],
    index,
    fileName,
    url: `${VOICES_BASE_URL}/${fileName}`,
  };
}

/** Liste complète des 60 fichiers vocaux attendus dans public/voices/. */
export function getAllVoiceFileEntries(): VoiceFileEntry[] {
  const entries: VoiceFileEntry[] = [];
  (Object.keys(MALAGASY_VOICES) as VoiceEventKey[]).forEach((event) => {
    const spec = MALAGASY_VOICES[event];
    spec.lines.forEach((text, index) => {
      const fileName = getVoiceClipFileName(event, index);
      entries.push({
        event,
        index,
        fileName,
        url: `${VOICES_BASE_URL}/${fileName}`,
        text,
        tag: spec.tag,
      });
    });
  });
  return entries;
}

