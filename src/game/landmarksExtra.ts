import * as THREE from 'three';
import {
  createCorporateSignTexture,
  createOfficeWindowEmissiveTexture,
  createOfficeWindowTexture,
} from './textures';
import type { CityNightLights } from './landmarks';

function bindGlow(
  registry: CityNightLights,
  mat: THREE.MeshStandardMaterial,
  channel: 'corporateGlow' | 'towerGlow' | 'soaranoOdcGlow' | 'kianjaLights' = 'corporateGlow',
  maxIntensity = 1.2
): THREE.MeshStandardMaterial {
  registry.bindings.push({ material: mat, channel, maxIntensity });
  return mat;
}

function makeSignMat(
  registry: CityNightLights,
  title: string,
  bg: string,
  fg: string,
  accent: string,
  baseEmissive = 0.1
): THREE.MeshStandardMaterial {
  const tex = createCorporateSignTexture(title, bg, fg, accent);
  return bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0xffffff,
      emissiveMap: tex,
      emissiveIntensity: baseEmissive,
      roughness: 0.34,
    }),
    'corporateGlow',
    1.35
  );
}

/**
 * GARE MAKI (Andohatapenaka) : grand terminal national des taxis-brousse avec
 * toiture métallique arquée, hall administratif béton/bleu/rouge, baies d'embarquement
 * et minibus stationnés sur l'esplanade goudronnée.
 */
export function createGareMakiMesh(registry: CityNightLights): THREE.Group {
  const group = new THREE.Group();
  const tarmacMat = new THREE.MeshStandardMaterial({ color: 0x3f4650, roughness: 0.92 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.72 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.42, metalness: 0.68 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48, metalness: 0.35 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.55 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 });
  const glassGlowMat = bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xfde68a,
      emissiveIntensity: 0,
      roughness: 0.22,
      metalness: 0.55,
    }),
    'soaranoOdcGlow',
    1.35
  );

  // Esplanade goudronnée avec marquages de quais
  const apron = new THREE.Mesh(new THREE.BoxGeometry(50, 0.28, 30), tarmacMat);
  apron.position.y = 0.14;
  group.add(apron);

  // Bâtiment principal d'accueil & guichets (arrière)
  const terminal = new THREE.Mesh(new THREE.BoxGeometry(40, 8.2, 8.5), concreteMat);
  terminal.position.set(0, 4.3, -8.5);
  const blueBand = new THREE.Mesh(new THREE.BoxGeometry(40.4, 1.3, 8.9), blueMat);
  blueBand.position.set(0, 8.0, -8.5);
  const redBand = new THREE.Mesh(new THREE.BoxGeometry(40.4, 0.6, 8.9), redMat);
  redBand.position.set(0, 9.0, -8.5);
  const windows = new THREE.Mesh(new THREE.BoxGeometry(34, 3.2, 0.3), glassGlowMat);
  windows.position.set(0, 4.2, -4.15);
  group.add(terminal, blueBand, redBand, windows);

  // Grande halle métallique arquée couvrant les quais d'embarquement
  const archRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 11.5, 42, 16, 1, true, 0, Math.PI),
    roofMat
  );
  archRoof.rotation.set(0, 0, Math.PI / 2);
  archRoof.scale.set(0.38, 1, 0.92);
  archRoof.position.set(0, 6.2, 1.5);
  archRoof.material = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.45,
    metalness: 0.4,
    side: THREE.DoubleSide,
  });
  group.add(archRoof);

  // Fermes métalliques & piliers soutenant la grande voûte
  [-18, -9, 0, 9, 18].forEach((px) => {
    [-6.5, 9.2].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.6, 0.65), steelMat);
      col.position.set(px, 3.4, pz);
      group.add(col);
    });
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 16.2), steelMat);
    rib.position.set(px, 6.4, 1.35);
    group.add(rib);
  });

  // Minibus / taxis-brousse stationnés dans les quais (silhouettes réalistes)
  const busColors = [0xf8fafc, 0xfacc15, 0x38bdf8, 0xf97316, 0xe2e8f0];
  [-13, -6.5, 0, 6.5, 13].forEach((bx, idx) => {
    const van = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 2.35, 5.2),
      new THREE.MeshStandardMaterial({ color: busColors[idx % busColors.length], roughness: 0.55 })
    );
    van.position.set(bx, 1.45, 2.6);
    const roofLuggage = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.45, 3.4), steelMat);
    roofLuggage.position.set(bx, 2.8, 2.6);
    group.add(van, roofLuggage);
  });

  // Enseigne monumentale "GARE MAKI · ANDOHATAPENAKA"
  const signMat = makeSignMat(registry, 'GARE MAKI · ANDOHATAPENAKA', '#1d4ed8', '#ffffff', '#dc2626', 0.14);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(24, 3.1, 0.55), signMat);
  fascia.position.set(0, 11.2, 9.5);
  group.add(fascia);

  // Supports verticaux reliant l'enseigne aux poteaux de façade
  [-9, 9].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.8, 0.45), steelMat);
    strut.position.set(sx, 8.8, 9.2);
    group.add(strut);
  });

  return group;
}

