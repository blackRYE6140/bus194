import * as THREE from 'three';
import type { BusProfile } from './config';

export interface BusMeshUserData {
  wheels: THREE.Mesh[];
  frontPivots: THREE.Group[];
  brakeLights: THREE.MeshBasicMaterial[];
  nitroFlame: THREE.Mesh;
  nitroFlame2: THREE.Mesh;
  shieldMesh: THREE.Mesh;
  roofAnchorY: number;
  lowerBodyMat: THREE.MeshStandardMaterial;
  girouetteMat: THREE.MeshBasicMaterial;
  placardMat: THREE.MeshBasicMaterial;
  roofRackGroup: THREE.Group;
  ledBarGroup: THREE.Group;
  headlightBeamsGroup: THREE.Group;
  stickerMesh: THREE.Mesh;
  stickerMat: THREE.MeshBasicMaterial;
  leftBlinkers: THREE.MeshBasicMaterial[];
  rightBlinkers: THREE.MeshBasicMaterial[];
  headlightMats: THREE.MeshBasicMaterial[];
}

export interface BusStopUserData {
  signMat: THREE.MeshBasicMaterial;
  stopOffsetIdx: number;
}

// ---------- Matériaux partagés pour performances optimales (60 FPS) ----------
const MAT_CACHE = {
  charcoalPlastic: new THREE.MeshStandardMaterial({ color: 0x33373d, roughness: 0.8, metalness: 0.08 }),
  rubberBlack: new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.92, metalness: 0.04 }),
  steelRim: new THREE.MeshStandardMaterial({ color: 0xb0b5bc, roughness: 0.32, metalness: 0.8 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.14, metalness: 0.94 }),
  tintedGlass: new THREE.MeshStandardMaterial({ color: 0x0f1f2d, roughness: 0.12, metalness: 0.72 }),
  headlight: new THREE.MeshBasicMaterial({ color: 0xfefce8 }),
  amberBlink: new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
  exhaustSteel: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.85 }),
  flameBlue: new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92 }),
  sprinterYellow: new THREE.MeshStandardMaterial({ color: 0xeab008, roughness: 0.42, metalness: 0.08 }),

  // Matériaux architecturaux authentiques d'Antananarivo (blanc / ivoire / crème dominants façon photo)
  whitePlaster: new THREE.MeshStandardMaterial({ color: 0xf0eee9, roughness: 0.9, metalness: 0.01 }),
  ivoryPlaster: new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.9, metalness: 0.01 }),
  offWhitePlaster: new THREE.MeshStandardMaterial({ color: 0xdcd7cd, roughness: 0.92, metalness: 0.01 }),
  paleCream: new THREE.MeshStandardMaterial({ color: 0xf1ead6, roughness: 0.89, metalness: 0.01 }),
  lightConcrete: new THREE.MeshStandardMaterial({ color: 0xd3cfc6, roughness: 0.93, metalness: 0.02 }),
  butterIvory: new THREE.MeshStandardMaterial({ color: 0xe7d9b8, roughness: 0.89, metalness: 0.01 }),
  sandPeach: new THREE.MeshStandardMaterial({ color: 0xdec4a6, roughness: 0.9, metalness: 0.01 }),
  mutedOchre: new THREE.MeshStandardMaterial({ color: 0xc9a88a, roughness: 0.91, metalness: 0.01 }),
  brickA: new THREE.MeshStandardMaterial({ color: 0x9f5747, roughness: 0.92, metalness: 0.01 }),
  brickB: new THREE.MeshStandardMaterial({ color: 0x8b4a3c, roughness: 0.93, metalness: 0.01 }),
  slateBlueHouse: new THREE.MeshStandardMaterial({ color: 0x737f8a, roughness: 0.9, metalness: 0.02 }),
  // Toitures vieillies réalistes : brun-rouille, bordeaux délavé, tôle zinc sombre
  roofMaroon: new THREE.MeshStandardMaterial({ color: 0x7c342f, roughness: 0.86, metalness: 0.08 }),
  roofBrownRust: new THREE.MeshStandardMaterial({ color: 0x5d3d33, roughness: 0.88, metalness: 0.12 }),
  roofDarkZinc: new THREE.MeshStandardMaterial({ color: 0x4f443f, roughness: 0.82, metalness: 0.25 }),
  roofCrimsonAged: new THREE.MeshStandardMaterial({ color: 0x9d4039, roughness: 0.84, metalness: 0.06 }),
  roofSilverTin: new THREE.MeshStandardMaterial({ color: 0x7b7f84, roughness: 0.72, metalness: 0.34 }),
  terracottaRoof: new THREE.MeshStandardMaterial({ color: 0x7c342f, roughness: 0.86, metalness: 0.08 }),
  tinRoof: new THREE.MeshStandardMaterial({ color: 0x7b7f84, roughness: 0.72, metalness: 0.34 }),
  blueTank: new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.5, metalness: 0.08 }),
  fasciaBlue: new THREE.MeshStandardMaterial({ color: 0x3b6e9c, roughness: 0.8, metalness: 0.04 }),
  fasciaOrange: new THREE.MeshStandardMaterial({ color: 0xc97b3b, roughness: 0.8, metalness: 0.04 }),
  fasciaBeige: new THREE.MeshStandardMaterial({ color: 0xd8c9af, roughness: 0.85, metalness: 0.02 }),
  fasciaWhite: new THREE.MeshStandardMaterial({ color: 0xedeae4, roughness: 0.85, metalness: 0.02 }),
  darkWood: new THREE.MeshStandardMaterial({ color: 0x4e3524, roughness: 0.88, metalness: 0.03 }),
  whiteTrim: new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.82, metalness: 0.02 }),
  dryStone: new THREE.MeshStandardMaterial({ color: 0x827b73, roughness: 0.94, metalness: 0.02 }),
  concrete: new THREE.MeshStandardMaterial({ color: 0xbcb8b0, roughness: 0.92, metalness: 0.02 }),
  shutterGreen: new THREE.MeshStandardMaterial({ color: 0x3d5c48, roughness: 0.78, metalness: 0.04 }),
  shutterBlue: new THREE.MeshStandardMaterial({ color: 0x526f82, roughness: 0.78, metalness: 0.04 }),
  shutterBrown: new THREE.MeshStandardMaterial({ color: 0x5c3e2b, roughness: 0.82, metalness: 0.04 }),
  windowDark: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.3 }),
  windowLitWarm: new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0xffcb6b,
    emissiveIntensity: 0,
    roughness: 0.28,
    metalness: 0.22,
  }),
  windowLitAmber: new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0xfb923c,
    emissiveIntensity: 0,
    roughness: 0.28,
    metalness: 0.22,
  }),

  // Végétation & eau
  trunk: new THREE.MeshStandardMaterial({ color: 0x452719, roughness: 0.92, metalness: 0 }),
  jacarandaA: new THREE.MeshStandardMaterial({ color: 0x7b2cbf, roughness: 0.84, metalness: 0 }),
  jacarandaB: new THREE.MeshStandardMaterial({ color: 0x9d4edd, roughness: 0.84, metalness: 0 }),
  palmGreen: new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.78, metalness: 0.02 }),
  palmLight: new THREE.MeshStandardMaterial({ color: 0x43a047, roughness: 0.76, metalness: 0.02 }),
  riceEmerald: new THREE.MeshStandardMaterial({ color: 0x4d9a2a, roughness: 0.92, metalness: 0.02 }),
  riceLime: new THREE.MeshStandardMaterial({ color: 0x76b83f, roughness: 0.9, metalness: 0.02 }),
  ikopaWater: new THREE.MeshStandardMaterial({ color: 0x2d6f7e, roughness: 0.22, metalness: 0.55 }),
  dikeEarth: new THREE.MeshStandardMaterial({ color: 0x8b6a4f, roughness: 0.95, metalness: 0 }),
  steelBridge: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.48, metalness: 0.72 }),
  cableDark: new THREE.MeshBasicMaterial({ color: 0x111827 }),
};

/**
 * Pilote l'allumage chaleureux des fenêtres des maisons de la ville (nuit & soir).
 */
export function setCityHousesEmissive(intensity: number): void {
  MAT_CACHE.windowLitWarm.emissiveIntensity = intensity;
  MAT_CACHE.windowLitAmber.emissiveIntensity = intensity * 0.86;
}

const SHARED_GEO = {
  flameCone: new THREE.ConeGeometry(0.24, 1.9, 8),
  pipeCyl: new THREE.CylinderGeometry(0.1, 0.12, 0.42, 8),
  wheelTire: new THREE.CylinderGeometry(0.42, 0.42, 0.34, 12),
  wheelRim: new THREE.CylinderGeometry(0.25, 0.25, 0.37, 10),
  wheelHub: new THREE.CylinderGeometry(0.08, 0.08, 0.4, 8),
};

function makeWindowPanel(
  w: number,
  h: number,
  shutterMat: THREE.MeshStandardMaterial,
  glassMat: THREE.MeshStandardMaterial = MAT_CACHE.windowDark
): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), glassMat);
  g.add(frame);
  const shutterW = w * 0.36;
  const left = new THREE.Mesh(new THREE.BoxGeometry(shutterW, h * 0.98, 0.11), shutterMat);
  left.position.x = -(w * 0.5 + shutterW * 0.46);
  const right = new THREE.Mesh(new THREE.BoxGeometry(shutterW, h * 0.98, 0.11), shutterMat);
  right.position.x = w * 0.5 + shutterW * 0.46;
  g.add(left, right);
  return g;
}

/**
 * Construit un Mercedes-Benz Sprinter première génération (W903) bicolore fidèle
 * à l'image de référence :
 * - Toute la partie supérieure (pavillon rehaussé, haut des montants, capot avant) = Jaune bouton d'or #F4C414
 * - Toute la partie inférieure (portes, flancs sous vitres, ailes, portes arrière) = couleur variante (#1557B0 / #C81D25 / #1B7A43)
 * - Pare-chocs avant/arrière & jupe latérale en plastique gris anthracite mat #33373D
 * - Calandre noire à lamelles + étoile Mercedes chromée à 3 branches dans un anneau
 * - Grands phares trapézoïdaux biaisés + clignotants ambrés + répétiteurs orange sur ailes avant
 * - Rétroviseurs noirs proéminents sur bras doubles
 * - Vitres rectangulaires teintées à joints noirs + feuille blanche "194" sur la vitre latérale
 * - Antenne fine sur l'avant du toit
 * - Girouette supérieure & pancarte intérieure pare-brise dynamiques
 */
