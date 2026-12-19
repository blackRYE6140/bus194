import type { RouteKey } from './config';

export type LandmarkStyle =
  | 'tower'
  | 'mall'
  | 'station_odc'
  | 'kianja'
  | 'lake'
  | 'bus_terminal'
  | 'fuel_station'
  | 'brewery'
  | 'bank'
  | 'factory'
  | 'showroom'
  | 'supermarket'
  | 'monument'
  | 'telecom'
  | 'river_digue';

export type WaterKind = 'none' | 'ikopa_digue' | 'lac_anosy' | 'twf_pond';

export interface LandmarkSpec {
  id: string;
  name: string;
  quartier: string;
  address: string;
  routeKeys: RouteKey[];
  /** Côté par rapport à la route : -1 gauche (ouest), +1 droite (est) */
  side: -1 | 1;
  /** Position Z initiale sur la boucle de 840m */
  z: number;
  /** Décalage latéral supplémentaire depuis le bord de la chaussée (en mètres) */
  extraOffsetX: number;
  style: LandmarkStyle;
  waterKind: WaterKind;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
}

/**
 * Registre géographique vérifié des monuments, entreprises et points d'eau
 * répartis STRICTEMENT sur leurs quartiers et branches réelles de la ligne Bus 194.
 *
 * - L'Ikopa le long de la route (Route Digue) n'apparaît QUE sur 194 Vert.
 * - Le Lac Anosy (Anosy / Mahamasina) n'apparaît QUE sur 194 Vert.
 * - Les branches 194 Bleu et 194 Rouge ne traversent qu'un pont court (Tetezana),
 *   à l'exception du petit bassin décoratif propre au Tana Water Front (194 Rouge).
 */
