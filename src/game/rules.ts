import {
  CAMERA_VIEW_ORDER,
  COUNTDOWN_STEP_SEC,
  COUNTDOWN_TOTAL_SEC,
  ROUTE_ORDER,
  TRACK_LENGTH,
  TOTAL_LAPS,
  WEATHER_ORDER,
  type CameraViewKey,
  type CountdownStep,
  type RouteKey,
  type WeatherKey,
} from './config';

export function getNextRouteKey(current: RouteKey): RouteKey {
  const idx = ROUTE_ORDER.indexOf(current);
  return ROUTE_ORDER[(idx + 1) % ROUTE_ORDER.length];
}

export function getNextWeatherKey(current: WeatherKey): WeatherKey {
  const idx = WEATHER_ORDER.indexOf(current);
  return WEATHER_ORDER[(idx + 1) % WEATHER_ORDER.length];
}

export function getNextCameraView(current: CameraViewKey): CameraViewKey {
  const idx = CAMERA_VIEW_ORDER.indexOf(current);
  return CAMERA_VIEW_ORDER[(idx + 1) % CAMERA_VIEW_ORDER.length];
}

export function clampComboMultiplier(combo: number): number {
  return Math.max(1, Math.min(6, Math.floor(combo)));
}

export function findLastActiveRacer<T extends SortableRacer>(racers: T[]): T | null {
  const alive = racers.filter((r) => !r.eliminated);
  if (alive.length <= 1) return null;
  alive.sort((a, b) => a.distance - b.distance);
  return alive[0];
}

export interface RouteProgressInfo {
  stopIndex: number;
  nextIndex: number;
  currentStop: string;
  nextStop: string;
  quartier: string;
}

/**
 * Calcule l'arrêt courant, le prochain arrêt et le quartier traversé sur un tour
 * de piste (840m par défaut) en fonction de la distance parcourue.
 */
export function getRouteProgress(
  distance: number,
  stops: string[],
  quartiers: string[],
  lapLength = TRACK_LENGTH
): RouteProgressInfo {
  const safeStops = stops.length > 0 ? stops : ['Terminus Andranomena'];
  const count = safeStops.length;
  const lapDist = ((distance % lapLength) + lapLength) % lapLength;
  const stopIndex = Math.min(count - 1, Math.floor((lapDist / lapLength) * count));
  const nextIndex = (stopIndex + 1) % count;
  return {
    stopIndex,
    nextIndex,
    currentStop: safeStops[stopIndex],
    nextStop: safeStops[nextIndex],
    quartier: quartiers[stopIndex] ?? 'Antananarivo',
  };
}

export interface SortableRacer {
  id: string;
  name: string;
  isPlayer: boolean;
  eliminated: boolean;
  distance: number;
  finishTime?: number;
}

export interface StandingEntry {
  rank: number;
  rankLabel: string;
  id: string;
  name: string;
  isPlayer: boolean;
  eliminated: boolean;
  statusText: string;
}

export interface FloatingLabelProjection {
  visible: boolean;
  screenX: number;
  screenY: number;
  scale: number;
  opacity: number;
  distanceMeters: number;
}

export function formatTime(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
}

export function formatRank(indexZeroBased: number): string {
  return indexZeroBased === 0 ? '1er' : `${indexZeroBased + 1}e`;
}

export function computeLap(distance: number, trackLength = TRACK_LENGTH, totalLaps = TOTAL_LAPS): number {
  if (distance <= 0) return 1;
  return Math.min(totalLaps, Math.floor(distance / trackLength) + 1);
}

export function sortRacers<T extends SortableRacer>(racers: T[]): T[] {
  return [...racers].sort((a, b) => {
    if (a.eliminated && !b.eliminated) return 1;
    if (!a.eliminated && b.eliminated) return -1;
    return b.distance - a.distance;
  });
}