export function createBusMesh(
  profile: BusProfile,
  contactShadowTex: THREE.Texture,
  girouetteTex: THREE.Texture,
  placardTex: THREE.Texture,
  sheetTex: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();
  const { w, h, l } = profile.scale;

  // Ombre de contact douce au sol
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.48, l * 1.24),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  // Matériau inférieur mutable (permet le changement dynamique Bleu / Rouge / Vert avec L)
  const lowerBodyMat = new THREE.MeshStandardMaterial({
    color: profile.stripeColor,
    roughness: 0.34,
    metalness: 0.16,
  });
  const upperYellowMat = MAT_CACHE.sprinterYellow;

  const cargoLen = l * 0.78;
  const cargoCenterZ = l * 0.11;
  const splitY = h * 0.51; // Ligne de démarcation bicolore exacte sous les vitres

  // --- PARTIE INFÉRIEURE (couleur variante : Bleu / Rouge / Vert) ---
  const lowerCargoH = h * 0.36;
  const lowerCargo = new THREE.Mesh(
    new THREE.BoxGeometry(w, lowerCargoH, cargoLen),
    lowerBodyMat
  );
  lowerCargo.position.set(0, splitY - lowerCargoH * 0.5, cargoCenterZ);
  group.add(lowerCargo);

  // Portes avant et ailes avant (partie inférieure)
  const noseLen = l * 0.24;
  const lowerCab = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.99, lowerCargoH * 0.94, noseLen),
    lowerBodyMat
  );
  lowerCab.position.set(0, splitY - lowerCargoH * 0.52, -l * 0.38);
  group.add(lowerCab);

  // Portes arrière basses (rappel couleur variante jusqu'au seuil des vitres)
  const rearLowerPanel = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.99, lowerCargoH + 0.02, 0.06),
    lowerBodyMat
  );
  rearLowerPanel.position.set(0, splitY - lowerCargoH * 0.5, l * 0.5 + 0.005);
  group.add(rearLowerPanel);

  // --- PARTIE SUPÉRIEURE (Jaune vif bouton d'or #F4C414) ---
  // Zone haute des vitres & montants
  const upperBandH = h * 0.3;
  const upperBand = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.985, upperBandH, cargoLen * 0.99),
    upperYellowMat
  );
  upperBand.position.set(0, splitY + upperBandH * 0.5, cargoCenterZ);
  group.add(upperBand);

  // Pavillon / toit rehaussé arrondi du Sprinter W903
  const roofMain = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.91, h * 0.14, cargoLen * 0.95),
    upperYellowMat
  );
  roofMain.position.set(0, h * 0.87, cargoCenterZ + 0.02);
  group.add(roofMain);

  // Dôme frontal jaune au-dessus du pare-brise
  const roofCrown = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.88, h * 0.12, l * 0.2),
    upperYellowMat
  );
  roofCrown.position.set(0, h * 0.82, -l * 0.31);
  roofCrown.rotation.x = 0.38;
  group.add(roofCrown);

  // Capot avant incliné jaune jusqu'à la calandre (exactement comme la photo de référence !)
  const yellowHood = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.95, h * 0.14, l * 0.2),
    upperYellowMat
  );
  yellowHood.position.set(0, splitY - 0.02, -l * 0.405);
  yellowHood.rotation.x = 0.26;
  group.add(yellowHood);

  // Antenne fine sur l'avant du toit
  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.02, 0.58, 5),
    MAT_CACHE.charcoalPlastic
  );
  antenna.position.set(0, h * 1.04, -l * 0.29);
  antenna.rotation.x = 0.32;
  group.add(antenna);

  // --- JUPE LATÉRALE & PARE-CHOCS GRIS ANTHRACITE MAT (#33373D) ---
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.04, 0.36, 0.3),
    MAT_CACHE.charcoalPlastic
  );
  frontBumper.position.set(0, 0.4, -l * 0.495);
  const rearBumper = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.04, 0.3, 0.24),
    MAT_CACHE.charcoalPlastic
  );
  rearBumper.position.set(0, 0.38, l * 0.5 + 0.04);
  group.add(frontBumper, rearBumper);

  // Jupe latérale basse gris anthracite & répétiteurs orange indépendants (clignotants)
  const leftBlinkers: THREE.MeshBasicMaterial[] = [];
  const rightBlinkers: THREE.MeshBasicMaterial[] = [];
  const headlightMats: THREE.MeshBasicMaterial[] = [];
  [-1, 1].forEach((side) => {
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.19, cargoLen + noseLen * 0.65),
      MAT_CACHE.charcoalPlastic
    );
    skirt.position.set(side * (w * 0.5 + 0.015), 0.34, l * 0.04);
    const sideBlinkMat = new THREE.MeshBasicMaterial({ color: 0x78350f });
    const sideBlink = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.09, 0.17), sideBlinkMat);
    sideBlink.position.set(side * (w * 0.515), 0.85, -l * 0.36);
    if (side < 0) leftBlinkers.push(sideBlinkMat);
    else rightBlinkers.push(sideBlinkMat);
    group.add(skirt, sideBlink);
  });

  // --- CALANDRE NOIRE & ÉTOILE MERCEDES CHROMÉE CENTRALE ---
  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.46, 0.32, 0.06),
    MAT_CACHE.charcoalPlastic
  );
  grille.position.set(0, 0.78, -l * 0.506);
  group.add(grille);

  for (let i = -1; i <= 1; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, 0.032, 0.075), MAT_CACHE.chrome);
    slat.position.set(0, 0.78 + i * 0.09, -l * 0.512);
    group.add(slat);
  }
  const starRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.02, 6, 14), MAT_CACHE.chrome);
  starRing.position.set(0, 0.78, -l * 0.538);
  group.add(starRing);
  // 3 branches de l'étoile Mercedes
  for (let s = 0; s < 3; s++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.11, 0.018), MAT_CACHE.chrome);
    const a = (s * Math.PI * 2) / 3;
    spoke.position.set(Math.sin(a) * 0.052, 0.78 + Math.cos(a) * 0.052, -l * 0.538);
    spoke.rotation.z = -a;
    group.add(spoke);
  }

  // Grands phares trapézoïdaux légèrement en biais + clignotants ambrés sur les coins
  [-1, 1].forEach((side) => {
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfefce8 });
    headlightMats.push(hlMat);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.21, 0.09), hlMat);
    hl.position.set(side * (w * 0.34), 0.79, -l * 0.504);
    hl.rotation.z = side * 0.12;
    const blinkMat = new THREE.MeshBasicMaterial({ color: 0x78350f });
    const blink = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, 0.1), blinkMat);
    blink.position.set(side * (w * 0.46), 0.81, -l * 0.49);
    if (side < 0) leftBlinkers.push(blinkMat);
    else rightBlinkers.push(blinkMat);
    group.add(hl, blink);
  });

  // --- VITRAGE RECTANGULAIRE TEINTÉ & FEUILLE "194" ---
  const windshieldFrame = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.91, h * 0.3, 0.08),
    MAT_CACHE.rubberBlack
  );
  windshieldFrame.position.set(0, h * 0.67, -l * 0.355);
  windshieldFrame.rotation.x = -0.34;
  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.85, h * 0.26, 0.09),
    MAT_CACHE.tintedGlass
  );
  windshield.position.set(0, h * 0.67, -l * 0.358);
  windshield.rotation.x = -0.34;
  group.add(windshieldFrame, windshield);

  // Pancarte lumineuse intérieure sur le pare-brise avant ("194" + terminus)
  const placardMat = new THREE.MeshBasicMaterial({ map: placardTex });
  const placard = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.26), placardMat);
  placard.position.set(w * 0.16, h * 0.62, -l * 0.405);
  placard.rotation.y = Math.PI;
  placard.rotation.x = 0.34;
  group.add(placard);

  // Bandeaux latéraux rectangulaires teintés + joints noirs
  const winBandFrame = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.025, h * 0.23, cargoLen * 0.86),
    MAT_CACHE.rubberBlack
  );
  winBandFrame.position.set(0, h * 0.66, cargoCenterZ + 0.05);
  const winBandGlass = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.04, h * 0.195, cargoLen * 0.82),
    MAT_CACHE.tintedGlass
  );
  winBandGlass.position.set(0, h * 0.66, cargoCenterZ + 0.05);
  group.add(winBandFrame, winBandGlass);

  // Montants verticaux noirs séparant les fenêtres latérales
  [-l * 0.14, l * 0.08, l * 0.29].forEach((pz) => {
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.052, h * 0.23, 0.08),
      MAT_CACHE.rubberBlack
    );
    pillar.position.set(0, h * 0.66, pz);
    group.add(pillar);
  });

  // Feuille blanche "194" collée sur la vitre latérale (des deux côtés)
  const sheetMat = new THREE.MeshBasicMaterial({ map: sheetTex });
  [-1, 1].forEach((side) => {
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.44), sheetMat);
    sheet.position.set(side * (w * 0.5 + 0.028), h * 0.66, -l * 0.02);
    sheet.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(sheet);
  });

  // Vitres arrière doubles (portes battantes jaune en haut + variante en bas)
  [-1, 1].forEach((side) => {
    const rFrame = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.39, h * 0.23, 0.06),
      MAT_CACHE.rubberBlack
    );
    rFrame.position.set(side * (w * 0.21), h * 0.66, l * 0.5 + 0.01);
    const rGlass = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.34, h * 0.19, 0.075),
      MAT_CACHE.tintedGlass
    );
    rGlass.position.set(side * (w * 0.21), h * 0.66, l * 0.5 + 0.015);
    group.add(rFrame, rGlass);
  });

  // Girouette supérieure dynamique ("194 · TERMINUS") visible devant et derrière
  const girouetteMat = new THREE.MeshBasicMaterial({ map: girouetteTex });
  const girouette = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.68, 0.36, 0.24),
    [
      upperYellowMat,
      upperYellowMat,
      upperYellowMat,
      upperYellowMat,
      girouetteMat,
      girouetteMat,
    ]
  );
  girouette.position.set(0, h * 0.99, -l * 0.22);
  group.add(girouette);

  // Rétroviseurs extérieurs noirs proéminents sur bras doubles
  [-1, 1].forEach((side) => {
    const topArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.045), MAT_CACHE.rubberBlack);
    topArm.position.set(side * (w * 0.5 + 0.1), h * 0.66, -l * 0.32);
    const botArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.045), MAT_CACHE.rubberBlack);
    botArm.position.set(side * (w * 0.5 + 0.1), h * 0.55, -l * 0.32);
    const housing = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.36, 0.13),
      MAT_CACHE.charcoalPlastic
    );
    housing.position.set(side * (w * 0.5 + 0.22), h * 0.605, -l * 0.32);
    group.add(topArm, botArm, housing);
  });

  // Feux stop arrière dynamiques + clignotants arrière gauche/droite
  const brakeLights: THREE.MeshBasicMaterial[] = [];
  [-w * 0.43, w * 0.43].forEach((bx, idx) => {
    const blMat = new THREE.MeshBasicMaterial({ color: 0x7f1d1d });
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.07), blMat);
    bl.position.set(bx, 0.96, l * 0.5 + 0.025);
    group.add(bl);
    brakeLights.push(blMat);

    const rBlinkMat = new THREE.MeshBasicMaterial({ color: 0x78350f });
    const rBlink = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.075), rBlinkMat);
    rBlink.position.set(bx, 0.68, l * 0.5 + 0.028);
    group.add(rBlink);
    if (idx === 0) leftBlinkers.push(rBlinkMat);
    else rightBlinkers.push(rBlinkMat);
  });

  // Double échappement + flammes nitro
  const makeFlame = (offsetX: number): THREE.Mesh => {
    const pipe = new THREE.Mesh(SHARED_GEO.pipeCyl, MAT_CACHE.exhaustSteel);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(offsetX, 0.34, l * 0.5 + 0.14);
    group.add(pipe);

    const flame = new THREE.Mesh(SHARED_GEO.flameCone, MAT_CACHE.flameBlue);
    flame.rotation.x = Math.PI / 2;
    flame.position.set(offsetX, 0.34, l * 0.5 + 1.05);
    flame.visible = false;
    group.add(flame);
    return flame;
  };
  const nitroFlame = makeFlame(-w * 0.31);
  const nitroFlame2 = makeFlame(w * 0.31);

  // Cage énergétique de bouclier bélier
  const shieldMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w * 1.32, h * 1.15, l * 1.2),
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.34,
      wireframe: true,
    })
  );
  shieldMesh.position.y = h * 0.52;
  shieldMesh.visible = false;
  group.add(shieldMesh);

  // 4 roues avec jantes acier gris argent (#B0B5BC), passages de roue noirs et bavettes arrière
  const wheels: THREE.Mesh[] = [];
  const frontPivots: THREE.Group[] = [];
  const wheelCoords = [
    { x: -w * 0.47, z: -l * 0.32, front: true, side: -1 },
    { x: w * 0.47, z: -l * 0.32, front: true, side: 1 },
    { x: -w * 0.47, z: l * 0.28, front: false, side: -1 },
    { x: w * 0.47, z: l * 0.28, front: false, side: 1 },
  ];

  wheelCoords.forEach((cfg) => {
    const arch = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.22, 0.98),
      MAT_CACHE.charcoalPlastic
    );
    arch.position.set(cfg.side * (w * 0.49), 0.72, cfg.z);
    group.add(arch);

    if (!cfg.front) {
      const flap = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.34, 0.04),
        MAT_CACHE.rubberBlack
      );
      flap.position.set(cfg.x, 0.24, cfg.z + 0.52);
      group.add(flap);
    }

    const pivot = new THREE.Group();
    pivot.position.set(cfg.x, 0.42, cfg.z);

    const wheel = new THREE.Mesh(SHARED_GEO.wheelTire, MAT_CACHE.rubberBlack);
    wheel.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(SHARED_GEO.wheelRim, MAT_CACHE.steelRim);
    const hub = new THREE.Mesh(SHARED_GEO.wheelHub, MAT_CACHE.charcoalPlastic);
    wheel.add(rim, hub);

    pivot.add(wheel);
    group.add(pivot);
    wheels.push(wheel);
    if (cfg.front) frontPivots.push(pivot);
  });

  // Galerie de toit avec bagages/paniers malgaches (option Garage)
  const roofRackGroup = new THREE.Group();
  const rackFrame = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.78, 0.08, cargoLen * 0.56),
    MAT_CACHE.exhaustSteel
  );
  rackFrame.position.set(0, h * 0.96, cargoCenterZ + 0.35);
  const bagColors = [0xdc2626, 0x2563eb, 0xf97316, 0x16a34a, 0x92400e];
  const bagPositions = [
    [-0.45, 0.15, -0.35],
    [0.42, 0.16, -0.1],
    [-0.1, 0.2, 0.45],
    [0.35, 0.14, 0.95],
  ];
  bagPositions.forEach(([bx, bh, bz], idx) => {
    const bag = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.3 + bh, 0.62),
      new THREE.MeshStandardMaterial({ color: bagColors[idx % bagColors.length], roughness: 0.75 })
    );
    bag.position.set(bx, h * 1.0 + bh * 0.5 + 0.04, cargoCenterZ + 0.35 + bz);
    roofRackGroup.add(bag);
  });
  roofRackGroup.add(rackFrame);
  roofRackGroup.visible = false;
  group.add(roofRackGroup);

  // Rampe LED de toit (option Garage)
  const ledBarGroup = new THREE.Group();
  const ledHousing = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.64, 0.11, 0.14),
    MAT_CACHE.charcoalPlastic
  );
  ledHousing.position.set(0, h * 0.92, -l * 0.355);
  const ledGlow = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.58, 0.075, 0.06),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
  );
  ledGlow.position.set(0, h * 0.92, -l * 0.43);
  ledBarGroup.add(ledHousing, ledGlow);
  ledBarGroup.visible = false;
  group.add(ledBarGroup);

  // Faisceaux de phares projetés au sol (Soir / Pluie / Nuit)
  const headlightBeamsGroup = new THREE.Group();
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef9c3,
    transparent: true,
    opacity: 0.09,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [-w * 0.32, w * 0.32].forEach((bx) => {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.4, 15, 10, 1, true), beamMat);
    beam.rotation.x = Math.PI / 2;
    beam.scale.set(1, 1, 0.32);
    beam.position.set(bx, 0.28, -l * 0.5 - 7.2);
    headlightBeamsGroup.add(beam);
  });
  headlightBeamsGroup.visible = false;
  group.add(headlightBeamsGroup);

  // Bandeau sticker pare-brise lisible (personnalisation Garage)
  const stickerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const stickerMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.84, 0.2),
    stickerMat
  );
  stickerMesh.position.set(0, h * 0.77, -l * 0.402);
  stickerMesh.rotation.y = Math.PI;
  stickerMesh.rotation.x = 0.34;
  stickerMesh.visible = false;
  group.add(stickerMesh);

  const userData: BusMeshUserData = {
    wheels,
    frontPivots,
    brakeLights,
    nitroFlame,
    nitroFlame2,
    shieldMesh,
    roofAnchorY: h * 1.12 + 0.9,
    lowerBodyMat,
    girouetteMat,
    placardMat,
    roofRackGroup,
    ledBarGroup,
    headlightBeamsGroup,
    stickerMesh,
    stickerMat,
    leftBlinkers,
    rightBlinkers,
    headlightMats,
  };
  group.userData = userData;

  return group;
}

