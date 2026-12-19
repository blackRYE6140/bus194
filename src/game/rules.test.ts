import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStandings,
  clampComboMultiplier,
  computeFloatingLabelProjection,
  computeLap,
  findLastActiveRacer,
  formatArrivalTitle,
  formatDistanceGap,
  formatRank,
  formatTime,
  getCityLightingProfile,
  getCountdownStep,
  getNextCameraView,
  getNextRouteKey,
  getNextWeatherKey,
  getRouteProgress,
  mapPhaseToBodyState,
  resolveArrivalQuartier,
  resolveNameplateCollisions,
  resolvePauseTransition,
  sortRacers,
} from './rules';
import { BUS_PROFILES, COUNTDOWN_STEP_SEC, COUNTDOWN_TOTAL_SEC, ROUTES_194, TRACK_LENGTH } from './config';
import {
  applyUpgradesToProfile,
  buyOrSelectHorn,
  buyUpgrade,
  computeEffectiveBusStats,
  computeRaceAriaryReward,
  createDefaultSave,
  evaluateNewAchievements,
  getModeRecordKey,
  toggleOrBuyRoofRack,
} from './storage';
import {
  GLOBAL_VOICE_COOLDOWN_MS,
  MALAGASY_VOICES,
  MUSIC_TRACK_FILES,
  canTriggerVoice,
  createVoiceGateState,
  getAllVoiceFileEntries,
  getVoiceClipFileName,
  getVoiceClipUrl,
  pickVoiceLine,
  pickVoiceLineWithIndex,
  recordVoiceTrigger,
} from './voices';
import { BRIDGE_HALF_WIDTH, computeRelativeRoadOffset, sampleTrack } from './track';
import { REAL_LANDMARKS, compareRouteQuartiers, getLandmarksForRoute } from './routeData';
import {
  computeResponsiveCameraFraming,
  detectTouchLayout,
  resolveTouchSteerDirection,
  shouldAutoAccelerate,
} from './mobile';

test('formatTime formats minutes, seconds, and tenths cleanly', () => {
  assert.equal(formatTime(0), '00:00.0');
  assert.equal(formatTime(7.34), '00:07.3');
  assert.equal(formatTime(125.9), '02:05.9');
  assert.equal(formatTime(-5), '00:00.0');
});

test('formatRank produces French ordinal suffixes', () => {
  assert.equal(formatRank(0), '1er');
  assert.equal(formatRank(1), '2e');
  assert.equal(formatRank(5), '6e');
});

test('computeLap clamps between 1 and total laps', () => {
  assert.equal(computeLap(0), 1);
  assert.equal(computeLap(839), 1);
  assert.equal(computeLap(840), 2);
  assert.equal(computeLap(1750), 3);
  assert.equal(computeLap(9999), 3);
});

test('sortRacers ranks active racers ahead of eliminated ones by distance', () => {
  const sorted = sortRacers([
    { id: 'a', name: 'Sprinter 192', isPlayer: false, eliminated: true, distance: 900 },
    { id: 'b', name: 'Player', isPlayer: true, eliminated: false, distance: 450 },
    { id: 'c', name: 'Mazda 135', isPlayer: false, eliminated: false, distance: 600 },
  ]);
  assert.deepEqual(
    sorted.map((r) => r.id),
    ['c', 'b', 'a']
  );
});

test('buildStandings flags eliminated rivals and player time', () => {
  const standings = buildStandings(
    [
      { id: 'p', name: 'Sprinter 119', isPlayer: true, eliminated: false, distance: 500 },
      { id: 'r1', name: 'Mazda 135', isPlayer: false, eliminated: true, distance: 420 },
    ],
    500,
    42.5
  );
  assert.equal(standings[0].rankLabel, '1er');
  assert.equal(standings[0].statusText, '00:42.5');
  assert.equal(standings[1].statusText, 'Éliminé (K.O.)');
});

test('getCountdownStep progresses smoothly 3 -> 2 -> 1 -> GO', () => {
  assert.equal(getCountdownStep(0).step, '3');
  assert.equal(getCountdownStep(0).shouldStartRace, false);

  assert.equal(getCountdownStep(COUNTDOWN_STEP_SEC * 1.05).step, '2');
  assert.equal(getCountdownStep(COUNTDOWN_STEP_SEC * 2.1).step, '1');

  const go = getCountdownStep(COUNTDOWN_TOTAL_SEC + 0.01);
  assert.equal(go.step, 'GO');
  assert.equal(go.shouldStartRace, true);
});