/**
 * Station-service authentique (auvent en porte-à-faux, îlots de pompes, boutique & totem prix)
 * fidèle aux vraies couleurs de JOVENA (rubin-orange/bleu) ou GALANA (bleu Rubis/rouge).
 */
export function createFuelStationMesh(
  registry: CityNightLights,
  brand: 'jovena' | 'galana'
): THREE.Group {
  const group = new THREE.Group();
  const isJovena = brand === 'jovena';
  const mainCol = isJovena ? 0xe84a27 : 0x004b87;
  const trimCol = isJovena ? 0x1d4ed8 : 0xe11d48;
  const accentCol = 0xfacc15;

  const padMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
  const canopyMat = bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      color: mainCol,
      emissive: mainCol,
      emissiveIntensity: 0.08,
      roughness: 0.36,
      metalness: 0.25,
    }),
    'corporateGlow',
    0.72
  );
  const trimMat = new THREE.MeshStandardMaterial({ color: trimCol, roughness: 0.4 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  const ceilingGlowMat = bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xfefce8,
      emissive: 0xfef08a,
      emissiveIntensity: 0.05,
      roughness: 0.25,
    }),
    'corporateGlow',
    1.5
  );

  // Dalle béton station
  const apron = new THREE.Mesh(new THREE.BoxGeometry(24, 0.24, 22), padMat);
  apron.position.y = 0.12;
  group.add(apron);

  // Auvent moderne suspendu + plafond éclairé
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(16, 1.35, 11), canopyMat);
  canopy.position.set(0, 5.8, 3.2);
  const canopyStripe = new THREE.Mesh(new THREE.BoxGeometry(16.2, 0.42, 11.2), trimMat);
  canopyStripe.position.set(0, 5.15, 3.2);
  const underLight = new THREE.Mesh(new THREE.PlaneGeometry(14.6, 9.6), ceilingGlowMat);
  underLight.rotation.x = Math.PI / 2;
  underLight.position.set(0, 5.08, 3.2);
  group.add(canopy, canopyStripe, underLight);

  // 4 colonnes porteuses + 2 îlots de pompes carburant
  [-5.2, 5.2].forEach((cx) => {
    [-0.4, 6.8].forEach((cz) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.2, 0.55), whiteMat);
      col.position.set(cx, 2.7, cz);
      group.add(col);
    });
    const island = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 7.6), whiteMat);
    island.position.set(cx, 0.34, 3.2);
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.9, 1.1), trimMat);
    pump.position.set(cx, 1.35, 3.2);
    const pumpScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.42, 1.14),
      new THREE.MeshBasicMaterial({ color: accentCol })
    );
    pumpScreen.position.set(cx, 1.85, 3.2);
    group.add(island, pump, pumpScreen);
  });

  // Boutique arrière (*Boutique Jovena* ou *Tsena Galana*)
  const shop = new THREE.Mesh(new THREE.BoxGeometry(15, 4.4, 6.2), whiteMat);
  shop.position.set(0, 2.35, -6.4);
  const shopWin = new THREE.Mesh(new THREE.BoxGeometry(11.5, 2.8, 0.25), ceilingGlowMat);
  shopWin.position.set(0, 2.0, -3.25);
  const shopBand = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.9, 6.4), canopyMat);
  shopBand.position.set(0, 4.65, -6.4);
  group.add(shop, shopWin, shopBand);

  // Totem prix lumineux en bord de route
  const totem = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.8, 0.55), trimMat);
  totem.position.set(9.8, 4.0, 8.6);
  const signMat = makeSignMat(
    registry,
    isJovena ? 'JOVENA' : 'GALANA',
    isJovena ? '#e84a27' : '#004b87',
    '#ffffff',
    isJovena ? '#1d4ed8' : '#e11d48',
    0.18
  );
  const sign = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.65, 0.3), signMat);
  sign.position.set(0, 5.95, 8.82);
  const totemHead = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.6, 0.65), signMat);
  totemHead.position.set(9.8, 7.2, 8.6);
  group.add(totem, sign, totemHead);

  return group;
}