/**
 * Construit un véhicule de trafic typique d'Antananarivo :
 * - Taxi 2CV / R4 classique
 * - Bajaj / Tuk-tuk jaune-vert à 3 roues
 * - Moto-taxi avec pilote
 * - Pousse-pousse malgache
 * - Petit camion de livraison
 */
export function createTrafficCarMesh(contactShadowTex: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  const roll = Math.random();
  const kind: 'truck' | 'bajaj' | 'moto' | 'pousse' | 'taxi' =
    roll < 0.16
      ? 'truck'
      : roll < 0.34
        ? 'bajaj'
        : roll < 0.48
          ? 'moto'
          : roll < 0.58
            ? 'pousse'
            : 'taxi';

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(
      kind === 'truck' ? 2.6 : kind === 'moto' ? 1.1 : 2.1,
      kind === 'truck' ? 5.2 : kind === 'moto' ? 2.4 : kind === 'bajaj' ? 3.0 : 4.2
    ),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.46,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.022;
  group.add(shadow);

  let tailZ = 1.76;
  let tailX = 0.64;

  if (kind === 'truck') {
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.65, 1.6),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.15 })
    );
    cab.position.set(0, 1.12, -1.35);
    const bed = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 1.85, 3.0),
      new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.72, metalness: 0.08 })
    );
    bed.position.set(0, 1.32, 0.95);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.56, 0.08), MAT_CACHE.tintedGlass);
    glass.position.set(0, 1.48, -2.16);
    group.add(cab, bed, glass);
    tailZ = 2.46;
  } else if (kind === 'bajaj') {
    // Bajaj / Tuk-tuk jaune et vert emblématique
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.72, 2.25),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45, metalness: 0.12 })
    );
    body.position.set(0, 0.56, 0.1);
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.34, 0.78, 1.9),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.55, metalness: 0.05 })
    );
    canopy.position.set(0, 1.28, 0.18);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.08), MAT_CACHE.tintedGlass);
    win.position.set(0, 1.25, 1.14);
    group.add(body, canopy, win);
    tailZ = 1.24;
    tailX = 0.46;
  } else if (kind === 'moto') {
    const bike = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.56, 1.75),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.35 })
    );
    bike.position.set(0, 0.52, 0);
    const riderBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.68, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.75 })
    );
    riderBody.position.set(0, 1.12, 0.1);
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.2 })
    );
    helmet.position.set(0, 1.62, 0.08);
    group.add(bike, riderBody, helmet);
    tailZ = 0.9;
    tailX = 0;
  } else if (kind === 'pousse') {
    // Pousse-pousse malgache tiré à la main
    const cart = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.65, 1.5),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.75 })
    );
    cart.position.set(0, 0.68, 0.35);
    const hood = new THREE.Mesh(
      new THREE.BoxGeometry(1.26, 0.62, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.85 })
    );
    hood.position.set(0, 1.28, 0.58);
    const puller = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 1.25, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.8 })
    );
    puller.position.set(0, 0.82, -0.95);
    group.add(cart, hood, puller);
    tailZ = 1.12;
    tailX = 0.4;
  } else {
    const taxiColors = [0xf5f5dc, 0xfef08a, 0xe0f2fe, 0xfecaca, 0xd1fae5];
    const col = taxiColors[Math.floor(Math.random() * taxiColors.length)];
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.72, 0.76, 3.5),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.44, metalness: 0.14 })
    );
    body.position.y = 0.58;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.62, 1.9),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.1 })
    );
    cabin.position.set(0, 1.24, 0.12);
    const roofSign = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.2), MAT_CACHE.amberBlink);
    roofSign.position.set(0, 1.63, -0.1);
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.42, 0.08), MAT_CACHE.tintedGlass);
    rearGlass.position.set(0, 1.25, 1.07);
    group.add(body, cabin, roofSign, rearGlass);
  }

  const tailMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  if (tailX === 0) {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), tailMat);
    tl.position.set(0, 0.62, tailZ);
    group.add(tl);
  } else {
    [-tailX, tailX].forEach((tx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), tailMat);
      tl.position.set(tx, 0.64, tailZ);
      group.add(tl);
    });
  }

  // Phares avant & roues rotatives réalistes sur chaque véhicule du trafic
  const wheels: THREE.Mesh[] = [];
  const addWheel = (wx: number, wy: number, wz: number, radius: number, width = 0.24) => {
    const wMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width, 10),
      MAT_CACHE.rubberBlack
    );
    wMesh.rotation.z = Math.PI / 2;
    wMesh.position.set(wx, wy, wz);
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.03, 8),
      MAT_CACHE.steelRim
    );
    wMesh.add(rim);
    group.add(wMesh);
    wheels.push(wMesh);
  };

  if (kind === 'truck') {
    [[-0.95, -1.35], [0.95, -1.35], [-0.95, 1.45], [0.95, 1.45]].forEach(([wx, wz]) =>
      addWheel(wx, 0.42, wz, 0.42, 0.3)
    );
  } else if (kind === 'bajaj') {
    addWheel(0, 0.28, -0.95, 0.28, 0.18);
    addWheel(-0.68, 0.28, 0.85, 0.28, 0.18);
    addWheel(0.68, 0.28, 0.85, 0.28, 0.18);
  } else if (kind === 'moto') {
    addWheel(0, 0.32, -0.68, 0.32, 0.14);
    addWheel(0, 0.32, 0.68, 0.32, 0.14);
  } else if (kind === 'pousse') {
    addWheel(-0.68, 0.44, 0.35, 0.44, 0.12);
    addWheel(0.68, 0.44, 0.35, 0.44, 0.12);
  } else {
    [[-0.86, -1.05], [0.86, -1.05], [-0.86, 1.05], [0.86, 1.05]].forEach(([wx, wz]) =>
      addWheel(wx, 0.32, wz, 0.32, 0.22)
    );
  }

  // Petits phares avant émissifs
  if (kind === 'moto' || kind === 'bajaj') {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.08), MAT_CACHE.headlight);
    hl.position.set(0, 0.72, -tailZ + 0.05);
    group.add(hl);
  } else if (kind !== 'pousse') {
    [-tailX, tailX].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.15, 0.08), MAT_CACHE.headlight);
      hl.position.set(hx, 0.62, -tailZ + 0.05);
      group.add(hl);
    });
  }

  group.userData = { wheels, kind };
  return group;
}