export function buildStandings(racers: SortableRacer[], playerDistance: number, raceTime: number): StandingEntry[] {
  const sorted = sortRacers(racers);
  return sorted.map((racer, idx) => {
    let statusText = '';
    if (racer.eliminated) {
      statusText = 'Éliminé (K.O.)';
    } else if (racer.isPlayer) {
      statusText = formatTime(raceTime);
    } else {
      const diffDist = Math.max(1, Math.round(Math.abs(playerDistance - racer.distance) / 15));
      if (racer.distance >= playerDistance) {
        statusText = formatTime(Math.max(10, raceTime - diffDist * 0.4));
      } else {
        statusText = `+${(diffDist * 0.4).toFixed(1)}s`;
      }
    }

    return {
      rank: idx + 1,
      rankLabel: formatRank(idx),
      id: racer.id,
      name: racer.name,
      isPlayer: racer.isPlayer,
      eliminated: racer.eliminated,
      statusText,
    };
  });
}

/**
 * Calcule l'étape actuelle du compte à rebours façon Blur (3 - 2 - 1 - GO !).
 * elapsed >= COUNTDOWN_TOTAL_SEC signifie que la course démarre.
 */
export function getCountdownStep(elapsedSec: number): {
  step: CountdownStep;
  stepIndex: number; // 0 => '3', 1 => '2', 2 => '1', 3 => 'GO'
  shouldStartRace: boolean;
  progress: number; // 0..1 sur l'étape en cours
} {
  if (elapsedSec < 0) {
    return { step: '3', stepIndex: 0, shouldStartRace: false, progress: 0 };
  }
  if (elapsedSec >= COUNTDOWN_TOTAL_SEC) {
    return { step: 'GO', stepIndex: 3, shouldStartRace: true, progress: 1 };
  }

  const stepIndex = Math.min(2, Math.floor(elapsedSec / COUNTDOWN_STEP_SEC));
  const steps: Array<'3' | '2' | '1'> = ['3', '2', '1'];
  const progress = (elapsedSec - stepIndex * COUNTDOWN_STEP_SEC) / COUNTDOWN_STEP_SEC;

  return {
    step: steps[stepIndex],
    stepIndex,
    shouldStartRace: false,
    progress,
  };
}

/**
 * Projette les coordonnées NDC (-1..1) d'un bus adverse vers les coordonnées
 * écran CSS et calcule la lisibilité (échelle / opacité) du nom flottant.
 */
export function computeFloatingLabelProjection(params: {
  ndcX: number;
  ndcY: number;
  ndcZ: number;
  viewportWidth: number;
  viewportHeight: number;
  distanceDelta: number; // rival.distance - player.distance (> 0 devant le joueur)
  eliminated: boolean;
  maxVisibleDistance?: number;
}): FloatingLabelProjection {
  const maxDist = params.maxVisibleDistance ?? 195;

  if (
    params.eliminated ||
    params.ndcZ < -1 ||
    params.ndcZ > 1 ||
    params.distanceDelta < -12 ||
    params.distanceDelta > maxDist
  ) {
    return {
      visible: false,
      screenX: -9999,
      screenY: -9999,
      scale: 0,
      opacity: 0,
      distanceMeters: Math.round(params.distanceDelta),
    };
  }

  const rawX = (params.ndcX * 0.5 + 0.5) * params.viewportWidth;
  const rawY = (-params.ndcY * 0.5 + 0.5) * params.viewportHeight;

  const padX = 54;
  const padTop = 64;
  const padBottom = 108;

  if (rawX < -40 || rawX > params.viewportWidth + 40 || rawY < -40 || rawY > params.viewportHeight + 20) {
    return {
      visible: false,
      screenX: -9999,
      screenY: -9999,
      scale: 0,
      opacity: 0,
      distanceMeters: Math.round(params.distanceDelta),
    };
  }

  const screenX = Math.max(padX, Math.min(params.viewportWidth - padX, rawX));
  const screenY = Math.max(padTop, Math.min(params.viewportHeight - padBottom, rawY));

  const absDist = Math.abs(params.distanceDelta);
  const t = Math.min(1, Math.max(0, (absDist - 12) / (maxDist - 12)));
  const scale = Number((1.0 - t * 0.3).toFixed(3));
  const opacity = Number((absDist > maxDist - 35 ? (maxDist - absDist) / 35 : 1.0).toFixed(3));

  return {
    visible: opacity > 0.05,
    screenX,
    screenY,
    scale,
    opacity: Math.max(0, Math.min(1, opacity)),
    distanceMeters: Math.round(params.distanceDelta),
  };
}