export const REAL_LANDMARKS: LandmarkSpec[] = [
  // === 194 BLEU : Andranomena -> Analamahitsy -> Nanisana -> Fort Duchesne -> Mausolée ===
  {
    id: 'jovena_anosisoa_b',
    name: 'JOVENA',
    quartier: 'Anosisoa',
    address: 'RN4 · Anosisoa',
    routeKeys: ['bleu', 'rouge'],
    side: 1,
    z: -195,
    extraOffsetX: 16,
    style: 'fuel_station',
    waterKind: 'none',
    primaryHex: '#E84A27',
    secondaryHex: '#1D4ED8',
    accentHex: '#FACC15',
  },
  {
    id: 'sanifer_alarobia',
    name: 'SANIFER',
    quartier: 'Alarobia',
    address: 'Route de Tsarasaotra · Alarobia',
    routeKeys: ['bleu'],
    side: 1,
    z: -420,
    extraOffsetX: 21,
    style: 'showroom',
    waterKind: 'none',
    primaryHex: '#DC2626',
    secondaryHex: '#1E3A8A',
    accentHex: '#F8FAFC',
  },
  {
    id: 'galana_analamahitsy',
    name: 'GALANA',
    quartier: 'Analamahitsy',
    address: 'Cité Analamahitsy',
    routeKeys: ['bleu'],
    side: -1,
    z: -515,
    extraOffsetX: 16,
    style: 'fuel_station',
    waterKind: 'none',
    primaryHex: '#004B87',
    secondaryHex: '#E11D48',
    accentHex: '#FACC15',
  },
  {
    id: 'bni_nanisana',
    name: 'BNI MADAGASCAR',
    quartier: 'Nanisana',
    address: 'Avenue de Nanisana',
    routeKeys: ['bleu'],
    side: 1,
    z: -605,
    extraOffsetX: 20,
    style: 'bank',
    waterKind: 'none',
    primaryHex: '#01758A',
    secondaryHex: '#F05645',
    accentHex: '#EBFFFC',
  },
  {
    id: 'mausolee_avaradoha',
    name: 'MAUSOLÉE',
    quartier: 'Mausolée',
    address: 'Rond-Point Mausolée · Avaradoha',
    routeKeys: ['bleu', 'rouge'],
    side: -1,
    z: -770,
    extraOffsetX: 24,
    style: 'monument',
    waterKind: 'none',
    primaryHex: '#EAE4D8',
    secondaryHex: '#94A3B8',
    accentHex: '#FBBF24',
  },

  // === 194 ROUGE : Andranomena -> Ankorondrano -> Ambodivona -> Behoririka -> Mausolée ===
  {
    id: 'star_andraharo',
    name: 'STAR MADAGASCAR',
    quartier: 'Andraharo',
    address: 'Andranomahery / Andraharo',
    routeKeys: ['rouge'],
    side: 1,
    z: -305,
    extraOffsetX: 22,
    style: 'brewery',
    waterKind: 'none',
    primaryHex: '#C81D25',
    secondaryHex: '#F8FAFC',
    accentHex: '#0B7A3B',
  },
  {
    id: 'savonnerie_ankorondrano',
    name: 'SAVONNERIE TROPICALE',
    quartier: 'Ankorondrano',
    address: 'Zone Industrielle · Ankorondrano',
    routeKeys: ['rouge'],
    side: -1,
    z: -380,
    extraOffsetX: 22,
    style: 'factory',
    waterKind: 'none',
    primaryHex: '#15803D',
    secondaryHex: '#FEF3C7',
    accentHex: '#EAB308',
  },
  {
    id: 'tour_redland',
    name: 'TOUR REDLAND',
    quartier: 'Ankorondrano',
    address: 'Rue Ravoninahitriniarivo · Ankorondrano',
    routeKeys: ['rouge'],
    side: 1,
    z: -445,
    extraOffsetX: 28,
    style: 'tower',
    waterKind: 'none',
    primaryHex: '#86909C',
    secondaryHex: '#3F5368',
    accentHex: '#FF7900',
  },
  {
    id: 'tana_water_front',
    name: 'TANA WATER FRONT',
    quartier: 'Ambodivona',
    address: 'Ambodivona / Ankorondrano',
    routeKeys: ['rouge'],
    side: 1,
    z: -520,
    extraOffsetX: 24,
    style: 'mall',
    waterKind: 'twf_pond',
    primaryHex: '#E7E0D2',
    secondaryHex: '#16456E',
    accentHex: '#38BDF8',
  },
  {
    id: 'yas_telma_ankorondrano',
    name: 'YAS / TELMA',
    quartier: 'Ankorondrano',
    address: 'Campus Axian · Ankorondrano',
    routeKeys: ['rouge'],
    side: -1,
    z: -510,
    extraOffsetX: 21,
    style: 'telecom',
    waterKind: 'none',
    primaryHex: '#0F172A',
    secondaryHex: '#06B6D4',
    accentHex: '#EF4444',
  },
  {
    id: 'orange_hq_ankorondrano',
    name: 'ORANGE MADAGASCAR',
    quartier: 'Ankorondrano',
    address: 'Siège Ankorondrano',
    routeKeys: ['rouge'],
    side: -1,
    z: -595,
    extraOffsetX: 20,
    style: 'telecom',
    waterKind: 'none',
    primaryHex: '#141416',
    secondaryHex: '#FF7900',
    accentHex: '#FFFFFF',
  },
  {
    id: 'sanifer_ankorondrano',
    name: 'SANIFER',
    quartier: 'Ankorondrano',
    address: 'Boulevard Ankorondrano',
    routeKeys: ['rouge'],
    side: 1,
    z: -610,
    extraOffsetX: 21,
    style: 'showroom',
    waterKind: 'none',
    primaryHex: '#DC2626',
    secondaryHex: '#1E3A8A',
    accentHex: '#F8FAFC',
  },
  {
    id: 'sg_ambodivona',
    name: 'SOCIÉTÉ GÉNÉRALE',
    quartier: 'Ambodivona',
    address: 'BFV-SG · Ambodivona',
    routeKeys: ['rouge'],
    side: 1,
    z: -675,
    extraOffsetX: 21,
    style: 'bank',
    waterKind: 'none',
    primaryHex: '#111827',
    secondaryHex: '#E11D48',
    accentHex: '#FFFFFF',
  },

  // === 194 VERT : Andranomena -> Route Digue (Ikopa) -> Andohatapenaka (Gare Maki) -> Lac Anosy -> Analakely -> Antanimora ===
  {
    id: 'ikopa_route_digue',
    name: "RIVIÈRE IKOPA · DIGUE",
    quartier: 'Route Digue',
    address: 'Digue ouest d’Antananarivo',
    routeKeys: ['vert'],
    side: -1,
    z: -240,
    extraOffsetX: 14,
    style: 'river_digue',
    waterKind: 'ikopa_digue',
    primaryHex: '#1D6B82',
    secondaryHex: '#3B7A2C',
    accentHex: '#8C6239',
  },
  {
    id: 'score_digue',
    name: 'SCORE DIGUE',
    quartier: 'Route Digue',
    address: 'Zone Commerciale · Route Digue',
    routeKeys: ['vert'],
    side: 1,
    z: -280,
    extraOffsetX: 21,
    style: 'supermarket',
    waterKind: 'none',
    primaryHex: '#E2E8F0',
    secondaryHex: '#DC2626',
    accentHex: '#FACC15',
  },
  {
    id: 'galana_digue',
    name: 'GALANA DIGUE',
    quartier: 'Andohatapenaka',
    address: 'Carrefour Route Digue',
    routeKeys: ['vert'],
    side: 1,
    z: -342,
    extraOffsetX: 16,
    style: 'fuel_station',
    waterKind: 'none',
    primaryHex: '#004B87',
    secondaryHex: '#E11D48',
    accentHex: '#FACC15',
  },
  {
    id: 'gare_maki',
    name: 'GARE MAKI',
    quartier: 'Andohatapenaka',
    address: 'Andohatapenaka II · Terminal National',
    routeKeys: ['vert'],
    side: 1,
    z: -415,
    extraOffsetX: 24,
    style: 'bus_terminal',
    waterKind: 'none',
    primaryHex: '#E2E8F0',
    secondaryHex: '#1D4ED8',
    accentHex: '#DC2626',
  },
  {
    id: 'lac_anosy',
    name: 'LAC ANOSY',
    quartier: 'Anosy / Mahamasina',
    address: 'Lac Anosy · Anjely Volamena',
    routeKeys: ['vert'],
    side: -1,
    z: -515,
    extraOffsetX: 30,
    style: 'lake',
    waterKind: 'lac_anosy',
    primaryHex: '#0E7490',
    secondaryHex: '#F8FAFC',
    accentHex: '#FBBF24',
  },
  {
    id: 'soarano_odc',
    name: 'GARE DE SOARANO & ODC',
    quartier: 'Soarano',
    address: 'Avenue de l’Indépendance · Soarano',
    routeKeys: ['vert'],
    side: -1,
    z: -608,
    extraOffsetX: 20,
    style: 'station_odc',
    waterKind: 'none',
    primaryHex: '#E8B959',
    secondaryHex: '#111827',
    accentHex: '#FF7900',
  },
  {
    id: 'kianja_analakely',
    name: "KIANJA DE L'INDÉPENDANCE",
    quartier: 'Analakely',
    address: "Lapan'ny Tanàna · Analakely",
    routeKeys: ['vert'],
    side: 1,
    z: -645,
    extraOffsetX: 27,
    style: 'kianja',
    waterKind: 'none',
    primaryHex: '#F7F4EF',
    secondaryHex: '#F1DCC4',
    accentHex: '#FC3D32',
  },
  {
    id: 'bni_analakely',
    name: 'BNI MADAGASCAR',
    quartier: 'Ambanidia',
    address: 'Axe Analakely / Anosy',
    routeKeys: ['vert'],
    side: -1,
    z: -718,
    extraOffsetX: 20,
    style: 'bank',
    waterKind: 'none',
    primaryHex: '#01758A',
    secondaryHex: '#F05645',
    accentHex: '#EBFFFC',
  },
];