/**
 * Le Rova d'Antananarivo (Rovan'i Manjakamiadana) perché sur une haute colline rocheuse.
 */
export function createRovaBackdrop(
  rovaArcadeTex: THREE.Texture,
  flagTex: THREE.Texture,
  rovaCliffTex: THREE.Texture,
  antananarivoSignTex: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();

  const cliffMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: rovaCliffTex,
    roughness: 0.96,
    metalness: 0.02,
  });
  const cliffDarkMat = new THREE.MeshStandardMaterial({
    color: 0xbcb3a7,
    map: rovaCliffTex,
    roughness: 0.98,
    metalness: 0.02,
  });
  const bushDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e4620, roughness: 0.95, metalness: 0 });
  const bushMidMat = new THREE.MeshStandardMaterial({ color: 0x2f6327, roughness: 0.94, metalness: 0 });
  const bushOliveMat = new THREE.MeshStandardMaterial({ color: 0x4b6e24, roughness: 0.94, metalness: 0 });
  const jacarandaMat = new THREE.MeshStandardMaterial({ color: 0x7e3af2, roughness: 0.9, metalness: 0 });

  // Massif rocheux escarpé d'Analamanga (retrait arrière)
  const coreCliff = new THREE.Mesh(new THREE.CylinderGeometry(86, 134, 58, 14, 3), cliffDarkMat);
  coreCliff.position.set(0, 27, -386);
  coreCliff.scale.set(1.24, 1, 0.56);
  group.add(coreCliff);

  // Contreforts granitiques abrupts et saillants devant la masse (relief rocheux réaliste)
  const buttressSpecs = [
    { x: -64, y: 21, z: -322, sx: 46, sy: 48, sz: 24, rz: 0.14, ry: -0.18, dark: true },
    { x: -28, y: 26, z: -312, sx: 54, sy: 54, sz: 28, rz: 0.06, ry: -0.05, dark: false },
    { x: 14, y: 25, z: -310, sx: 56, sy: 52, sz: 28, rz: -0.05, ry: 0.05, dark: true },
    { x: 56, y: 21, z: -320, sx: 48, sy: 46, sz: 24, rz: -0.16, ry: 0.22, dark: false },
    { x: -94, y: 15, z: -332, sx: 52, sy: 36, sz: 28, rz: 0.2, ry: -0.25, dark: true },
    { x: 96, y: 16, z: -334, sx: 54, sy: 38, sz: 28, rz: -0.18, ry: 0.24, dark: false },
  ];
  buttressSpecs.forEach((b) => {
    const geo = new THREE.DodecahedronGeometry(0.66, 1);
    const rock = new THREE.Mesh(geo, b.dark ? cliffDarkMat : cliffMat);
    rock.position.set(b.x, b.y, b.z);
    rock.scale.set(b.sx, b.sy, b.sz);
    rock.rotation.set(0.08, b.ry, b.rz);
    group.add(rock);
  });

  // Mur de soutènement supérieur en pierre sèche portant l'esplanade du Rova
  const retainingWall = new THREE.Mesh(
    new THREE.BoxGeometry(118, 12, 24),
    new THREE.MeshStandardMaterial({ color: 0x7d6d5a, roughness: 0.94, metalness: 0.02 })
  );
  retainingWall.position.set(0, 52, -356);
  group.add(retainingWall);

  // Collines voisines verdoyantes de la Haute-Ville
  const subHillL = new THREE.Mesh(new THREE.ConeGeometry(110, 48, 12), bushDarkMat);
  subHillL.position.set(-138, 14, -360);
  const subHillR = new THREE.Mesh(new THREE.ConeGeometry(114, 50, 12), bushMidMat);
  subHillR.position.set(140, 15, -364);
  group.add(subHillL, subHillR);

  // Buissons et arbustes accrochés à la crête et aux failles rocheuses (au-dessus et autour du texte)
  const bushSpots: Array<[number, number, number, number, number]> = [
    [-82, 47, -318, 12, 7.2],
    [-62, 50, -308, 13, 7.8],
    [-40, 49, -302, 12, 7.0],
    [-18, 52, -298, 14, 7.6],
    [8, 51, -297, 13, 7.4],
    [34, 49, -301, 12, 7.0],
    [58, 46, -309, 13, 7.5],
    [80, 43, -320, 12, 6.8],
    [-68, 28, -300, 9.5, 5.5],
    [-42, 26, -294, 10.2, 5.8],
    [28, 24, -293, 10.0, 5.6],
    [62, 27, -302, 9.6, 5.2],
  ];
  bushSpots.forEach(([x, y, z, rx, ry], idx) => {
    const mat = idx % 3 === 0 ? bushDarkMat : idx % 3 === 1 ? bushMidMat : bushOliveMat;
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat);
    bush.position.set(x, y, z);
    bush.scale.set(rx, ry, rx * 0.72);
    group.add(bush);
  });

  // Touches violettes de jacarandas sur la crête du Rova (comme sur la photo)
  [
    [-58, 57, -326, 8.2],
    [48, 56, -324, 7.6],
    [-20, 54, -316, 6.2],
  ].forEach(([x, y, z, s]) => {
    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), jacarandaMat);
    canopy.position.set(x, y, z);
    canopy.scale.set(1.28, 0.86, 0.9);
    group.add(canopy);
  });

  // Maisons traditionnelles des Hauts Plateaux accrochées juste sous le Rova
  const cliffHouses = [
    { x: -50, y: 55, z: -332, w: 12, h: 8.8, c: 0xd9a074, r: 0x7c2d12 },
    { x: -32, y: 56, z: -328, w: 11, h: 10.0, c: 0xfef3c7, r: 0x9a3412 },
    { x: -16, y: 54, z: -324, w: 10, h: 8.2, c: 0xe67e22, r: 0x6b2c1a },
    { x: 16, y: 55, z: -326, w: 11, h: 9.0, c: 0xf8fafc, r: 0x7c2d12 },
    { x: 32, y: 54, z: -330, w: 12, h: 8.2, c: 0xc26a48, r: 0x4b5563 },
    { x: -66, y: 53, z: -336, w: 14, h: 7.8, c: 0xe8d5be, r: 0x78350f },
  ];
  cliffHouses.forEach((h) => {
    const houseBody = new THREE.Mesh(
      new THREE.BoxGeometry(h.w, h.h, 8),
      new THREE.MeshStandardMaterial({ color: h.c, roughness: 0.86, metalness: 0.02 })
    );
    houseBody.position.set(h.x, h.y, h.z);
    const houseRoof = new THREE.Mesh(
      new THREE.ConeGeometry(h.w * 0.72, 4.8, 4),
      new THREE.MeshStandardMaterial({ color: h.r, roughness: 0.82, metalness: 0.04 })
    );
    houseRoof.position.set(h.x, h.y + h.h * 0.5 + 2.2, h.z);
    houseRoof.rotation.y = Math.PI / 4;
    houseRoof.scale.set(1.05, 1, 0.78);
    group.add(houseBody, houseRoof);
  });

  // Lettres monumentales blanches "ANTANANARIVO" bien dégagées au-dessus du portique de départ
  const signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(88, 16.5),
    new THREE.MeshBasicMaterial({
      map: antananarivoSignTex,
      transparent: true,
      alphaTest: 0.08,
      depthWrite: false,
      fog: false,
    })
  );
  signMesh.position.set(-4, 42.5, -280);
  signMesh.rotation.z = -0.015;
  group.add(signMesh);

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xeae0d5, roughness: 0.84, metalness: 0.04 });
  const arcadeMat = new THREE.MeshStandardMaterial({
    map: rovaArcadeTex,
    roughness: 0.82,
    metalness: 0.04,
  });
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x1b2029, roughness: 0.72, metalness: 0.12 });
  const whiteDormerMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72, metalness: 0.05 });

  const palaceY = 67;
  const palaceW = 38;
  const palaceH = 26;
  const palaceD = 22;

  const palace = new THREE.Mesh(
    new THREE.BoxGeometry(palaceW, palaceH, palaceD),
    [arcadeMat, arcadeMat, stoneMat, stoneMat, arcadeMat, arcadeMat]
  );
  palace.position.set(0, palaceY, -372);
  group.add(palace);

  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(26, 17, 4), slateMat);
  mainRoof.position.set(0, palaceY + palaceH * 0.5 + 8.4, -372);
  mainRoof.rotation.y = Math.PI / 4;
  mainRoof.scale.set(1.16, 1, 0.82);
  group.add(mainRoof);

  [-7, 0, 7].forEach((dx, idx) => {
    const dormer = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 2.6), whiteDormerMat);
    dormer.position.set(dx, palaceY + palaceH * 0.5 + (idx === 1 ? 8.0 : 5.2), -364.2);
    const dormerCap = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.2, 4), slateMat);
    dormerCap.position.set(dx, palaceY + palaceH * 0.5 + (idx === 1 ? 10.4 : 7.6), -364.2);
    dormerCap.rotation.y = Math.PI / 4;
    group.add(dormer, dormerCap);
  });

  const towerGeo = new THREE.BoxGeometry(6.8, 32, 6.8);
  const corniceGeo = new THREE.BoxGeometry(7.8, 1.2, 7.8);
  const domeGeo = new THREE.ConeGeometry(4.7, 4.4, 8);
  const spireGeo = new THREE.CylinderGeometry(0.14, 0.35, 3.2, 6);

  [-1, 1].forEach((sx) => {
    [-1, 1].forEach((sz) => {
      const tx = sx * (palaceW * 0.5 + 1.2);
      const tz = -372 + sz * (palaceD * 0.5 + 1.0);
      const tower = new THREE.Mesh(towerGeo, stoneMat);
      tower.position.set(tx, palaceY + 2.8, tz);
      const cornice = new THREE.Mesh(corniceGeo, stoneMat);
      cornice.position.set(tx, palaceY + 19.2, tz);
      const dome = new THREE.Mesh(domeGeo, slateMat);
      dome.position.set(tx, palaceY + 21.8, tz);
      const spire = new THREE.Mesh(spireGeo, slateMat);
      spire.position.set(tx, palaceY + 25.0, tz);

      if (sz > 0) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.2, 0.4), MAT_CACHE.windowDark);
        win.position.set(tx, palaceY + 14.5, tz + 3.25);
        const oculus = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.4, 10), MAT_CACHE.windowDark);
        oculus.rotation.x = Math.PI / 2;
        oculus.position.set(tx, palaceY + 9.2, tz + 3.25);
        group.add(win, oculus);
      }

      group.add(tower, cornice, dome, spire);
    });
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 12, 6), MAT_CACHE.chrome);
  pole.position.set(0, palaceY + palaceH * 0.5 + 21, -372);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 3.6),
    new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide })
  );
  flag.position.set(2.8, palaceY + palaceH * 0.5 + 25, -372);
  group.add(pole, flag);

  // Fiangonana (temple royal)
  const churchBase = new THREE.Mesh(new THREE.BoxGeometry(10, 14, 12), stoneMat);
  churchBase.position.set(36, 61, -372);
  const churchTower = new THREE.Mesh(new THREE.BoxGeometry(5.8, 22, 5.8), stoneMat);
  churchTower.position.set(36, 73, -370);
  const churchSpire = new THREE.Mesh(new THREE.ConeGeometry(3.4, 16, 4), stoneMat);
  churchSpire.position.set(36, 91, -370);
  churchSpire.rotation.y = Math.PI / 4;
  group.add(churchBase, churchTower, churchSpire);

  // Besakana (maison royale en bois)
  const besakanaBody = new THREE.Mesh(new THREE.BoxGeometry(11, 10, 9), MAT_CACHE.darkWood);
  besakanaBody.position.set(-36, 60, -370);
  const besakanaRoof = new THREE.Mesh(new THREE.ConeGeometry(9.2, 13, 4), MAT_CACHE.darkWood);
  besakanaRoof.position.set(-36, 71, -370);
  besakanaRoof.rotation.y = Math.PI / 4;
  group.add(besakanaBody, besakanaRoof);

  return group;
}