test('computeFloatingLabelProjection guards behind-camera and eliminated buses', () => {
  const hiddenBehind = computeFloatingLabelProjection({
    ndcX: 0,
    ndcY: 0,
    ndcZ: 1.5,
    viewportWidth: 1440,
    viewportHeight: 900,
    distanceDelta: 25,
    eliminated: false,
  });
  assert.equal(hiddenBehind.visible, false);

  const hiddenElim = computeFloatingLabelProjection({
    ndcX: 0,
    ndcY: 0,
    ndcZ: 0.4,
    viewportWidth: 1440,
    viewportHeight: 900,
    distanceDelta: 25,
    eliminated: true,
  });
  assert.equal(hiddenElim.visible, false);

  const visibleNear = computeFloatingLabelProjection({
    ndcX: 0,
    ndcY: 0.1,
    ndcZ: 0.5,
    viewportWidth: 1440,
    viewportHeight: 900,
    distanceDelta: 22,
    eliminated: false,
  });
  assert.equal(visibleNear.visible, true);
  assert.equal(Math.round(visibleNear.screenX), 720);
  assert.equal(visibleNear.distanceMeters, 22);
  assert.ok(visibleNear.scale > 0.85);
});

test('resolvePauseTransition preserves COUNTDOWN and RACING resume phase', () => {
  const p1 = resolvePauseTransition('COUNTDOWN', 'RACING');
  assert.equal(p1.nextPhase, 'PAUSED');
  assert.equal(p1.nextResumePhase, 'COUNTDOWN');

  const r1 = resolvePauseTransition('PAUSED', p1.nextResumePhase);
  assert.equal(r1.nextPhase, 'COUNTDOWN');

  const p2 = resolvePauseTransition('RACING', 'RACING');
  assert.equal(p2.nextPhase, 'PAUSED');
  assert.equal(p2.nextResumePhase, 'RACING');

  const ignored = resolvePauseTransition('MENU', 'RACING');
  assert.equal(ignored.changed, false);
  assert.equal(ignored.nextPhase, 'MENU');
});

test('mapPhaseToBodyState and formatDistanceGap return expected values', () => {
  assert.equal(mapPhaseToBodyState('MENU'), 'title');
  assert.equal(mapPhaseToBodyState('COUNTDOWN'), 'playing');
  assert.equal(mapPhaseToBodyState('RACING'), 'playing');
  assert.equal(mapPhaseToBodyState('PAUSED'), 'paused');
  assert.equal(mapPhaseToBodyState('FINISHED'), 'gameover');
  assert.equal(formatDistanceGap(35), '+35 m');
  assert.equal(formatDistanceGap(-8), '-8 m');
});

test('resolveNameplateCollisions separates overlapping labels vertically', () => {
  const boxes = [
    { id: 'near', x: 500, y: 400, width: 150, height: 34, visible: true },
    { id: 'far', x: 515, y: 392, width: 150, height: 34, visible: true },
    { id: 'side', x: 900, y: 400, width: 150, height: 34, visible: true },
  ];
  resolveNameplateCollisions(boxes);
  const near = boxes.find((b) => b.id === 'near')!;
  const far = boxes.find((b) => b.id === 'far')!;
  const side = boxes.find((b) => b.id === 'side')!;

  assert.equal(near.y, 400);
  assert.ok(far.y <= near.y - 34, `expected far (${far.y}) above near (${near.y})`);
  assert.equal(side.y, 400);
});

test('getNextRouteKey cycles bleu -> rouge -> vert -> bleu', () => {
  assert.equal(getNextRouteKey('bleu'), 'rouge');
  assert.equal(getNextRouteKey('rouge'), 'vert');
  assert.equal(getNextRouteKey('vert'), 'bleu');
});

