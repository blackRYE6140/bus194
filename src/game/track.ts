import { ROAD_HALF_WIDTH, TRACK_LENGTH, type RouteKey } from './config';

export interface TrackSample {
  /** Courbure horizontale (rad/m approx) : > 0 virage à droite, < 0 virage à gauche */
  curvature: number;
  /** Pente verticale dy/ds : > 0 montée, < 0 descente */
  slope: number;
  /** Demi-largeur roulable (réduite sur le pont de Tetezana / Ambodimita) */
  halfWidth: number;
  /** Indique un pont métallique étroit au-dessus d'un cours d'eau */
  isBridge: boolean;
  /** Indique une section longeant directement la rivière Ikopa (Route Digue uniquement) */
  hasSideRiver: boolean;
  /** Nom du tronçon réel d'Antananarivo */
  zoneName: string;
}

export interface RoadOffset {
  x: number;
  y: number;
}

export const BRIDGE_HALF_WIDTH = 8.4;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Échantillonne la géométrie procédurale RÉELLE de chacune des 3 branches Bus 194 (840m) :
 * - Départ commun plat : Andranomena -> pont étroit Tetezana / Ambodimita
 * - 194 Bleu : Anosisoa -> Alarobia -> Cité Analamahitsy -> Nanisana -> Fort Duchesne -> Mausolée
 * - 194 Rouge : Anosisoa -> Andraharo -> Ankorondrano (large boulevard) -> Ambodivona -> Behoririka -> Mausolée
 * - 194 Vert : Route Digue (plat, Ikopa à gauche) -> Gare Maki -> Lac Anosy -> Analakely -> Côte d'Ambanidia -> Antanimora
 */