/**
 * Calcule le prochain état Pause/Reprise de manière déterministe.
 */
export function resolvePauseTransition(
  currentPhase: 'MENU' | 'COUNTDOWN' | 'RACING' | 'PAUSED' | 'FINISHED',
  resumePhase: 'COUNTDOWN' | 'RACING'
): {
  nextPhase: 'MENU' | 'COUNTDOWN' | 'RACING' | 'PAUSED' | 'FINISHED';
  nextResumePhase: 'COUNTDOWN' | 'RACING';
  changed: boolean;
} {
  if (currentPhase === 'RACING' || currentPhase === 'COUNTDOWN') {
    return {
      nextPhase: 'PAUSED',
      nextResumePhase: currentPhase,
      changed: true,
    };
  }
  if (currentPhase === 'PAUSED') {
    return {
      nextPhase: resumePhase,
      nextResumePhase: resumePhase,
      changed: true,
    };
  }
  return {
    nextPhase: currentPhase,
    nextResumePhase: resumePhase,
    changed: false,
  };
}

/**
 * Convertit un état de phase du jeu vers document.body.dataset.state.
 */
export function mapPhaseToBodyState(
  phase: 'MENU' | 'COUNTDOWN' | 'RACING' | 'PAUSED' | 'FINISHED'
): 'title' | 'playing' | 'paused' | 'gameover' {
  switch (phase) {
    case 'MENU':
      return 'title';
    case 'COUNTDOWN':
    case 'RACING':
      return 'playing';
    case 'PAUSED':
      return 'paused';
    case 'FINISHED':
      return 'gameover';
  }
}

export function formatDistanceGap(distanceMeters: number): string {
  if (distanceMeters >= 0) return `+${distanceMeters} m`;
  return `${distanceMeters} m`;
}

export interface NameplateBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  visible: boolean;
}

/**
 * Évite que deux noms flottants ne se chevauchent à l'écran en décalant
 * verticalement vers le haut les étiquettes les plus lointaines/basses en collision.
 */
export function resolveNameplateCollisions<T extends NameplateBox>(
  boxes: T[],
  minTopY = 72
): T[] {
  const placed: Array<{ x: number; y: number; width: number; height: number }> = [];
  // Tri de bas en haut : le bus le plus proche (en bas) garde sa position d'ancrage.
  const ordered = [...boxes].sort((a, b) => b.y - a.y);

  for (const box of ordered) {
    if (!box.visible) continue;
    let adjustedY = box.y;
    for (let attempt = 0; attempt < 6; attempt++) {
      const hit = placed.find(
        (p) =>
          Math.abs(p.x - box.x) < (p.width + box.width) * 0.52 &&
          Math.abs(p.y - adjustedY) < (p.height + box.height) * 0.58
      );
      if (!hit) break;
      adjustedY = Math.max(minTopY, hit.y - hit.height - 6);
    }
    box.y = adjustedY;
    placed.push({ x: box.x, y: box.y, width: box.width, height: box.height });
  }

  return boxes;
}

export interface ArrivalInfo {
  quartier: string;
  stop: string;
}

/**
 * Détermine dynamiquement le quartier et l'arrêt d'arrivée du bus selon la ligne active,
 * la distance parcourue et la fin réelle de partie (plus de "ROVA" statique).
 */
export function resolveArrivalQuartier(options: {
  survived: boolean;
  modeKey: 'course' | 'express' | 'elimination';
  distance: number;
  stops: string[];
  quartiers: string[];
  lapLength?: number;
}): ArrivalInfo {
  const { survived, modeKey, distance, stops, quartiers, lapLength = TRACK_LENGTH } = options;
  const safeStops = stops.length > 0 ? stops : ['Terminus Andranomena'];
  const safeQuartiers = quartiers.length > 0 ? quartiers : ['Antananarivo'];

  if (survived && modeKey === 'course') {
    const lastIdx = safeStops.length - 1;
    return {
      quartier: safeQuartiers[lastIdx] ?? safeQuartiers[safeQuartiers.length - 1] ?? 'Antananarivo',
      stop: safeStops[lastIdx] ?? safeStops[safeStops.length - 1] ?? 'Terminus',
    };
  }

  const prog = getRouteProgress(distance, safeStops, safeQuartiers, lapLength);
  return {
    quartier: prog.quartier,
    stop: prog.currentStop,
  };
}