/**
 * Brasserie STAR Madagascar / THB (Andraharo) : bâtiment industriel rouge/blanc/vert
 * avec toiture tôle, quai de chargement et 4 silos inox de fermentation.
 */
export function createStarBreweryMesh(registry: CityNightLights): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc81d25, roughness: 0.5 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x0b7a3b, roughness: 0.55 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.26, metalness: 0.85 });

  const lot = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.24, 22),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 })
  );
  lot.position.y = 0.12;
  const hall = new THREE.Mesh(new THREE.BoxGeometry(20, 10.5, 14), wallMat);
  hall.position.set(-3.5, 5.4, 0);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(20.6, 1.8, 14.6), redMat);
  fascia.position.set(-3.5, 10.0, 0);
  const greenStripe = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.85, 14.6), greenMat);
  greenStripe.position.set(-3.5, 8.6, 0);

  // Quai de livraison & baies industrielles
  const dock = new THREE.Mesh(new THREE.BoxGeometry(16, 1.1, 2.2), new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 }));
  dock.position.set(-3.5, 0.75, 8.1);
  [-8, -3.5, 1].forEach((dx) => {
    const shutter = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 4.2, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.45 })
    );
    shutter.position.set(dx, 3.3, 7.05);
    group.add(shutter);
  });

  // 4 silos verticaux en acier inoxydable (signature brasserie)
  [8.4, 11.4].forEach((sx) => {
    [-3.2, 2.6].forEach((sz) => {
      const silo = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 13.5, 16), steelMat);
      silo.position.set(sx, 7.0, sz);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.6, 16), steelMat);
      cone.position.set(sx, 14.5, sz);
      group.add(silo, cone);
    });
  });

  const signMat = makeSignMat(registry, 'STAR MADAGASCAR · THB', '#c81d25', '#ffffff', '#0b7a3b', 0.14);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(16, 2.9, 0.4), signMat);
  sign.position.set(-3.5, 12.2, 7.15);

  const sloganMat = makeSignMat(registry, 'SOA NY FIARAHATSIKA', '#facc15', '#991b1b', '#dc2626', 0.14);
  const sloganSign = new THREE.Mesh(new THREE.BoxGeometry(14.6, 1.85, 0.36), sloganMat);
  sloganSign.position.set(-3.5, 9.75, 7.42);

  group.add(lot, hall, fascia, greenStripe, dock, sign, sloganSign);
  return group;
}

/**
 * Usine Savonnerie Tropicale (Ankorondrano) : toiture en dents de scie (shed),
 * cheminée industrielle bicolore et couleurs vert tropical / blanc / jaune.
 */
export function createSavonnerieFactoryMesh(registry: CityNightLights): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.78 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.55 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.88 });
  const winGlow = bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xfde68a,
      emissiveIntensity: 0,
      roughness: 0.3,
    }),
    'corporateGlow',
    1.15
  );

  const lot = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.24, 20),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 })
  );
  lot.position.y = 0.12;
  const factory = new THREE.Mesh(new THREE.BoxGeometry(22, 8.2, 13), wallMat);
  factory.position.set(0, 4.3, 0);
  const band = new THREE.Mesh(new THREE.BoxGeometry(22.4, 1.4, 13.4), greenMat);
  band.position.set(0, 7.8, 0);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.45, 13.4), yellowMat);
  trim.position.set(0, 6.9, 0);
  group.add(lot, factory, band, trim);

  // Toiture industrielle en sheds (dents de scie)
  [-6.8, 0, 6.8].forEach((sx) => {
    const shed = new THREE.Mesh(new THREE.ConeGeometry(4.8, 3.0, 4), greenMat);
    shed.position.set(sx, 9.8, 0);
    shed.rotation.y = Math.PI / 4;
    shed.scale.set(1.0, 1, 1.9);
    const skylight = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.5, 0.25), winGlow);
    skylight.position.set(sx, 4.2, 6.58);
    group.add(shed, skylight);
  });

  // Cheminée industrielle bicolore emblématique
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.25, 17, 12), brickMat);
  stack.position.set(8.6, 8.6, -4.4);
  const stackBand = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 1.8, 12), wallMat);
  stackBand.position.set(8.6, 14.5, -4.4);
  group.add(stack, stackBand);

  const signMat = makeSignMat(registry, 'SAVONNERIE TROPICALE', '#15803d', '#fef3c7', '#eab308', 0.12);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(17.5, 2.7, 0.38), signMat);
  sign.position.set(0, 11.4, 6.6);
  group.add(sign);

  return group;
}