/**
 * La Tour Orange (Tour Redland, Ankorondrano) — 30 étages vitrés orange cuivré / ambre.
 */
export function createTourOrangeMesh(tourTex: THREE.Texture): THREE.Group {
  const group = new THREE.Group();

  const glassMat = new THREE.MeshStandardMaterial({
    map: tourTex,
    roughness: 0.16,
    metalness: 0.68,
  });
  const pierMat = new THREE.MeshStandardMaterial({
    color: 0x3b4252,
    roughness: 0.55,
    metalness: 0.42,
  });

  const podium = new THREE.Mesh(new THREE.BoxGeometry(28, 7.5, 22), MAT_CACHE.tintedGlass);
  podium.position.y = 3.75;
  const podiumTrim = new THREE.Mesh(new THREE.BoxGeometry(29, 0.9, 23), pierMat);
  podiumTrim.position.y = 7.7;
  group.add(podium, podiumTrim);

  const tower = new THREE.Mesh(new THREE.BoxGeometry(19, 62, 15), glassMat);
  tower.position.y = 38.5;
  group.add(tower);

  [-9.8, 9.8].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 65, 16.2), pierMat);
    pier.position.set(px, 39.5, 0);
    group.add(pier);
  });

  const crown = new THREE.Mesh(new THREE.BoxGeometry(15.5, 5.2, 12.2), pierMat);
  crown.position.y = 72;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 9, 6), MAT_CACHE.chrome);
  mast.position.set(-4, 78, 0);
  const mast2 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 6.5, 6), MAT_CACHE.chrome);
  mast2.position.set(4, 76.5, 0);
  group.add(crown, mast, mast2);

  return group;
}

/**
 * Complexe moderne Tana Water Front (façade vitrée bleutée à grand portique).
 */
export function createTanaWaterFrontMesh(signTex: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  const blueGlass = new THREE.MeshStandardMaterial({
    color: 0x1e4e79,
    roughness: 0.14,
    metalness: 0.78,
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.6 });

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(12, 18, 16), blueGlass);
  leftWing.position.set(-10, 9, 0);
  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(12, 18, 16), blueGlass);
  rightWing.position.set(10, 9, 0);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(32, 7.5, 15.6), blueGlass);
  bridge.position.set(0, 14.5, 0);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(33, 1.0, 16.4), frameMat);
  trim.position.set(0, 18.6, 0);

  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(16, 3.2, 0.4),
    [
      frameMat,
      frameMat,
      frameMat,
      frameMat,
      new THREE.MeshBasicMaterial({ map: signTex }),
      new THREE.MeshBasicMaterial({ map: signTex }),
    ]
  );
  sign.position.set(0, 20.6, 7.4);

  group.add(leftWing, rightWing, bridge, trim, sign);
  return group;
}

/**
 * Bâtiment industriel, entrepôt logistique ou siège d'entreprise d'Ankorondrano/Ivandry
 * avec enseigne 3D lumineuse bien visible.
 */
export function createCorporateBuildingMesh(
  signTex: THREE.Texture,
  accentHex: number,
  w = 18,
  h = 11,
  d = 14
): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.62, metalness: 0.14 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.45, metalness: 0.22 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h * 0.5;
  const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 1.4, d + 0.3), accentMat);
  band.position.y = h - 0.9;
  const windows = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, h * 0.34, d + 0.14), MAT_CACHE.tintedGlass);
  windows.position.y = h * 0.55;

  // Enseigne 3D en façade
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.86, 2.8, 0.35),
    [
      accentMat,
      accentMat,
      accentMat,
      accentMat,
      new THREE.MeshBasicMaterial({ map: signTex }),
      new THREE.MeshBasicMaterial({ map: signTex }),
    ]
  );
  sign.position.set(0, h + 1.45, d * 0.45);

  group.add(body, band, windows, sign);
  return group;
}

/**
 * La Gare de Soarano — façade coloniale ocre jaune à arcades et horloge centrale.
 */
export function createSoaranoStationMesh(clockTex: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  const ochreMat = new THREE.MeshStandardMaterial({ color: 0xe6b85c, roughness: 0.82, metalness: 0.04 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78, metalness: 0.02 });

  const hall = new THREE.Mesh(new THREE.BoxGeometry(28, 10.5, 11), ochreMat);
  hall.position.y = 5.25;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(29.2, 2.2, 12.2), MAT_CACHE.terracottaRoof);
  roof.position.y = 11.4;
  group.add(hall, roof);

  const centerBay = new THREE.Mesh(new THREE.BoxGeometry(8.5, 13.5, 12.4), ochreMat);
  centerBay.position.y = 6.75;
  const pediment = new THREE.Mesh(new THREE.ConeGeometry(6.4, 3.6, 4), trimMat);
  pediment.position.set(0, 14.8, 0);
  pediment.rotation.y = Math.PI / 4;
  const clock = new THREE.Mesh(
    new THREE.CircleGeometry(1.75, 16),
    new THREE.MeshBasicMaterial({ map: clockTex })
  );
  clock.position.set(0, 11.2, 6.26);
  group.add(centerBay, pediment, clock);

  for (let i = -3; i <= 3; i++) {
    if (i === 0) continue;
    const arch = new THREE.Mesh(new THREE.BoxGeometry(2.4, 4.4, 0.4), MAT_CACHE.windowDark);
    arch.position.set(i * 3.4, 2.2, 5.5);
    group.add(arch);
  }
  const mainDoor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.0, 0.4), MAT_CACHE.windowDark);
  mainDoor.position.set(0, 2.5, 6.22);
  group.add(mainDoor);

  return group;
}

/**
 * Le Lac Anosy et l'Anjely Volamena (Ange Doré) :
 * vaste plan d'eau bleu-vert bordé de jacarandas violets (#7B2CBF), île centrale
 * reliée par une chaussée en pierre portant la colonne blanche et la statue ailée dorée.
 */
export function createLacAnosyMesh(): THREE.Group {
  const group = new THREE.Group();

  // Plan d'eau bleu-vert
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(20, 20, 0.35, 24),
    new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.16, metalness: 0.58 })
  );
  water.position.y = 0.18;
  water.scale.set(1.0, 1, 1.45);
  group.add(water);

  // Margelle en pierre sèche
  const rim = new THREE.Mesh(new THREE.TorusGeometry(20.2, 0.65, 6, 24), MAT_CACHE.dryStone);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.36;
  rim.scale.set(1.0, 1.45, 1);
  group.add(rim);

  // Chaussée d'accès reliant la rive à l'île centrale
  const causeway = new THREE.Mesh(new THREE.BoxGeometry(16, 0.55, 4.2), MAT_CACHE.dryStone);
  causeway.position.set(11, 0.32, 0);
  group.add(causeway);

  // Île centrale du monument
  const island = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 7.6, 0.72, 16),
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.92, metalness: 0 })
  );
  island.position.y = 0.42;
  group.add(island);

  // Socle blanc à degrés & colonne monumentale
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62, metalness: 0.08 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.8, 1.6, 8), marbleMat);
  base.position.y = 1.4;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.5, 3.8, 3.5), marbleMat);
  plinth.position.y = 3.8;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.2, 11.2, 10), marbleMat);
  col.position.y = 11.0;
  group.add(base, plinth, col);

  // Anjely Volamena (Ange Doré ailé brillant)
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.92 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 3.4, 8), goldMat);
  body.position.y = 18.2;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), goldMat);
  head.position.y = 20.4;
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.75, 0.28), goldMat);
  wingL.position.set(-1.8, 18.9, 0);
  wingL.rotation.z = 0.42;
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.75, 0.28), goldMat);
  wingR.position.set(1.8, 18.9, 0);
  wingR.rotation.z = -0.42;
  group.add(body, head, wingL, wingR);

  // Couronne de jacarandas violets autour du lac
  const spots = [
    [-19, -15],
    [18, -16],
    [-19, 16],
    [18, 15],
    [-8, -24],
    [8, 24],
  ];
  spots.forEach(([x, z]) => {
    const t = createJacarandaTreeMesh(0.95);
    t.position.set(x, 0, z);
    group.add(t);
  });

  return group;
}

/**
 * Rivière Ikopa, digue en terre/pierre, rizières vert émeraude et pont métallique
 * longeant la route côté ouest (-X) dans la zone Route Digue.
 */
export function createIkopaRiverSectionMesh(lengthZ = 440, westOffsetX = 0): THREE.Group {
  const group = new THREE.Group();

  // Digue en terre bordant le côté ouest de l'esplanade
  const dike = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, lengthZ), MAT_CACHE.dikeEarth);
  dike.position.set(-22 + westOffsetX, 0.4, -lengthZ * 0.38);
  group.add(dike);

  // Large cours d'eau de l'Ikopa
  const river = new THREE.Mesh(new THREE.PlaneGeometry(34, lengthZ), MAT_CACHE.ikopaWater);
  river.rotation.x = -Math.PI / 2;
  river.position.set(-41 + westOffsetX, -0.02, -lengthZ * 0.38);
  group.add(river);

  // Rizières vert émeraude / marais au-delà de la rivière
  const paddies = new THREE.Mesh(new THREE.PlaneGeometry(75, lengthZ), MAT_CACHE.riceEmerald);
  paddies.rotation.x = -Math.PI / 2;
  paddies.position.set(-96 + westOffsetX, -0.03, -lengthZ * 0.38);
  group.add(paddies);

  // Parcelles de rizières plus claires
  for (let z = -lengthZ * 0.8; z < 40; z += 44) {
    const plot = new THREE.Mesh(new THREE.PlaneGeometry(26, 20), MAT_CACHE.riceLime);
    plot.rotation.x = -Math.PI / 2;
    plot.position.set(-76 + westOffsetX - ((Math.abs(z) % 3) * 14), -0.01, z);
    group.add(plot);
  }

  // Deux ponts métalliques en treillis traversant l'Ikopa
  [-120, -290].forEach((bz) => {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(42, 0.65, 8.5), MAT_CACHE.concrete);
    deck.position.set(-41 + westOffsetX, 1.2, bz);
    [-3.8, 3.8].forEach((rz) => {
      const truss = new THREE.Mesh(new THREE.BoxGeometry(40, 2.8, 0.38), MAT_CACHE.steelBridge);
      truss.position.set(-41 + westOffsetX, 2.9, bz + rz);
      group.add(truss);
    });
    group.add(deck);
  });

  return group;
}

/**
 * Construit un toit à deux pentes raides (façon trano gasy / collines d'Antananarivo)
 * avec lucarnes de comble optionnelles.
 */