/**
 * Génère un titre de fin de course dynamique basé sur le quartier réel d'arrivée.
 */
export function formatArrivalTitle(
  survived: boolean,
  rankLabel: string,
  quartier: string
): string {
  const q = quartier.trim() || 'Antananarivo';
  if (!survived) return `Panne à ${q} !`;
  return rankLabel === '1er' ? `Victoire à ${q} !` : `Arrivée à ${q} !`;
}

export interface CityLightingProfile {
  /** Intensité lumineuse des bâtiments & fenêtres de la ville (0..1.4) */
  cityWindows: number;
  /** Éclairage architectural chaud du Rova d'Antananarivo */
  rovaGlow: number;
  /** Luminosité des façades de la Tour Orange & Tana Water Front */
  towerGlow: number;
  /** Luminosité des enseignes d'entreprises & bureaux */
  corporateGlow: number;
  /** Guirlandes, lampadaires & fontaine du Kianja de l'Indépendance */
  kianjaLights: number;
  /** Éclairage de la Gare de Soarano & ODC Orange */
  soaranoOdcGlow: number;
  /** Projecteurs dorés de l'Ange Doré & berges du Lac Anosy */
  lacAnosyGlow: number;
  /** Halos de néons, lampadaires de rue & balises aériennes visibles */
  nightFixturesVisible: boolean;
  /** Ciel étoilé visible */
  starsVisible: boolean;
  /** Bande d'horizon coucher de soleil visible */
  sunsetHorizonOpacity: number;
  /** Teinte de rétroéclairage du panneau ANTANANARIVO */
  signTintHex: number;
  /** Teinte de l'eau du Lac Anosy */
  lacWaterHex: number;
}

/**
 * Calcule les niveaux d'illumination architecturale et urbaine d'Antananarivo
 * selon la météo sélectionnée (Jour / Soir / Pluie / Nuit).
 */
export function getCityLightingProfile(weatherKey: WeatherKey): CityLightingProfile {
  switch (weatherKey) {
    case 'night':
      return {
        cityWindows: 1.35,
        rovaGlow: 1.45,
        towerGlow: 1.38,
        corporateGlow: 1.42,
        kianjaLights: 1.5,
        soaranoOdcGlow: 1.4,
        lacAnosyGlow: 1.45,
        nightFixturesVisible: true,
        starsVisible: true,
        sunsetHorizonOpacity: 0,
        signTintHex: 0xffffff,
        lacWaterHex: 0x0a2e4a,
      };
    case 'sunset':
      return {
        cityWindows: 0.72,
        rovaGlow: 0.92,
        towerGlow: 0.8,
        corporateGlow: 0.78,
        kianjaLights: 0.95,
        soaranoOdcGlow: 0.86,
        lacAnosyGlow: 0.88,
        nightFixturesVisible: true,
        starsVisible: false,
        sunsetHorizonOpacity: 0.78,
        signTintHex: 0xfff7ed,
        lacWaterHex: 0x245d78,
      };
    case 'rain':
      return {
        cityWindows: 0.38,
        rovaGlow: 0.34,
        towerGlow: 0.42,
        corporateGlow: 0.48,
        kianjaLights: 0.45,
        soaranoOdcGlow: 0.44,
        lacAnosyGlow: 0.3,
        nightFixturesVisible: true,
        starsVisible: false,
        sunsetHorizonOpacity: 0,
        signTintHex: 0xe2e8f0,
        lacWaterHex: 0x1e4d5f,
      };
    case 'day':
    default:
      return {
        cityWindows: 0,
        rovaGlow: 0,
        towerGlow: 0,
        corporateGlow: 0.08,
        kianjaLights: 0,
        soaranoOdcGlow: 0.05,
        lacAnosyGlow: 0,
        nightFixturesVisible: false,
        starsVisible: false,
        sunsetHorizonOpacity: 0,
        signTintHex: 0xf8fafc,
        lacWaterHex: 0x0e7490,
      };
  }
}