/**
 * Supermarché SCORE DIGUE (Route Digue) : grand volume commercial clair,
 * auvent rouge/jaune, baie vitrée d'entrée et abri caddies.
 */
export function createScoreDigueMesh(registry: CityNightLights): THREE.Group {
  const group = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.68 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
  const glassGlow = bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0xfef9c3,
      emissiveIntensity: 0.08,
      roughness: 0.2,
      metalness: 0.5,
    }),
    'corporateGlow',
    1.3
  );

  const lot = new THREE.Mesh(
    new THREE.BoxGeometry(30, 0.24, 22),
    new THREE.MeshStandardMaterial({ color: 0x3f4650, roughness: 0.92 })
  );
  lot.position.y = 0.12;
  const hall = new THREE.Mesh(new THREE.BoxGeometry(24, 8.6, 13.5), wallMat);
  hall.position.set(0, 4.5, -1.5);
  const awning = new THREE.Mesh(new THREE.BoxGeometry(24.8, 1.4, 3.8), redMat);
  awning.position.set(0, 5.2, 6.2);
  const yellowTrim = new THREE.Mesh(new THREE.BoxGeometry(25.0, 0.35, 3.95), yellowMat);
  yellowTrim.position.set(0, 5.95, 6.2);
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(14.5, 3.8, 0.3), glassGlow);
  frontGlass.position.set(0, 2.2, 5.3);

  const signMat = makeSignMat(registry, 'SCORE DIGUE', '#dc2626', '#ffffff', '#facc15', 0.14);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(15.0, 2.8, 0.4), signMat);
  sign.position.set(0, 9.6, 5.4);

  group.add(lot, hall, awning, yellowTrim, frontGlass, sign);
  return group;
}

/**
 * Siège télécom moderne (YAS / TELMA ou ORANGE MADAGASCAR) à Ankorondrano :
 * mur-rideau vitré foncé, couronne néon de marque et mât relais sur le toit.
 */