function buildGableRoof(
  w: number,
  d: number,
  ridgeH: number,
  roofMat: THREE.Material,
  wallMat: THREE.Material,
  withDormers: boolean,
  facingRoadDir: 1 | -1,
  baseY: number
): THREE.Group {
  const g = new THREE.Group();
  const overhangW = w + 0.75;
  const overhangD = d + 0.75;

  // Prisme triangulaire de toit en 2 pentes nettes
  const shape = new THREE.Shape();
  shape.moveTo(-overhangW * 0.5, 0);
  shape.lineTo(0, ridgeH);
  shape.lineTo(overhangW * 0.5, 0);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: overhangD, bevelEnabled: false });
  geo.translate(0, 0, -overhangD * 0.5);
  const roof = new THREE.Mesh(geo, roofMat);
  roof.position.y = baseY;
  g.add(roof);

  // Pignon triangulaire clair sous la charpente côté caméra (+Z)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-w * 0.49, 0);
  gableShape.lineTo(0, ridgeH * 0.96);
  gableShape.lineTo(w * 0.49, 0);
  gableShape.closePath();
  const gableGeo = new THREE.ShapeGeometry(gableShape);
  const gableFront = new THREE.Mesh(gableGeo, wallMat);
  gableFront.position.set(0, baseY, d * 0.5 + 0.03);
  g.add(gableFront);

  // Petites lucarnes de comble saillantes (signature visuelle de la photo de référence)
  if (withDormers) {
    const count = d >= 10.5 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const dz = count === 3 ? (i - 1) * (d * 0.28) : (i === 0 ? -d * 0.22 : d * 0.22);
      const dormer = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.35), wallMat);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.72, 0.65), MAT_CACHE.windowDark);
      win.position.x = facingRoadDir * 0.56;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.65, 4), roofMat);
      cap.rotation.y = Math.PI / 4;
      cap.position.y = 0.85;
      dormer.add(box, win, cap);
      dormer.position.set(facingRoadDir * (w * 0.26), baseY + ridgeH * 0.42, dz);
      g.add(dormer);
    }
  }
  return g;
}

function pickTanaWallMat(roll: number): THREE.MeshStandardMaterial {
  // ~70% blanc / ivoire / crème / béton clair, ~20% sable/pêche/ocre doux, ~10% brique/ardoise sobre
  if (roll < 0.22) return MAT_CACHE.whitePlaster;
  if (roll < 0.40) return MAT_CACHE.ivoryPlaster;
  if (roll < 0.55) return MAT_CACHE.paleCream;
  if (roll < 0.66) return MAT_CACHE.offWhitePlaster;
  if (roll < 0.73) return MAT_CACHE.lightConcrete;
  if (roll < 0.80) return MAT_CACHE.butterIvory;
  if (roll < 0.87) return MAT_CACHE.sandPeach;
  if (roll < 0.91) return MAT_CACHE.mutedOchre;
  if (roll < 0.95) return MAT_CACHE.brickA;
  if (roll < 0.98) return MAT_CACHE.brickB;
  return MAT_CACHE.slateBlueHouse;
}

function pickTanaRoofMat(roll: number): THREE.MeshStandardMaterial {
  if (roll < 0.30) return MAT_CACHE.roofMaroon;
  if (roll < 0.58) return MAT_CACHE.roofBrownRust;
  if (roll < 0.74) return MAT_CACHE.roofDarkZinc;
  if (roll < 0.88) return MAT_CACHE.roofSilverTin;
  return MAT_CACHE.roofCrimsonAged;
}

/**
 * Maison traditionnelle des Hauts Plateaux d'Antananarivo (2–4 étages)
 * fidèle au style blanc/ivoire dominant, toits à 2 pentes raides avec lucarnes et varangues à piliers blancs.
 */
export function createMalagasyHouseMesh(
  seed: number,
  facingRoadDir: 1 | -1,
  terraceDrop = 0
): THREE.Group {
  const group = new THREE.Group();
  const r = (n: number) => Math.abs(Math.sin(seed * 12.9898 + n * 78.233)) % 1;

  const floors = r(1) > 0.55 ? 4 : r(1) > 0.2 ? 3 : 2;
  const w = 6.8 + r(2) * 3.6;
  const d = 9.2 + r(3) * 4.2;
  const h = floors * 3.05;

  const wallMat = pickTanaWallMat(r(4));
  const roofMat = pickTanaRoofMat(r(5));
  const shutterMats = [MAT_CACHE.shutterBrown, MAT_CACHE.shutterBlue, MAT_CACHE.shutterGreen];
  const shutterMat = shutterMats[Math.floor(r(6) * shutterMats.length)];

  const plinthH = 0.65 + r(7) * 1.4;
  const totalPlinthH = plinthH + terraceDrop;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(w + 1.2, totalPlinthH, d + 1.2),
    MAT_CACHE.dryStone
  );
  plinth.position.y = plinthH - totalPlinthH * 0.5;
  group.add(plinth);

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = plinthH + h * 0.5;
  group.add(body);

  // Toit raide à 2 pentes avec lucarnes de comble (très caractéristique sur la photo)
  const ridgeH = 2.6 + r(8) * 1.4;
  const roofGroup = buildGableRoof(w, d, ridgeH, roofMat, wallMat, r(9) > 0.26, facingRoadDir, plinthH + h);
  group.add(roofGroup);

  // Varangue / galerie couverte à piliers blancs (comme la grande maison blanche centrale de la photo)
  const varangueX = facingRoadDir * (w * 0.5 + 0.72);
  const useWhiteTrim = r(14) > 0.28;
  const postMat = useWhiteTrim ? MAT_CACHE.whiteTrim : MAT_CACHE.darkWood;
  for (let f = 1; f < floors; f++) {
    const vy = plinthH + f * 3.05;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.24, d * 0.9), MAT_CACHE.whiteTrim);
    deck.position.set(varangueX, vy, 0);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.88, d * 0.88), postMat);
    rail.position.set(varangueX + facingRoadDir * 0.64, vy + 0.52, 0);
    group.add(deck, rail);
  }
  [-d * 0.4, -d * 0.14, d * 0.14, d * 0.4].forEach((pz) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, h * 0.94, 0.24), postMat);
    pillar.position.set(varangueX + facingRoadDir * 0.6, plinthH + h * 0.47, pz);
    group.add(pillar);
  });

  // Fenêtres hautes & étroites avec volets en bois (façade rue + façade caméra +Z)
  for (let f = 0; f < floors; f++) {
    const wy = plinthH + f * 3.05 + 1.65;
    [-d * 0.28, 0, d * 0.28].forEach((wz, wi) => {
      const litRoll = r(10 + f * 3 + wi);
      const glassMat =
        litRoll < 0.42
          ? MAT_CACHE.windowLitWarm
          : litRoll < 0.68
            ? MAT_CACHE.windowLitAmber
            : MAT_CACHE.windowDark;
      const win = makeWindowPanel(0.86, 1.62, shutterMat, glassMat);
      win.position.set(facingRoadDir * (w * 0.5 + 0.02), wy, wz);
      win.rotation.y = facingRoadDir > 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(win);
    });
    // Face sud (+Z) visible en approche
    [-w * 0.26, w * 0.26].forEach((wx, wi) => {
      const litRoll = r(30 + f * 5 + wi);
      const glassMat =
        litRoll < 0.44
          ? MAT_CACHE.windowLitWarm
          : litRoll < 0.72
            ? MAT_CACHE.windowLitAmber
            : MAT_CACHE.windowDark;
      const southWin = makeWindowPanel(0.86, 1.58, shutterMat, glassMat);
      southWin.position.set(wx, wy, d * 0.5 + 0.02);
      group.add(southWin);
    });
  }

  const lowWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.1, d * 1.04), MAT_CACHE.dryStone);
  lowWall.position.set(facingRoadDir * (w * 0.5 + 2.1), plinthH + 0.55, 0);
  group.add(lowWall);

  return group;
}

/**
 * Maison citoyenne & petit immeuble de rue d'Antananarivo (blanc/ivoire dominant,
 * toits bordeaux/brun à 2 pentes avec lucarnes ou terrasses béton plates, varangues blanches).
 */
export function createCompactCitizenHouseMesh(
  seed: number,
  facingRoadDir: 1 | -1,
  withShopAwning = false
): THREE.Group {
  const group = new THREE.Group();
  const r = (n: number) => Math.abs(Math.sin(seed * 19.317 + n * 53.719)) % 1;

  const floors = r(1) > 0.58 ? 3 : r(1) > 0.14 ? 2 : 1;
  const w = 6.4 + r(2) * 3.4;
  const d = 8.4 + r(3) * 4.6;
  const h = floors * 2.85 + (floors === 1 ? 0.45 : 0);

  const wallMat = pickTanaWallMat(r(4));
  const roofMat = pickTanaRoofMat(r(5));

  const plinthH = 0.3 + r(6) * 0.35;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, plinthH, d + 0.7), MAT_CACHE.dryStone);
  plinth.position.y = plinthH * 0.5;

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = plinthH + h * 0.5;
  group.add(plinth, body);

  // ~72% toits à 2 pentes raides avec lucarnes, ~28% toits terrasses blancs/béton (façon bas de la photo)
  const pitched = r(7) > 0.28;
  if (pitched) {
    const ridgeH = 2.0 + r(8) * 1.15;
    group.add(buildGableRoof(w, d, ridgeH, roofMat, wallMat, floors >= 2 && r(11) > 0.45, facingRoadDir, plinthH + h));
  } else {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.55, d + 0.4), MAT_CACHE.offWhitePlaster);
    parapet.position.y = plinthH + h + 0.27;
    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.22, d - 0.1), MAT_CACHE.lightConcrete);
    roofSlab.position.y = plinthH + h + 0.45;
    group.add(parapet, roofSlab);
  }

  // Petit balcon / varangue blanc à piliers sur les maisons à étages
  if (floors >= 2 && r(16) > 0.35) {
    const bx = facingRoadDir * (w * 0.5 + 0.55);
    for (let f = 1; f < floors; f++) {
      const vy = plinthH + f * 2.85;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.2, d * 0.74), MAT_CACHE.whiteTrim);
      slab.position.set(bx, vy, 0);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, d * 0.72), MAT_CACHE.whiteTrim);
      rail.position.set(bx + facingRoadDir * 0.52, vy + 0.44, 0);
      group.add(slab, rail);
    }
    [-d * 0.34, d * 0.34].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, h * 0.9, 0.18), MAT_CACHE.whiteTrim);
      post.position.set(bx + facingRoadDir * 0.48, plinthH + h * 0.45, pz);
      group.add(post);
    });
  }

  // Fenêtres hautes & étroites (éclairées soir/nuit)
  for (let f = 0; f < Math.min(floors, 3); f++) {
    const wy = plinthH + f * 2.85 + 1.5;
    const isLit = r(12 + f * 7) < 0.52;
    const glassMat = isLit
      ? r(22 + f) > 0.45
        ? MAT_CACHE.windowLitWarm
        : MAT_CACHE.windowLitAmber
      : MAT_CACHE.windowDark;

    [-d * 0.28, 0, d * 0.28].forEach((wz) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.38, 0.78), glassMat);
      win.position.set(facingRoadDir * (w * 0.5 + 0.02), wy, wz);
      group.add(win);
    });
    [-w * 0.24, w * 0.24].forEach((wx) => {
      const southWin = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.36, 0.16), glassMat);
      southWin.position.set(wx, wy, d * 0.5 + 0.02);
      group.add(southWin);
    });
  }

  // Bandeau commerce sobre en rez-de-chaussée (bleu/orange/beige/blanc délavés comme sur la photo)
  if (withShopAwning && r(19) > 0.3) {
    const fasciaMats = [MAT_CACHE.fasciaBlue, MAT_CACHE.fasciaOrange, MAT_CACHE.fasciaBeige, MAT_CACHE.fasciaWhite];
    const fasciaMat = fasciaMats[Math.floor(r(20) * fasciaMats.length)];
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.75, d * 0.76), fasciaMat);
    fascia.position.set(facingRoadDir * (w * 0.5 + 0.18), plinthH + 2.38, 0);
    const smallCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, d * 0.7), MAT_CACHE.roofSilverTin);
    smallCanopy.position.set(facingRoadDir * (w * 0.5 + 0.62), plinthH + 2.02, 0);
    group.add(fascia, smallCanopy);
  }

  const yardWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, d * 0.96), MAT_CACHE.dryStone);
  yardWall.position.set(facingRoadDir * (w * 0.5 + 1.15), 0.48, 0);
  group.add(yardWall);

  return group;
}

