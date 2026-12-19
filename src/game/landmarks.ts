import * as THREE from 'three';
import {
  createAnalakelyEmissiveTexture,
  createAnalakelyFacadeTexture,
  createCorporateSignTexture,
  createKianjaSignTexture,
  createOdcOrangeSignTexture,
  createOfficeWindowEmissiveTexture,
  createOfficeWindowTexture,
  createRovaArcadeEmissiveTexture,
  createSunsetBackdropTexture,
  createTourOrangeEmissiveTexture,
} from './textures';
import { createJacarandaTreeMesh, createRavinalaPalmMesh } from './meshes';
import type { CityLightingProfile } from './rules';

export type CityLightChannel =
  | 'cityWindows'
  | 'rovaGlow'
  | 'towerGlow'
  | 'corporateGlow'
  | 'kianjaLights'
  | 'soaranoOdcGlow'
  | 'lacAnosyGlow';

export interface EmissiveBinding {
  material: THREE.MeshStandardMaterial;
  channel: CityLightChannel;
  maxIntensity: number;
}

export interface CityNightLights {
  bindings: EmissiveBinding[];
  nightFixtures: THREE.Object3D[];
  beacons: THREE.Mesh[];
  stars: THREE.Points | null;
  sunsetBackdrop: THREE.Mesh | null;
  sunsetBackdropMat: THREE.MeshBasicMaterial | null;
  hillsideSignMat: THREE.MeshBasicMaterial | null;
  lacWaterMat: THREE.MeshStandardMaterial | null;
  cityWindowMats: THREE.MeshStandardMaterial[];
  /** Applique immédiatement un profil lumineux Jour / Soir / Pluie / Nuit */
  apply: (profile: CityLightingProfile) => void;
}

export function createCityNightLights(): CityNightLights {
  const lights: CityNightLights = {
    bindings: [],
    nightFixtures: [],
    beacons: [],
    stars: null,
    sunsetBackdrop: null,
    sunsetBackdropMat: null,
    hillsideSignMat: null,
    lacWaterMat: null,
    cityWindowMats: [],
    apply(profile: CityLightingProfile) {
      for (const b of this.bindings) {
        b.material.emissiveIntensity = profile[b.channel] * b.maxIntensity;
      }
      for (const obj of this.nightFixtures) {
        obj.visible = profile.nightFixturesVisible;
      }
      if (this.stars) {
        this.stars.visible = profile.starsVisible;
      }
      if (this.sunsetBackdrop && this.sunsetBackdropMat) {
        this.sunsetBackdrop.visible = profile.sunsetHorizonOpacity > 0.01;
        this.sunsetBackdropMat.opacity = profile.sunsetHorizonOpacity;
      }
      if (this.hillsideSignMat) {
        this.hillsideSignMat.color.setHex(profile.signTintHex);
      }
      if (this.lacWaterMat) {
        this.lacWaterMat.color.setHex(profile.lacWaterHex);
      }
    },
  };
  return lights;
}

function registerEmissive(
  registry: CityNightLights,
  material: THREE.MeshStandardMaterial,
  channel: CityLightChannel,
  maxIntensity = 1.0
): THREE.MeshStandardMaterial {
  registry.bindings.push({ material, channel, maxIntensity });
  return material;
}

/**
 * Ciel étoilé procédural (mode Nuit) + bandeau coucher de soleil rose/ambre derrière le Rova (mode Soir).
 */