export function createTelecomTowerMesh(
  registry: CityNightLights,
  brand: 'yas' | 'orange'
): THREE.Group {
  const group = new THREE.Group();
  const isOrange = brand === 'orange';
  const winTex = createOfficeWindowTexture(isOrange ? '#1a1a1f' : '#0f2338', isOrange ? '#3f3f46' : '#475569');
  const winEm = createOfficeWindowEmissiveTexture(
    isOrange ? 3.1 : 4.7,
    isOrange ? '#ffedd5' : '#cffafe',
    isOrange ? '#fb923c' : '#fde68a'
  );
  const bodyMat = bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      map: winTex,
      emissive: 0xffffff,
      emissiveMap: winEm,
      emissiveIntensity: 0,
      roughness: 0.22,
      metalness: 0.65,
    }),
    'corporateGlow',
    1.28
  );
  const accentCol = isOrange ? 0xff7900 : 0x06b6d4;
  const accentMat = bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      color: accentCol,
      emissive: accentCol,
      emissiveIntensity: 0.14,
      roughness: 0.3,
    }),
    'corporateGlow',
    1.45
  );
  const frameMat = new THREE.MeshStandardMaterial({ color: isOrange ? 0x141416 : 0x0f172a, roughness: 0.45, metalness: 0.55 });

  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.28, 20),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
  );
  plaza.position.y = 0.14;

  const tower = new THREE.Mesh(new THREE.BoxGeometry(16.5, isOrange ? 17 : 22, 12.5), bodyMat);
  tower.position.y = isOrange ? 8.7 : 11.2;

  const fin = new THREE.Mesh(new THREE.BoxGeometry(isOrange ? 18.2 : 1.5, isOrange ? 1.5 : 23, isOrange ? 13.8 : 13.5), accentMat);
  if (isOrange) {
    fin.position.set(0, 17.6, 0);
  } else {
    fin.position.set(-8.3, 11.6, 0);
  }
  const secondTrim = new THREE.Mesh(
    new THREE.BoxGeometry(17.2, 0.9, 13.2),
    isOrange ? frameMat : new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
  );
  secondTrim.position.set(0, isOrange ? 9.5 : 22.4, 0);

  // Antenne relais télécom sur la toiture
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.34, 9.5, 6), frameMat);
  mast.position.set(4.5, (isOrange ? 17.4 : 22.5) + 4.7, 0);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), accentMat);
  dish.position.set(4.5, (isOrange ? 17.4 : 22.5) + 9.4, 0);

  const signMat = makeSignMat(
    registry,
    isOrange ? 'ORANGE MADAGASCAR' : 'YAS / TELMA',
    isOrange ? '#141416' : '#0f172a',
    isOrange ? '#ff7900' : '#ffffff',
    isOrange ? '#ffffff' : '#06b6d4',
    0.16
  );
  const sign = new THREE.Mesh(new THREE.BoxGeometry(14.5, 2.7, 0.38), signMat);
  sign.position.set(0, isOrange ? 15.2 : 20.0, 6.45);

  group.add(plaza, tower, fin, secondTrim, mast, dish, sign);
  return group;
}

/**
 * Banque authentique :
 * - BNI Madagascar : turquoise #01758A & corail #F05645
 * - Société Générale (BFV-SG) : noir #111827 & carré rouge emblématique #E11D48
 */
export function createBankBuildingMesh(
  registry: CityNightLights,
  bank: 'bni' | 'sg'
): THREE.Group {
  const group = new THREE.Group();
  const isBni = bank === 'bni';
  const bodyMat = new THREE.MeshStandardMaterial({
    color: isBni ? 0xebfffc : 0xf1f5f9,
    roughness: 0.62,
    metalness: 0.14,
  });
  const mainMat = new THREE.MeshStandardMaterial({ color: isBni ? 0x01758a : 0x111827, roughness: 0.42, metalness: 0.35 });
  const secMat = new THREE.MeshStandardMaterial({ color: isBni ? 0xf05645 : 0xe11d48, roughness: 0.42 });
  const glassGlow = bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: isBni ? 0x67e8f9 : 0xfef3c7,
      emissiveIntensity: 0,
      roughness: 0.2,
      metalness: 0.65,
    }),
    'corporateGlow',
    1.25
  );

  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(25, 0.26, 19),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 })
  );
  plaza.position.y = 0.13;
  const block = new THREE.Mesh(new THREE.BoxGeometry(19, 13.5, 13), bodyMat);
  block.position.y = 6.9;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(14.5, 7.2, 0.32), glassGlow);
  glass.position.set(0, 6.2, 6.58);
  const topBand = new THREE.Mesh(new THREE.BoxGeometry(19.6, 2.0, 13.6), mainMat);
  topBand.position.y = 13.2;

  if (isBni) {
    // Volet architectural turquoise/corail incurvé sans coplanarité
    const pillarL = new THREE.Mesh(new THREE.BoxGeometry(2.4, 13.6, 13.8), mainMat);
    pillarL.position.set(-8.8, 6.9, 0);
    const pillarR = new THREE.Mesh(new THREE.BoxGeometry(1.9, 10.6, 13.9), secMat);
    pillarR.position.set(9.15, 5.45, 0);
    group.add(pillarL, pillarR);
  } else {
    // Carré emblématique bicolore rouge/noir Société Générale
    const cubeTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 0.6), secMat);
    cubeTop.position.set(-7.2, 10.8, 6.85);
    const cubeBot = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 0.6), mainMat);
    cubeBot.position.set(-7.2, 9.2, 6.85);
    group.add(cubeTop, cubeBot);
  }
  // Bandeaux vitrés latéraux pour éviter des pignons pleins en approche
  const sideWinX = isBni ? 10.18 : 9.64;
  [-sideWinX, sideWinX].forEach((sx) => {
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.6, 8.6), glassGlow);
    sideWin.position.set(sx, 6.6, 0);
    group.add(sideWin);
  });

  const signMat = makeSignMat(
    registry,
    isBni ? 'BNI MADAGASCAR' : 'SOCIÉTÉ GÉNÉRALE',
    isBni ? '#01758a' : '#111827',
    '#ffffff',
    isBni ? '#f05645' : '#e11d48',
    0.14
  );
  const sign = new THREE.Mesh(new THREE.BoxGeometry(16.2, 2.6, 0.38), signMat);
  sign.position.set(0, 15.6, 6.55);

  group.add(plaza, block, glass, topBand, sign);
  return group;
}