/**
 * Arrêt de bus métallique bleu & blanc ("ARRET : ...") avec abribus et ralentisseur.
 * Stocke signMat dans userData pour mise à jour dynamique lors du changement de trajet (L).
 */
export function createBusStopMesh(
  signTex: THREE.Texture,
  bumpTex: THREE.Texture,
  roadHalfWidth: number,
  side: 1 | -1,
  stopOffsetIdx: number
): THREE.Group {
  const group = new THREE.Group();

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.5, 6), MAT_CACHE.steelRim);
  pole.position.set(side * (roadHalfWidth + 1.35), 2.25, 0);

  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.3, 1.52, 0.1),
    [
      MAT_CACHE.charcoalPlastic,
      MAT_CACHE.charcoalPlastic,
      MAT_CACHE.charcoalPlastic,
      MAT_CACHE.charcoalPlastic,
      signMat,
      signMat,
    ]
  );
  sign.position.set(side * (roadHalfWidth + 2.2), 4.1, 0);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.14, 5.2),
    new THREE.MeshStandardMaterial({ color: 0x0f4c9c, roughness: 0.48, metalness: 0.35 })
  );
  roof.position.set(side * (roadHalfWidth + 2.8), 2.95, -2.8);
  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 2.8, 5.0),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5, metalness: 0.15 })
  );
  backPanel.position.set(side * (roadHalfWidth + 3.85), 1.5, -2.8);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.48, 4.0), MAT_CACHE.darkWood);
  bench.position.set(side * (roadHalfWidth + 3.1), 0.24, -2.8);

  const bump = new THREE.Mesh(
    new THREE.BoxGeometry(roadHalfWidth * 2, 0.12, 1.8),
    new THREE.MeshStandardMaterial({ map: bumpTex, roughness: 0.78, metalness: 0.05 })
  );
  bump.position.set(0, 0.05, 8.5);

  group.add(pole, sign, roof, backPanel, bench, bump);
  const ud: BusStopUserData = { signMat, stopOffsetIdx };
  group.userData = ud;
  return group;
}

export function createGargoteMesh(umbrellaColor: number): THREE.Group {
  const group = new THREE.Group();
  const table = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 2.4), MAT_CACHE.darkWood);
  table.position.y = 0.42;

  const fruitCols = [0xef4444, 0xfacc15, 0x22c55e, 0xf97316];
  fruitCols.forEach((fc, idx) => {
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.22, 0.5),
      new THREE.MeshStandardMaterial({ color: fc, roughness: 0.75, metalness: 0 })
    );
    crate.position.set(0.1, 0.96, -0.75 + idx * 0.5);
    group.add(crate);
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 6), MAT_CACHE.steelRim);
  pole.position.y = 1.3;
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(1.85, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: umbrellaColor, roughness: 0.78, metalness: 0.02 })
  );
  canopy.position.y = 2.7;

  group.add(table, pole, canopy);
  return group;
}

export function createSaretyMesh(): THREE.Group {
  const group = new THREE.Group();
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.35, 2.2), MAT_CACHE.darkWood);
  bed.position.y = 0.68;

  [-0.5, 0.5].forEach((hx) => {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.2), MAT_CACHE.darkWood);
    handle.position.set(hx, 0.68, -1.65);
    group.add(handle);
  });

  [-0.72, 0.72].forEach((wx) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.06, 6, 12), MAT_CACHE.darkWood);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(wx, 0.48, 0);
    group.add(wheel);
  });

  group.add(bed);
  return group;
}

export function createJacarandaTreeMesh(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 3.8, 8), MAT_CACHE.trunk);
  trunk.position.y = 1.9;
  group.add(trunk);

  // Branches secondaires évasées
  [
    { x: -0.7, y: 3.7, z: 0.2, rz: 0.55, rx: 0.1 },
    { x: 0.7, y: 3.6, z: -0.2, rz: -0.52, rx: -0.1 },
    { x: 0.1, y: 3.8, z: 0.65, rz: 0.05, rx: 0.5 },
  ].forEach((b) => {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 2.2, 6), MAT_CACHE.trunk);
    branch.position.set(b.x, b.y, b.z);
    branch.rotation.set(b.rx, 0, b.rz);
    group.add(branch);
  });

  // Couronne florale mauve/violette stratifiée (plus naturelle)
  const puffs: Array<[number, number, number, number, number, number, boolean]> = [
    [0, 5.5, 0, 2.8, 1.55, 2.6, true],
    [-1.7, 4.9, 0.6, 2.0, 1.25, 1.9, false],
    [1.6, 5.0, -0.5, 2.1, 1.3, 1.9, true],
    [0.5, 6.2, 0.9, 1.75, 1.1, 1.6, false],
    [-0.7, 6.0, -1.0, 1.85, 1.15, 1.75, true],
    [1.2, 4.6, 1.2, 1.45, 0.95, 1.45, false],
  ];
  puffs.forEach(([x, y, z, sx, sy, sz, isA]) => {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), isA ? MAT_CACHE.jacarandaA : MAT_CACHE.jacarandaB);
    p.position.set(x, y, z);
    p.scale.set(sx, sy, sz);
    group.add(p);
  });

  group.scale.setScalar(scale);
  return group;
}

export function createRavinalaPalmMesh(scale = 1): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 4.3, 8), MAT_CACHE.trunk);
  trunk.position.y = 2.15;
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.25, 0.7, 8), MAT_CACHE.palmGreen);
  crownBase.position.y = 4.35;
  group.add(trunk, crownBase);

  // Éventail symétrique de feuilles arquées du Voyageur (Ravinala)
  for (let i = -4; i <= 4; i++) {
    const angle = i * 0.26;
    const len = 3.7 - Math.abs(i) * 0.16;
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.11, len * 0.56, 0.1), MAT_CACHE.palmGreen);
    stem.position.set(Math.sin(angle) * (len * 0.34), 4.45 + Math.cos(angle) * (len * 0.34), 0);
    stem.rotation.z = -angle;

    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, len * 0.68, 0.06),
      i % 2 === 0 ? MAT_CACHE.palmGreen : MAT_CACHE.palmLight
    );
    blade.position.set(Math.sin(angle) * (len * 0.72), 4.45 + Math.cos(angle) * (len * 0.72), 0);
    blade.rotation.z = -angle * 1.04;
    blade.rotation.x = Math.abs(i) * 0.04;
    group.add(stem, blade);
  }
  group.scale.setScalar(scale);
  return group;
}

export function createUtilityPoleMesh(spanZ = 24): THREE.Group {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.32, 8.8, 0.32), MAT_CACHE.concrete);
  pole.position.y = 4.4;
  const cross = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 0.16), MAT_CACHE.charcoalPlastic);
  cross.position.y = 8.45;
  group.add(pole, cross);

  [-0.75, 0.75].forEach((ox) => {
    const pts = [
      new THREE.Vector3(ox, 8.45, 0),
      new THREE.Vector3(ox, 7.65, -spanZ * 0.5),
      new THREE.Vector3(ox, 8.45, -spanZ),
    ];
    const curve = new THREE.QuadraticBezierCurve3(pts[0], pts[1], pts[2]);
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(6));
    const line = new THREE.Line(geo, MAT_CACHE.cableDark);
    group.add(line);
  });

  return group;
}

export function createBillboardWallMesh(tex: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 6.2), MAT_CACHE.dryStone);
  wall.position.y = 1.6;
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.6),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  );
  panel.position.set(0.28, 1.75, 0);
  panel.rotation.y = Math.PI / 2;
  const panelBack = panel.clone();
  panelBack.position.x = -0.28;
  panelBack.rotation.y = -Math.PI / 2;
  group.add(wall, panel, panelBack);
  return group;
}

export function createRepairGateMesh(): THREE.Group {
  const group = new THREE.Group();
  const archMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x065f46,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.4,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });

  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 5.2, 0.62), archMat);
  leftPillar.position.set(-4.2, 2.6, 0);
  const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.62, 5.2, 0.62), archMat);
  rightPillar.position.set(4.2, 2.6, 0);
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.72, 0.72), archMat);
  topBeam.position.set(0, 5.2, 0);
  const field = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.8), glowMat);
  field.position.set(0, 2.5, 0);

  group.add(leftPillar, rightPillar, topBeam, field);
  return group;
}

export interface StartGantryData {
  countdownLights: THREE.MeshBasicMaterial[];
  checkeredFlags: THREE.Mesh[];
}

export function createStartGantryMesh(
  roadHalfWidth: number,
  checkeredTex?: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();
  const span = roadHalfWidth * 2 + 2.4;

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.7,
  });
  const leftPost = new THREE.Mesh(new THREE.BoxGeometry(0.85, 8.8, 0.85), steelMat);
  leftPost.position.set(-span / 2, 4.4, 0);
  const rightPost = new THREE.Mesh(new THREE.BoxGeometry(0.85, 8.8, 0.85), steelMat);
  rightPost.position.set(span / 2, 4.4, 0);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 1.1, 1.5, 0.9), steelMat);
  beam.position.set(0, 8.6, 0);

  const checkGeo = new THREE.BoxGeometry(1.6, 0.9, 0.96);
  const yellowMat = new THREE.MeshBasicMaterial({ color: 0xf4c414 });
  const darkMat = new THREE.MeshBasicMaterial({ color: 0x090d16 });
  const count = Math.floor(span / 1.6);
  for (let i = 0; i < count; i++) {
    const x = -span / 2 + 0.8 + i * 1.6;
    const tile = new THREE.Mesh(checkGeo, i % 2 === 0 ? yellowMat : darkMat);
    tile.position.set(x, 8.6, 0);
    group.add(tile);
  }

  // Boîtier 3D feux de départ 3-2-1-GO suspendu sous l'arche
  const lightPod = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.25, 0.72), steelMat);
  lightPod.position.set(0, 7.1, 0.25);
  group.add(lightPod);

  const countdownLights: THREE.MeshBasicMaterial[] = [];
  [-1.3, 0, 1.3].forEach((lx) => {
    const mat = new THREE.MeshBasicMaterial({ color: 0x334155 });
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), mat);
    lamp.position.set(lx, 7.1, 0.62);
    group.add(lamp);
    countdownLights.push(mat);
  });

  // Drapeaux à damier animables aux sommets des poteaux
  const checkeredFlags: THREE.Mesh[] = [];
  const flagMat = new THREE.MeshBasicMaterial({
    map: checkeredTex,
    color: checkeredTex ? 0xffffff : 0xf8fafc,
    side: THREE.DoubleSide,
  });
  [-span / 2, span / 2].forEach((fx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 6), steelMat);
    pole.position.set(fx, 9.8, 0);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.05), flagMat);
    flag.position.set(fx + (fx < 0 ? 0.9 : -0.9), 10.2, 0);
    group.add(pole, flag);
    checkeredFlags.push(flag);
  });

  const line = new THREE.Mesh(
    new THREE.PlaneGeometry(roadHalfWidth * 2, 1.8),
    new THREE.MeshBasicMaterial({
      map: checkeredTex,
      color: checkeredTex ? 0xffffff : 0xf8fafc,
      transparent: true,
      opacity: 0.92,
    })
  );
  line.rotation.x = -Math.PI / 2;
  line.position.set(0, 0.035, 0);

  group.add(leftPost, rightPost, beam, line);
  group.userData = { countdownLights, checkeredFlags } as StartGantryData;
  return group;
}