export function createNightSkyAtmosphere(registry: CityNightLights): THREE.Group {
  const group = new THREE.Group();

  // Étoiles fines au-dessus d'Antananarivo (visibles la nuit uniquement)
  const starCount = 260;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = (Math.random() - 0.5) * Math.PI * 1.15;
    const elev = 0.14 + Math.random() * 0.56;
    const r = 420;
    positions[i * 3] = Math.sin(theta) * Math.cos(elev) * r;
    positions[i * 3 + 1] = Math.sin(elev) * r + 15;
    positions[i * 3 + 2] = -Math.cos(theta) * Math.cos(elev) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf8fafc,
    size: 2.1,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.9,
    fog: false,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.visible = false;
  registry.stars = stars;
  group.add(stars);

  // Bandeau coucher de soleil rose/mauve/or derrière la silhouette du Rova
  const sunsetTex = createSunsetBackdropTexture();
  const sunsetMat = new THREE.MeshBasicMaterial({
    map: sunsetTex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const sunsetPlane = new THREE.Mesh(new THREE.PlaneGeometry(1800, 260), sunsetMat);
  sunsetPlane.position.set(0, 128, -445);
  sunsetPlane.visible = false;
  registry.sunsetBackdrop = sunsetPlane;
  registry.sunsetBackdropMat = sunsetMat;
  group.add(sunsetPlane);

  return group;
}

/**
 * Lampadaire colonial élégant en fer forgé avec globe lumineux et halo au sol la nuit/le soir.
 */
function createColonialLamp(
  registry: CityNightLights,
  channel: CityLightChannel,
  height = 5.4,
  glowColor = 0xfef08a
): THREE.Group {
  const lamp = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.65 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.85, 8), poleMat);
  base.position.y = 0.425;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, height - 0.8, 8), poleMat);
  shaft.position.y = 0.8 + (height - 0.8) * 0.5;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 8), poleMat);
  cap.position.y = height + 0.42;

  const globeMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xfefce8,
      emissive: glowColor,
      emissiveIntensity: 0,
      roughness: 0.25,
      metalness: 0.05,
    }),
    channel,
    1.5
  );
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), globeMat);
  globe.position.y = height + 0.16;

  // Halo lumineux au sol (visible uniquement soir/nuit/pluie)
  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 14),
    new THREE.MeshBasicMaterial({
      color: glowColor,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.05;
  registry.nightFixtures.push(pool);

  lamp.add(base, shaft, globe, cap, pool);
  return lamp;
}

/**
 * Le Rova d'Antananarivo (Rovan'i Manjakamiadana) magnifié et illuminé la nuit / le soir :
 * - Triple colonnade d'arcades en pierre taillée avec éclairage doré intérieur (emissiveMap)
 * - 4 tours d'angle détaillées (fenêtres cintrées lumineuses, oculi, corniches, dômes nervurés)
 * - Grand toit d'ardoise à 6 lucarnes blanches + drapeau malgache
 * - Fiangonana (temple royal à lancettes lumineuses) & Besakana traditionnel
 * - Faisceaux de projecteurs chauds montant sur la façade la nuit et le soir
 * - Maisons de crête aux fenêtres éclairées, jacarandas violets & panneau ANTANANARIVO rétroéclairé
 */
export function createRovaBackdropEnhanced(
  registry: CityNightLights,
  rovaArcadeTex: THREE.Texture,
  flagTex: THREE.Texture,
  rovaCliffTex: THREE.Texture,
  antananarivoSignTex: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();
  const arcadeEmissiveTex = createRovaArcadeEmissiveTexture();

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
  const jacarandaMat = new THREE.MeshStandardMaterial({ color: 0x8b46d9, roughness: 0.88, metalness: 0 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.86, metalness: 0.04 });

  // Massif rocheux escarpé d'Analamanga
  const coreCliff = new THREE.Mesh(new THREE.CylinderGeometry(86, 136, 58, 16, 3), cliffDarkMat);
  coreCliff.position.set(0, 27, -386);
  coreCliff.scale.set(1.26, 1, 0.56);
  group.add(coreCliff);

  // Contreforts granitiques sculptés
  const buttressSpecs = [
    { x: -66, y: 21, z: -322, sx: 46, sy: 48, sz: 24, rz: 0.14, ry: -0.18, dark: true },
    { x: -28, y: 26, z: -312, sx: 54, sy: 54, sz: 28, rz: 0.06, ry: -0.05, dark: false },
    { x: 14, y: 25, z: -310, sx: 56, sy: 52, sz: 28, rz: -0.05, ry: 0.05, dark: true },
    { x: 56, y: 21, z: -320, sx: 48, sy: 46, sz: 24, rz: -0.16, ry: 0.22, dark: false },
    { x: -96, y: 15, z: -332, sx: 54, sy: 36, sz: 28, rz: 0.2, ry: -0.25, dark: true },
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

  // Mur de soutènement étagé en pierre de taille avec parapet crénelé
  const retainingWallMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x8a7863,
      emissive: 0x7c4314,
      emissiveIntensity: 0,
      roughness: 0.92,
      metalness: 0.04,
    }),
    'rovaGlow',
    0.22
  );
  const retainingWall = new THREE.Mesh(new THREE.BoxGeometry(126, 12.5, 24), retainingWallMat);
  retainingWall.position.set(0, 52, -356);
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(128, 1.4, 25), retainingWallMat);
  parapet.position.set(0, 58.6, -356);
  group.add(retainingWall, parapet);

  // Collines voisines verdoyantes
  const subHillL = new THREE.Mesh(new THREE.ConeGeometry(110, 48, 12), bushDarkMat);
  subHillL.position.set(-138, 14, -360);
  const subHillR = new THREE.Mesh(new THREE.ConeGeometry(114, 50, 12), bushMidMat);
  subHillR.position.set(140, 15, -364);
  group.add(subHillL, subHillR);

  // Végétation luxuriante sur la crête et les failles rocheuses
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

  // Touches violettes de jacarandas sur la crête (comme la photo de référence)
  [
    [-58, 58, -326, 8.8],
    [48, 57, -324, 8.2],
    [-22, 55, -316, 6.6],
    [68, 54, -330, 7.0],
  ].forEach(([x, y, z, s]) => {
    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), jacarandaMat);
    canopy.position.set(x, y, z);
    canopy.scale.set(1.28, 0.86, 0.9);
    group.add(canopy);
  });

  // Maisons traditionnelles de la Haute-Ville avec fenêtres lumineuses la nuit
  const cliffWinMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xffc857,
      emissiveIntensity: 0,
      roughness: 0.28,
      metalness: 0.3,
    }),
    'cityWindows',
    1.15
  );
  const cliffHouses = [
    { x: -50, y: 55, z: -332, w: 12, h: 8.8, c: 0xd9a074, r: 0x7c2d12 },
    { x: -32, y: 56, z: -328, w: 11, h: 10.0, c: 0xfef3c7, r: 0x9a3412 },
    { x: -16, y: 54, z: -324, w: 10, h: 8.2, c: 0xe67e22, r: 0x6b2c1a },
    { x: 16, y: 55, z: -326, w: 11, h: 9.0, c: 0xf8fafc, r: 0x7c2d12 },
    { x: 32, y: 54, z: -330, w: 12, h: 8.2, c: 0xc26a48, r: 0x4b5563 },
    { x: -66, y: 53, z: -336, w: 14, h: 7.8, c: 0xe8d5be, r: 0x78350f },
    { x: 52, y: 54, z: -334, w: 11, h: 8.4, c: 0xf5d7b5, r: 0x7c2d12 },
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
    // Fenêtres lumineuses tournées vers la ville
    [-h.w * 0.24, h.w * 0.24].forEach((wx) => {
      [0.18, -0.2].forEach((wy) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.9, 0.25), cliffWinMat);
        win.position.set(h.x + wx, h.y + wy * h.h, h.z + 4.02);
        group.add(win);
      });
    });
    group.add(houseBody, houseRoof);
  });

  // Lettres monumentales blanches "ANTANANARIVO" sur la falaise (rétroéclairées la nuit)
  const signMat = new THREE.MeshBasicMaterial({
    map: antananarivoSignTex,
    transparent: true,
    alphaTest: 0.08,
    depthWrite: false,
    fog: false,
    color: 0xf8fafc,
  });
  registry.hillsideSignMat = signMat;
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(90, 17), signMat);
  signMesh.position.set(-4, 47.0, -280);
  signMesh.rotation.z = -0.015;
  group.add(signMesh);

  // Matériaux nobles du Palais Manjakamiadana (illuminés chaudement le soir et la nuit)
  const stoneMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xede2d3,
      emissive: 0xd97706,
      emissiveIntensity: 0,
      roughness: 0.8,
      metalness: 0.05,
    }),
    'rovaGlow',
    0.38
  );
  const arcadeMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: rovaArcadeTex,
      emissive: 0xffd27d,
      emissiveMap: arcadeEmissiveTex,
      emissiveIntensity: 0,
      roughness: 0.78,
      metalness: 0.05,
    }),
    'rovaGlow',
    1.18
  );
  const warmWindowMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xffcb6b,
      emissiveIntensity: 0,
      roughness: 0.25,
      metalness: 0.28,
    }),
    'rovaGlow',
    1.45
  );
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x18202c, roughness: 0.65, metalness: 0.18 });
  const whiteDormerMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0x92400e,
      emissiveIntensity: 0,
      roughness: 0.68,
      metalness: 0.05,
    }),
    'rovaGlow',
    0.22
  );
  const goldFinialMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.9 });

  const palaceY = 68;
  const palaceW = 40;
  const palaceH = 27;
  const palaceD = 23;

  // Socle monumental en pierre sous le palais
  const palacePlinth = new THREE.Mesh(new THREE.BoxGeometry(palaceW + 6, 4.5, palaceD + 6), stoneMat);
  palacePlinth.position.set(0, palaceY - palaceH * 0.5 - 2.0, -372);
  group.add(palacePlinth);

  // Corps principal du Palais Manjakamiadana à triple colonnade d'arcades
  const palace = new THREE.Mesh(
    new THREE.BoxGeometry(palaceW, palaceH, palaceD),
    [arcadeMat, arcadeMat, stoneMat, stoneMat, arcadeMat, arcadeMat]
  );
  palace.position.set(0, palaceY, -372);
  group.add(palace);

  // Corniche couronnant le palais
  const topCornice = new THREE.Mesh(new THREE.BoxGeometry(palaceW + 2.4, 1.5, palaceD + 2.4), stoneMat);
  topCornice.position.set(0, palaceY + palaceH * 0.5 + 0.5, -372);
  group.add(topCornice);

  // Grand toit d'ardoise à forte pente
  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(27.5, 18.5, 4), slateMat);
  mainRoof.position.set(0, palaceY + palaceH * 0.5 + 9.2, -372);
  mainRoof.rotation.y = Math.PI / 4;
  mainRoof.scale.set(1.16, 1, 0.82);
  group.add(mainRoof);

  // Lucarnes blanches à pignon sur la toiture (comme sur la photo)
  [-8.5, 0, 8.5].forEach((dx, idx) => {
    const dY = palaceY + palaceH * 0.5 + (idx === 1 ? 8.6 : 5.4);
    const dormer = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.2, 2.8), whiteDormerMat);
    dormer.position.set(dx, dY, -363.6);
    const dWin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 0.3), warmWindowMat);
    dWin.position.set(dx, dY - 0.1, -362.15);
    const dormerCap = new THREE.Mesh(new THREE.ConeGeometry(2.2, 2.4, 4), slateMat);
    dormerCap.position.set(dx, dY + 2.5, -363.6);
    dormerCap.rotation.y = Math.PI / 4;
    group.add(dormer, dWin, dormerCap);
  });

  // 4 tours d'angle monumentales avec doubles baies lumineuses, oculi, dômes & épis dorés
  const towerGeo = new THREE.BoxGeometry(7.2, 34, 7.2);
  const corniceGeo = new THREE.BoxGeometry(8.4, 1.4, 8.4);
  const domeGeo = new THREE.ConeGeometry(5.0, 4.8, 8);
  const spireGeo = new THREE.CylinderGeometry(0.14, 0.32, 3.6, 6);

  [-1, 1].forEach((sx) => {
    [-1, 1].forEach((sz) => {
      const tx = sx * (palaceW * 0.5 + 1.4);
      const tz = -372 + sz * (palaceD * 0.5 + 1.1);
      const tower = new THREE.Mesh(towerGeo, stoneMat);
      tower.position.set(tx, palaceY + 3.2, tz);
      const cornice = new THREE.Mesh(corniceGeo, stoneMat);
      cornice.position.set(tx, palaceY + 20.4, tz);
      const dome = new THREE.Mesh(domeGeo, slateMat);
      dome.position.set(tx, palaceY + 23.2, tz);
      const spire = new THREE.Mesh(spireGeo, goldFinialMat);
      spire.position.set(tx, palaceY + 26.8, tz);

      // Fenêtres lumineuses sur la face avant et les flancs
      if (sz > 0) {
        [-1.3, 1.3].forEach((wx) => {
          const upperWin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.9, 0.4), warmWindowMat);
          upperWin.position.set(tx + wx, palaceY + 15.2, tz + 3.5);
          group.add(upperWin);
        });
        const oculus = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.42, 12), warmWindowMat);
        oculus.rotation.x = Math.PI / 2;
        oculus.position.set(tx, palaceY + 9.4, tz + 3.5);
        const lowWin = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.6, 0.4), warmWindowMat);
        lowWin.position.set(tx, palaceY + 1.2, tz + 3.5);
        group.add(oculus, lowWin);
      }

      group.add(tower, cornice, dome, spire);
    });
  });

  // Halo / projecteurs architecturaux ascendants sur la façade du Rova (nuit & soir uniquement)
  const uplightBeamMat = new THREE.MeshBasicMaterial({
    color: 0xffc86b,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [-20, -7, 7, 20].forEach((lx) => {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(8.5, 36, 12, 1, true), uplightBeamMat);
    beam.position.set(lx, palaceY - 1.5, -356);
    beam.rotation.x = -0.18;
    registry.nightFixtures.push(beam);
    group.add(beam);
  });

  // Mât royal & drapeau de Madagascar
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 13, 6), goldFinialMat);
  pole.position.set(0, palaceY + palaceH * 0.5 + 22, -372);
  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 4.0),
    new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide })
  );
  flag.position.set(3.1, palaceY + palaceH * 0.5 + 26.2, -372);
  group.add(pole, flag);

  // Fiangonana (temple royal en pierre avec lancettes et rosace lumineuses)
  const churchBase = new THREE.Mesh(new THREE.BoxGeometry(11, 14.5, 12.5), stoneMat);
  churchBase.position.set(38, 62, -372);
  const churchTower = new THREE.Mesh(new THREE.BoxGeometry(6.0, 23, 6.0), stoneMat);
  churchTower.position.set(38, 74.5, -369.5);
  const churchSpire = new THREE.Mesh(new THREE.ConeGeometry(3.6, 17, 4), stoneMat);
  churchSpire.position.set(38, 93.5, -369.5);
  churchSpire.rotation.y = Math.PI / 4;
  const churchCross = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.2, 0.4), goldFinialMat);
  churchCross.position.set(38, 102.5, -369.5);
  const churchWin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 5.2, 0.35), warmWindowMat);
  churchWin.position.set(38, 63, -365.6);
  const churchBellWin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 4.0, 0.35), warmWindowMat);
  churchBellWin.position.set(38, 77, -366.4);
  group.add(churchBase, churchTower, churchSpire, churchCross, churchWin, churchBellWin);

  // Besakana (maison royale traditionnelle en bois avec cornes de toit tandrok'osy & lanternes)
  const besakanaBody = new THREE.Mesh(new THREE.BoxGeometry(11.5, 10.5, 9.5), darkWoodMat);
  besakanaBody.position.set(-38, 61, -370);
  const besakanaRoof = new THREE.Mesh(new THREE.ConeGeometry(9.8, 14, 4), darkWoodMat);
  besakanaRoof.position.set(-38, 72.5, -370);
  besakanaRoof.rotation.y = Math.PI / 4;
  const bWin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.35), warmWindowMat);
  bWin.position.set(-38, 61.5, -365.15);
  group.add(besakanaBody, besakanaRoof, bWin);

  // Rangée de lanternes chaudes sur la terrasse du Rova
  [-28, -14, 0, 14, 28].forEach((lx) => {
    const lantern = createColonialLamp(registry, 'rovaGlow', 3.4, 0xffcf70);
    lantern.position.set(lx, 59.3, -346);
    group.add(lantern);
  });

  return group;
}