test('getRouteProgress tracks exact official stops across all 3 Bus 194 routes', () => {
  assert.equal(ROUTES_194.bleu.stops.length, 13);
  assert.equal(ROUTES_194.rouge.stops.length, 12);
  assert.equal(ROUTES_194.vert.stops.length, 12);

  const startBleu = getRouteProgress(0, ROUTES_194.bleu.stops, ROUTES_194.bleu.quartiers);
  assert.equal(startBleu.currentStop, 'Terminus Andranomena');
  assert.equal(startBleu.nextStop, 'Ambodimita (Tetezana / Antanimalalaka)');
  assert.equal(startBleu.quartier, 'Andranomena');

  const midRouge = getRouteProgress(TRACK_LENGTH * 0.52, ROUTES_194.rouge.stops, ROUTES_194.rouge.quartiers);
  assert.equal(midRouge.currentStop, 'Ankorondrano (Tour Redland / Savonnerie / Yas / Orange)');
  assert.equal(midRouge.quartier, 'Ankorondrano');

  const endVert = getRouteProgress(TRACK_LENGTH - 1, ROUTES_194.vert.stops, ROUTES_194.vert.quartiers);
  assert.equal(endVert.currentStop, 'Terminus 194 — Antanimora');
  assert.equal(endVert.nextStop, 'Terminus 194 — Andranomena');
});

test('MALAGASY_VOICES includes every requested phrase for its game state', () => {
  assert.ok(MALAGASY_VOICES.start.lines.includes('Lasa tsika zalah !'));
  assert.ok(MALAGASY_VOICES.traffic_jam.lines.includes('Trop be le embouteillage !'));
  assert.ok(MALAGASY_VOICES.enemy_fire.lines.includes('Marary litia !'));
  assert.ok(MALAGASY_VOICES.enemy_hit.lines.includes('Marary litia !'));
  assert.ok(MALAGASY_VOICES.player_fire.lines.includes('Mikisaha fa zaho maika !'));
  assert.ok(MALAGASY_VOICES.shockwave.lines.includes('Mikisaha fa zaho maika !'));

  assert.equal(pickVoiceLine('start', 0), 'Lasa tsika zalah !');
  assert.equal(pickVoiceLine('traffic_jam', 0), 'Trop be le embouteillage !');
  assert.equal(pickVoiceLine('player_fire', 0.99), 'Miala eo fa tifiriko !');
});

test('canTriggerVoice enforces per-event cooldowns and lets high-priority shouts interrupt minor ones', () => {
  const gate = createVoiceGateState();
  assert.equal(canTriggerVoice(gate, 'horn', 0), true);
  recordVoiceTrigger(gate, 'horn', 0);

  // Minor event blocked inside global cooldown
  assert.equal(canTriggerVoice(gate, 'bonus', 400), false);
  // Same event blocked inside its own cooldown
  assert.equal(canTriggerVoice(gate, 'horn', 2000), false);
  // High-priority event can interrupt minor horn line
  assert.equal(canTriggerVoice(gate, 'ko', 400), true);

  recordVoiceTrigger(gate, 'ko', 400);
  // Even another priority-3 line won't spam immediately after a priority-3 line
  assert.equal(canTriggerVoice(gate, 'start', 600), false);
  // Allowed once global cooldown elapses
  assert.equal(canTriggerVoice(gate, 'bonus', 400 + GLOBAL_VOICE_COOLDOWN_MS + 10), true);
});

test('getNextWeatherKey cycles day -> sunset -> rain -> night -> day', () => {
  assert.equal(getNextWeatherKey('day'), 'sunset');
  assert.equal(getNextWeatherKey('sunset'), 'rain');
  assert.equal(getNextWeatherKey('rain'), 'night');
  assert.equal(getNextWeatherKey('night'), 'day');
});

test('Garage upgrades, cosmetics, and Ariary reward economy behave accurately', () => {
  let save = createDefaultSave();
  assert.equal(save.ariary, 1500);

  // Buying engine level 1 costs 1200 Ar
  const up1 = buyUpgrade(save, 'engine');
  assert.equal(up1.ok, true);
  save = up1.save;
  assert.equal(save.upgrades.engine, 1);
  assert.equal(save.ariary, 300);

  // Cannot afford roof rack (1800 Ar) yet
  assert.equal(toggleOrBuyRoofRack(save).ok, false);

  // Earn race reward
  const reward = computeRaceAriaryReward({
    survived: true,
    rankIndexZeroBased: 0,
    koCount: 2,
    passengersBoarded: 6,
    raceAriaryCollected: 900,
  });
  assert.equal(reward, 2500 + 900 + 600 + 900);
  save = { ...save, ariary: save.ariary + reward };

  // Unlock horn & roof rack
  const horn = buyOrSelectHorn(save, 'air');
  assert.equal(horn.ok, true);
  save = horn.save;
  assert.equal(save.activeHorn, 'air');

  const rack = toggleOrBuyRoofRack(save);
  assert.equal(rack.ok, true);
  save = rack.save;
  assert.equal(save.roofRackEnabled, true);

  // Toggle existing roof rack off without paying again
  const rackOff = toggleOrBuyRoofRack(save);
  assert.equal(rackOff.ok, true);
  assert.equal(rackOff.save.roofRackEnabled, false);
  assert.equal(rackOff.save.ariary, save.ariary);

  const upgraded = applyUpgradesToProfile(BUS_PROFILES.sprinter, save.upgrades);
  assert.ok(upgraded.maxSpeed > BUS_PROFILES.sprinter.maxSpeed);
});