/**
 * Caisse/icône bonus flottante lumineuse avec halo au sol reconnaissable de loin.
 */
export function createPowerupOrbMesh(
  colorHex: number,
  labelTex?: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();
  const faceMat = labelTex
    ? new THREE.MeshBasicMaterial({ map: labelTex })
    : new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.72,
        roughness: 0.25,
        metalness: 0.4,
      });

  const cube = new THREE.Mesh(new THREE.BoxGeometry(1.28, 1.28, 1.28), faceMat);
  cube.position.y = 1.45;
  group.add(cube);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.08, 0.08, 8, 24),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.45;
  group.add(ring);

  const groundHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.55, 24),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
  );
  groundHalo.rotation.x = -Math.PI / 2;
  groundHalo.position.y = 0.05;
  group.add(groundHalo);

  group.userData = { cube, ring, groundHalo };
  return group;
}

/**
 * Nid-de-poule texturé sur la chaussée (secoue la suspension et ralentit légèrement).
 */
export function createPotholeMesh(): THREE.Group {
  const group = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(1.35, 1.5, 0.04, 10),
    new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.96 })
  );
  rim.scale.set(1.2, 1, 0.85);
  rim.position.y = 0.02;
  const pit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.05, 0.05, 10),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.42, metalness: 0.35 })
  );
  pit.scale.set(1.2, 1, 0.85);
  pit.position.y = 0.024;
  group.add(rim, pit);
  return group;
}

/**
 * Zone d'embarquement passagers au niveau des arrêts 194 (bande jaune dorée + 3 passagers).
 */
export function createPassengerZoneMesh(): THREE.Group {
  const group = new THREE.Group();
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 9.5),
    new THREE.MeshBasicMaterial({
      color: 0xf4c414,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    })
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.y = 0.032;
  group.add(pad);

  const shirtColors = [0xef4444, 0x3b82f6, 0x10b981];
  [-2.6, 0, 2.4].forEach((pz, i) => {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.92, 0.34),
      new THREE.MeshStandardMaterial({ color: shirtColors[i % shirtColors.length], roughness: 0.8 })
    );
    body.position.set(2.3, 0.72, pz);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.8 })
    );
    head.position.set(2.3, 1.4, pz);
    group.add(body, head);
  });

  return group;
}

/**
 * Nuages doux dérivant dans le ciel des Hautes Terres.
 */
export function createCloudsGroup(): THREE.Group {
  const group = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.8,
  });

  for (let i = 0; i < 10; i++) {
    const c = new THREE.Group();
    const s = 0.8 + (i % 3) * 0.35;
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(9 + p * 3.2), cloudMat);
      puff.position.set((p - 1) * 11, p === 1 ? 3 : 0, (p % 2) * 3);
      puff.scale.set(1.4, 0.55, 0.9);
      c.add(puff);
    }
    c.position.set(-220 + i * 52, 92 + (i % 4) * 14, -290 - (i % 3) * 55);
    c.scale.setScalar(s);
    group.add(c);
  }
  return group;
}

/**
 * Pluie tropicale légère (LineSegments ultra-performants).
 */
export function createRainSystemMesh(): THREE.LineSegments {
  const drops = 180;
  const positions = new Float32Array(drops * 6);
  for (let i = 0; i < drops; i++) {
    const x = (Math.random() - 0.5) * 60;
    const y = Math.random() * 28;
    const z = -Math.random() * 55 + 12;
    positions[i * 6] = x;
    positions[i * 6 + 1] = y;
    positions[i * 6 + 2] = z;
    positions[i * 6 + 3] = x - 0.25;
    positions[i * 6 + 4] = y - 1.9;
    positions[i * 6 + 5] = z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.LineBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0.55,
  });
  const rain = new THREE.LineSegments(geo, mat);
  rain.visible = false;
  return rain;
}

/**
 * Dos-d'âne jaune/noir de Tana qui fait décoller légèrement la suspension.
 */
export function createSpeedBumpMesh(bumpTex: THREE.Texture, width = 9.5): THREE.Group {
  const group = new THREE.Group();
  const bump = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.34, 1.45),
    new THREE.MeshStandardMaterial({ map: bumpTex, roughness: 0.72, metalness: 0.08 })
  );
  bump.position.y = 0.14;
  group.add(bump);

  [-width * 0.52, width * 0.52].forEach((sx) => {
    const marker = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.55, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xf4c414, roughness: 0.55 })
    );
    marker.position.set(sx, 0.28, 0);
    group.add(marker);
  });
  return group;
}

/**
 * Zone de travaux & déviation (barrières rouge/blanc, cônes orange et balise clignotante).
 */
export function createRoadworkMesh(): THREE.Group {
  const group = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

  // Barrière centrale rayée
  for (let i = 0; i < 5; i++) {
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.42, 0.22),
      i % 2 === 0 ? redMat : whiteMat
    );
    plank.position.set(-2.2 + i * 1.1, 1.05, 0);
    group.add(plank);
  }
  [-2.1, 2.1].forEach((lx) => {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.25, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75 })
    );
    leg.position.set(lx, 0.62, 0);
    group.add(leg);
  });

  // Cônes orange en amont
  [-2.6, -1.2, 0.3, 1.6, 2.7].forEach((cx, i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.85, 8), orangeMat);
    cone.position.set(cx, 0.42, 2.6 + (i % 2) * 1.4);
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.08, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    base.position.set(cx, 0.04, 2.6 + (i % 2) * 1.4);
    group.add(cone, base);
  });

  // Balise lumineuse ambrée
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), beaconMat);
  beacon.position.set(0, 1.48, 0);
  group.add(beacon);
  group.userData = { beaconMesh: beacon };

  return group;
}

/**
 * Piéton traversant la chaussée avec jambes animées et badge d'alerte `!`.
 */
export interface PedestrianMeshData {
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  head: THREE.Mesh;
  alertMesh: THREE.Group;
}

export function createPedestrianMesh(shirtColor = 0xe11d48): THREE.Group {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.82 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.88 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.78 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.68, 0.22), pantsMat);
  leftLeg.position.set(-0.14, 0.34, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.68, 0.22), pantsMat);
  rightLeg.position.set(0.14, 0.34, 0);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.3), shirtMat);
  torso.position.set(0, 1.05, 0);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 0.16), shirtMat);
  leftArm.position.set(-0.38, 1.08, 0);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 0.16), shirtMat);
  rightArm.position.set(0.38, 1.08, 0);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), skinMat);
  head.position.set(0, 1.66, 0);

  // Badge alerte klaxon au-dessus de la tête
  const alertMesh = new THREE.Group();
  const diamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshBasicMaterial({ color: 0xfacc15 })
  );
  const dot = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.34, 0.12),
    new THREE.MeshBasicMaterial({ color: 0xdc2626 })
  );
  alertMesh.add(diamond, dot);
  alertMesh.position.set(0, 2.38, 0);

  group.add(leftLeg, rightLeg, leftArm, rightArm, torso, head, alertMesh);
  group.userData = { leftLeg, rightLeg, leftArm, rightArm, head, alertMesh } as PedestrianMeshData;
  return group;
}

/**
 * Paire de garde-corps métalliques pour les ponts étroits au-dessus de l'Ikopa.
 */
export function createBridgeRailingPair(segLen: number, halfWidth: number): THREE.Group {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.48, metalness: 0.62 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xfacc14, roughness: 0.5 });

  [-1, 1].forEach((side) => {
    const x = side * (halfWidth + 0.35);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.35, segLen), steelMat);
    beam.position.set(x, 0.68, 0);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, segLen), accentMat);
    topBar.position.set(x, 1.45, 0);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.6, 0.46), steelMat);
    post.position.set(x, 1.3, 0);
    group.add(beam, topBar, post);
  });
  return group;
}

/**
 * Lampadaires urbains à potence acier (plus aucun carré néon flottant dans le vide)
 * avec faisceau lumineux chaud sur la chaussée la nuit et le soir.
 */
export function createNightNeonPair(colorHex = 0xfef08a): THREE.Group {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.48, metalness: 0.65 });
  const lampGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
  const accentMat = new THREE.MeshBasicMaterial({ color: colorHex });

  [-1, 1].forEach((side) => {
    const baseX = side * 15.6;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 7.6, 8), poleMat);
    pole.position.set(baseX, 3.8, 0);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.16), poleMat);
    arm.position.set(baseX - side * 1.25, 7.45, 0);
    arm.rotation.z = side * 0.12;

    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.44), poleMat);
    hood.position.set(baseX - side * 2.35, 7.36, 0);

    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.3), lampGlowMat);
    bulb.position.set(baseX - side * 2.35, 7.22, 0);

    // Petite enseigne verticale fixée sur le mât (solidement rattachée !)
    const banner = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 0.85), accentMat);
    banner.position.set(baseX - side * 0.45, 4.4, 0);
    const bracketTop = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.08), poleMat);
    bracketTop.position.set(baseX - side * 0.24, 5.0, 0);
    const bracketBot = bracketTop.clone();
    bracketBot.position.y = 3.8;

    const pool = new THREE.Mesh(
      new THREE.CircleGeometry(4.4, 14),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.2, depthWrite: false })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(baseX - side * 3.8, 0.05, 0);

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.85, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.18, depthWrite: false })
    );
    halo.position.set(baseX - side * 2.35, 7.12, 0);

    group.add(pole, arm, hood, bulb, banner, bracketTop, bracketBot, pool, halo);
  });
  return group;
}

/**
 * Traversée courte de l'Ikopa sous le pont de Tetezana / Ambodimita :
 * canal perpendiculaire à la route (non pas un lac longeant toute la ville !).
 */
export function createBridgeWaterCrossingMesh(): THREE.Group {
  const group = new THREE.Group();
  const river = new THREE.Mesh(new THREE.PlaneGeometry(210, 48), MAT_CACHE.ikopaWater);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, -0.10, 0);

  const bankMat = MAT_CACHE.dikeEarth;
  [-25.5, 25.5].forEach((bz) => {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(210, 0.55, 3.6), bankMat);
    bank.position.set(0, -0.34, bz);
    group.add(bank);
  });

  group.add(river);
  return group;
}