/**
 * La Tour Orange (Tour Redland, Ankorondrano) fidèle à la photo de référence :
 * ossature béton/aluminium gris clair, atrium ouvert au rez-de-chaussée, 28 étages vitrés
 * qui s'allument magnifiquement la nuit et le soir, enseignes lumineuses ORANGE & balises rouges.
 */
export function createTourOrangeEnhanced(
  registry: CityNightLights,
  tourTex: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();
  const tourEmissiveTex = createTourOrangeEmissiveTexture();

  const facadeMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: tourTex,
      emissive: 0xffffff,
      emissiveMap: tourEmissiveTex,
      emissiveIntensity: 0,
      roughness: 0.36,
      metalness: 0.28,
    }),
    'towerGlow',
    1.15
  );
  const pierMat = new THREE.MeshStandardMaterial({
    color: 0x76818f,
    roughness: 0.68,
    metalness: 0.18,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x263142,
    roughness: 0.5,
    metalness: 0.45,
  });
  const lobbyGlowMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xffb347,
      emissiveIntensity: 0,
      roughness: 0.2,
      metalness: 0.4,
    }),
    'towerGlow',
    1.15
  );
  const orangeAccentMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xff7900,
      emissive: 0xff7900,
      emissiveIntensity: 0.15,
      roughness: 0.3,
      metalness: 0.25,
    }),
    'towerGlow',
    1.45
  );

  // Parvis dallé et jardin vert paysager au pied de la tour
  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(36, 0.32, 34),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 })
  );
  apron.position.y = 0.16;
  const gardenMat = new THREE.MeshStandardMaterial({ color: 0x3f7d20, roughness: 0.94 });
  [-12, 12].forEach((gx) => {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(8, 0.55, 22), gardenMat);
    planter.position.set(gx, 0.42, 0);
    group.add(planter);
  });
  group.add(apron);

  // Atrium / colonnade ouverte au rez-de-chaussée (fidèle à la photo !)
  [-8.6, -3.2, 3.2, 8.6].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.4, 8.2, 1.4), pierMat);
    col.position.set(cx, 4.1, 7.6);
    const colBack = col.clone();
    colBack.position.z = -7.6;
    group.add(col, colBack);
  });
  const lobbyCore = new THREE.Mesh(new THREE.BoxGeometry(14.5, 7.8, 12.2), lobbyGlowMat);
  lobbyCore.position.y = 3.9;
  const podiumDeck = new THREE.Mesh(new THREE.BoxGeometry(22.5, 1.2, 17.5), pierMat);
  podiumDeck.position.y = 8.4;
  group.add(lobbyCore, podiumDeck);

  // Tour principale de 28 étages
  const tower = new THREE.Mesh(new THREE.BoxGeometry(20, 62, 15.6), facadeMat);
  tower.position.y = 40.0;
  group.add(tower);

  // Deux grands piliers béton latéraux caractéristique de la Tour Redland
  [-10.2, 10.2].forEach((px) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.6, 70, 16.6), pierMat);
    pier.position.set(px, 35.8, 0);
    group.add(pier);

    // Fin liseré LED vertical Orange qui s'illumine la nuit/soir
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 62, 0.42), orangeAccentMat);
    strip.position.set(px * 0.92, 40.0, 8.25);
    const stripBack = strip.clone();
    stripBack.position.z = -8.25;
    group.add(strip, stripBack);
  });

  // Couronne supérieure & enseigne lumineuse ORANGE
  const crown = new THREE.Mesh(new THREE.BoxGeometry(22.2, 4.2, 16.8), darkMetalMat);
  crown.position.y = 72.4;
  const crownBand = new THREE.Mesh(new THREE.BoxGeometry(22.6, 0.9, 17.2), orangeAccentMat);
  crownBand.position.y = 74.6;

  const signTex = createCorporateSignTexture('ORANGE', '#0f172a', '#ff7900', '#ff7900');
  const signMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: 0xffffff,
      emissiveMap: signTex,
      emissiveIntensity: 0.12,
      roughness: 0.35,
    }),
    'towerGlow',
    1.35
  );
  const topSignF = new THREE.Mesh(new THREE.BoxGeometry(14, 3.0, 0.4), signMat);
  topSignF.position.set(0, 72.6, 8.6);
  const topSignB = topSignF.clone();
  topSignB.position.z = -8.6;
  const topSignL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.0, 12), signMat);
  topSignL.position.set(-11.2, 72.6, 0);
  const topSignR = topSignL.clone();
  topSignR.position.x = 11.2;
  group.add(crown, crownBand, topSignF, topSignB, topSignL, topSignR);

  // Mâts d'antenne avec balises aériennes rouges clignotantes la nuit
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
  [-4.5, 4.5].forEach((mx, i) => {
    const h = i === 0 ? 9.5 : 7.0;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, h, 6), darkMetalMat);
    mast.position.set(mx, 74.5 + h * 0.5, 0);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), beaconMat);
    beacon.position.set(mx, 74.8 + h, 0);
    registry.beacons.push(beacon);
    registry.nightFixtures.push(beacon);
    group.add(mast, beacon);
  });

  // Lampadaires autour du parvis
  [-13, 13].forEach((lx) => {
    const lamp = createColonialLamp(registry, 'towerGlow', 4.6, 0xffd166);
    lamp.position.set(lx, 0.32, 13.5);
    group.add(lamp);
  });

  return group;
}