test('New Malagasy voice lines exist for passengers, potholes, drift boost, and weather', () => {
  assert.ok(MALAGASY_VOICES.passenger.lines.length > 0);
  assert.ok(MALAGASY_VOICES.pothole.lines.length > 0);
  assert.ok(MALAGASY_VOICES.drift_boost.lines.length > 0);
  assert.ok(MALAGASY_VOICES.weather_rain.lines.length > 0);
  assert.ok(MALAGASY_VOICES.weather_night.lines.length > 0);
  assert.ok(MALAGASY_VOICES.weather_sunset.lines.length > 0);
  assert.ok(MALAGASY_VOICES.near_miss.lines.length > 0);
  assert.ok(MALAGASY_VOICES.elimination_cut.lines.length > 0);
  assert.ok(MALAGASY_VOICES.express_bonus.lines.length > 0);
});

test('getNextCameraView cycles chase -> close -> hood -> chase', () => {
  assert.equal(getNextCameraView('chase'), 'close');
  assert.equal(getNextCameraView('close'), 'hood');
  assert.equal(getNextCameraView('hood'), 'chase');
});

test('clampComboMultiplier and findLastActiveRacer behave deterministically', () => {
  assert.equal(clampComboMultiplier(0), 1);
  assert.equal(clampComboMultiplier(3.8), 3);
  assert.equal(clampComboMultiplier(9), 6);

  const last = findLastActiveRacer([
    { id: 'a', name: 'A', isPlayer: false, eliminated: true, distance: 10 },
    { id: 'b', name: 'B', isPlayer: false, eliminated: false, distance: 250 },
    { id: 'c', name: 'C', isPlayer: true, eliminated: false, distance: 190 },
  ]);
  assert.equal(last?.id, 'c');

  const sole = findLastActiveRacer([
    { id: 'a', name: 'A', isPlayer: true, eliminated: false, distance: 500 },
    { id: 'b', name: 'B', isPlayer: false, eliminated: true, distance: 400 },
  ]);
  assert.equal(sole, null);
});

test('evaluateNewAchievements unlocks eligible trophies and sums bonus Ariary', () => {
  const save = {
    ...createDefaultSave(),
    totalRaces: 1,
    totalWins: 1,
    totalKo: 3,
    totalPassengers: 22,
    bestCombo: 4,
    ariary: 9000,
  };
  const res = evaluateNewAchievements(save, {
    survived: true,
    rankLabel: '1er',
    weatherKey: 'rain',
    maxComboInRace: 4,
  });
  assert.deepEqual(res.newlyUnlocked.sort(), [
    'ariary_10k',
    'combo_4',
    'first_race',
    'first_win',
    'full_service',
    'ko_hunter',
    'rain_survivor',
  ]);
  assert.ok(res.bonusAriary > 5000);
});