export interface RouteComparisonSummary {
  sharedStart: string[];
  sharedEnd: string[];
  uniqueQuartiers: Record<RouteKey, string[]>;
}

/** Renvoie tous les monuments / entreprises appartenant réellement à une branche 194 donnée. */
export function getLandmarksForRoute(routeKey: RouteKey): LandmarkSpec[] {
  return REAL_LANDMARKS.filter((lm) => lm.routeKeys.includes(routeKey));
}

/** Compare les quartiers communs et spécifiques entre les 3 branches de la ligne 194. */
export function compareRouteQuartiers(
  quartiersByRoute: Record<RouteKey, string[]>
): RouteComparisonSummary {
  const b = quartiersByRoute.bleu;
  const r = quartiersByRoute.rouge;
  const v = quartiersByRoute.vert;

  const sharedStart = b.filter((q) => r.includes(q) && v.includes(q));
  const sharedEnd = b.filter((q) => r.includes(q) && !v.includes(q));

  const uniqueQuartiers: Record<RouteKey, string[]> = {
    bleu: b.filter((q) => !r.includes(q) && !v.includes(q)),
    rouge: r.filter((q) => !b.includes(q) && !v.includes(q)),
    vert: v.filter((q) => !b.includes(q) && !r.includes(q)),
  };

  return {
    sharedStart: Array.from(new Set(sharedStart)),
    sharedEnd: Array.from(new Set(sharedEnd)),
    uniqueQuartiers,
  };
}