/**
 * Complexe Tana Water Front (juste à côté de la Tour Orange comme sur la photo de référence) :
 * façade bleue vitrée en gradins avec arche centrale caractéristique et bureaux lumineux la nuit.
 */
export function createTanaWaterFrontEnhanced(
  registry: CityNightLights,
  signTex: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();
  const winTex = createOfficeWindowTexture('#16456e', '#64748b');
  const winEmTex = createOfficeWindowEmissiveTexture(2.3, '#e0f2fe', '#fde68a');

  const blueGlassMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: winTex,
      emissive: 0xffffff,
      emissiveMap: winEmTex,
      emissiveIntensity: 0,
      roughness: 0.16,
      metalness: 0.72,
    }),
    'towerGlow',
    1.18
  );
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x7c8b9c, roughness: 0.48, metalness: 0.52 });

  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(42, 0.3, 30),
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 })
  );
  plaza.position.y = 0.15;
  group.add(plaza);

  // Petit bassin décoratif PROPRE au complexe Tana Water Front (pas un lac géant)
  const pondBorder = new THREE.Mesh(
    new THREE.BoxGeometry(14.5, 0.52, 22),
    new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.82 })
  );
  pondBorder.position.set(-14.2, 0.28, 0);
  const pondWater = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 0.42, 20),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.12, metalness: 0.55 })
  );
  pondWater.position.set(-14.2, 0.36, 0);
  const woodDeckMat = new THREE.MeshStandardMaterial({ color: 0x8d5b34, roughness: 0.8 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.46, 22), woodDeckMat);
  deck.position.set(-6.0, 0.34, 0);
  group.add(pondBorder, pondWater, deck);

  const creamMat = new THREE.MeshStandardMaterial({ color: 0xe7e0d2, roughness: 0.72, metalness: 0.06 });

  // Silhouette en gradins + grand portique central (fidèle à image_5f5863a1.png & TWF réel)
  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(10.5, 17.5, 15.5), blueGlassMat);
  leftWing.position.set(-1.5, 8.75, 0);
  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(10.5, 17.5, 15.5), blueGlassMat);
  rightWing.position.set(16.5, 8.75, 0);
  const topBridge = new THREE.Mesh(new THREE.BoxGeometry(29, 7.6, 15.2), blueGlassMat);
  topBridge.position.set(7.5, 14.5, 0);
  const steppedUpper = new THREE.Mesh(new THREE.BoxGeometry(17, 4.6, 13.4), creamMat);
  steppedUpper.position.set(5.5, 20.6, 0);

  // Portique interne crème/argent & lames bois encadrant le mall
  const innerTrim = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.9, 16.0), creamMat);
  innerTrim.position.set(7.5, 10.6, 0);
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(30.4, 1.0, 16.0), frameMat);
  roofTrim.position.set(7.5, 18.7, 0);
  const woodBand = new THREE.Mesh(new THREE.BoxGeometry(29.8, 1.1, 15.9), woodDeckMat);
  woodBand.position.set(7.5, 11.4, 0);

  const signMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: 0xffffff,
      emissiveMap: signTex,
      emissiveIntensity: 0.14,
      roughness: 0.3,
    }),
    'towerGlow',
    1.35
  );
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(18, 3.2, 0.4),
    [frameMat, frameMat, frameMat, frameMat, signMat, signMat]
  );
  sign.position.set(6.5, 22.8, 7.1);

  const lampA = createColonialLamp(registry, 'towerGlow', 4.2, 0xfef08a);
  lampA.position.set(-6.0, 0.52, -7.5);
  const lampB = createColonialLamp(registry, 'towerGlow', 4.2, 0xfef08a);
  lampB.position.set(-6.0, 0.52, 7.5);

  group.add(leftWing, rightWing, topBridge, steppedUpper, innerTrim, roofTrim, woodBand, sign, lampA, lampB);
  return group;
}

/**
 * Bâtiment d'entreprise d'Ankorondrano/Ivandry dont les bureaux ET l'enseigne s'allument la nuit/soir.
 */