export function sampleTrack(
  distance: number,
  lapLength = TRACK_LENGTH,
  routeKey: RouteKey = 'bleu'
): TrackSample {
  const s = ((distance % lapLength) + lapLength) % lapLength;

  // Tronçon commun à toutes les branches 194 : Andranomena -> Pont Tetezana (Ambodimita)
  if (s < 75) {
    return {
      curvature: 0,
      slope: 0,
      halfWidth: ROAD_HALF_WIDTH,
      isBridge: false,
      hasSideRiver: false,
      zoneName: 'Andranomena',
    };
  }
  if (s < 155) {
    const isBridge = s >= 92 && s <= 140;
    const narrowIn = smoothstep(75, 96, s);
    const narrowOut = 1 - smoothstep(136, 155, s);
    const narrowFactor = Math.min(narrowIn, narrowOut);
    return {
      curvature: 0,
      slope: 0,
      halfWidth: ROAD_HALF_WIDTH - (ROAD_HALF_WIDTH - BRIDGE_HALF_WIDTH) * narrowFactor,
      isBridge,
      hasSideRiver: false,
      zoneName: 'Pont de Tetezana (Ambodimita)',
    };
  }

  if (routeKey === 'rouge') {
    if (s < 285) {
      const env = Math.sin(((s - 155) / 130) * Math.PI);
      return {
        curvature: -env * 0.0044, // Virage net à gauche en montée
        slope: env * 0.056,
        halfWidth: ROAD_HALF_WIDTH,
        isBridge: false,
        hasSideRiver: false,
        zoneName: 'Anosisoa — Ambohimanarina',
      };
    }
    if (s < 415) {
      const env = Math.sin(((s - 285) / 130) * Math.PI);
      return {
        curvature: env * 0.0038, // Courbe marquée à droite vers Andraharo / STAR
        slope: 0.025 * Math.cos(((s - 285) / 130) * Math.PI),
        halfWidth: ROAD_HALF_WIDTH,
        isBridge: false,
        hasSideRiver: false,
        zoneName: 'Alarobia — Andraharo',
      };
    }
    if (s < 615) {
      // Grand boulevard plat d'Ankorondrano avec S large fluide
      const t = (s - 415) / 200;
      return {
        curvature: Math.sin(t * Math.PI * 2) * 0.0042,
        slope: 0,
        halfWidth: ROAD_HALF_WIDTH,
        isBridge: false,
        hasSideRiver: false,
        zoneName: 'Ankorondrano',
      };
    }
    if (s < 735) {
      const env = Math.sin(((s - 615) / 120) * Math.PI);
      return {
        curvature: env * 0.0052, // Grand tournant droite + montée Ambodivona / Behoririka
        slope: env * 0.088,
        halfWidth: ROAD_HALF_WIDTH,
        isBridge: false,
        hasSideRiver: false,
        zoneName: 'Ambodivona — Behoririka',
      };
    }
    const env = Math.sin(((s - 735) / 105) * Math.PI);
    return {
      curvature: -env * 0.0042,
      slope: -env * 0.075,
      halfWidth: ROAD_HALF_WIDTH,
      isBridge: false,
      hasSideRiver: false,
      zoneName: 'Descente du Mausolée',
    };
  }

  if (routeKey === 'vert') {
    if (s < 370) {
      // Longue portion authentiquement plate le long de la rivière Ikopa (Route Digue)
      const env = Math.sin(((s - 155) / 215) * Math.PI);
      return {
        curvature: env * 0.0012,
        slope: 0,
        halfWidth: ROAD_HALF_WIDTH,
        isBridge: false,
        hasSideRiver: true,
        zoneName: 'Route Digue (Ikopa)',
      };
    }
    if (s < 465) {
      const env = Math.sin(((s - 370) / 95) * Math.PI);
      return {
        curvature: env * 0.0054, // Grand virage prononcé à droite Gare Maki
        slope: 0,
        halfWidth: ROAD_HALF_WIDTH,
        isBridge: false,
        hasSideRiver: false,
        zoneName: 'Andohatapenaka (Gare Maki)',
      };
    }
    if (s < 570) {
      const env = Math.sin(((s - 465) / 105) * Math.PI);
      return {
        curvature: -env * 0.0042, // Contournement gauche du Lac Anosy en légère montée
        slope: env * 0.048,
        halfWidth: ROAD_HALF_WIDTH,
        isBridge: false,
        hasSideRiver: false,
        zoneName: 'Lac Anosy — Mahamasina',
      };
    }
    if (s < 675) {
      const env = Math.sin(((s - 570) / 105) * Math.PI);
      return {
        curvature: env * 0.0018, // Avenue quasi plate Soarano / Analakely
        slope: env * 0.015,
        halfWidth: ROAD_HALF_WIDTH,
        isBridge: false,
        hasSideRiver: false,
        zoneName: 'Soarano — Analakely',
      };
    }
    if (s < 765) {
      const env = Math.sin(((s - 675) / 90) * Math.PI);
      return {
        curvature: -env * 0.005, // Forte montée sinueuse d'Ambanidia / Ambatoroka
        slope: env * 0.118,
        halfWidth: ROAD_HALF_WIDTH,
        isBridge: false,
        hasSideRiver: false,
        zoneName: "Côte d'Ambanidia",
      };
    }
    const env = Math.sin(((s - 765) / 75) * Math.PI);
    return {
      curvature: env * 0.0038,
      slope: -env * 0.095,
      halfWidth: ROAD_HALF_WIDTH,
      isBridge: false,
      hasSideRiver: false,
      zoneName: 'Antsakaviro — Antanimora',
    };
  }

  // 194 BLEU (par défaut) : Anosisoa -> Alarobia -> Cité Analamahitsy -> Nanisana -> Fort Duchesne -> Mausolée
  if (s < 285) {
    const env = Math.sin(((s - 155) / 130) * Math.PI);
    return {
      curvature: env * 0.0046, // Tournant droite en montée vers Ambohimanarina
      slope: env * 0.072,
      halfWidth: ROAD_HALF_WIDTH,
      isBridge: false,
      hasSideRiver: false,
      zoneName: 'Anosisoa — Ambohimanarina',
    };
  }
  if (s < 460) {
    const env = Math.sin(((s - 285) / 175) * Math.PI);
    return {
      curvature: -env * 0.0038, // Descente rapide à gauche vers Anosivavaka & Alarobia
      slope: -env * 0.052,
      halfWidth: ROAD_HALF_WIDTH,
      isBridge: false,
      hasSideRiver: false,
      zoneName: 'Anosivavaka — Alarobia',
    };
  }
  if (s < 640) {
    // Chicane vallonnée Cité Analamahitsy -> Nanisana
    const t = (s - 460) / 180;
    return {
      curvature: Math.sin(t * Math.PI * 2) * 0.0052,
      slope: Math.sin(t * Math.PI * 2) * 0.058,
      halfWidth: ROAD_HALF_WIDTH,
      isBridge: false,
      hasSideRiver: false,
      zoneName: 'Analamahitsy — Nanisana',
    };
  }
  if (s < 755) {
    const env = Math.sin(((s - 640) / 115) * Math.PI);
    return {
      curvature: env * 0.0046, // Grosse montée vers Ampasampito / Fort Duchesne
      slope: env * 0.108,
      halfWidth: ROAD_HALF_WIDTH,
      isBridge: false,
      hasSideRiver: false,
      zoneName: 'Ampasampito — Fort Duchesne',
    };
  }
  const env = Math.sin(((s - 755) / 85) * Math.PI);
  return {
    curvature: -env * 0.0036,
    slope: -env * 0.085,
    halfWidth: ROAD_HALF_WIDTH,
    isBridge: false,
    hasSideRiver: false,
    zoneName: 'Rond-Point Mausolée',
  };
}

/**
 * Intègre la courbure et la pente depuis la position du joueur (playerDist)
 * jusqu'à une distance donnée (targetDist), pour obtenir le décalage visuel (x, y)
 * relatif à la caméra en ligne de mire.
 */
export function computeRelativeRoadOffset(
  playerDist: number,
  targetDist: number,
  routeKey: RouteKey = 'bleu'
): RoadOffset {
  const relDist = targetDist - playerDist;
  if (Math.abs(relDist) < 0.5) return { x: 0, y: 0 };

  const dir = relDist >= 0 ? 1 : -1;
  const total = Math.min(420, Math.abs(relDist));
  const steps = Math.max(4, Math.min(28, Math.ceil(total / 14)));
  const ds = (total / steps) * dir;

  let curDx = 0;
  let curX = 0;
  let curY = 0;
  let d = playerDist;

  for (let i = 0; i < steps; i++) {
    const sample = sampleTrack(d + ds * 0.5, TRACK_LENGTH, routeKey);
    curDx += sample.curvature * ds;
    curX += curDx * ds;
    curY += sample.slope * ds;
    d += ds;
  }

  return { x: curX, y: curY };
}