test('sampleTrack models route-specific geography, shared Tetezana bridge, and Route Digue river flag', () => {
  // Pont court commun Tetezana / Ambodimita sur toutes les branches
  (['bleu', 'rouge', 'vert'] as const).forEach((rk) => {
    const bridge = sampleTrack(116, TRACK_LENGTH, rk);
    assert.equal(bridge.isBridge, true);
    assert.equal(bridge.halfWidth, BRIDGE_HALF_WIDTH);
    assert.equal(bridge.zoneName, 'Pont de Tetezana (Ambodimita)');
  });

  // Seule la branche 194 Vert longe la rivière Ikopa (Route Digue)
  const digueVert = sampleTrack(240, TRACK_LENGTH, 'vert');
  assert.equal(digueVert.hasSideRiver, true);
  assert.equal(digueVert.zoneName, 'Route Digue (Ikopa)');
  assert.equal(sampleTrack(240, TRACK_LENGTH, 'bleu').hasSideRiver, false);
  assert.equal(sampleTrack(240, TRACK_LENGTH, 'rouge').hasSideRiver, false);

  // Ankorondrano sur 194 Rouge
  const ankor = sampleTrack(500, TRACK_LENGTH, 'rouge');
  assert.equal(ankor.zoneName, 'Ankorondrano');

  // Côte d'Ambanidia sur 194 Vert
  const ambanidia = sampleTrack(720, TRACK_LENGTH, 'vert');
  assert.equal(ambanidia.zoneName, "Côte d'Ambanidia");
  assert.ok(ambanidia.slope > 0, 'Ambanidia should climb');

  const offset = computeRelativeRoadOffset(675, 755, 'vert');
  assert.ok(offset.y > 0, 'Road offset Y should climb Ambanidia');
});

test('Malagasy voice lines include pedestrians, roadworks, speed bumps, and Ikopa bridge', () => {
  assert.ok(MALAGASY_VOICES.pedestrian.lines.length > 0);
  assert.ok(MALAGASY_VOICES.pedestrian_cleared.lines.length > 0);
  assert.ok(MALAGASY_VOICES.roadwork.lines.length > 0);
  assert.ok(MALAGASY_VOICES.speed_bump.lines.length > 0);
  assert.ok(MALAGASY_VOICES.bridge.lines.length > 0);
});

test('resolveArrivalQuartier and formatArrivalTitle return real arriving quartier instead of static ROVA', () => {
  const bleuFinish = resolveArrivalQuartier({
    survived: true,
    modeKey: 'course',
    distance: TRACK_LENGTH * 3,
    stops: ROUTES_194.bleu.stops,
    quartiers: ROUTES_194.bleu.quartiers,
  });
  assert.equal(bleuFinish.quartier, 'Mausolée');
  assert.equal(formatArrivalTitle(true, '1er', bleuFinish.quartier), 'Victoire à Mausolée !');

  const rougeFinish = resolveArrivalQuartier({
    survived: true,
    modeKey: 'course',
    distance: TRACK_LENGTH * 3,
    stops: ROUTES_194.rouge.stops,
    quartiers: ROUTES_194.rouge.quartiers,
  });
  assert.equal(rougeFinish.quartier, 'Mausolée');
  assert.equal(formatArrivalTitle(true, '3e', rougeFinish.quartier), 'Arrivée à Mausolée !');

  const vertFinish = resolveArrivalQuartier({
    survived: true,
    modeKey: 'course',
    distance: TRACK_LENGTH * 3,
    stops: ROUTES_194.vert.stops,
    quartiers: ROUTES_194.vert.quartiers,
  });
  assert.equal(vertFinish.quartier, 'Antanimora');
  assert.equal(formatArrivalTitle(true, '1er', vertFinish.quartier), 'Victoire à Antanimora !');

  const expressMid = resolveArrivalQuartier({
    survived: true,
    modeKey: 'express',
    distance: TRACK_LENGTH * 0.52,
    stops: ROUTES_194.rouge.stops,
    quartiers: ROUTES_194.rouge.quartiers,
  });
  assert.equal(expressMid.quartier, 'Ankorondrano');
  assert.equal(formatArrivalTitle(false, '5e', expressMid.quartier), 'Panne à Ankorondrano !');
  assert.ok(!formatArrivalTitle(true, '1er', bleuFinish.quartier).toUpperCase().includes('ROVA'));
});