export function createCorporateBuildingEnhanced(
  registry: CityNightLights,
  signTex: THREE.Texture,
  accentHex: number,
  w = 18,
  h = 11,
  d = 14,
  seed = 1
): THREE.Group {
  const group = new THREE.Group();
  const winTex = createOfficeWindowTexture('#1e293b', '#94a3b8');
  const winEmTex = createOfficeWindowEmissiveTexture(seed * 1.37, '#fde68a', '#bae6fd');

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.64, metalness: 0.12 });
  const accentMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0,
      roughness: 0.4,
      metalness: 0.25,
    }),
    'corporateGlow',
    0.72
  );
  const windowFacadeMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: winTex,
      emissive: 0xffffff,
      emissiveMap: winEmTex,
      emissiveIntensity: 0,
      roughness: 0.24,
      metalness: 0.55,
    }),
    'corporateGlow',
    1.28
  );
  const signMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: signTex,
      emissive: 0xffffff,
      emissiveMap: signTex,
      emissiveIntensity: 0.08,
      roughness: 0.35,
    }),
    'corporateGlow',
    1.3
  );

  // Parvis bétonné ancrant logiquement le bâtiment
  const lot = new THREE.Mesh(
    new THREE.BoxGeometry(w + 7, 0.24, d + 7),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92 })
  );
  lot.position.y = 0.12;

  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h * 0.5 + 0.2;

  const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 1.35, d + 0.35), accentMat);
  band.position.y = h - 0.7;

  const windows = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, h * 0.46, d + 0.18), windowFacadeMat);
  windows.position.y = h * 0.52;

  // Enseigne 3D lumineuse en façade & toit
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.88, 2.9, 0.4),
    [accentMat, accentMat, accentMat, accentMat, signMat, signMat]
  );
  sign.position.set(0, h + 1.65, d * 0.46);

  // Lampadaire sur le parvis
  const lamp = createColonialLamp(registry, 'corporateGlow', 4.6, 0xfef08a);
  lamp.position.set(w * 0.45, 0.24, d * 0.52);

  group.add(lot, body, band, windows, sign, lamp);
  return group;
}

/**
 * Gare de Soarano & ODC Orange (Orange Digital Center) réunis sur une même esplanade pavée :
 * - Façade coloniale ocre jaune à arcades, toit mansardé en tuiles et horloge lumineuse
 * - Pavillon moderne noir & Orange de l'ODC SOARANO avec vitrines allumées la nuit/soir
 * - Lampadaires coloniaux & parterres fleuris
 */
export function createSoaranoOdcComplexMesh(
  registry: CityNightLights,
  clockTex: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();
  const odcSignTex = createOdcOrangeSignTexture();

  const ochreMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xe8b959,
      emissive: 0x78350f,
      emissiveIntensity: 0,
      roughness: 0.8,
      metalness: 0.04,
    }),
    'soaranoOdcGlow',
    0.34
  );
  const creamTrimMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.74, metalness: 0.04 });
  const terracottaMat = new THREE.MeshStandardMaterial({ color: 0x8c2d19, roughness: 0.82, metalness: 0.06 });
  const archGlowMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xfbbf24,
      emissiveIntensity: 0,
      roughness: 0.26,
      metalness: 0.25,
    }),
    'soaranoOdcGlow',
    1.28
  );
  const clockMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: clockTex,
      emissive: 0xfef3c7,
      emissiveMap: clockTex,
      emissiveIntensity: 0,
      roughness: 0.35,
    }),
    'soaranoOdcGlow',
    1.35
  );

  // Esplanade en pierre reliant la Gare de Soarano et l'aile ODC Orange
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(56, 0.34, 24),
    new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 })
  );
  plaza.position.set(4, 0.17, 2);
  group.add(plaza);

  // --- GARE DE SOARANO (1910 — architecture coloniale détaillée) ---
  const gareX = -8;
  const hall = new THREE.Mesh(new THREE.BoxGeometry(28, 10.8, 11.2), ochreMat);
  hall.position.set(gareX, 5.6, -2);
  // Corniche moulurée & socle pierre taillée
  const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(29.2, 1.2, 12.2), creamTrimMat);
  basePlinth.position.set(gareX, 0.65, -2);
  const eaves = new THREE.Mesh(new THREE.BoxGeometry(29.4, 0.75, 12.4), creamTrimMat);
  eaves.position.set(gareX, 11.1, -2);

  // Vrai toit mansardé en tuiles terracotta (trapèze incliné) + crête métallique
  const roofBody = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 15.6, 3.2, 4), terracottaMat);
  roofBody.position.set(gareX, 13.0, -2);
  roofBody.rotation.y = Math.PI / 4;
  roofBody.scale.set(1.28, 1, 0.56);
  const ironRidge = new THREE.Mesh(
    new THREE.BoxGeometry(21.2, 0.25, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.4 })
  );
  ironRidge.position.set(gareX, 14.7, -2);

  // Travée centrale monumentale, pilastres & fronton triangulaire
  const centerBay = new THREE.Mesh(new THREE.BoxGeometry(9.6, 14.6, 12.8), ochreMat);
  centerBay.position.set(gareX, 7.4, -2);
  const centerCornice = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.7, 13.6), creamTrimMat);
  centerCornice.position.set(gareX, 14.9, -2);
  const pediment = new THREE.Mesh(new THREE.ConeGeometry(7.2, 3.8, 4), terracottaMat);
  pediment.position.set(gareX, 17.0, -2);
  pediment.rotation.y = Math.PI / 4;
  pediment.scale.set(1.05, 1, 0.85);

  // Marquise métallique vitrée au-dessus de l'entrée principale
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.45, metalness: 0.7 });
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.28, 3.2), ironMat);
  canopy.position.set(gareX, 6.2, 5.6);
  [-4.8, 4.8].forEach((sx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 6.0, 8), ironMat);
    col.position.set(gareX + sx, 3.2, 6.8);
    group.add(col);
  });

  // Horloge centrale rétroéclairée cerclée de pierre blanche
  const clockFrame = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.24, 8, 20), creamTrimMat);
  clockFrame.position.set(gareX, 11.9, 4.46);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(1.92, 20), clockMat);
  clock.position.set(gareX, 11.9, 4.42);

  // Vraies arcades en plein cintre encadrées de pilastres crème & lucarnes de toiture
  const darkRecessMat = new THREE.MeshStandardMaterial({ color: 0x261d15, roughness: 0.9 });
  for (let i = -3; i <= 3; i++) {
    const ax = gareX + i * 3.6;
    if (i === 0) continue;
    // Pilastre crème entre les baies
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.55, 10.6, 0.42), creamTrimMat);
    pilaster.position.set(ax + (i > 0 ? -1.8 : 1.8), 5.8, 3.72);
    // Arcade cintrée (rect + demi-disque)
    const archBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.5, 0.35), archGlowMat);
    archBody.position.set(ax, 2.35, 3.62);
    const archTop = new THREE.Mesh(new THREE.CircleGeometry(1.1, 14, 0, Math.PI), archGlowMat);
    archTop.position.set(ax, 4.1, 3.8);
    const archSurround = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 0.48), creamTrimMat);
    archSurround.position.set(ax, 5.2, 3.74);

    // Fenêtre étage à volets sombres
    const upWin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.45, 0.32), archGlowMat);
    upWin.position.set(ax, 8.2, 3.64);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.25, 0.5), creamTrimMat);
    sill.position.set(ax, 6.95, 3.74);
    // Lucarne sur le toit mansardé
    if (Math.abs(i) === 2) {
      const dormer = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 1.6), creamTrimMat);
      dormer.position.set(ax, 12.8, 3.1);
      const dGlass = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 0.2), darkRecessMat);
      dGlass.position.set(ax, 12.8, 3.92);
      group.add(dormer, dGlass);
    }
    group.add(pilaster, archBody, archTop, archSurround, upWin, sill);
  }
  // Grande porte cintrée sous la marquise
  const mainDoor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.8, 0.42), archGlowMat);
  mainDoor.position.set(gareX, 2.7, 4.4);
  const mainDoorTop = new THREE.Mesh(new THREE.CircleGeometry(2.1, 18, 0, Math.PI), archGlowMat);
  mainDoorTop.position.set(gareX, 5.1, 4.62);

  // Enseigne "GARE DE SOARANO"
  const gareSignTex = createCorporateSignTexture('GARE DE SOARANO', '#6b2714', '#fef3c7', '#e8b959');
  const gareSignMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: gareSignTex,
      emissive: 0xffffff,
      emissiveMap: gareSignTex,
      emissiveIntensity: 0.1,
      roughness: 0.4,
    }),
    'soaranoOdcGlow',
    1.1
  );
  const gareSign = new THREE.Mesh(new THREE.BoxGeometry(9.0, 1.5, 0.3), gareSignMat);
  gareSign.position.set(gareX, 7.6, 4.5);

  group.add(hall, basePlinth, eaves, roofBody, ironRidge, centerBay, centerCornice, pediment, canopy, clockFrame, clock, mainDoor, mainDoorTop, gareSign);

  // --- PAVILLON ODC ORANGE (Orange Digital Center) ---
  const odcX = 18;
  const odcBodyMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.55 });
  const orangeGlowMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xff7900,
      emissive: 0xff7900,
      emissiveIntensity: 0.2,
      roughness: 0.3,
      metalness: 0.22,
    }),
    'soaranoOdcGlow',
    1.55
  );
  const odcSignMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: odcSignTex,
      emissive: 0xffffff,
      emissiveMap: odcSignTex,
      emissiveIntensity: 0.22,
      roughness: 0.28,
    }),
    'soaranoOdcGlow',
    1.42
  );
  const odcGlassMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0xff8a24,
      emissiveIntensity: 0,
      roughness: 0.18,
      metalness: 0.68,
    }),
    'soaranoOdcGlow',
    1.15
  );

  const odcBase = new THREE.Mesh(new THREE.BoxGeometry(17.5, 9.2, 10.6), odcBodyMat);
  odcBase.position.set(odcX, 4.8, -1.6);
  const odcGlass = new THREE.Mesh(new THREE.BoxGeometry(15.2, 4.8, 0.35), odcGlassMat);
  odcGlass.position.set(odcX, 3.6, 3.78);
  // Meneaux en aluminium noir découpant élégamment la grande vitrine de l'ODC
  [-5.0, -1.6, 1.6, 5.0].forEach((mx) => {
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 4.9, 0.46), odcBodyMat);
    vBar.position.set(odcX + mx, 3.6, 3.82);
    group.add(vBar);
  });
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.24, 0.46), odcBodyMat);
  hBar.position.set(odcX, 3.8, 3.82);
  group.add(hBar);
  const odcFrameTop = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.72, 11.1), orangeGlowMat);
  odcFrameTop.position.set(odcX, 9.6, -1.6);
  const odcFrameBase = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.48, 11.1), orangeGlowMat);
  odcFrameBase.position.set(odcX, 0.6, -1.6);

  const odcSign = new THREE.Mesh(
    new THREE.BoxGeometry(15.5, 3.6, 0.45),
    [orangeGlowMat, orangeGlowMat, orangeGlowMat, orangeGlowMat, odcSignMat, odcSignMat]
  );
  odcSign.position.set(odcX, 11.6, 3.5);
  group.add(odcBase, odcGlass, odcFrameTop, odcFrameBase, odcSign);

  // Lampadaires coloniaux sur l'esplanade devant Gare Soarano & ODC
  [-18, -4, 8, 22].forEach((lx) => {
    const lamp = createColonialLamp(registry, 'soaranoOdcGlow', 5.0, lx > 6 ? 0xffa94d : 0xfef08a);
    lamp.position.set(lx, 0.34, 10.5);
    group.add(lamp);
  });

  return group;
}