/**
 * Showroom bricolage SANIFER (Alarobia / Ankorondrano) : rouge/bleu/blanc.
 */
export function createSaniferShowroomMesh(registry: CityNightLights): THREE.Group {
  const group = new THREE.Group();
  const claddingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.48 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
  const glassGlow = bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xfef08a,
      emissiveIntensity: 0,
      roughness: 0.2,
      metalness: 0.55,
    }),
    'corporateGlow',
    1.2
  );

  const lot = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.24, 20),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 })
  );
  lot.position.y = 0.12;
  const showroom = new THREE.Mesh(new THREE.BoxGeometry(22, 9.8, 13.5), claddingMat);
  showroom.position.y = 5.1;
  const blueBand = new THREE.Mesh(new THREE.BoxGeometry(22.5, 2.0, 14.0), blueMat);
  blueBand.position.y = 9.0;
  const redCorner = new THREE.Mesh(new THREE.BoxGeometry(4.2, 9.8, 14.2), redMat);
  redCorner.position.set(-9.1, 5.1, 0);
  const vitrine = new THREE.Mesh(new THREE.BoxGeometry(14.5, 4.4, 0.3), glassGlow);
  vitrine.position.set(2.2, 2.6, 6.8);

  const signMat = makeSignMat(registry, 'SANIFER', '#1e3a8a', '#fde047', '#dc2626', 0.14);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(14, 2.6, 0.38), signMat);
  sign.position.set(1.5, 11.4, 6.9);

  group.add(lot, showroom, blueBand, redCorner, vitrine, sign);
  return group;
}

/**
 * Mausolée national d'Avaradoha : monument commémoratif blanc/pierre claire à colonnes
 * sur socle à degrés dominant le rond-point terminus des lignes 194 Bleu et Rouge.
 */
export function createMausoleeMonumentMesh(registry: CityNightLights): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = bindGlow(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xeae4d8,
      emissive: 0xd4a359,
      emissiveIntensity: 0,
      roughness: 0.72,
    }),
    'kianjaLights',
    0.34
  );
  const darkBaseMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.85 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 0.8, 24), darkBaseMat);
  base.position.y = 0.4;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(16, 1.8, 16), stoneMat);
  plinth.position.y = 1.7;
  const core = new THREE.Mesh(new THREE.BoxGeometry(10.2, 11.5, 10.2), stoneMat);
  core.position.y = 8.3;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(8.8, 5.2, 4), stoneMat);
  cap.position.y = 16.6;
  cap.rotation.y = Math.PI / 4;
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 3.6, 8), goldMat);
  finial.position.y = 20.6;

  // Colonnade périphérique
  for (let i = -1; i <= 1; i += 2) {
    for (let j = -1; j <= 1; j += 2) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 11.2, 10), stoneMat);
      col.position.set(i * 6.5, 8.2, j * 6.5);
      group.add(col);
    }
  }
  const entablature = new THREE.Mesh(new THREE.BoxGeometry(14.8, 1.1, 14.8), stoneMat);
  entablature.position.y = 14.1;

  const signMat = makeSignMat(registry, 'MAUSOLÉE · AVARADOHA', '#1e293b', '#fef3c7', '#fbbf24', 0.12);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(11.0, 2.0, 0.35), signMat);
  plaque.position.set(0, 3.6, 8.15);

  group.add(base, plinth, core, entablature, cap, finial, plaque);
  return group;
}