test('REAL_LANDMARKS strictly scopes Ikopa river, Lac Anosy, Gare Maki, and Tour Redland to their real Bus 194 branches', () => {
  const bleu = getLandmarksForRoute('bleu');
  const rouge = getLandmarksForRoute('rouge');
  const vert = getLandmarksForRoute('vert');

  // Aucune rivière Ikopa latérale ni Lac Anosy sur 194 Bleu ou 194 Rouge
  assert.equal(bleu.some((l) => l.waterKind === 'ikopa_digue' || l.waterKind === 'lac_anosy'), false);
  assert.equal(rouge.some((l) => l.waterKind === 'ikopa_digue' || l.waterKind === 'lac_anosy'), false);

  // Ikopa (Route Digue), Gare Maki (Andohatapenaka) et Lac Anosy UNIQUEMENT sur 194 Vert
  assert.equal(vert.some((l) => l.id === 'ikopa_route_digue'), true);
  assert.equal(vert.some((l) => l.id === 'gare_maki' && l.quartier === 'Andohatapenaka'), true);
  assert.equal(vert.some((l) => l.id === 'lac_anosy'), true);

  // Tour Redland et Tana Water Front UNIQUEMENT sur 194 Rouge (Ankorondrano / Ambodivona)
  assert.equal(rouge.some((l) => l.id === 'tour_redland' && l.quartier === 'Ankorondrano'), true);
  assert.equal(rouge.some((l) => l.id === 'tana_water_front' && l.waterKind === 'twf_pond'), true);
  assert.equal(bleu.some((l) => l.id === 'tour_redland'), false);
  assert.equal(vert.some((l) => l.id === 'tour_redland'), false);

  // Toutes les couleurs de marque sont distinctes et renseignées
  assert.ok(REAL_LANDMARKS.every((l) => /^#[0-9A-F]{6}$/i.test(l.primaryHex)));

  // Comparaison quartiers communs vs uniques
  const cmp = compareRouteQuartiers({
    bleu: ROUTES_194.bleu.quartiers,
    rouge: ROUTES_194.rouge.quartiers,
    vert: ROUTES_194.vert.quartiers,
  });
  assert.ok(cmp.sharedStart.includes('Andranomena'));
  assert.ok(cmp.sharedStart.includes('Ambodimita'));
  assert.ok(cmp.uniqueQuartiers.bleu.includes('Analamahitsy'));
  assert.ok(cmp.uniqueQuartiers.rouge.includes('Ankorondrano'));
  assert.ok(cmp.uniqueQuartiers.vert.includes('Route Digue'));
});

test('getCityLightingProfile illuminates Rova, Tour Orange, businesses, Kianja, Soarano/ODC, and Lac Anosy at night and sunset', () => {
  const day = getCityLightingProfile('day');
  assert.equal(day.cityWindows, 0);
  assert.equal(day.rovaGlow, 0);
  assert.equal(day.kianjaLights, 0);
  assert.equal(day.nightFixturesVisible, false);
  assert.equal(day.starsVisible, false);
  assert.equal(day.sunsetHorizonOpacity, 0);

  const sunset = getCityLightingProfile('sunset');
  assert.ok(sunset.rovaGlow > 0.7);
  assert.ok(sunset.towerGlow > 0.6);
  assert.ok(sunset.corporateGlow > 0.6);
  assert.ok(sunset.kianjaLights > 0.7);
  assert.ok(sunset.soaranoOdcGlow > 0.6);
  assert.ok(sunset.lacAnosyGlow > 0.6);
  assert.equal(sunset.nightFixturesVisible, true);
  assert.equal(sunset.starsVisible, false);
  assert.ok(sunset.sunsetHorizonOpacity > 0.5);

  const rain = getCityLightingProfile('rain');
  assert.ok(rain.cityWindows > 0.2 && rain.cityWindows < sunset.cityWindows);
  assert.equal(rain.nightFixturesVisible, true);
  assert.equal(rain.starsVisible, false);

  const night = getCityLightingProfile('night');
  assert.ok(night.rovaGlow > sunset.rovaGlow);
  assert.ok(night.towerGlow > sunset.towerGlow);
  assert.ok(night.corporateGlow > sunset.corporateGlow);
  assert.ok(night.cityWindows > sunset.cityWindows);
  assert.ok(night.kianjaLights > sunset.kianjaLights);
  assert.ok(night.soaranoOdcGlow > sunset.soaranoOdcGlow);
  assert.ok(night.lacAnosyGlow > sunset.lacAnosyGlow);
  assert.equal(night.nightFixturesVisible, true);
  assert.equal(night.starsVisible, true);
  assert.equal(night.sunsetHorizonOpacity, 0);
});

test('Custom voice MP3 mapping covers all 34 events (60 files, 58 unique texts) and music tracks', () => {
  assert.equal(MUSIC_TRACK_FILES.menu, 'menu_music.mp3');
  assert.equal(MUSIC_TRACK_FILES.garage, 'garage_music.mp3');
  assert.equal(getVoiceClipFileName('start', 0), 'start_1.mp3');
  assert.equal(getVoiceClipFileName('bridge', 1), 'bridge_2.mp3');
  assert.equal(getVoiceClipUrl('victory', 0), '/voices/victory_1.mp3');

  const picked = pickVoiceLineWithIndex('player_fire', 0.99);
  assert.equal(picked.index, 1);
  assert.equal(picked.fileName, 'player_fire_2.mp3');
  assert.equal(picked.url, '/voices/player_fire_2.mp3');
  assert.equal(picked.text, 'Miala eo fa tifiriko !');

  const entries = getAllVoiceFileEntries();
  assert.equal(entries.length, 60);
  assert.equal(new Set(entries.map((e) => e.fileName)).size, 60);
  assert.equal(new Set(entries.map((e) => e.text)).size, 58);
});

test('getModeRecordKey and computeEffectiveBusStats compute deterministic keys and capped upgrade stats', () => {
  assert.equal(getModeRecordKey('bleu', 'course', 'rush'), 'bleu:course:rush');
  assert.equal(getModeRecordKey('vert', 'express', 'infernal'), 'vert:express:infernal');

  const base = BUS_PROFILES.sprinter;
  const zero = computeEffectiveBusStats(base, { engine: 0, armor: 0, handling: 0, bumper: 0 });
  assert.deepEqual(zero, { ...base.stats, hasBoost: false });

  const upgraded = computeEffectiveBusStats(base, { engine: 2, armor: 3, handling: 1, bumper: 2 });
  assert.ok(upgraded.speed > base.stats.speed && upgraded.speed <= 100);
  assert.ok(upgraded.armor > base.stats.armor && upgraded.armor <= 100);
  assert.ok(upgraded.handling > base.stats.handling && upgraded.handling <= 100);
  assert.equal(upgraded.hasBoost, true);

  const maxed = computeEffectiveBusStats(
    { ...base, stats: { speed: 96, armor: 96, handling: 96 } },
    { engine: 3, armor: 3, handling: 3, bumper: 3 }
  );
  assert.deepEqual(maxed, { speed: 100, armor: 100, handling: 100, hasBoost: true });
});

test('mobile helpers compute portrait camera framing, thumb-slide steering, auto-gas, and touch layouts', () => {
  // Desktop landscape stays unchanged
  assert.deepEqual(computeResponsiveCameraFraming(62, 16 / 9, 'chase'), { fov: 62, extraZ: 0, extraY: 0 });
  // Portrait phone widens FOV and pulls chase camera back cleanly
  const portrait = computeResponsiveCameraFraming(62, 390 / 844, 'chase');
  assert.ok(portrait.fov > 78 && portrait.fov <= 88);
  assert.ok(portrait.extraZ > 3 && portrait.extraY > 1);
  // Hood camera stays anchored (no pullback)
  const hood = computeResponsiveCameraFraming(62, 390 / 844, 'hood');
  assert.equal(hood.extraZ, 0);
  assert.equal(hood.extraY, 0);

  // Thumb-slide steering deadzone & halves
  assert.equal(resolveTouchSteerDirection(0.1), -1);
  assert.equal(resolveTouchSteerDirection(0.5), 0);
  assert.equal(resolveTouchSteerDirection(0.9), 1);
  assert.equal(resolveTouchSteerDirection(Number.NaN), 0);

  // Auto-gas pauses when braking or inactive
  assert.equal(shouldAutoAccelerate(true, true, false), true);
  assert.equal(shouldAutoAccelerate(true, true, true), false);
  assert.equal(shouldAutoAccelerate(false, true, false), false);
  assert.equal(shouldAutoAccelerate(true, false, false), false);

  // Viewport layout detection
  assert.deepEqual(detectTouchLayout(390, 844, true), {
    showTouchControls: true,
    isPhone: true,
    isTablet: false,
    isShortLandscape: false,
  });
  assert.deepEqual(detectTouchLayout(844, 390, true), {
    showTouchControls: true,
    isPhone: true,
    isTablet: false,
    isShortLandscape: true,
  });
  assert.deepEqual(detectTouchLayout(768, 1024, true), {
    showTouchControls: true,
    isPhone: false,
    isTablet: true,
    isShortLandscape: false,
  });
  assert.deepEqual(detectTouchLayout(1440, 900, false), {
    showTouchControls: false,
    isPhone: false,
    isTablet: false,
    isShortLandscape: false,
  });
});