/**
 * Lac Anosy & Anjely Volamena (Ange Doré) sublimé et logique :
 * - Bassin bordé d'une promenade en pierre et pelouse verdoyante
 * - Chaussée/pont en pierre bordée de lampadaires lumineux reliant la rive à l'île centrale
 * - Piédestal en marbre blanc à degrés, colonne cannelée et Ange Doré ailé illuminé par projecteurs
 * - Couronne dense de jacarandas violets & reflets lumineux sur l'eau la nuit
 */
export function createLacAnosyEnhancedMesh(registry: CityNightLights): THREE.Group {
  const group = new THREE.Group();

  // Berge herbeuse large empêchant tout conflit avec le sol rouge
  const grassBank = new THREE.Mesh(
    new THREE.CylinderGeometry(28.5, 30.0, 0.28, 28),
    new THREE.MeshStandardMaterial({ color: 0x3b7a2c, roughness: 0.94, metalness: 0 })
  );
  grassBank.scale.set(1.0, 1, 1.48);
  grassBank.position.y = 0.08;
  group.add(grassBank);

  // Eau du lac (teinte modulée Jour / Soir / Pluie / Nuit)
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x0e7490,
    roughness: 0.14,
    metalness: 0.62,
  });
  registry.lacWaterMat = waterMat;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(22.5, 22.5, 0.34, 28), waterMat);
  water.position.y = 0.22;
  water.scale.set(1.0, 1, 1.45);
  group.add(water);

  // Quai circulaire en pierre de taille
  const stoneQuayMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.88, metalness: 0.04 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(22.8, 0.9, 8, 30), stoneQuayMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.42;
  rim.scale.set(1.0, 1.45, 1);
  group.add(rim);

  // Chaussée / pont d'accès bordé de balustrades vers l'île
  const causeway = new THREE.Mesh(new THREE.BoxGeometry(19, 0.62, 4.6), stoneQuayMat);
  causeway.position.set(12.5, 0.38, 0);
  const railL = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.85, 0.32), stoneQuayMat);
  railL.position.set(12.5, 0.92, -2.1);
  const railR = railL.clone();
  railR.position.z = 2.1;
  group.add(causeway, railL, railR);

  // Île centrale aménagée avec massif fleuri
  const island = new THREE.Mesh(
    new THREE.CylinderGeometry(7.8, 8.6, 0.78, 20),
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.92, metalness: 0 })
  );
  island.position.y = 0.46;
  const flowerRing = new THREE.Mesh(
    new THREE.TorusGeometry(5.6, 0.55, 6, 18),
    new THREE.MeshStandardMaterial({ color: 0xbe185d, roughness: 0.85 })
  );
  flowerRing.rotation.x = Math.PI / 2;
  flowerRing.position.y = 0.92;
  group.add(island, flowerRing);

  // Piédestal monumental en marbre blanc (éclairé chaudement la nuit/soir)
  const marbleMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xd4a359,
      emissiveIntensity: 0,
      roughness: 0.52,
      metalness: 0.08,
    }),
    'lacAnosyGlow',
    0.42
  );
  const baseStep1 = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 0.75, 10), marbleMat);
  baseStep1.position.y = 1.05;
  const baseStep2 = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.4, 0.9, 10), marbleMat);
  baseStep2.position.y = 1.85;
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.7, 4.2, 3.7), marbleMat);
  plinth.position.y = 4.2;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.24, 12.2, 12), marbleMat);
  col.position.y = 12.0;
  const capital = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.0, 1.1, 12), marbleMat);
  capital.position.y = 18.4;
  group.add(baseStep1, baseStep2, plinth, col, capital);

  // Anjely Volamena (Ange Doré ailé étincelant)
  const goldMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.05,
      roughness: 0.18,
      metalness: 0.92,
    }),
    'lacAnosyGlow',
    1.15
  );
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 3.6, 10), goldMat);
  body.position.y = 20.6;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.58, 10, 10), goldMat);
  head.position.y = 22.9;
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.9, 0.26), goldMat);
  wingL.position.set(-1.95, 21.4, 0);
  wingL.rotation.z = 0.44;
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.9, 0.26), goldMat);
  wingR.position.set(1.95, 21.4, 0);
  wingR.rotation.z = -0.44;
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.1, 6, 16), goldMat);
  haloRing.position.set(0, 23.0, -0.35);
  group.add(body, head, wingL, wingR, haloRing);

  // Projecteurs dorés ascendants illuminant la colonne & l'Ange Doré (nuit / soir)
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [-3.8, 3.8].forEach((bx) => {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.2, 22, 10, 1, true), beamMat);
    beam.position.set(bx, 11.2, 0);
    beam.rotation.z = bx > 0 ? 0.18 : -0.18;
    registry.nightFixtures.push(beam);
    group.add(beam);
  });

  // Reflets dorés sur l'eau la nuit
  const reflection = new THREE.Mesh(
    new THREE.CircleGeometry(10.5, 18),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.18, depthWrite: false })
  );
  reflection.rotation.x = -Math.PI / 2;
  reflection.position.set(0, 0.41, 0);
  registry.nightFixtures.push(reflection);
  group.add(reflection);

  // Lampadaires le long de la chaussée et autour du lac
  [8, 16, 22].forEach((lx) => {
    [-2.4, 2.4].forEach((lz) => {
      const l = createColonialLamp(registry, 'lacAnosyGlow', 3.8, 0xfde047);
      l.position.set(lx, 0.55, lz);
      group.add(l);
    });
  });

  // Couronne dense de jacarandas violets autour du lac
  const treeSpots: Array<[number, number, number]> = [
    [-22, -16, 1.05],
    [19, -20, 0.96],
    [-22, 16, 1.02],
    [19, 20, 0.95],
    [-10, -28, 1.08],
    [10, 28, 1.0],
    [-24, 0, 0.92],
    [2, -31, 0.94],
    [-2, 31, 0.96],
    [14, -27, 0.88],
    [-16, 25, 0.92],
  ];
  treeSpots.forEach(([x, z, s]) => {
    const t = createJacarandaTreeMesh(s);
    t.position.set(x, 0.2, z);
    group.add(t);
  });

  return group;
}

