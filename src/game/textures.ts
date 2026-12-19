import * as THREE from 'three';

/**
 * Génère une texture procédurale d'asphalte gris foncé usé (#383B40) avec
 * raccords de bitume plus sombres et grain minéral.
 */
export function createAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#383B40';
    ctx.fillRect(0, 0, 512, 512);

    // Raccords de bitume sombres et plaques d'asphalte réparé
    const patches = [
      { x: 40, y: 60, w: 96, h: 48, col: 'rgba(34, 36, 40, 0.38)' },
      { x: 300, y: 180, w: 120, h: 64, col: 'rgba(28, 30, 34, 0.36)' },
      { x: 160, y: 360, w: 110, h: 52, col: 'rgba(30, 33, 38, 0.34)' },
      { x: 390, y: 410, w: 72, h: 72, col: 'rgba(32, 34, 38, 0.35)' },
    ];
    patches.forEach((p) => {
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x, p.y, p.w, p.h);
    });

    // Grain minéral fin et subtil
    for (let i = 0; i < 12000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const shade = 48 + Math.floor(Math.random() * 18);
      ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 5})`;
      ctx.fillRect(x, y, 1, 1);
    }

    // Traces d'usure de roulement dans les 4 voies
    const lanes = [64, 192, 320, 448];
    lanes.forEach((cx) => {
      const grad = ctx.createLinearGradient(cx - 26, 0, cx + 26, 0);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.5, 'rgba(20, 22, 26, 0.24)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(cx - 26, 0, 52, 512);
    });

    // Fines fissures de bitume
    ctx.strokeStyle = 'rgba(18, 20, 24, 0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      let fx = Math.random() * 512;
      let fy = Math.random() * 512;
      ctx.moveTo(fx, fy);
      for (let s = 0; s < 4; s++) {
        fx += (Math.random() - 0.5) * 32;
        fy += 18 + Math.random() * 20;
        ctx.lineTo(fx, fy);
      }
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Texture de terre rouge latérite typique des collines d'Antananarivo.
 */
export function createLateriteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Base terre des Hautes Terres (ocre brun-rouge naturel, moins criard)
    ctx.fillStyle = '#7e553b';
    ctx.fillRect(0, 0, 256, 256);

    // Plaques de pelouse sèche & terre battue
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(91, 114, 58, 0.34)' : 'rgba(138, 76, 48, 0.28)';
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 8 + Math.random() * 22, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const pick = Math.random();
      if (pick < 0.28) {
        ctx.fillStyle = `rgb(${78 + Math.floor(Math.random() * 28)},${98 + Math.floor(Math.random() * 30)},${44 + Math.floor(Math.random() * 18)})`;
      } else {
        const r = 114 + Math.floor(Math.random() * 44);
        const g = 74 + Math.floor(Math.random() * 28);
        const b = 50 + Math.floor(Math.random() * 22);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
      }
      ctx.fillRect(x, y, 2, 2);
    }

    // Gravillons clairs discrets
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = 'rgba(182, 168, 152, 0.26)';
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 52);
  tex.anisotropy = Math.min(4, maxAnisotropy);
  return tex;
}

/**
 * Ombre radiale douce au sol sous les véhicules.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 60);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.36)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * Caisson lumineux frontal "TAXI-BE 194" sur le toit du fourgon Sprinter.
 */
export function createTaxiBeSignTexture(lineText = 'TAXI-BE 194', accentHex = '#FFD700'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(0, 0, 256, 64);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 58);

    ctx.fillStyle = accentHex;
    ctx.fillRect(8, 46, 240, 10);

    ctx.fillStyle = '#0f172a';
    ctx.font = '900 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lineText, 128, 28);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Façade en pierre blanche/crème (#EAE0D5) à triple colonnade d'arcades
 * pour le Rova d'Antananarivo (Rovan'i Manjakamiadana).
 */
export function createRovaArcadeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Base pierre crème chaude (granite et grès taillé du Rova)
    const stoneGrad = ctx.createLinearGradient(0, 0, 0, 384);
    stoneGrad.addColorStop(0, '#f0e5d5');
    stoneGrad.addColorStop(0.5, '#e5d3be');
    stoneGrad.addColorStop(1, '#d4bea6');
    ctx.fillStyle = stoneGrad;
    ctx.fillRect(0, 0, 512, 384);

    // Assises de pierre de taille & variations subtiles
    for (let y = 0; y < 384; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? 'rgba(130, 102, 74, 0.09)' : 'rgba(255, 250, 240, 0.07)';
      ctx.fillRect(0, y, 512, 16);
      ctx.fillStyle = 'rgba(110, 88, 66, 0.16)';
      ctx.fillRect(0, y, 512, 1);
      // Joints verticaux alternés
      const offset = (y / 16) % 2 === 0 ? 0 : 24;
      for (let x = offset; x < 512; x += 48) {
        ctx.fillRect(x, y, 1, 16);
      }
    }

    // 3 niveaux d'arcades en plein cintre (fidèle à Manjakamiadana)
    const levels = [
      { y: 24, h: 92 },
      { y: 146, h: 96 },
      { y: 272, h: 96 },
    ];

    levels.forEach((lvl) => {
      // Corniche moulurée horizontale avec ombre portée
      ctx.fillStyle = '#c8b298';
      ctx.fillRect(0, lvl.y - 14, 512, 11);
      ctx.fillStyle = '#efe5d8';
      ctx.fillRect(0, lvl.y - 15, 512, 3);
      ctx.fillStyle = 'rgba(68, 52, 38, 0.34)';
      ctx.fillRect(0, lvl.y - 3, 512, 4);

      const arches = 6;
      const spacing = 512 / arches;
      for (let i = 0; i < arches; i++) {
        const cx = i * spacing + spacing / 2;
        const archW = spacing * 0.56;
        const archR = archW / 2;
        const topY = lvl.y + archR + 8;

        // Pilastre encadrant entre chaque baie
        ctx.fillStyle = '#dfd0bc';
        ctx.fillRect(i * spacing + 4, lvl.y - 2, 10, lvl.h + 2);
        ctx.fillStyle = '#bfa88e';
        ctx.fillRect(i * spacing + 3, lvl.y - 2, 12, 7);

        // Ombre profonde intérieure de l'arcade avec voûte dégradée
        const archGrad = ctx.createLinearGradient(cx, lvl.y, cx, lvl.y + lvl.h);
        archGrad.addColorStop(0, '#131720');
        archGrad.addColorStop(0.55, '#1f2530');
        archGrad.addColorStop(1, '#2b241d');
        ctx.fillStyle = archGrad;
        ctx.beginPath();
        ctx.arc(cx, topY, archR, Math.PI, 0, false);
        ctx.lineTo(cx + archR, lvl.y + lvl.h);
        ctx.lineTo(cx - archR, lvl.y + lvl.h);
        ctx.closePath();
        ctx.fill();

        // Voussoirs / clé de voûte sculptée
        ctx.strokeStyle = '#cab59b';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.fillStyle = '#dfd0bc';
        ctx.fillRect(cx - 5, lvl.y + 1, 10, 12);

        // Balustrade basse à colonnettes
        ctx.fillStyle = '#d6c3ac';
        ctx.fillRect(cx - archR - 4, lvl.y + lvl.h - 15, archW + 8, 15);
        ctx.fillStyle = '#473d33';
        for (let b = -1; b <= 1; b++) {
          ctx.fillRect(cx + b * 12 - 2, lvl.y + lvl.h - 11, 4, 8);
        }
      }
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Masque émissif chaud (ambre / or) pour illuminer l'intérieur des 3 niveaux
 * d'arcades du Rova d'Antananarivo le soir et la nuit.
 */
export function createRovaArcadeEmissiveTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Pierres non émissives sauf un très léger halo chaud rasante sur les façades
    ctx.fillStyle = '#140c06';
    ctx.fillRect(0, 0, 512, 384);

    const levels = [
      { y: 24, h: 92, glow: 0.95 },
      { y: 146, h: 96, glow: 1.0 },
      { y: 272, h: 96, glow: 0.85 },
    ];

    levels.forEach((lvl) => {
      // Halo subtil des corniches éclairées par les projecteurs architecturaux
      const ledgeGrad = ctx.createLinearGradient(0, lvl.y + lvl.h - 22, 0, lvl.y + lvl.h + 4);
      ledgeGrad.addColorStop(0, 'rgba(255, 190, 92, 0)');
      ledgeGrad.addColorStop(1, 'rgba(255, 186, 82, 0.35)');
      ctx.fillStyle = ledgeGrad;
      ctx.fillRect(0, lvl.y + lvl.h - 22, 512, 26);

      const arches = 6;
      const spacing = 512 / arches;
      for (let i = 0; i < arches; i++) {
        const cx = i * spacing + spacing / 2;
        const archW = spacing * 0.56;
        const archR = archW / 2;
        const topY = lvl.y + archR + 8;

        // Lueur dorée chaude jaillissant du fond des galeries royales
        const g = ctx.createRadialGradient(cx, topY + 26, 4, cx, topY + 22, archR * 2.1);
        g.addColorStop(0, `rgba(255, 224, 130, ${lvl.glow})`);
        g.addColorStop(0.55, `rgba(251, 146, 60, ${lvl.glow * 0.8})`);
        g.addColorStop(1, 'rgba(180, 83, 9, 0.25)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, topY, archR, Math.PI, 0, false);
        ctx.lineTo(cx + archR, lvl.y + lvl.h - 14);
        ctx.lineTo(cx - archR, lvl.y + lvl.h - 14);
        ctx.closePath();
        ctx.fill();

        // Fines silhouettes de meneaux / colonnettes en contre-jour
        ctx.fillStyle = 'rgba(46, 26, 12, 0.55)';
        ctx.fillRect(cx - 2, topY, 4, lvl.h - archR - 20);
      }
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Mur-rideau vitré orange cuivré / ambre doré (#E85D04 & #F48C06) quadrillé
 * de meneaux métalliques sombres pour la Tour Orange (Tour Redland, Ankorondrano).
 */
/**
 * Façade réaliste de la Tour Orange (Tour Redland, Ankorondrano) fidèle à la photo
 * de référence : travées béton/aluminium gris clair, bandes vitrées bleu-argenté
 * sur 28 étages et reflets ambre/orange subtils.
 */
export function createTourOrangeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Ossature aluminium / béton gris argenté moderne (fidèle à la photo de référence)
    const grad = ctx.createLinearGradient(0, 0, 256, 512);
    grad.addColorStop(0, '#9aa4b0');
    grad.addColorStop(0.5, '#86909c');
    grad.addColorStop(1, '#757f8b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    const floors = 28;
    const fh = 512 / floors;
    const cols = 10;
    const cw = 256 / cols;

    for (let f = 0; f < floors; f++) {
      const y = f * fh;
      // Allège béton claire entre les étages
      ctx.fillStyle = '#9aa4b2';
      ctx.fillRect(0, y, 256, 4.5);

      for (let c = 0; c < cols; c++) {
        const x = c * cw;
        const n = Math.sin(f * 1.9 + c * 2.7);
        // Vitres réfléchissantes bleu-acier + subtiles réflexions ambre du ciel
        if (f === 2 || f === 15) {
          ctx.fillStyle = 'rgba(226, 238, 250, 0.72)';
        } else if (n > 0.45) {
          ctx.fillStyle = '#5c7c99';
        } else if (n < -0.4) {
          ctx.fillStyle = '#283645';
        } else {
          ctx.fillStyle = '#3f5368';
        }
        ctx.fillRect(x + 2, y + 4.5, cw - 4, fh - 6.5);
      }

      // Bandeaux sombres horizontaux fins
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, y + fh - 2, 256, 2);
    }

    // Meneaux verticaux gris clair réguliers
    ctx.fillStyle = '#8b95a2';
    for (let c = 0; c <= cols; c++) {
      ctx.fillRect(c * cw - 1.5, 0, 3, 512);
    }
    // Piliers de rive latéraux renforcés
    ctx.fillStyle = '#9da7b3';
    ctx.fillRect(0, 0, 14, 512);
    ctx.fillRect(242, 0, 14, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Masque émissif lumineux des bureaux de la Tour Orange la nuit / le soir :
 * alternance réaliste de plateaux de bureaux allumés (or chaud, blanc, accent orange).
 */
export function createTourOrangeEmissiveTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 256, 512);

    const floors = 28;
    const fh = 512 / floors;
    const cols = 10;
    const cw = 256 / cols;

    for (let f = 0; f < floors; f++) {
      const y = f * fh;
      const floorActive = f === 0 || f === 1 || f === 26 || f === 27 || Math.sin(f * 3.1 + 0.7) > -0.35;
      if (!floorActive) continue;

      for (let c = 1; c < cols - 1; c++) {
        const x = c * cw;
        const seed = Math.abs(Math.sin(f * 12.7 + c * 47.3));
        if (seed < 0.24) continue;
        if (f <= 2 || f >= 25) {
          ctx.fillStyle = seed > 0.55 ? '#ff9e3d' : '#fef08a';
        } else if (seed > 0.78) {
          ctx.fillStyle = '#fb923c'; // bureaux Orange chauds
        } else if (seed > 0.5) {
          ctx.fillStyle = '#fde68a'; // éclairage bureau ambre
        } else {
          ctx.fillStyle = '#e0f2fe'; // open-space néon froid
        }
        ctx.fillRect(x + 2.5, y + 5, cw - 5, fh - 7.5);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Drapeau de Madagascar (blanc à gauche, rouge en haut à droite, vert en bas à droite).
 */
export function createMalagasyFlagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 42, 84);
    ctx.fillStyle = '#fc3d32';
    ctx.fillRect(42, 0, 86, 42);
    ctx.fillStyle = '#007e3a';
    ctx.fillRect(42, 42, 86, 42);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Horloge centrale de la Gare de Soarano.
 */
export function createSoaranoClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fefce8';
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 8;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = i % 3 === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.moveTo(64 + Math.cos(a) * 40, 64 + Math.sin(a) * 40);
      ctx.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50);
      ctx.stroke();
    }

    // Aiguilles (10h10)
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(42, 46);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(90, 42);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Panneau métallique bleu & blanc d'arrêt de bus ("ARRET : ...").
 * Découpe automatiquement les longs noms sur 2 lignes pour une lisibilité parfaite.
 */
export function createBusStopSignTexture(stationName: string, badgeHex = '#F4C414'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 148;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f4c9c';
    ctx.fillRect(0, 0, 320, 148);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(5, 5, 310, 138);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, 14, 292, 40);

    ctx.fillStyle = '#0f3d7a';
    ctx.font = '900 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ARRET 194', 160, 35);

    ctx.fillStyle = badgeHex;
    ctx.font = '800 18px sans-serif';

    const label = `ARRET : ${stationName}`;
    const maxW = 282;
    if (ctx.measureText(label).width <= maxW) {
      ctx.fillText(label, 160, 96);
    } else {
      const words = stationName.split(/\s+/);
      let line1 = '';
      let line2 = '';
      for (const w of words) {
        const cand = line1 ? `${line1} ${w}` : w;
        if (ctx.measureText(cand).width <= maxW && !line2) {
          line1 = cand;
        } else {
          line2 = line2 ? `${line2} ${w}` : w;
        }
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 17px sans-serif';
      ctx.fillText(line1, 160, 82);
      ctx.fillStyle = badgeHex;
      ctx.font = '700 15px sans-serif';
      ctx.fillText(line2.length > 34 ? `${line2.slice(0, 31)}...` : line2, 160, 112);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Girouette supérieure lumineuse du Mercedes-Benz Sprinter ("194 · TERMINUS").
 */
export function createGirouetteTexture(
  lineNum: string,
  terminus: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, 256, 64);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 74, 64);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lineNum, 37, 34);

    ctx.fillStyle = '#F4C414';
    ctx.font = '800 20px sans-serif';
    ctx.fillText(terminus, 164, 34, 166);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Pancarte lumineuse intérieure sur le pare-brise avant ("194" + terminus).
 */
export function createWindshieldPlacardTexture(
  lineNum: string,
  terminus: string,
  colorHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fefce8';
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 88);

    ctx.fillStyle = colorHex;
    ctx.font = '900 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lineNum, 128, 38);

    ctx.fillStyle = '#111827';
    ctx.font = '800 18px sans-serif';
    ctx.fillText(terminus, 128, 74, 224);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Feuille blanche "194" collée sur la vitre latérale du Sprinter (référence photo).
 */
export function createSideWindowSheetTexture(lineNum = '194'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 96, 128);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 92, 124);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lineNum, 48, 56);
    ctx.fillStyle = '#475569';
    ctx.font = '700 14px sans-serif';
    ctx.fillText('TANA', 48, 94);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Enseigne 3D lumineuse pour les zones industrielles et d'affaires
 * d'Ankorondrano & Ivandry.
 */
export function createCorporateSignTexture(
  brand: string,
  bgHex: string,
  fgHex: string,
  accentHex = '#F4C414'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 108, 512, 20);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 120);

    ctx.fillStyle = fgHex;
    ctx.font = brand.length > 20 ? '900 30px sans-serif' : brand.length > 14 ? '900 38px sans-serif' : '900 46px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(brand, 256, 58, 484);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Ralentisseur peint en bandes diagonales jaunes et noires.
 */
export function createSpeedBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1e2024';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#facc15';
    for (let x = -32; x < 288; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 64);
      ctx.lineTo(x + 22, 64);
      ctx.lineTo(x + 42, 0);
      ctx.lineTo(x + 20, 0);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Affiches murales & publicités locales peintes à la main sur les murs de Tana.
 */
export function createBillboardTexture(kind: 'thb' | 'telecom' | 'nosy'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    if (kind === 'thb') {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 84, 256, 44);
      ctx.fillStyle = '#991b1b';
      ctx.font = '900 50px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THB', 128, 56);
      ctx.fillStyle = '#fff';
      ctx.font = '800 18px sans-serif';
      ctx.fillText('SOA NY FIARAHATSIKA', 128, 112);
    } else if (kind === 'telecom') {
      ctx.fillStyle = '#009944';
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(0, 0, 256, 16);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 32px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TELMA / YAS', 128, 62);
      ctx.fillStyle = '#fef08a';
      ctx.font = '700 20px sans-serif';
      ctx.fillText('4G+ MADAGASCAR', 128, 98);
    } else {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(10, 10, 236, 108);
      ctx.fillStyle = '#0369a1';
      ctx.font = '900 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SAVON NOSY', 128, 60);
      ctx.fillStyle = '#b45309';
      ctx.font = '700 18px sans-serif';
      ctx.fillText('SAVONNERIE TROP.', 128, 94);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Texture procédurale réaliste de la falaise granitique du Rova d'Antananarivo :
 * roche gneiss gris-beige/ocre striée de coulées verticales sombres et touffes de végétation.
 */
export function createRovaCliffTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Base granit gris-beige/ocre contrasté
    const baseGrad = ctx.createLinearGradient(0, 0, 0, 512);
    baseGrad.addColorStop(0, '#5a5045');
    baseGrad.addColorStop(0.28, '#8a7a65');
    baseGrad.addColorStop(0.62, '#53493f');
    baseGrad.addColorStop(1, '#26231e');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Bandes de granite clair/ocre exposées au soleil
    const rockBands = [
      { x: 30, w: 88, y: 50, h: 420, c: 'rgba(208, 186, 154, 0.42)' },
      { x: 185, w: 108, y: 90, h: 400, c: 'rgba(196, 174, 142, 0.40)' },
      { x: 355, w: 100, y: 60, h: 420, c: 'rgba(186, 166, 136, 0.36)' },
    ];
    rockBands.forEach((b) => {
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.moveTo(b.x + 12, b.y);
      ctx.lineTo(b.x + b.w - 8, b.y + 18);
      ctx.lineTo(b.x + b.w + 18, b.y + b.h);
      ctx.lineTo(b.x - 16, b.y + b.h);
      ctx.closePath();
      ctx.fill();
    });

    // Coulées verticales très nettes et sombres caractéristiques du rocher d'Analamanga
    for (let i = 0; i < 84; i++) {
      const sx = (i * 29) % 512;
      const sway = ((i % 7) - 3) * 7;
      const width = 3.5 + (i % 8) * 1.6;
      const startY = (i * 19) % 70;
      const alpha = 0.36 + (i % 5) * 0.11;
      ctx.strokeStyle = i % 3 === 0 ? `rgba(18, 20, 22, ${alpha})` : `rgba(42, 38, 32, ${alpha * 0.9})`;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(sx, startY);
      ctx.bezierCurveTo(sx + sway, 190, sx - sway * 0.7, 340, sx + sway * 1.2, 512);
      ctx.stroke();
    }

    // Fissures diagonales & arêtes rocheuses lumineuses
    for (let i = 0; i < 32; i++) {
      const x1 = (i * 59) % 480;
      const y1 = 30 + ((i * 53) % 380);
      const len = 32 + (i % 5) * 16;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(226, 210, 184, 0.36)' : 'rgba(16, 14, 12, 0.45)';
      ctx.lineWidth = 2.5 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + len, y1 + 14 + (i % 4) * 6);
      ctx.stroke();
    }

    // Touffes de mousse / végétation vert profond sur le haut et les replats
    for (let i = 0; i < 54; i++) {
      const mx = (i * 47 + 15) % 512;
      const my = i < 30 ? 4 + (i % 10) * 6 : 110 + ((i * 89) % 350);
      const r = 11 + (i % 6) * 4.5;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(28, 62, 22, 0.80)' : 'rgba(54, 88, 26, 0.68)';
      ctx.beginPath();
      ctx.ellipse(mx, my, r * 1.35, r * 0.74, ((i % 5) - 2) * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grain minéral fin
    for (let i = 0; i < 1000; i++) {
      const gx = (i * 97 + 13) % 512;
      const gy = (i * 193 + 7) % 512;
      const s = (i % 3) + 1;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 245, 230, 0.10)' : 'rgba(15, 14, 12, 0.15)';
      ctx.fillRect(gx, gy, s, s);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

/**
 * Enseigne monumentale blanche sur la falaise en bas du Rova : "ANTANANARIVO"
 * (façon lettres de colline sur fond transparent avec jambes d'appui métalliques).
 */
export function createAntananarivoSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 1024, 192);

    const text = 'ANTANANARIVO';
    const font = '900 112px "Arial Narrow", "Impact", "Oswald", sans-serif';
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Ombre portée très nette pour détacher sur la roche sombre
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 6;

    // Étais / supports métalliques sous la rangée de lettres
    ctx.fillStyle = '#334155';
    for (let i = 0; i < 12; i++) {
      const lx = 78 + i * 79;
      ctx.fillRect(lx - 3, 128, 6, 42);
    }

    // Tranche sombre 3D légère alignée exactement sur les lettres blanches
    ctx.translate(512, 94);
    ctx.scale(0.92, 1.06);
    ctx.fillStyle = '#64748b';
    ctx.fillText(text, 3, 5);

    // Lettres blanches éclatantes légèrement rétrécies horizontalement (style photo)
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.62)';
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Grille de fenêtres de bureaux (Tana Water Front & immeubles d'entreprises d'Ankorondrano).
 */
export function createOfficeWindowTexture(baseHex = '#1e4e79', mullionHex = '#64748b'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 128);
    const rows = 4;
    const cols = 10;
    const rh = 128 / rows;
    const cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const s = Math.sin(r * 2.1 + c * 3.3);
        ctx.fillStyle = s > 0.35 ? 'rgba(224, 242, 254, 0.35)' : s < -0.35 ? 'rgba(15, 23, 42, 0.42)' : 'rgba(148, 163, 184, 0.14)';
        ctx.fillRect(c * cw + 2, r * rh + 3, cw - 4, rh - 6);
      }
      ctx.fillStyle = mullionHex;
      ctx.fillRect(0, r * rh, 256, 3);
    }
    ctx.fillStyle = mullionHex;
    for (let c = 0; c <= cols; c++) {
      ctx.fillRect(c * cw - 1, 0, 2, 128);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Masque émissif des fenêtres de bureaux allumées la nuit / le soir.
 */
export function createOfficeWindowEmissiveTexture(
  seedOffset = 0,
  warmHex = '#fde68a',
  coolHex = '#bae6fd'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 256, 128);
    const rows = 4;
    const cols = 10;
    const rh = 128 / rows;
    const cw = 256 / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const val = Math.abs(Math.sin((r + seedOffset) * 14.3 + (c + seedOffset) * 29.7));
        if (val < 0.28) continue;
        ctx.fillStyle = val > 0.62 ? warmHex : coolHex;
        ctx.fillRect(c * cw + 2.5, r * rh + 4, cw - 5, rh - 8);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Enseigne officielle de l'Orange Digital Center (ODC) à la Gare de Soarano.
 */
export function createOdcOrangeSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0b0d12';
    ctx.fillRect(0, 0, 512, 128);

    // Carré emblématique Orange
    ctx.fillStyle = '#FF7900';
    ctx.fillRect(20, 20, 88, 88);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('orange', 27, 96);

    ctx.fillStyle = '#FF7900';
    ctx.font = '900 40px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ODC SOARANO', 128, 60);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 22px sans-serif';
    ctx.fillText('ORANGE DIGITAL CENTER', 128, 96);

    ctx.fillStyle = '#FF7900';
    ctx.fillRect(0, 118, 512, 10);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Façade Art Déco blanche et baies cintrées de l'Hôtel de Ville (Lapan'ny Tanàna)
 * sur le Kianja de l'Indépendance d'Analakely.
 */
export function createAnalakelyFacadeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Pierre blanche / crème Art Déco
    ctx.fillStyle = '#f5f2ec';
    ctx.fillRect(0, 0, 512, 256);

    // Lignes horizontales et corniches géométriques
    ctx.fillStyle = '#dfd9cd';
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillRect(0, 92, 512, 10);
    ctx.fillRect(0, 174, 512, 10);
    ctx.fillRect(0, 240, 512, 16);

    const cols = 8;
    const cw = 512 / cols;
    const rows = [
      { y: 26, h: 60 },
      { y: 110, h: 58 },
      { y: 186, h: 54 },
    ];
    rows.forEach((row, rIdx) => {
      for (let c = 0; c < cols; c++) {
        const cx = c * cw + cw * 0.5;
        const ww = cw * 0.52;
        // Pilastres Art Déco verticaux
        ctx.fillStyle = '#e7e1d5';
        ctx.fillRect(c * cw + 3, row.y - 6, 8, row.h + 10);

        // Fenêtre cintrée / porte-fenêtre vitrée
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(cx, row.y + ww * 0.4, ww * 0.5, Math.PI, 0, false);
        ctx.lineTo(cx + ww * 0.5, row.y + row.h);
        ctx.lineTo(cx - ww * 0.5, row.y + row.h);
        ctx.closePath();
        ctx.fill();

        // Motifs fer forgé blancs/noirs
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2;
        ctx.stroke();
        if (rIdx === 1) {
          ctx.fillStyle = '#111827';
          ctx.fillRect(cx - ww * 0.56, row.y + row.h - 14, ww * 1.12, 14);
        }
      }
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Masque émissif doré pour l'Hôtel de Ville (Lapan'ny Tanàna) et les arcades d'Analakely.
 */
export function createAnalakelyEmissiveTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f0b08';
    ctx.fillRect(0, 0, 512, 256);

    const cols = 8;
    const cw = 512 / cols;
    const rows = [
      { y: 26, h: 60 },
      { y: 110, h: 58 },
      { y: 186, h: 54 },
    ];
    rows.forEach((row) => {
      for (let c = 0; c < cols; c++) {
        const cx = c * cw + cw * 0.5;
        const ww = cw * 0.52;
        const g = ctx.createRadialGradient(cx, row.y + row.h * 0.5, 4, cx, row.y + row.h * 0.5, ww * 1.2);
        g.addColorStop(0, '#fef08a');
        g.addColorStop(0.65, '#f59e0b');
        g.addColorStop(1, '#78350f');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, row.y + ww * 0.4, ww * 0.5, Math.PI, 0, false);
        ctx.lineTo(cx + ww * 0.5, row.y + row.h);
        ctx.lineTo(cx - ww * 0.5, row.y + row.h);
        ctx.closePath();
        ctx.fill();
      }
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Pancarte monumentale lumineuse "KIANJA INDEPENDANCE · ANALAKELY" aux couleurs malgaches.
 */
export function createKianjaSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 128);

    // Liseré tricolore malgache pur (Blanc / Rouge / Vert)
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 170, 12);
    ctx.fillStyle = '#fc3d32';
    ctx.fillRect(170, 0, 172, 12);
    ctx.fillStyle = '#007e3a';
    ctx.fillRect(342, 0, 170, 12);

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 116, 170, 12);
    ctx.fillStyle = '#fc3d32';
    ctx.fillRect(170, 116, 172, 12);
    ctx.fillStyle = '#007e3a';
    ctx.fillRect(342, 116, 170, 12);

    ctx.fillStyle = '#fef08a';
    ctx.font = '900 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("KIANJA DE L'INDÉPENDANCE", 256, 56, 480);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 26px sans-serif';
    ctx.fillText("ANALAKELY · LAPAN'NY TANÀNA", 256, 94, 480);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Bandeau de ciel coucher de soleil rose/ambre/mauve derrière le Rova (réf. photo).
 */
export function createSunsetBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, 'rgba(67, 56, 120, 0)');
    grad.addColorStop(0.28, 'rgba(190, 92, 138, 0.55)');
    grad.addColorStop(0.62, 'rgba(251, 146, 60, 0.85)');
    grad.addColorStop(0.86, 'rgba(254, 215, 130, 0.92)');
    grad.addColorStop(1, 'rgba(244, 162, 97, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Nuages étirés rosés/dorés
    for (let i = 0; i < 14; i++) {
      const cx = (i * 47 + 20) % 512;
      const cy = 62 + (i % 5) * 28;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 224, 190, 0.25)' : 'rgba(232, 121, 165, 0.24)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 48 + (i % 3) * 26, 10 + (i % 2) * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Bandeau pare-brise lisible avec texte malgache personnalisable au Garage.
 */
export function createWindshieldStickerTexture(
  label: string,
  bgCss: string,
  textCss: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgCss;
    ctx.fillRect(0, 0, 512, 96);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, 0, 512, 10);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, 86, 512, 10);

    // Liseré tricolore discret aux extrémités
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 12, 96);
    ctx.fillStyle = '#fc3d32';
    ctx.fillRect(12, 0, 12, 96);
    ctx.fillStyle = '#007e3a';
    ctx.fillRect(24, 0, 12, 96);

    ctx.fillStyle = '#007e3a';
    ctx.fillRect(476, 0, 12, 96);
    ctx.fillStyle = '#fc3d32';
    ctx.fillRect(488, 0, 12, 96);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(500, 0, 12, 96);

    ctx.fillStyle = textCss;
    ctx.font = '900 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label.toUpperCase(), 256, 50, 420);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Damier noir/blanc réaliste pour la ligne de départ / d'arrivée.
 */
export function createCheckeredLineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cols = 16;
    const rows = 2;
    const cw = 512 / cols;
    const ch = 64 / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f8fafc' : '#0f172a';
        ctx.fillRect(c * cw, r * ch, cw, ch);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Texture lisible pour les caisses bonus flottantes (Nitro, Missile, Onde, Bélier, Fumée).
 */
export function createPowerupCrateTexture(
  shortLabel: string,
  accentCss: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = accentCss;
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 114, 114);

    ctx.fillStyle = accentCss;
    ctx.globalAlpha = 0.22;
    ctx.fillRect(14, 14, 100, 100);
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shortLabel.slice(0, 4).toUpperCase(), 64, 66, 94);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