/**
 * Kianja de l'Indépendance d'Analakely (Parvis de l'Hôtel de Ville *Lapan'ny Tanàna*
 * et Arcades de l'Avenue de l'Indépendance) avec sa décoration pure & festive :
 * - Grand Hôtel de Ville Art Déco blanc lumineux avec balcons fer forgé & 3 drapeaux malgaches
 * - Parvis dallé géométrique, fontaine monumentale centrale à jet lumineux
 * - Parterres floraux tricolores (Blanc / Rouge / Vert), palmiers lataniers
 * - Arches cérémonielles & guirlandes lumineuses pures blanches/or/tricolores
 * - Immeubles à arcades de l'Avenue de l'Indépendance de chaque côté
 */
export function createKianjaIndependanceMesh(
  registry: CityNightLights,
  flagTex: THREE.Texture
): THREE.Group {
  const group = new THREE.Group();
  const facadeTex = createAnalakelyFacadeTexture();
  const facadeEmTex = createAnalakelyEmissiveTexture();
  const kianjaSignTex = createKianjaSignTexture();

  const whiteStoneMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xf7f4ef,
      emissive: 0xd9a05b,
      emissiveIntensity: 0,
      roughness: 0.72,
      metalness: 0.05,
    }),
    'kianjaLights',
    0.26
  );
  const hotelFacadeMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: facadeTex,
      emissive: 0xffffff,
      emissiveMap: facadeEmTex,
      emissiveIntensity: 0,
      roughness: 0.68,
      metalness: 0.06,
    }),
    'kianjaLights',
    1.18
  );
  const arcadeWingMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xf1dcc4,
      emissive: 0xb45309,
      emissiveIntensity: 0,
      roughness: 0.8,
      metalness: 0.04,
    }),
    'kianjaLights',
    0.28
  );
  const shopGlowMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xfef08a,
      emissiveIntensity: 0,
      roughness: 0.25,
      metalness: 0.22,
    }),
    'kianjaLights',
    1.25
  );
  const whiteFlagMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62 });
  const redFlagMat = new THREE.MeshStandardMaterial({ color: 0xfc3d32, roughness: 0.62 });
  const greenFlagMat = new THREE.MeshStandardMaterial({ color: 0x007e3a, roughness: 0.62 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.78 });

  // Grande esplanade / parvis dallé en pierre claire
  const plaza = new THREE.Mesh(
    new THREE.BoxGeometry(68, 0.36, 36),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.86, metalness: 0.05 })
  );
  plaza.position.set(0, 0.18, 2);
  group.add(plaza);

  // Tapis de pavés centraux géométriques bordés de marbre
  const promenade = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.08, 34),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 })
  );
  promenade.position.set(0, 0.38, 2);
  group.add(promenade);

  // --- HÔTEL DE VILLE (LAPAN'NY TANÀNA) AU FOND DU PARVIS ---
  const townHall = new THREE.Mesh(
    new THREE.BoxGeometry(44, 15.5, 11.5),
    [whiteStoneMat, whiteStoneMat, whiteStoneMat, whiteStoneMat, hotelFacadeMat, hotelFacadeMat]
  );
  townHall.position.set(0, 8.1, -9.5);
  const attic = new THREE.Mesh(new THREE.BoxGeometry(45.2, 1.8, 12.6), whiteStoneMat);
  attic.position.set(0, 16.5, -9.5);
  const centralPediment = new THREE.Mesh(new THREE.BoxGeometry(14.5, 3.6, 13.0), whiteStoneMat);
  centralPediment.position.set(0, 17.8, -9.2);
  // Colonnes monumentales du portique d'entrée
  [-6, -2.5, 2.5, 6].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 11.0, 10), whiteStoneMat);
    col.position.set(cx, 5.9, -2.8);
    group.add(col);
  });
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(14.5, 1.1, 3.6), whiteStoneMat);
  porticoRoof.position.set(0, 11.6, -2.8);
  group.add(townHall, attic, centralPediment, porticoRoof);

  // 3 drapeaux de Madagascar sur le toit de Lapan'ny Tanàna
  [-4.2, 0, 4.2].forEach((fx) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.2, 6), goldMat);
    pole.position.set(fx, 22.1, -8.5);
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 1.8),
      new THREE.MeshBasicMaterial({ map: flagTex, side: THREE.DoubleSide })
    );
    flag.position.set(fx + 1.4, 23.8, -8.5);
    group.add(pole, flag);
  });

  // --- AILES À ARCADES DE L'AVENUE DE L'INDÉPENDANCE ---
  [-28, 28].forEach((ax) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(10.5, 12.2, 22), arcadeWingMat);
    wing.position.set(ax, 6.4, 0.5);
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(11.2, 1.6, 22.6),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.82 })
    );
    roof.position.set(ax, 13.0, 0.5);
    group.add(wing, roof);

    // Galeries/arcades commerciales illuminées au rez-de-chaussée (côté place + face avenue)
    [-6.5, -2.2, 2.2, 6.5].forEach((az) => {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 2.8), shopGlowMat);
      arch.position.set(ax > 0 ? ax - 5.3 : ax + 5.3, 2.4, az);
      group.add(arch);
    });
    [-2.4, 2.4].forEach((fx) => {
      const frontArch = new THREE.Mesh(new THREE.BoxGeometry(2.8, 4.2, 0.4), shopGlowMat);
      frontArch.position.set(ax + fx, 2.4, 11.6);
      group.add(frontArch);
    });
    // Baies lumineuses et corniche sur la façade extérieure (visible en approchant sur l'avenue)
    const outerX = ax > 0 ? ax + 5.3 : ax - 5.3;
    const outerCornice = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 22.8), whiteStoneMat);
    outerCornice.position.set(outerX, 6.4, 0.5);
    group.add(outerCornice);
    [-6.5, -2.2, 2.2, 6.5].forEach((az) => {
      const lowWin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.6, 2.4), shopGlowMat);
      lowWin.position.set(outerX, 2.6, az);
      const upWin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.6, 2.0), shopGlowMat);
      upWin.position.set(outerX, 9.1, az);
      group.add(lowWin, upWin);
    });
  });

  // --- FONTAINE MONUMENTALE CENTRALE ILLUMINÉE ---
  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.0, 1.1, 20), whiteStoneMat);
  basinOuter.position.set(0, 0.86, 6.2);
  const fWaterMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.08,
      roughness: 0.14,
      metalness: 0.45,
    }),
    'kianjaLights',
    1.15
  );
  const basinWater = new THREE.Mesh(new THREE.CylinderGeometry(4.9, 4.9, 0.28, 20), fWaterMat);
  basinWater.position.set(0, 1.38, 6.2);
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 3.0, 10), whiteStoneMat);
  tier1.position.set(0, 2.6, 6.2);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 0.8, 0.65, 14), whiteStoneMat);
  bowl.position.set(0, 4.0, 6.2);
  const plumeMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x7dd3fc,
      emissiveIntensity: 0,
      transparent: true,
      opacity: 0.85,
      roughness: 0.2,
    }),
    'kianjaLights',
    1.2
  );
  const plume = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.6, 10), plumeMat);
  plume.position.set(0, 5.7, 6.2);
  plume.rotation.x = Math.PI;
  group.add(basinOuter, basinWater, tier1, bowl, plume);

  // --- PARTERRES FLORAUX TRICOLORES (BLANC / ROUGE / VERT) & PALMIERS LATANIERS ---
  [-13.5, 13.5].forEach((px) => {
    const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.42, 16.5), whiteStoneMat);
    bedFrame.position.set(px, 0.48, 6.0);
    const whiteStrip = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.34, 15.2), whiteFlagMat);
    whiteStrip.position.set(px - 3.1, 0.72, 6.0);
    const redStrip = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.34, 15.2), redFlagMat);
    redStrip.position.set(px, 0.72, 6.0);
    const greenStrip = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.34, 15.2), greenFlagMat);
    greenStrip.position.set(px + 3.1, 0.72, 6.0);
    group.add(bedFrame, whiteStrip, redStrip, greenStrip);

    // Palmiers lataniers encadrant le parvis
    [-1.5, 13.5].forEach((tz) => {
      const palm = createRavinalaPalmMesh(0.95);
      palm.position.set(px, 0.36, tz);
      group.add(palm);
    });
  });

  // --- DÉCORATION PURE & FESTIVE : ARCHES, RUBANS TRICOLORES & GUIRLANDES LUMINEUSES ---
  const archBaseL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.4, 1.5), whiteStoneMat);
  archBaseL.position.set(-8.8, 2.55, 17.5);
  const archBaseR = archBaseL.clone();
  archBaseR.position.x = 8.8;
  const archCapL = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.45, 1.9), goldMat);
  archCapL.position.set(-8.8, 4.75, 17.5);
  const archCapR = archCapL.clone();
  archCapR.position.x = 8.8;
  const archFrame = new THREE.Mesh(new THREE.TorusGeometry(8.8, 0.46, 8, 26, Math.PI), whiteStoneMat);
  archFrame.position.set(0, 4.75, 17.5);
  group.add(archFrame, archBaseL, archBaseR, archCapL, archCapR);

  // Panneau lumineux "KIANJA DE L'INDÉPENDANCE · ANALAKELY" couronnant l'arche d'entrée
  const signMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      map: kianjaSignTex,
      emissive: 0xffffff,
      emissiveMap: kianjaSignTex,
      emissiveIntensity: 0.14,
      roughness: 0.3,
    }),
    'kianjaLights',
    1.35
  );
  const archSign = new THREE.Mesh(
    new THREE.BoxGeometry(13.8, 3.2, 0.48),
    [whiteStoneMat, whiteStoneMat, whiteStoneMat, whiteStoneMat, signMat, signMat]
  );
  archSign.position.set(0, 12.2, 17.5);
  // Supports dorés reliant l'enseigne à la courbe de l'arche
  [-5.2, 5.2].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.8, 0.32), goldMat);
    strut.position.set(sx, 11.4, 17.5);
    group.add(strut);
  });
  group.add(archSign);

  // Guirlandes d'ampoules chaudes & fanions tricolores purs suspendus devant le parvis
  const bulbGlowMat = registerEmissive(
    registry,
    new THREE.MeshStandardMaterial({
      color: 0xfefce8,
      emissive: 0xffe082,
      emissiveIntensity: 0.08,
      roughness: 0.25,
    }),
    'kianjaLights',
    1.75
  );
  const pennantMats = [whiteFlagMat, redFlagMat, greenFlagMat];
  for (let i = -9; i <= 9; i++) {
    const t = i / 9;
    const gx = t * 21.5;
    const sagY = 8.4 + t * t * 1.4;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), bulbGlowMat);
    bulb.position.set(gx, sagY, 15.2);
    const pennant = new THREE.Mesh(
      new THREE.ConeGeometry(0.32, 0.85, 3),
      pennantMats[Math.abs(i) % 3]
    );
    pennant.position.set(gx, sagY - 0.52, 15.2);
    pennant.rotation.x = Math.PI;
    group.add(bulb, pennant);
  }

  // Lampadaires globes blancs/dorés encadrant la place
  [-18, -8.8, 8.8, 18].forEach((lx) => {
    const lamp = createColonialLamp(registry, 'kianjaLights', 5.2, 0xfff3b0);
    lamp.position.set(lx, 0.36, 16.0);
    group.add(lamp);
  });

  return group;
}
