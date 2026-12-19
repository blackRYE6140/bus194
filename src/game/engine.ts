import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TanaAudioEngine } from './audio';
import {
  BUS_PROFILES,
  COUNTDOWN_GO_BANNER_SEC,
  DIFFICULTY_SETTINGS,
  ELIMINATION_INTERVAL_SEC,
  EXPRESS_INITIAL_TIME_SEC,
  EXPRESS_PASSENGER_TIME_BONUS,
  POWERUP_TYPES,
  RIVAL_SPECS,
  ROAD_HALF_WIDTH,
  ROUTES_194,
  TOTAL_LAPS,
  TRACK_LENGTH,
  WEATHER_PRESETS,
  type BusKey,
  type BusProfile,
  type CameraViewKey,
  type CountdownStep,
  type DifficultyKey,
  type GameModeKey,
  type GamePhase,
  type HornPresetKey,
  type PowerupType,
  type RouteKey,
  type StickerPresetKey,
  type WeatherKey,
} from './config';
import {
  createBillboardWallMesh,
  createBridgeRailingPair,
  createBridgeWaterCrossingMesh,
  createBusMesh,
  createBusStopMesh,
  createCloudsGroup,
  createCompactCitizenHouseMesh,
  createGargoteMesh,
  createIkopaRiverSectionMesh,
  createJacarandaTreeMesh,
  createMalagasyHouseMesh,
  createNightNeonPair,
  createPassengerZoneMesh,
  createPedestrianMesh,
  createPotholeMesh,
  createPowerupOrbMesh,
  createRainSystemMesh,
  createRavinalaPalmMesh,
  createRepairGateMesh,
  createRoadworkMesh,
  createSaretyMesh,
  createSpeedBumpMesh,
  createStartGantryMesh,
  createTrafficCarMesh,
  createUtilityPoleMesh,
  setCityHousesEmissive,
  type BusMeshUserData,
  type BusStopUserData,
  type PedestrianMeshData,
  type StartGantryData,
} from './meshes';
import {
  createCityNightLights,
  createKianjaIndependanceMesh,
  createLacAnosyEnhancedMesh,
  createNightSkyAtmosphere,
  createRovaBackdropEnhanced,
  createSoaranoOdcComplexMesh,
  createTanaWaterFrontEnhanced,
  createTourOrangeEnhanced,
  type CityNightLights,
} from './landmarks';
import {
  createBankBuildingMesh,
  createFuelStationMesh,
  createGareMakiMesh,
  createMausoleeMonumentMesh,
  createSaniferShowroomMesh,
  createSavonnerieFactoryMesh,
  createScoreDigueMesh,
  createStarBreweryMesh,
  createTelecomTowerMesh,
} from './landmarksExtra';
import { getLandmarksForRoute } from './routeData';
import {
  BRIDGE_HALF_WIDTH,
  computeRelativeRoadOffset,
  sampleTrack,
} from './track';
import {
  buildStandings,
  clampComboMultiplier,
  computeFloatingLabelProjection,
  computeLap,
  findLastActiveRacer,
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
  type NameplateBox,
  type StandingEntry,
} from './rules';
import {
  computeResponsiveCameraFraming,
  shouldAutoAccelerate,
} from './mobile';
import {
  applyUpgradesToProfile,
  computeRaceAriaryReward,
  loadSaveData,
  type AudioSettings,
  type SaveData,
} from './storage';
import {
  createAntananarivoSignTexture,
  createAsphaltTexture,
  createBillboardTexture,
  createBusStopSignTexture,
  createCheckeredLineTexture,
  createContactShadowTexture,
  createCorporateSignTexture,
  createGirouetteTexture,
  createLateriteTexture,
  createMalagasyFlagTexture,
  createPowerupCrateTexture,
  createRovaArcadeTexture,
  createRovaCliffTexture,
  createSideWindowSheetTexture,
  createSoaranoClockTexture,
  createSpeedBumpTexture,
  createTourOrangeTexture,
  createWindshieldPlacardTexture,
  createWindshieldStickerTexture,
} from './textures';
import {
  MALAGASY_VOICES,
  canTriggerVoice,
  createVoiceGateState,
  pickVoiceLineWithIndex,
  recordVoiceTrigger,
  type MusicScene,
  type VoiceCallout,
  type VoiceEventKey,
} from './voices';

export interface HudDomRefs {
  posEl: HTMLElement | null;
  lapEl: HTMLElement | null;
  timeEl: HTMLElement | null;
  koEl: HTMLElement | null;
  speedEl: HTMLElement | null;
  hpTextEl: HTMLElement | null;
  hpBarEl: HTMLElement | null;
  shieldEl: HTMLElement | null;
  shieldBarEl: HTMLElement | null;
  nitroEl: HTMLElement | null;
  nitroBarEl: HTMLElement | null;
  driftEl: HTMLElement | null;
  missileAlertEl: HTMLElement | null;
  bonusAlertEl: HTMLElement | null;
  fxNitroEl: HTMLElement | null;
  fxSmokeEl: HTMLElement | null;
  fxHitEl: HTMLElement | null;
  quartierEl: HTMLElement | null;
  currentStopEl: HTMLElement | null;
  nextStopEl: HTMLElement | null;
  ariaryEl: HTMLElement | null;
  passengersEl: HTMLElement | null;
  driftGaugeEl: HTMLElement | null;
  slipstreamEl: HTMLElement | null;
  comboEl: HTMLElement | null;
  modeTimerLabelEl: HTMLElement | null;
  rearDangerEl: HTMLElement | null;
  zoneNameEl: HTMLElement | null;
  radarCanvas: HTMLCanvasElement | null;
  rivalLabelEls: Record<string, HTMLElement | null>;
  routeToastEl?: HTMLElement | null;
  floatPopupEl?: HTMLElement | null;
  speedArcEl?: SVGCircleElement | null;
  missileDirEl?: HTMLElement | null;
  hpWrapEl?: HTMLElement | null;
  lapBarPlayerEl?: HTMLElement | null;
  lapBarRivalEls?: Record<string, HTMLElement | null>;
  lightningEl?: HTMLElement | null;
}

export interface RaceSnapshot {
  rankLabel: string;
  lap: number;
  timeText: string;
  raceTimeSec: number;
  koCount: number;
  passengersBoarded: number;
  nearMissCount: number;
  maxCombo: number;
  ariaryEarned: number;
  routeKey: RouteKey;
  weatherKey: WeatherKey;
  modeKey: GameModeKey;
  hp: number;
  maxHp: number;
  busName: string;
  busLine: string;
  diffLabel: string;
  arrivalQuartier: string;
  arrivalStop: string;
  survived: boolean;
  standings: StandingEntry[];
}

export interface EngineCallbacks {
  onPhaseChange: (phase: GamePhase) => void;
  onCountdownChange: (step: CountdownStep, key: number) => void;
  onPowerupsChange: (slots: Array<PowerupType | null>, activeSlot: number) => void;
  onSoundChange: (enabled: boolean) => void;
  onRadioChange?: (enabled: boolean) => void;
  onWeatherChange?: (weather: WeatherKey) => void;
  onCameraViewChange?: (view: CameraViewKey) => void;
  onRouteChange: (routeKey: RouteKey) => void;
  onPauseSnapshot: (snapshot: RaceSnapshot) => void;
  onFinish: (snapshot: RaceSnapshot) => void;
  onVoiceCallout?: (callout: VoiceCallout | null) => void;
  getHudRefs: () => HudDomRefs;
}

interface PlayerEntity {
  id: string;
  name: string;
  isPlayer: true;
  profile: BusProfile;
  mesh: THREE.Group;
  x: number;
  vx: number;
  speed: number;
  distance: number;
  hp: number;
  maxHp: number;
  koCount: number;
  eliminated: boolean;
  finished: boolean;
  finishTime: number;
  turboTimer: number;
  shieldTimer: number;
  blindTimer: number;
  slots: Array<PowerupType | null>;
  activeSlot: number;
}

interface RivalEntity {
  id: string;
  name: string;
  line: string;
  stripeCss: string;
  isPlayer: false;
  profile: BusProfile;
  mesh: THREE.Group;
  x: number;
  targetX: number;
  speed: number;
  distance: number;
  hp: number;
  maxHp: number;
  eliminated: boolean;
  finished: boolean;
  finishTime: number;
  shieldTimer: number;
  turboTimer: number;
  blindTimer: number;
  heldPowerup: PowerupType['id'] | null;
  aiTimer: number;
}

interface TrafficEntity {
  mesh: THREE.Group;
  x: number;
  distance: number;
  speed: number;
  swerveVx: number;
  nearMissAwarded: boolean;
}

interface OrbEntity {
  mesh: THREE.Group;
  x: number;
  distance: number;
  type: PowerupType;
  cooldown: number;
}

interface RepairGateEntity {
  mesh: THREE.Group;
  x: number;
  distance: number;
  cooldown: number;
}

interface PotholeEntity {
  mesh: THREE.Group;
  x: number;
  distance: number;
  cooldown: number;
}

interface PassengerZoneEntity {
  mesh: THREE.Group;
  x: number;
  distance: number;
  cooldown: number;
}

interface SpeedBumpEntity {
  mesh: THREE.Group;
  x: number;
  distance: number;
  cooldown: number;
}

interface RoadworkEntity {
  mesh: THREE.Group;
  x: number;
  distance: number;
  cooldown: number;
}

interface PedestrianEntity {
  mesh: THREE.Group;
  x: number;
  vx: number;
  distance: number;
  phase: number;
  scared: boolean;
  hitCooldown: number;
  warned: boolean;
}

interface MissileEntity {
  mesh: THREE.Object3D;
  owner: PlayerEntity | RivalEntity;
  target: PlayerEntity | RivalEntity | null;
  x: number;
  distance: number;
  speed: number;
  life: number;
}

interface SmokeCloudEntity {
  mesh: THREE.Group;
  owner: PlayerEntity | RivalEntity;
  x: number;
  distance: number;
  life: number;
  maxLife: number;
}

interface ShockwaveEntity {
  mesh: THREE.Object3D;
  distance: number;
  life: number;
  maxLife: number;
  maxScale: number;
  followWorld?: boolean;
}

interface ParticleEntity {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  gravity?: number;
  growRate?: number;
  spin?: number;
  fadeOut?: boolean;
  initialScale?: number;
}

interface FlashLightEntity {
  light: THREE.PointLight;
  life: number;
  maxLife: number;
  baseIntensity: number;
}

interface SkidMarkEntity {
  mesh: THREE.Mesh;
  life: number;
}

const _projVec = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class TaxiBeEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private audio = new TanaAudioEngine();

  private isSoftwareGl: boolean;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private contactShadowTex!: THREE.CanvasTexture;
  private roadTex!: THREE.CanvasTexture;
  private sideSheetTex!: THREE.CanvasTexture;
  private girouetteTexCache = new Map<string, THREE.CanvasTexture>();
  private placardTexCache = new Map<string, THREE.CanvasTexture>();
  private stopTexCache = new Map<string, THREE.CanvasTexture>();
  private stickerTexCache = new Map<string, THREE.CanvasTexture>();
  private powerupCrateTexCache = new Map<string, THREE.CanvasTexture>();
  private checkeredLineTex: THREE.CanvasTexture | null = null;

  private groundMesh!: THREE.Mesh;
  private roadMat!: THREE.MeshStandardMaterial;
  private roadRibbonMesh!: THREE.Mesh;
  private shoulderRibbonL!: THREE.Mesh;
  private shoulderRibbonR!: THREE.Mesh;
  private curbRibbonL!: THREE.Mesh;
  private curbRibbonR!: THREE.Mesh;
  private sidewalkRibbonL!: THREE.Mesh;
  private sidewalkRibbonR!: THREE.Mesh;
  private bridgeWaterCrossing!: THREE.Group;
  private bridgeRailings: THREE.Group[] = [];
  private bridgeRailingZs: number[] = [];
  private neonPairs: THREE.Group[] = [];
  private dashes: THREE.Mesh[] = [];
  private sceneryPool: THREE.Object3D[] = [];
  private landmarksPool: THREE.Object3D[] = [];
  private routeLandmarksPool: THREE.Object3D[] = [];
  private busStops: THREE.Group[] = [];
  private flagTex!: THREE.Texture;
  private baseBindingCount = 0;
  private baseFixtureCount = 0;
  private baseBeaconCount = 0;
  private startGantry: THREE.Group | null = null;
  private hemiLight!: THREE.HemisphereLight;
  private dirLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private cloudsGroup: THREE.Group | null = null;
  private rainLines: THREE.LineSegments | null = null;
  private cityLights: CityNightLights = createCityNightLights();
  private nightFixturesActive = false;

  private phase: GamePhase = 'MENU';
  private resumePhase: 'COUNTDOWN' | 'RACING' = 'RACING';
  private selectedBusKey: BusKey = 'sprinter';
  private activeRouteKey: RouteKey = 'bleu';
  private activeWeatherKey: WeatherKey = 'day';
  private activeModeKey: GameModeKey = 'course';
  private cameraViewKey: CameraViewKey = 'chase';
  private lastStopIndex = -1;
  private lastZoneName = '';
  private menuDist = 0;
  private selectedDiffKey: DifficultyKey = 'rush';
  private saveConfig: SaveData = loadSaveData();
  private activeHornPreset: HornPresetKey = this.saveConfig.activeHorn;

  private raceTime = 0;
  private menuElapsed = 0;
  private countdownElapsed = 0;
  private lastCountdownStepIndex = -1;
  private countdownEventKey = 0;
  private goBannerTimer = 0;

  private player: PlayerEntity | null = null;
  private rivals: RivalEntity[] = [];
  private traffic: TrafficEntity[] = [];
  private orbs: OrbEntity[] = [];
  private repairGates: RepairGateEntity[] = [];
  private potholes: PotholeEntity[] = [];
  private speedBumps: SpeedBumpEntity[] = [];
  private roadworks: RoadworkEntity[] = [];
  private pedestrians: PedestrianEntity[] = [];
  private passengerZones: PassengerZoneEntity[] = [];
  private missiles: MissileEntity[] = [];
  private smokeClouds: SmokeCloudEntity[] = [];
  private shockwaves: ShockwaveEntity[] = [];
  private particles: ParticleEntity[] = [];
  private flashLights: FlashLightEntity[] = [];
  private skidMarks: SkidMarkEntity[] = [];

  private keys = new Set<string>();
  private touchControlsActive = false;
  private autoGasEnabled = false;
  private hornCooldown = 0;
  private bonusMsgTimer = 0;
  private routeToastTimer = 0;
  private floatPopupTimer = 0;
  private skidSpawnTimer = 0;
  private dustSpawnTimer = 0;
  private slipstreamWindTimer = 0;
  private brakeTrailTimer = 0;
  private damageSmokeTimer = 0;
  private rainSplashTimer = 0;
  private lightningTimer = 8;
  private lightningFlashAlpha = 0;
  private lastWarningSec = -1;
  private damageFlashTimer = 0;
  private hpShakeTimer = 0;
  private prevSpeed = 0;
  private accelPitch = 0;
  private nitroSparkTimer = 0;
  private missileTrailTimer = 0;
  private victoryFireworksActive = false;
  private victoryFireworkTimer = 0;
  private cameraTrauma = 0;
  private hitstopTimer = 0;
  private suspensionBounce = 0;
  private airY = 0;
  private airVy = 0;
  private driftCharge = 0;
  private wasDrifting = false;
  private slipstreamActive = false;
  private passengersBoarded = 0;
  private raceAriaryCollected = 0;
  private nearMissCount = 0;
  private comboCount = 1;
  private maxComboInRace = 1;
  private comboTimer = 0;
  private expressRemainingSec = EXPRESS_INITIAL_TIME_SEC;
  private eliminationTimerSec = ELIMINATION_INTERVAL_SEC;
  private voiceGate = createVoiceGateState();
  private voiceCalloutKey = 0;
  private voiceDisplayTimer = 0;
  private lastIncomingMissile = false;
  private lastLapNumber = 1;

  private lastFrameTime = 0;
  private frameId = 0;
  private isTimeoutFrame = false;
  private disposed = false;

  // Bindings pour cleanup propre
  private handleResizeBound: () => void;
  private handleKeyDownBound: (e: KeyboardEvent) => void;
  private handleKeyUpBound: (e: KeyboardEvent) => void;
  private handleBlurBound: () => void;
  private handleVisibilityBound: () => void;
  private handleContextLostBound: (e: Event) => void;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.handleResizeBound = this.handleResize.bind(this);
    this.handleKeyDownBound = this.handleKeyDown.bind(this);
    this.handleKeyUpBound = this.handleKeyUp.bind(this);
    this.handleBlurBound = this.clearHeldKeys.bind(this);
    this.handleVisibilityBound = () => {
      if (document.hidden) this.clearHeldKeys();
    };
    this.handleContextLostBound = (e: Event) => {
      e.preventDefault();
    };

    this.initScene();
    this.bindEvents();
    this.setPhase('MENU');
    void this.audio.loadVoicesManifest();

    if (import.meta.env.DEV && typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>).__bus194Preview = (
        routeKey: RouteKey,
        dist: number,
        weather?: WeatherKey,
        fx?: 'nitro' | 'explosion' | 'shockwave' | 'critical' | 'victory'
      ) => {
        if (weather) this.setWeather(weather);
        if (!this.player) this.startRace(this.selectedBusKey, this.selectedDiffKey);
        this.activeRouteKey = routeKey;
        if (this.player) {
          this.setPhase('RACING');
          this.player.distance = dist;
          this.player.speed = 32;
          if (this.startGantry) {
            this.startGantry.visible = dist < 45;
            this.startGantry.position.set(0, 0, -40 + dist);
          }
          this.callbacks.onCountdownChange(null, this.countdownEventKey + 1);
          this.rebuildRouteLandmarks(routeKey);
          const route = ROUTES_194[routeKey];
          const pData = this.player.mesh.userData as BusMeshUserData;
          pData.lowerBodyMat.color.setHex(route.lowerColorHex);
          pData.girouetteMat.map = this.getGirouetteTexture('194', route.terminusShort, route.lowerColorCss);
          pData.girouetteMat.needsUpdate = true;
          pData.placardMat.map = this.getPlacardTexture('194', route.terminusShort, route.lowerColorCss);
          pData.placardMat.needsUpdate = true;
          this.callbacks.onRouteChange(routeKey);
          const prog = getRouteProgress(dist, route.stops, route.quartiers);
          this.refreshBusStopSigns(prog.stopIndex);
          this.scrollRoad(0);

          if (fx === 'nitro') {
            this.player.shieldTimer = 4.2;
            this.activatePowerupForRacer(this.player, 'nitro');
            this.player.speed = 54;
            this.driftCharge = 0.85;
          } else if (fx === 'shockwave') {
            this.triggerShockwave(this.player);
            this.spawnMissile(this.player);
          } else if (fx === 'explosion') {
            this.spawnExplosion(this.player.x, 1.8, -14, 0xf97316);
            this.spawnPickupBurst(this.player.x + 4.5, 1.5, -11, 0x22c55e);
            this.player.hp = Math.max(1, Math.floor(this.player.maxHp * 0.22));
            this.damageFlashTimer = 0.28;
          } else if (fx === 'critical') {
            this.player.hp = Math.max(1, Math.floor(this.player.maxHp * 0.18));
            this.damageFlashTimer = 0.22;
          } else if (fx === 'victory') {
            this.rivals.forEach((r) => {
              r.distance = Math.max(0, this.player!.distance - 40);
            });
            this.finishRace(true);
            return;
          }
          this.updateHUD();
        }
      };
    }

    this.lastFrameTime = performance.now();
    this.scheduleNextFrame();
  }

  private initScene(): void {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x7cc4f5);
    this.scene.fog = new THREE.FogExp2(0xa5d8ff, 0.0021);

    this.camera = new THREE.PerspectiveCamera(62, width / height, 0.5, 520);
    this.camera.position.set(0, 8.2, 16);
    this.camera.lookAt(0, 2.5, -35);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = false;
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLostBound);
    this.container.appendChild(this.renderer.domElement);

    // Environnement studio léger pour réflexions PBR réalistes (chromes, vitres)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Éclairage contrasté chaud/froid (soleil des Hautes Terres + ciel/latérite)
    this.hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x92400e, 1.05);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    this.dirLight.position.set(45, 92, 35);
    this.scene.add(this.dirLight);

    this.rimLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
    this.rimLight.position.set(-40, 35, -80);
    this.scene.add(this.rimLight);

    this.cloudsGroup = createCloudsGroup();
    this.scene.add(this.cloudsGroup);

    this.rainLines = createRainSystemMesh();
    this.scene.add(this.rainLines);

    this.audio.setMix(this.saveConfig.audio);
    this.applyWeatherVisuals(this.activeWeatherKey);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.contactShadowTex = createContactShadowTexture();
    this.roadTex = createAsphaltTexture(maxAniso);
    this.sideSheetTex = createSideWindowSheetTexture('194');
    const lateriteTex = createLateriteTexture(maxAniso);

    // Sol latérite rouge de Madagascar
    this.groundMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(820, 1200),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: lateriteTex,
        roughness: 0.95,
        metalness: 0,
      })
    );
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.y = -0.14;
    this.scene.add(this.groundMesh);

    // Route urbaine à 4 voies en RUBAN CONTINU déformable (zéro coupure sur côtes & virages !)
    this.roadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.roadTex,
      roughness: 0.86,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const makeRibbon = (rows: number, mat: THREE.Material, useVertexColors = false): THREE.Mesh => {
      const vertCount = rows * 2;
      const positions = new Float32Array(vertCount * 3);
      const uvs = new Float32Array(vertCount * 2);
      const colors = useVertexColors ? new Float32Array(vertCount * 3) : null;
      const indices: number[] = [];
      for (let i = 0; i < rows; i++) {
        uvs[i * 4] = 0;
        uvs[i * 4 + 1] = i * 0.35;
        uvs[i * 4 + 2] = 1;
        uvs[i * 4 + 3] = i * 0.35;
        if (i < rows - 1) {
          const a = i * 2;
          const b = a + 1;
          const c = a + 2;
          const d = a + 3;
          indices.push(a, b, c, b, d, c);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      if (colors) geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.setIndex(indices);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      return mesh;
    };

    const ribbonRows = 56;
    this.roadRibbonMesh = makeRibbon(ribbonRows, this.roadMat);
    const curbMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    this.curbRibbonL = makeRibbon(ribbonRows, curbMat, true);
    this.curbRibbonR = makeRibbon(ribbonRows, curbMat, true);
    const sidewalkMat = new THREE.MeshStandardMaterial({
      color: 0x94989d,
      roughness: 0.92,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    this.sidewalkRibbonL = makeRibbon(ribbonRows, sidewalkMat);
    this.sidewalkRibbonR = makeRibbon(ribbonRows, sidewalkMat);
    const shoulderMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: lateriteTex,
      roughness: 0.96,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    this.shoulderRibbonL = makeRibbon(ribbonRows, shoulderMat);
    this.shoulderRibbonR = makeRibbon(ribbonRows, shoulderMat);

    // Garde-corps métalliques du pont court Tetezana (Ambodimita)
    const railSegLen = 8.2;
    for (let z = -360; z < 80; z += 8) {
      const bridgeRail = createBridgeRailingPair(railSegLen, BRIDGE_HALF_WIDTH);
      bridgeRail.position.set(0, 0, z);
      bridgeRail.visible = false;
      this.scene.add(bridgeRail);
      this.bridgeRailings.push(bridgeRail);
      this.bridgeRailingZs.push(z);
    }

    // Traversée courte perpendiculaire de l'Ikopa sous le Pont de Tetezana uniquement
    this.bridgeWaterCrossing = createBridgeWaterCrossingMesh();
    this.bridgeWaterCrossing.visible = false;
    this.scene.add(this.bridgeWaterCrossing);

    const neonPalette = [0xfacc15, 0x38bdf8, 0xf97316, 0x22c55e, 0xe11d48];
    for (let z = -360; z < 80; z += 36) {
      const idx = Math.abs(Math.round(z / 36));
      const neon = createNightNeonPair(neonPalette[idx % neonPalette.length]);
      neon.position.set(0, 0, z);
      neon.visible = false;
      this.scene.add(neon);
      this.neonPairs.push(neon);
    }

    this.scene.add(createNightSkyAtmosphere(this.cityLights));

    const rovaArcadeTex = createRovaArcadeTexture();
    this.flagTex = createMalagasyFlagTexture();
    const rovaCliffTex = createRovaCliffTexture();
    const antananarivoSignTex = createAntananarivoSignTexture();
    this.scene.add(
      createRovaBackdropEnhanced(
        this.cityLights,
        rovaArcadeTex,
        this.flagTex,
        rovaCliffTex,
        antananarivoSignTex
      )
    );

    // Mémorise la taille de base du registre lumineux (ciel + Rova) avant ajout des monuments par trajet
    this.baseBindingCount = this.cityLights.bindings.length;
    this.baseFixtureCount = this.cityLights.nightFixtures.length;
    this.baseBeaconCount = this.cityLights.beacons.length;

    this.buildRoadMarkings();
    this.buildAntananarivoLandmarks();
    this.updateRoadRibbons(0);
    this.applyWeatherVisuals(this.activeWeatherKey);

    this.checkeredLineTex = createCheckeredLineTexture();
    this.startGantry = createStartGantryMesh(ROAD_HALF_WIDTH, this.checkeredLineTex);
    this.startGantry.position.set(0, 0, -40);
    this.startGantry.scale.set(1, 1.28, 1);
    this.scene.add(this.startGantry);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private getGirouetteTexture(lineNum: string, terminus: string, colorCss: string): THREE.CanvasTexture {
    const key = `${lineNum}|${terminus}|${colorCss}`;
    let tex = this.girouetteTexCache.get(key);
    if (!tex) {
      tex = createGirouetteTexture(lineNum, terminus, colorCss);
      this.girouetteTexCache.set(key, tex);
    }
    return tex;
  }

  private getPlacardTexture(lineNum: string, terminus: string, colorCss: string): THREE.CanvasTexture {
    const key = `${lineNum}|${terminus}|${colorCss}`;
    let tex = this.placardTexCache.get(key);
    if (!tex) {
      tex = createWindshieldPlacardTexture(lineNum, terminus, colorCss);
      this.placardTexCache.set(key, tex);
    }
    return tex;
  }

  private getStopSignTexture(stationName: string): THREE.CanvasTexture {
    let tex = this.stopTexCache.get(stationName);
    if (!tex) {
      tex = createBusStopSignTexture(stationName);
      this.stopTexCache.set(stationName, tex);
    }
    return tex;
  }

  private refreshBusStopSigns(baseStopIndex: number): void {
    const route = ROUTES_194[this.activeRouteKey];
    const total = route.stops.length;
    this.busStops.forEach((stop) => {
      const ud = stop.userData as BusStopUserData;
      const stopName = route.stops[(baseStopIndex + ud.stopOffsetIdx) % total];
      ud.signMat.map = this.getStopSignTexture(stopName);
      ud.signMat.needsUpdate = true;
    });
  }

  private buildAntananarivoLandmarks(): void {
    const bumpTex = createSpeedBumpTexture();
    const route = ROUTES_194[this.activeRouteKey];

    // 6 abribus & poteaux d'arrêts bleus et blancs répartis sur la boucle de 840m
    // (les panneaux s'actualisent dynamiquement selon le trajet Bleu / Rouge / Vert actif)
    const stopZs = [-90, -230, -370, -510, -650, -790];
    stopZs.forEach((z, idx) => {
      const stopTex = this.getStopSignTexture(route.stops[idx % route.stops.length]);
      const stopMesh = createBusStopMesh(stopTex, bumpTex, ROAD_HALF_WIDTH, 1, idx);
      stopMesh.position.set(0, 0, z);
      this.scene.add(stopMesh);
      this.busStops.push(stopMesh);
      this.landmarksPool.push(stopMesh);
    });

    this.rebuildRouteLandmarks(this.activeRouteKey);
  }

  private rebuildRouteLandmarks(routeKey: RouteKey): void {
    // Nettoie proprement les anciens monuments / points d'eau de la branche précédente
    this.routeLandmarksPool.forEach((obj) => this.scene.remove(obj));
    this.routeLandmarksPool = [];
    this.cityLights.bindings.length = this.baseBindingCount;
    this.cityLights.nightFixtures.length = this.baseFixtureCount;
    this.cityLights.beacons.length = this.baseBeaconCount;
    this.cityLights.lacWaterMat = null;

    const specs = getLandmarksForRoute(routeKey);
    const tourTex = createTourOrangeTexture();
    const clockTex = createSoaranoClockTexture();

    specs.forEach((spec) => {
      let mesh: THREE.Object3D | null = null;
      let rotY = spec.side > 0 ? -Math.PI / 2 : Math.PI / 2;

      switch (spec.style) {
        case 'river_digue':
          // Rivière Ikopa + digue + rizières UNIQUEMENT sur la portion Route Digue (194 Vert)
          mesh = createIkopaRiverSectionMesh(230, -32);
          rotY = 0;
          break;
        case 'lake':
          // Lac Anosy UNIQUEMENT dans le quartier Anosy / Mahamasina (194 Vert)
          mesh = createLacAnosyEnhancedMesh(this.cityLights);
          rotY = 0;
          break;
        case 'tower':
          mesh = createTourOrangeEnhanced(this.cityLights, tourTex);
          rotY = -Math.PI / 2 + 0.16;
          break;
        case 'mall': {
          const twfTex = createCorporateSignTexture('TANA WATER FRONT', '#0f4c9c', '#ffffff', '#38bdf8');
          mesh = createTanaWaterFrontEnhanced(this.cityLights, twfTex);
          break;
        }
        case 'station_odc':
          mesh = createSoaranoOdcComplexMesh(this.cityLights, clockTex);
          break;
        case 'kianja':
          mesh = createKianjaIndependanceMesh(this.cityLights, this.flagTex);
          break;
        case 'bus_terminal':
          mesh = createGareMakiMesh(this.cityLights);
          break;
        case 'fuel_station':
          mesh = createFuelStationMesh(this.cityLights, spec.id.includes('galana') ? 'galana' : 'jovena');
          break;
        case 'brewery':
          mesh = createStarBreweryMesh(this.cityLights);
          break;
        case 'factory':
          mesh = createSavonnerieFactoryMesh(this.cityLights);
          break;
        case 'supermarket':
          mesh = createScoreDigueMesh(this.cityLights);
          break;
        case 'telecom':
          mesh = createTelecomTowerMesh(this.cityLights, spec.id.includes('orange') ? 'orange' : 'yas');
          break;
        case 'bank':
          mesh = createBankBuildingMesh(this.cityLights, spec.id.includes('sg') ? 'sg' : 'bni');
          break;
        case 'showroom':
          mesh = createSaniferShowroomMesh(this.cityLights);
          break;
        case 'monument':
          mesh = createMausoleeMonumentMesh(this.cityLights);
          break;
      }

      if (!mesh) return;
      const baseX = spec.style === 'river_digue' ? 0 : spec.side * (ROAD_HALF_WIDTH + spec.extraOffsetX);
      const refDist = this.player ? this.player.distance : this.menuDist;
      const lapDist = ((refDist % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
      let relZ = spec.z + lapDist;
      if (relZ > 140) relZ -= TRACK_LENGTH;
      if (relZ <= 140 - TRACK_LENGTH) relZ += TRACK_LENGTH;
      mesh.position.set(baseX, 0, relZ);
      mesh.rotation.y = rotY;
      const clearanceZ =
        spec.style === 'lake' || spec.style === 'bus_terminal' || spec.style === 'mall' || spec.style === 'kianja' || spec.style === 'station_odc' || spec.style === 'tower'
          ? 38
          : 26;
      mesh.userData = { baseX, baseY: 0, clearanceZ };
      this.scene.add(mesh);
      this.routeLandmarksPool.push(mesh);
    });

    this.applyWeatherVisuals(this.activeWeatherKey);
  }

  private buildRoadMarkings(): void {
    // Marquage au sol blanc discontinu légèrement effacé + ligne centrale jaune
    const dashGeo = new THREE.PlaneGeometry(0.3, 6.2);
    const dashMat = new THREE.MeshBasicMaterial({
      color: 0xf1f5f9,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const yellowCenterMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    for (let z = -350; z < 70; z += 18) {
      [-6.75, 0, 6.75].forEach((x) => {
        const dash = new THREE.Mesh(dashGeo, x === 0 ? yellowCenterMat : dashMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(x, 0.055, z);
        dash.userData = { baseX: x, baseY: 0.055 };
        this.scene.add(dash);
        this.dashes.push(dash);
      });
    }

    // Affiches & publicités locales peintes à la main
    const billboardTexs = [
      createBillboardTexture('thb'),
      createBillboardTexture('telecom'),
      createBillboardTexture('nosy'),
    ];
    const umbrellaColors = [0xdc2626, 0x2563eb, 0xfacc15, 0x16a34a];

    // Maisons traditionnelles des Hauts Plateaux étagées en retrait (sans bloquer les entreprises),
    // jacarandas violets, palmiers ravinala, poteaux électriques, gargotes & sarety.
    let seed = 1;
    for (let z = -360; z < 80; z += 24) {
      const slotIdx = Math.round((z + 360) / 24);
      [-1, 1].forEach((side) => {
        const dir = side as 1 | -1;
        const facingRoad = (side === -1 ? 1 : -1) as 1 | -1;

        // Poteau électrique en béton + faisceau de câbles suspendus
        const pole = createUtilityPoleMesh(24);
        pole.position.set(dir * (ROAD_HALF_WIDTH + 2.2), 0, z);
        this.scene.add(pole);
        this.sceneryPool.push(pole);

        // Quartiers denses & colorés d'Antananarivo des DEUX côtés de la route (zéro grand vide)
        // 1) Rangée immédiate bord de rue (petites maisons citoyennes & épiceries colorées)
        const frontHouse = createCompactCitizenHouseMesh(seed++, facingRoad, true);
        frontHouse.position.set(dir * (ROAD_HALF_WIDTH + 13.8 + (slotIdx % 2) * 1.8), 0, z - 1);
        frontHouse.userData = { isHouse: true };
        this.scene.add(frontHouse);
        this.sceneryPool.push(frontHouse);

        const frontHouseB = createCompactCitizenHouseMesh(seed++, facingRoad, slotIdx % 2 === 0);
        frontHouseB.position.set(dir * (ROAD_HALF_WIDTH + 14.2 + ((slotIdx + 1) % 2) * 1.6), 0, z + 11.2);
        frontHouseB.userData = { isHouse: true };
        this.scene.add(frontHouseB);
        this.sceneryPool.push(frontHouseB);

        // 2) Rangée intermédiaire légèrement surélevée (maisons à étages colorées)
        const midHouseY = 1.6 + (slotIdx % 3) * 0.85;
        const midHouse = createCompactCitizenHouseMesh(seed++, facingRoad, false);
        midHouse.position.set(dir * (ROAD_HALF_WIDTH + 28.5 + (slotIdx % 3) * 2.2), midHouseY, z + (slotIdx % 2 === 0 ? 4 : -4));
        midHouse.userData = { isHouse: true };
        this.scene.add(midHouse);
        this.sceneryPool.push(midHouse);

        // 3) Maisons traditionnelles en amphithéâtre sur les collines (droite & gauche)
        const h1Y = side === 1 ? 4.4 + (slotIdx % 2) * 1.4 : 2.8 + (slotIdx % 2) * 1.1;
        const house1 = createMalagasyHouseMesh(seed++, facingRoad, h1Y + 0.5);
        house1.position.set(dir * (ROAD_HALF_WIDTH + 46 + (slotIdx % 2) * 3.8), h1Y, z);
        house1.userData = { isHouse: true };
        this.scene.add(house1);
        this.sceneryPool.push(house1);

        if (side === 1 && slotIdx % 2 === 0) {
          const h2Y = 9.4 + (slotIdx % 3) * 1.6;
          const house2 = createMalagasyHouseMesh(seed++, facingRoad, h2Y + 0.5);
          house2.position.set(dir * (ROAD_HALF_WIDTH + 64 + (slotIdx % 3) * 3.4), h2Y, z - 8);
          house2.userData = { isHouse: true };
          this.scene.add(house2);
          this.sceneryPool.push(house2);
        }

        // Alternance jacarandas violets / palmiers ravinala améliorés
        const tree =
          (slotIdx + (side > 0 ? 1 : 0)) % 3 === 0
            ? createRavinalaPalmMesh(0.95 + (slotIdx % 2) * 0.14)
            : createJacarandaTreeMesh(0.84 + (slotIdx % 3) * 0.09);
        tree.position.set(dir * (ROAD_HALF_WIDTH + 5.6), 0, z + 10);
        this.scene.add(tree);
        this.sceneryPool.push(tree);

        // Vie de trottoir : gargotes sous parasols colorés, sarety, murs publicitaires
        if (slotIdx % 3 === 1) {
          const gargote = createGargoteMesh(umbrellaColors[(slotIdx + (side > 0 ? 2 : 0)) % umbrellaColors.length]);
          gargote.position.set(dir * (ROAD_HALF_WIDTH + 3.8), 0.18, z + 4);
          this.scene.add(gargote);
          this.sceneryPool.push(gargote);
        } else if (slotIdx % 5 === 2) {
          const sarety = createSaretyMesh();
          sarety.position.set(dir * (ROAD_HALF_WIDTH + 3.0), 0.18, z - 5);
          this.scene.add(sarety);
          this.sceneryPool.push(sarety);
        } else if (slotIdx % 4 === 0) {
          const ad = createBillboardWallMesh(billboardTexs[(slotIdx + (side > 0 ? 1 : 0)) % billboardTexs.length]);
          ad.position.set(dir * (ROAD_HALF_WIDTH + 5.4), 0, z - 11);
          this.scene.add(ad);
          this.sceneryPool.push(ad);
        }
      });
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResizeBound);
    window.addEventListener('keydown', this.handleKeyDownBound);
    window.addEventListener('keyup', this.handleKeyUpBound);
    window.addEventListener('blur', this.handleBlurBound);
    document.addEventListener('visibilitychange', this.handleVisibilityBound);
  }

  private handleResize(): void {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    const framing = computeResponsiveCameraFraming(62, this.camera.aspect, this.cameraViewKey);
    if (this.phase === 'MENU' || this.phase === 'COUNTDOWN') {
      this.camera.fov = framing.fov;
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    const code = e.code;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }

    // Raccourci global Muet [M]
    if (!e.repeat && code === 'KeyM') {
      this.toggleSound();
      return;
    }

    // Menu Pause/Reprise via Escape ou P
    if (!e.repeat && (code === 'Escape' || code === 'KeyP')) {
      if (this.phase === 'RACING' || this.phase === 'COUNTDOWN' || this.phase === 'PAUSED') {
        this.togglePause();
        return;
      }
    }

    // Démarrage depuis l'écran titre avec Entrée ou Espace
    if (!e.repeat && this.phase === 'MENU' && (code === 'Enter' || code === 'Space')) {
      this.startRace(this.selectedBusKey, this.selectedDiffKey);
      return;
    }

    this.keys.add(code);

    if (this.phase === 'RACING' || this.phase === 'COUNTDOWN') {
      if (!e.repeat && code === 'KeyL') {
        this.switchRoute();
        return;
      }
      if (!e.repeat && code === 'KeyT') {
        this.cycleWeather();
        return;
      }
      if (!e.repeat && code === 'KeyR') {
        this.toggleRadio();
        return;
      }
      if (!e.repeat && code === 'KeyV') {
        this.cycleCameraView();
        return;
      }
    }

    if (this.phase === 'RACING' && this.player) {
      if (!e.repeat && code === 'KeyH') this.triggerHorn();
      if (!e.repeat && (code === 'KeyE' || code === 'Enter')) this.useActivePowerup();
      if (!e.repeat && code === 'Digit1') this.selectPowerupSlot(0, false);
      if (!e.repeat && code === 'Digit2') this.selectPowerupSlot(1, false);
      if (!e.repeat && code === 'Digit3') this.selectPowerupSlot(2, false);
      if (!e.repeat && (code === 'KeyC' || code === 'Tab')) {
        e.preventDefault();
        this.cyclePowerupSlot();
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.code);
  }

  public clearHeldKeys(): void {
    this.keys.clear();
  }

  public setVirtualKey(code: string, pressed: boolean): void {
    if (pressed) {
      this.keys.add(code);
    } else {
      this.keys.delete(code);
    }
  }

  public setTouchOptions(active: boolean, autoGas: boolean): void {
    this.touchControlsActive = active;
    this.autoGasEnabled = autoGas;
  }

  public toggleSound(): boolean {
    this.audio.init();
    const enabled = this.audio.toggle();
    this.callbacks.onSoundChange(enabled);
    return enabled;
  }

  public toggleRadio(): boolean {
    this.audio.init();
    const enabled = this.audio.toggleRadio();
    this.saveConfig = {
      ...this.saveConfig,
      audio: { ...this.saveConfig.audio, radioEnabled: enabled },
    };
    this.callbacks.onRadioChange?.(enabled);
    return enabled;
  }

  public setAudioMix(audio: AudioSettings): void {
    this.saveConfig = { ...this.saveConfig, audio };
    this.audio.setMix(audio);
    this.callbacks.onRadioChange?.(audio.radioEnabled);
  }

  public setMusicScene(scene: MusicScene): void {
    this.audio.setMusicScene(scene);
  }

  public unlockAmbientMusic(): void {
    this.audio.unlockAmbientMusic();
  }

  public playMenuSelect(kind: 'select' | 'route' | 'buy' | 'error' = 'select'): void {
    this.audio.playMenuSelect(kind);
    this.audio.unlockAmbientMusic();
  }

  public previewHorn(preset?: typeof this.activeHornPreset): void {
    this.audio.init();
    this.audio.playHorn(preset ?? this.activeHornPreset);
  }

  public updateSaveConfig(save: SaveData): void {
    this.saveConfig = save;
    this.activeHornPreset = save.activeHorn;
    this.audio.setMix(save.audio);
    if (this.player) {
      this.applyPlayerCosmetics(this.player.mesh);
    }
  }

  public setWeather(weatherKey: WeatherKey, announce = true): void {
    this.activeWeatherKey = weatherKey;
    this.applyWeatherVisuals(weatherKey);
    this.callbacks.onWeatherChange?.(weatherKey);
    if (announce && this.player && this.phase === 'RACING') {
      const preset = WEATHER_PRESETS[weatherKey];
      this.showRouteToast(`MÉTÉO : ${preset.shortLabel.toUpperCase()}`);
      if (weatherKey === 'rain') this.triggerVoice('weather_rain');
      else if (weatherKey === 'night') this.triggerVoice('weather_night');
      else if (weatherKey === 'sunset') this.triggerVoice('weather_sunset');
    }
  }

  public cycleWeather(): void {
    this.setWeather(getNextWeatherKey(this.activeWeatherKey), true);
  }

  public cycleCameraView(): void {
    this.cameraViewKey = getNextCameraView(this.cameraViewKey);
    if (this.player) {
      this.player.mesh.visible = this.cameraViewKey !== 'hood';
    }
    this.callbacks.onCameraViewChange?.(this.cameraViewKey);
  }

  public setMode(mode: GameModeKey): void {
    this.activeModeKey = mode;
  }

  private bumpCombo(points = 1): void {
    this.comboCount = clampComboMultiplier(this.comboCount + points);
    this.maxComboInRace = Math.max(this.maxComboInRace, this.comboCount);
    this.comboTimer = 5.5;
  }

  private applyWeatherVisuals(weatherKey: WeatherKey): void {
    const preset = WEATHER_PRESETS[weatherKey];
    if (!this.scene || !this.hemiLight || !this.dirLight || !this.rimLight) return;

    this.scene.background = new THREE.Color(preset.skyHex);
    this.scene.fog = new THREE.FogExp2(preset.fogHex, preset.fogDensity);
    this.hemiLight.color.setHex(preset.hemiSkyHex);
    this.hemiLight.groundColor.setHex(preset.hemiGroundHex);
    this.hemiLight.intensity = preset.hemiIntensity;
    this.dirLight.color.setHex(preset.sunHex);
    this.dirLight.intensity = preset.sunIntensity;
    this.rimLight.color.setHex(preset.rimHex);
    this.rimLight.intensity = preset.rimIntensity;
    this.renderer.toneMappingExposure = preset.exposure;
    this.scene.environmentIntensity =
      weatherKey === 'night'
        ? 0.06
        : weatherKey === 'rain'
          ? 0.32
          : weatherKey === 'sunset'
            ? 0.38
            : 0.85;
    if (this.rainLines) this.rainLines.visible = preset.rainOn;
    if (this.cloudsGroup) this.cloudsGroup.visible = weatherKey !== 'night';
    if (this.roadMat) {
      this.roadMat.roughness = preset.rainOn ? 0.22 : 0.86;
      this.roadMat.metalness = preset.rainOn ? 0.34 : 0.04;
      this.roadMat.color.setHex(weatherKey === 'night' ? 0x4c586b : 0xffffff);
      this.roadMat.needsUpdate = true;
    }
    const lightProf = getCityLightingProfile(weatherKey);
    this.nightFixturesActive = lightProf.nightFixturesVisible;
    this.cityLights.apply(lightProf);
    setCityHousesEmissive(lightProf.cityWindows);

    this.neonPairs.forEach((n) => {
      n.visible = lightProf.nightFixturesVisible;
    });

    if (this.player) {
      const pData = this.player.mesh.userData as BusMeshUserData;
      pData.headlightBeamsGroup.visible = preset.headlightsOn || this.saveConfig.ledLightsEnabled;
    }
    this.rivals.forEach((r) => {
      const rData = r.mesh.userData as BusMeshUserData;
      rData.headlightBeamsGroup.visible = preset.headlightsOn;
    });
  }

  private applyPlayerCosmetics(mesh: THREE.Group): void {
    const ud = mesh.userData as BusMeshUserData;
    const preset = WEATHER_PRESETS[this.activeWeatherKey];
    ud.roofRackGroup.visible = this.saveConfig.roofRackEnabled;
    ud.ledBarGroup.visible = this.saveConfig.ledLightsEnabled;
    ud.headlightBeamsGroup.visible = preset.headlightsOn || this.saveConfig.ledLightsEnabled;

    const sticker: StickerPresetKey = this.saveConfig.activeSticker;
    if (sticker === 'classic') {
      ud.stickerMesh.visible = false;
    } else {
      ud.stickerMesh.visible = true;
      let sTex = this.stickerTexCache.get(sticker);
      if (!sTex) {
        sTex =
          sticker === 'fihavanana'
            ? createWindshieldStickerTexture('FIHAVANANA 194', '#f4c414', '#0f172a')
            : createWindshieldStickerTexture('TSARA BE 194', '#059669', '#f8fafc');
        this.stickerTexCache.set(sticker, sTex);
      }
      ud.stickerMat.color.setHex(0xffffff);
      ud.stickerMat.map = sTex;
      ud.stickerMat.needsUpdate = true;
    }
  }

  private setPhase(phase: GamePhase): void {
    this.phase = phase;
    document.body.dataset.state = mapPhaseToBodyState(phase);
    this.callbacks.onPhaseChange(phase);
  }

  private clearDynamicEntities(): void {
    if (this.player) {
      this.scene.remove(this.player.mesh);
      this.player = null;
    }
    this.rivals.forEach((r) => this.scene.remove(r.mesh));
    this.traffic.forEach((t) => this.scene.remove(t.mesh));
    this.orbs.forEach((o) => this.scene.remove(o.mesh));
    this.repairGates.forEach((g) => this.scene.remove(g.mesh));
    this.potholes.forEach((ph) => this.scene.remove(ph.mesh));
    this.speedBumps.forEach((sb) => this.scene.remove(sb.mesh));
    this.roadworks.forEach((rw) => this.scene.remove(rw.mesh));
    this.pedestrians.forEach((ped) => this.scene.remove(ped.mesh));
    this.passengerZones.forEach((pz) => this.scene.remove(pz.mesh));
    this.missiles.forEach((m) => this.scene.remove(m.mesh));
    this.smokeClouds.forEach((s) => this.scene.remove(s.mesh));
    this.shockwaves.forEach((sw) => this.scene.remove(sw.mesh));
    this.particles.forEach((p) => this.scene.remove(p.mesh));
    this.flashLights.forEach((fl) => this.scene.remove(fl.light));
    this.skidMarks.forEach((sm) => this.scene.remove(sm.mesh));

    this.rivals = [];
    this.traffic = [];
    this.orbs = [];
    this.repairGates = [];
    this.potholes = [];
    this.speedBumps = [];
    this.roadworks = [];
    this.pedestrians = [];
    this.passengerZones = [];
    this.missiles = [];
    this.smokeClouds = [];
    this.shockwaves = [];
    this.particles = [];
    this.flashLights = [];
    this.skidMarks = [];

    this.damageFlashTimer = 0;
    this.nitroSparkTimer = 0;
    this.missileTrailTimer = 0;
    this.victoryFireworksActive = false;
    this.victoryFireworkTimer = 0;

    this.hideAllRivalLabels();
  }

  private hideAllRivalLabels(): void {
    const refs = this.callbacks.getHudRefs();
    Object.values(refs.rivalLabelEls).forEach((el) => {
      if (el) el.style.opacity = '0';
    });
  }

  public startRace(busKey: BusKey, diffKey: DifficultyKey, modeKey?: GameModeKey): void {
    this.audio.init();
    this.selectedBusKey = busKey;
    this.selectedDiffKey = diffKey;
    if (modeKey) this.activeModeKey = modeKey;
    this.clearHeldKeys();
    this.clearDynamicEntities();

    const baseProfile = BUS_PROFILES[busKey];
    const pProfile = applyUpgradesToProfile(baseProfile, this.saveConfig.upgrades);
    const diff = DIFFICULTY_SETTINGS[diffKey];
    this.activeRouteKey = pProfile.routeKey;
    this.activeHornPreset = this.saveConfig.activeHorn;
    this.lastStopIndex = -1;
    this.lastZoneName = '';
    this.callbacks.onRouteChange(this.activeRouteKey);
    const activeRoute = ROUTES_194[this.activeRouteKey];
    this.rebuildRouteLandmarks(this.activeRouteKey);
    this.updateRoadRibbons(0);
    this.refreshBusStopSigns(0);

    const playerMesh = createBusMesh(
      pProfile,
      this.contactShadowTex,
      this.getGirouetteTexture('194', activeRoute.terminusShort, activeRoute.lowerColorCss),
      this.getPlacardTexture('194', activeRoute.terminusShort, activeRoute.lowerColorCss),
      this.sideSheetTex
    );
    this.applyPlayerCosmetics(playerMesh);
    playerMesh.position.set(0, 0, 0);
    this.scene.add(playerMesh);

    this.player = {
      id: 'player',
      name: `${activeRoute.label}`,
      isPlayer: true,
      profile: pProfile,
      mesh: playerMesh,
      x: 0,
      vx: 0,
      speed: 0,
      distance: 0,
      hp: pProfile.maxHp,
      maxHp: pProfile.maxHp,
      koCount: 0,
      eliminated: false,
      finished: false,
      finishTime: 0,
      turboTimer: 0,
      shieldTimer: 0,
      blindTimer: 0,
      slots: [null, null, null],
      activeSlot: 0,
    };

    RIVAL_SPECS.forEach((spec) => {
      const baseProf: BusProfile = {
        ...BUS_PROFILES[spec.key],
        color: spec.upperColor,
        stripeColor: spec.lowerColor,
      };
      const rMesh = createBusMesh(
        baseProf,
        this.contactShadowTex,
        this.getGirouetteTexture(spec.line, spec.terminus, spec.stripeCss),
        this.getPlacardTexture(spec.line, spec.terminus, spec.stripeCss),
        this.sideSheetTex
      );
      rMesh.position.set(spec.laneX, 0, -spec.startDist);
      this.scene.add(rMesh);

      this.rivals.push({
        id: spec.id,
        name: spec.name,
        line: spec.line,
        stripeCss: spec.stripeCss,
        isPlayer: false,
        profile: baseProf,
        mesh: rMesh,
        x: spec.laneX,
        targetX: spec.laneX,
        speed: 0,
        distance: spec.startDist,
        hp: baseProf.maxHp,
        maxHp: baseProf.maxHp,
        eliminated: false,
        finished: false,
        finishTime: 0,
        shieldTimer: 0,
        turboTimer: 0,
        blindTimer: 0,
        heldPowerup: null,
        aiTimer: 0.9 + Math.random() * 1.4,
      });
    });

    for (let i = 0; i < diff.trafficCount; i++) {
      const tMesh = createTrafficCarMesh(this.contactShadowTex);
      const tx = (Math.random() - 0.5) * (ROAD_HALF_WIDTH * 1.7);
      const tDist = 72 + i * (420 / diff.trafficCount);
      tMesh.position.set(tx, 0, -tDist);
      this.scene.add(tMesh);

      this.traffic.push({
        mesh: tMesh,
        x: tx,
        distance: tDist,
        speed: 14 + Math.random() * 10,
        swerveVx: 0,
        nearMissAwarded: false,
      });
    }

    for (let i = 0; i < 18; i++) {
      const pType = POWERUP_TYPES[i % POWERUP_TYPES.length];
      let crateTex = this.powerupCrateTexCache.get(pType.id);
      if (!crateTex) {
        crateTex = createPowerupCrateTexture(pType.shortLabel, pType.borderCss);
        this.powerupCrateTexCache.set(pType.id, crateTex);
      }
      const orbMesh = createPowerupOrbMesh(pType.color, crateTex);
      const ox = (Math.random() - 0.5) * (ROAD_HALF_WIDTH * 1.6);
      const oDist = 60 + i * 50;
      orbMesh.position.set(ox, 0, -oDist);
      this.scene.add(orbMesh);

      this.orbs.push({
        mesh: orbMesh,
        x: ox,
        distance: oDist,
        type: pType,
        cooldown: 0,
      });
    }

    for (let i = 0; i < 3; i++) {
      const gateMesh = createRepairGateMesh();
      const gx = (i - 1) * 6;
      const gDist = 260 + i * 320;
      gateMesh.position.set(gx, 0, -gDist);
      this.scene.add(gateMesh);

      this.repairGates.push({
        mesh: gateMesh,
        x: gx,
        distance: gDist,
        cooldown: 0,
      });
    }

    // Nids-de-poule dispersés sur l'avenue
    for (let i = 0; i < 10; i++) {
      const phMesh = createPotholeMesh();
      const px = (Math.random() - 0.5) * (ROAD_HALF_WIDTH * 1.45);
      const pDist = 88 + i * 82;
      phMesh.position.set(px, 0, -pDist);
      this.scene.add(phMesh);
      this.potholes.push({
        mesh: phMesh,
        x: px,
        distance: pDist,
        cooldown: 0,
      });
    }

    // Zones d'embarquement passagers le long de la voie de droite
    for (let i = 0; i < 6; i++) {
      const pzMesh = createPassengerZoneMesh();
      const pzX = ROAD_HALF_WIDTH - 2.9;
      const pzDist = 110 + i * 140;
      pzMesh.position.set(pzX, 0, -pzDist);
      this.scene.add(pzMesh);
      this.passengerZones.push({
        mesh: pzMesh,
        x: pzX,
        distance: pzDist,
        cooldown: 0,
      });
    }

    // Dos-d'âne jaune/noir (décollage suspension)
    const bumpTex = createSpeedBumpTexture();
    for (let i = 0; i < 5; i++) {
      const sbMesh = createSpeedBumpMesh(bumpTex, 10.5);
      const sbDist = 150 + i * 165;
      sbMesh.position.set(0, 0, -sbDist);
      this.scene.add(sbMesh);
      this.speedBumps.push({
        mesh: sbMesh,
        x: 0,
        distance: sbDist,
        cooldown: 0,
      });
    }

    // Travaux & déviations (barrières + cônes + balise)
    for (let i = 0; i < 4; i++) {
      const rwMesh = createRoadworkMesh();
      const rwX = (i % 2 === 0 ? -1 : 1) * 4.8;
      const rwDist = 205 + i * 210;
      rwMesh.position.set(rwX, 0, -rwDist);
      this.scene.add(rwMesh);
      this.roadworks.push({
        mesh: rwMesh,
        x: rwX,
        distance: rwDist,
        cooldown: 0,
      });
    }

    // Piétons qui traversent avec alerte klaxon
    const pedColors = [0xe11d48, 0x2563eb, 0xf59e0b, 0x10b981, 0xa855f7];
    for (let i = 0; i < 5; i++) {
      const pedMesh = createPedestrianMesh(pedColors[i % pedColors.length]);
      const dir = i % 2 === 0 ? 1 : -1;
      const pedX = -dir * 10.5;
      const pedDist = 135 + i * 170;
      pedMesh.position.set(pedX, 0, -pedDist);
      this.scene.add(pedMesh);
      this.pedestrians.push({
        mesh: pedMesh,
        x: pedX,
        vx: dir * (2.6 + (i % 2) * 0.9),
        distance: pedDist,
        phase: Math.random() * Math.PI * 2,
        scared: false,
        hitCooldown: 0,
        warned: false,
      });
    }

    this.applyWeatherVisuals(this.activeWeatherKey);

    if (this.startGantry) {
      this.startGantry.visible = true;
      this.startGantry.position.set(0, 0, -40);
      const gData = this.startGantry.userData as StartGantryData;
      gData.countdownLights?.forEach((mat) => mat.color.setHex(0x334155));
    }

    // Réinitialise caméra derrière le bus joueur
    this.camera.fov = 66;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(0, 7.6, 15.2);
    this.camera.lookAt(0, 2.3, -24);

    // Remet les effets d'écran & alertes à zéro
    const refs = this.callbacks.getHudRefs();
    if (refs.missileAlertEl) refs.missileAlertEl.classList.add('hidden');
    if (refs.bonusAlertEl) refs.bonusAlertEl.classList.add('hidden');
    if (refs.routeToastEl) refs.routeToastEl.classList.add('hidden');
    if (refs.floatPopupEl) refs.floatPopupEl.classList.add('hidden');
    if (refs.lightningEl) refs.lightningEl.style.opacity = '0';
    if (refs.fxNitroEl) refs.fxNitroEl.style.opacity = '0';
    if (refs.fxSmokeEl) refs.fxSmokeEl.style.opacity = '0';
    if (refs.fxHitEl) refs.fxHitEl.style.opacity = '0';
    if (refs.nitroEl) refs.nitroEl.classList.add('hidden');
    if (refs.shieldEl) refs.shieldEl.classList.add('hidden');

    this.raceTime = 0;
    this.countdownElapsed = 0;
    this.lastCountdownStepIndex = -1;
    this.goBannerTimer = 0;
    this.cameraTrauma = 0;
    this.hitstopTimer = 0;
    this.suspensionBounce = 0;
    this.airY = 0;
    this.airVy = 0;
    this.rainSplashTimer = 0;
    this.lightningTimer = 7 + Math.random() * 6;
    this.lightningFlashAlpha = 0;
    this.lastWarningSec = -1;
    this.damageFlashTimer = 0;
    this.hpShakeTimer = 0;
    this.prevSpeed = 0;
    this.accelPitch = 0;
    this.dustSpawnTimer = 0;
    this.slipstreamWindTimer = 0;
    this.brakeTrailTimer = 0;
    this.nitroSparkTimer = 0;
    this.missileTrailTimer = 0;
    this.victoryFireworksActive = false;
    this.victoryFireworkTimer = 0;
    this.lastZoneName = '';
    this.driftCharge = 0;
    this.wasDrifting = false;
    this.slipstreamActive = false;
    this.passengersBoarded = 0;
    this.raceAriaryCollected = 0;
    this.nearMissCount = 0;
    this.comboCount = 1;
    this.maxComboInRace = 1;
    this.comboTimer = 0;
    this.expressRemainingSec = EXPRESS_INITIAL_TIME_SEC;
    this.eliminationTimerSec = ELIMINATION_INTERVAL_SEC;
    if (this.player) this.player.mesh.visible = this.cameraViewKey !== 'hood';
    this.bonusMsgTimer = 0;
    this.routeToastTimer = 0;
    this.floatPopupTimer = 0;
    this.hornCooldown = 0;
    this.damageSmokeTimer = 0;
    this.voiceGate = createVoiceGateState();
    this.voiceDisplayTimer = 0;
    this.lastIncomingMissile = false;
    this.lastLapNumber = 1;
    this.callbacks.onVoiceCallout?.(null);

    this.callbacks.onPowerupsChange([null, null, null], 0);
    this.setPhase('COUNTDOWN');

    // Déclenche immédiatement le "3" initial du compte à rebours Blur
    this.triggerCountdownStep('3', 0);

    // Met à jour tout de suite les compteurs & les noms flottants sur la grille de départ
    this.updateHUD();
    this.updateRivalNameplates();
    this.drawRadar();
  }

  private triggerCountdownStep(step: CountdownStep, stepIndex: number): void {
    this.lastCountdownStepIndex = stepIndex;
    this.countdownEventKey++;
    this.callbacks.onCountdownChange(step, this.countdownEventKey);

    const gLights = (this.startGantry?.userData as StartGantryData | undefined)?.countdownLights;
    if (step === '3' || step === '2' || step === '1') {
      if (gLights && gLights.length === 3) {
        if (step === '3') {
          gLights[0].color.setHex(0xef4444);
          gLights[1].color.setHex(0x334155);
          gLights[2].color.setHex(0x334155);
        } else if (step === '2') {
          gLights[0].color.setHex(0xf59e0b);
          gLights[1].color.setHex(0xf59e0b);
          gLights[2].color.setHex(0x334155);
        } else {
          gLights[0].color.setHex(0xef4444);
          gLights[1].color.setHex(0xef4444);
          gLights[2].color.setHex(0xef4444);
        }
      }
      this.audio.playCountdownTick(step);
      this.cameraTrauma = Math.max(this.cameraTrauma, step === '1' ? 0.25 : 0.14);
    } else if (step === 'GO') {
      gLights?.forEach((mat) => mat.color.setHex(0x10b981));
      this.audio.playCountdownGo();
      this.cameraTrauma = Math.max(this.cameraTrauma, 0.32);
      this.triggerVoice('start');
    }
  }

  /**
   * Bascule dynamiquement entre les 3 trajets officiels de la ligne 194 (Bleu/Rouge/Vert) :
   * met à jour la couleur inférieure du bus 3D, la girouette, la pancarte pare-brise,
   * les panneaux d'arrêts routiers et le bandeau HUD.
   */
  public switchRoute(targetKey?: RouteKey): void {
    const nextKey = targetKey ?? getNextRouteKey(this.activeRouteKey);
    if (nextKey === this.activeRouteKey && this.player) return;

    this.activeRouteKey = nextKey;
    const route = ROUTES_194[nextKey];
    this.lastZoneName = '';
    this.rebuildRouteLandmarks(nextKey);

    if (this.player) {
      const pData = this.player.mesh.userData as BusMeshUserData;
      pData.lowerBodyMat.color.setHex(route.lowerColorHex);
      pData.girouetteMat.map = this.getGirouetteTexture('194', route.terminusShort, route.lowerColorCss);
      pData.girouetteMat.needsUpdate = true;
      pData.placardMat.map = this.getPlacardTexture('194', route.terminusShort, route.lowerColorCss);
      pData.placardMat.needsUpdate = true;
      this.player.name = route.label;
      this.player.profile = { ...this.player.profile, name: route.label, badgeColor: route.lowerColorCss, stripeColor: route.lowerColorHex };

      const prog = getRouteProgress(this.player.distance, route.stops, route.quartiers);
      this.lastStopIndex = prog.stopIndex;
      this.refreshBusStopSigns(prog.stopIndex);
      this.updateRoadRibbons(this.player.distance);
      this.showRouteToast(`TRAJET ${route.label} · ${route.terminusShort}`);
      this.triggerVoice('route_switch');
    } else {
      this.updateRoadRibbons(this.menuDist);
    }

    this.callbacks.onRouteChange(nextKey);
    this.updateHUD();
  }

  public togglePause(): void {
    const next = resolvePauseTransition(this.phase, this.resumePhase);
    if (!next.changed) return;

    this.audio.init();
    this.clearHeldKeys();

    if (next.nextPhase === 'PAUSED') {
      this.resumePhase = next.nextResumePhase;
      this.audio.silenceLoops();
      this.audio.playPauseToggle(true);
      this.callbacks.onPauseSnapshot(this.createSnapshot(true));
      this.setPhase('PAUSED');
    } else {
      this.audio.playPauseToggle(false);
      this.setPhase(next.nextPhase);
    }
  }

  public restartRace(): void {
    this.startRace(this.selectedBusKey, this.selectedDiffKey);
  }

  public quitToMenu(): void {
    this.clearHeldKeys();
    this.audio.silenceLoops();
    this.callbacks.onCountdownChange(null, this.countdownEventKey + 1);
    this.clearDynamicEntities();

    const refs = this.callbacks.getHudRefs();
    if (refs.missileAlertEl) refs.missileAlertEl.classList.add('hidden');
    if (refs.bonusAlertEl) refs.bonusAlertEl.classList.add('hidden');
    if (refs.fxNitroEl) refs.fxNitroEl.style.opacity = '0';
    if (refs.fxSmokeEl) refs.fxSmokeEl.style.opacity = '0';
    if (refs.fxHitEl) refs.fxHitEl.style.opacity = '0';
    if (refs.nitroEl) refs.nitroEl.classList.add('hidden');
    if (refs.shieldEl) refs.shieldEl.classList.add('hidden');
    this.damageFlashTimer = 0;
    this.victoryFireworksActive = false;

    if (this.startGantry) {
      this.startGantry.visible = true;
      this.startGantry.position.set(0, 0, -40);
    }

    this.voiceDisplayTimer = 0;
    this.callbacks.onVoiceCallout?.(null);
    this.setPhase('MENU');
  }

  public triggerHorn(): void {
    if (this.phase !== 'RACING' || this.hornCooldown > 0 || !this.player) return;
    this.audio.init();
    this.hornCooldown = 1.1;
    this.audio.playHorn(this.activeHornPreset);
    this.triggerVoice('horn');

    this.traffic.forEach((car) => {
      if (!this.player) return;
      const dz = car.distance - this.player.distance;
      const dx = car.x - this.player.x;
      if (dz > 0 && dz < 55 && Math.abs(dx) < 6) {
        car.swerveVx = (dx >= 0 ? 1 : -1) * 14;
      }
    });

    // Fait fuir les piétons qui traversent devant le bus (+Ariary & combo !)
    this.pedestrians.forEach((ped) => {
      if (!this.player || ped.scared) return;
      const dz = ped.distance - this.player.distance;
      if (dz > 0 && dz < 68 && Math.abs(ped.x - this.player.x) < 10) {
        ped.scared = true;
        ped.vx = (ped.x >= this.player.x ? 1 : -1) * 14;
        this.bumpCombo(1);
        this.raceAriaryCollected += 120 * this.comboCount;
        this.showBanner(`PIÉTON ÉCARTÉ ! +${120 * this.comboCount} Ar`);
        this.triggerVoice('pedestrian_cleared');
      }
    });
  }

  public selectPowerupSlot(slotIdx: number, fireIfAlreadySelected: boolean): void {
    if (!this.player || this.phase !== 'RACING') return;
    if (fireIfAlreadySelected && this.player.activeSlot === slotIdx) {
      this.useActivePowerup();
      return;
    }
    this.player.activeSlot = slotIdx;
    this.callbacks.onPowerupsChange([...this.player.slots], this.player.activeSlot);
  }

  public cyclePowerupSlot(): void {
    if (!this.player || this.phase !== 'RACING') return;
    this.player.activeSlot = (this.player.activeSlot + 1) % 3;
    this.callbacks.onPowerupsChange([...this.player.slots], this.player.activeSlot);
  }

  public useActivePowerup(): void {
    if (!this.player || this.phase !== 'RACING') return;
    const slotIdx = this.player.activeSlot;
    const item = this.player.slots[slotIdx];
    if (!item) return;

    this.player.slots[slotIdx] = null;
    this.callbacks.onPowerupsChange([...this.player.slots], this.player.activeSlot);
    this.activatePowerupForRacer(this.player, item.id);
  }

  private activatePowerupForRacer(racer: PlayerEntity | RivalEntity, powerId: PowerupType['id']): void {
    if (powerId === 'missile') {
      this.spawnMissile(racer);
      if (racer.isPlayer) this.triggerVoice('player_fire');
    } else if (powerId === 'shockwave') {
      this.triggerShockwave(racer);
      if (racer.isPlayer) this.triggerVoice('shockwave');
    } else if (powerId === 'nitro') {
      racer.turboTimer = 3.2;
      if (racer.isPlayer) {
        this.cameraTrauma = Math.max(this.cameraTrauma, 0.2);
        this.spawnShockRing(racer.x, racer.mesh.position.z + 2.2, racer.distance, 0x38bdf8, 8.5, 0.38);
        this.spawnSparkBurst(racer.x, 1.0, racer.mesh.position.z + 2.4, 0x67e8f9, 10);
        this.spawnFlashLight(racer.x, 1.4, racer.mesh.position.z + 2.6, 0x38bdf8, 5, 0.32);
        this.showBanner('NITRO "FANDEHANANA MAFY" !');
        this.triggerVoice('nitro');
      }
    } else if (powerId === 'shield') {
      racer.shieldTimer = 6.0;
      if (racer.isPlayer) {
        this.spawnShockRing(racer.x, racer.mesh.position.z, racer.distance, 0xfacc15, 7.5, 0.42);
        this.showBanner('PARE-BUFFLE BÉLIER (6s) !');
        this.triggerVoice('shield');
      }
    } else if (powerId === 'smoke') {
      this.spawnSmokeCloud(racer);
      if (racer.isPlayer) {
        this.showBanner('NUAGE DE FUMÉE DIESEL LÂCHÉ !');
        this.triggerVoice('smoke');
      }
    }
  }

  private spawnFlashLight(x: number, y: number, z: number, colorHex: number, intensity = 8, life = 0.42): void {
    if (this.isSoftwareGl || this.flashLights.length >= 4) return;
    const light = new THREE.PointLight(colorHex, intensity, 26, 2);
    light.position.set(x, y, z);
    this.scene.add(light);
    this.flashLights.push({ light, life, maxLife: life, baseIntensity: intensity });
  }

  private spawnShockRing(
    x: number,
    z: number,
    distance: number,
    colorHex: number,
    maxScale = 10,
    maxLife = 0.45,
    followWorld = false
  ): void {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 1.2, 32),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.28, z);
    this.scene.add(ring);
    this.shockwaves.push({ mesh: ring, distance, life: maxLife, maxLife, maxScale, followWorld });
  }

  private spawnSparkBurst(x: number, y: number, z: number, colorHex = 0xfef08a, count = 10): void {
    const actualCount = this.isSoftwareGl ? Math.max(4, Math.floor(count * 0.6)) : count;
    const geo = new THREE.BoxGeometry(0.22, 0.22, 0.55);
    const palette = [colorHex, 0xfef9c3, 0xf59e0b];
    for (let i = 0; i < actualCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        transparent: true,
        opacity: 0.95,
      });
      const spark = new THREE.Mesh(geo, mat);
      spark.position.set(x, y, z);
      this.scene.add(spark);
      const maxLife = 0.26 + Math.random() * 0.24;
      this.particles.push({
        mesh: spark,
        vx: (Math.random() - 0.5) * 18,
        vy: 3.5 + Math.random() * 10,
        vz: (Math.random() - 0.5) * 16,
        life: maxLife,
        maxLife,
        gravity: 26,
        spin: 12,
        fadeOut: true,
      });
    }
  }

  private spawnPickupBurst(x: number, y: number, z: number, colorHex: number): void {
    const dist = this.player ? this.player.distance - z : 0;
    this.spawnShockRing(x, z, dist, colorHex, 6.2, 0.36);
    this.spawnFlashLight(x, y + 0.5, z, colorHex, 5.5, 0.32);

    const count = this.isSoftwareGl ? 6 : 12;
    const geo = new THREE.OctahedronGeometry(0.24, 0);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const mat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xfef9c3 : colorHex, transparent: true, opacity: 0.95 });
      const pt = new THREE.Mesh(geo, mat);
      pt.position.set(x, y, z);
      this.scene.add(pt);
      const maxLife = 0.42 + Math.random() * 0.22;
      this.particles.push({
        mesh: pt,
        vx: Math.cos(angle) * (4.5 + Math.random() * 3.5),
        vy: 5.5 + Math.random() * 5.5,
        vz: Math.sin(angle) * (4.5 + Math.random() * 3.5),
        life: maxLife,
        maxLife,
        gravity: 10,
        spin: 9,
        fadeOut: true,
      });
    }
  }

  private spawnVictoryFirework(): void {
    const colors = [0xfc3d32, 0xf8fafc, 0x007e3a, 0xf4c414];
    const baseColor = colors[Math.floor(Math.random() * colors.length)];
    const px = this.player ? this.player.x : 0;
    const side = Math.random() < 0.5 ? -1 : 1;
    const fx = px + side * (11 + Math.random() * 9);
    const fy = 4.2 + Math.random() * 5.2;
    const fz = -28 - Math.random() * 14;

    this.spawnFlashLight(fx, fy, fz, baseColor, 10, 0.55);

    const count = this.isSoftwareGl ? 16 : 28;
    const geo = new THREE.OctahedronGeometry(0.46, 0);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 7.5 + Math.random() * 12;
      const c = i % 4 === 0 ? colors[(i + 1) % colors.length] : baseColor;
      const mat = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 1 });
      const spark = new THREE.Mesh(geo, mat);
      spark.position.set(fx, fy, fz);
      this.scene.add(spark);
      const maxLife = 1.2 + Math.random() * 0.7;
      this.particles.push({
        mesh: spark,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed + 2.5,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        life: maxLife,
        maxLife,
        gravity: 7.5,
        spin: 8,
        fadeOut: true,
      });
    }
  }

  private triggerShockwave(owner: PlayerEntity | RivalEntity): void {
    this.audio.playShockwave();
    if (owner.isPlayer) {
      this.showBanner('KLAXON ONDE DE CHOC !');
      this.cameraTrauma = Math.max(this.cameraTrauma, 0.3);
    }

    const group = new THREE.Group();
    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.12, 1.42, 36),
      new THREE.MeshBasicMaterial({
        color: 0x67e8f9,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.76,
        depthWrite: false,
      })
    );
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.88, 2.24, 36),
      new THREE.MeshBasicMaterial({
        color: 0x3b82f6,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      })
    );
    group.add(innerRing, outerRing);
    group.rotation.x = -Math.PI / 2;
    group.position.set(owner.x, 0.35, owner.mesh.position.z);
    this.scene.add(group);
    this.shockwaves.push({
      mesh: group,
      distance: owner.distance,
      life: 0.56,
      maxLife: 0.56,
      maxScale: 13.5,
    });
    this.spawnFlashLight(owner.x, 1.6, owner.mesh.position.z, 0x38bdf8, 8.5, 0.45);
    this.spawnSparkBurst(owner.x, 1.1, owner.mesh.position.z, 0x67e8f9, 14);

    const radius = 26;
    this.traffic.forEach((car) => {
      const dz = car.distance - owner.distance;
      const dx = car.x - owner.x;
      if (Math.hypot(dx, dz) < radius) {
        car.swerveVx = (dx >= 0 ? 1 : -1) * 26;
        car.distance += 10;
      }
    });

    if (!this.player) return;
    const allBuses: Array<PlayerEntity | RivalEntity> = [this.player, ...this.rivals];
    allBuses.forEach((other) => {
      if (other === owner || other.eliminated) return;
      const dz = other.distance - owner.distance;
      const dx = other.x - owner.x;
      if (Math.hypot(dx, dz) < radius) {
        other.x += (dx >= 0 ? 1 : -1) * 4.5;
        other.speed *= 0.65;
        if (other.shieldTimer <= 0) other.hp -= 18;
      }
    });
  }

  private spawnSmokeCloud(owner: PlayerEntity | RivalEntity): void {
    if (!this.player) return;
    const group = new THREE.Group();
    const tones = [0x1f2937, 0x334155, 0x475569, 0x111827];
    const puffCount = this.isSoftwareGl ? 5 : 8;
    for (let i = 0; i < puffCount; i++) {
      const puffMat = new THREE.MeshBasicMaterial({
        color: tones[i % tones.length],
        transparent: true,
        opacity: 0.72 + Math.random() * 0.16,
      });
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(1.55 + Math.random() * 0.95, 1), puffMat);
      puff.position.set(
        (Math.random() - 0.5) * 4.4,
        1.1 + Math.random() * 1.5,
        (Math.random() - 0.5) * 3.6
      );
      group.add(puff);
    }
    const dropDist = owner.distance - 5;
    group.position.set(owner.x, 0, -(dropDist - this.player.distance));
    this.scene.add(group);

    this.smokeClouds.push({
      mesh: group,
      owner,
      x: owner.x,
      distance: dropDist,
      life: 7.5,
      maxLife: 7.5,
    });
  }

  private spawnMissile(owner: PlayerEntity | RivalEntity): void {
    this.audio.playMissile();
    const group = new THREE.Group();
    const bodyColor = owner.isPlayer ? 0xef4444 : 0xf97316;

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.24, 1.85, 10),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.28 })
    );
    body.rotation.x = Math.PI / 2;
    group.add(body);

    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.23, 0.72, 10),
      new THREE.MeshBasicMaterial({ color: bodyColor })
    );
    nose.rotation.x = -Math.PI / 2;
    nose.position.z = -1.26;
    group.add(nose);

    const finGeo = new THREE.BoxGeometry(0.76, 0.08, 0.42);
    const finMat = new THREE.MeshBasicMaterial({ color: bodyColor });
    const finH = new THREE.Mesh(finGeo, finMat);
    finH.position.z = 0.72;
    group.add(finH);
    const finV = new THREE.Mesh(finGeo, finMat);
    finV.rotation.z = Math.PI / 2;
    finV.position.z = 0.72;
    group.add(finV);

    const thruster = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.95, 8),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
    );
    thruster.rotation.x = Math.PI / 2;
    thruster.position.z = 1.38;
    group.add(thruster);

    group.position.set(owner.x, 1.25, owner.mesh.position.z - 3.5);
    this.scene.add(group);

    let lockedTarget: PlayerEntity | RivalEntity | null = null;
    let bestDist = 140;
    const candidates: Array<PlayerEntity | RivalEntity> = this.player ? [this.player, ...this.rivals] : [...this.rivals];
    candidates.forEach((c) => {
      if (c === owner || c.eliminated) return;
      const dz = c.distance - owner.distance;
      if (dz > 2 && dz < bestDist) {
        bestDist = dz;
        lockedTarget = c;
      }
    });

    this.missiles.push({
      mesh: group,
      owner,
      target: lockedTarget,
      x: owner.x,
      distance: owner.distance + 4,
      speed: 108,
      life: 3.0,
    });
  }

  private spawnExplosion(x: number, y: number, z: number, colorHex = 0xf97316): void {
    this.audio.playExplosion();
    this.cameraTrauma = Math.max(this.cameraTrauma, 0.44);
    this.hitstopTimer = Math.max(this.hitstopTimer, 0.045);

    const dist = this.player ? this.player.distance - z : 0;
    this.spawnFlashLight(x, y + 1.2, z, 0xffedd5, 11, 0.46);
    this.spawnShockRing(x, z, dist, 0xfb923c, 10.5, 0.42);

    // 1. Flash blanc-jaune central
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.98 })
    );
    core.position.set(x, y, z);
    this.scene.add(core);
    this.particles.push({
      mesh: core,
      vx: 0,
      vy: 1.5,
      vz: 0,
      life: 0.24,
      maxLife: 0.24,
      gravity: 0,
      growRate: 5.5,
      fadeOut: true,
    });

    // 2. Boule de feu orange/rouge
    const fireballCount = this.isSoftwareGl ? 3 : 5;
    const firePalette = [0xf97316, 0xef4444, 0xfacc15];
    for (let i = 0; i < fireballCount; i++) {
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.85 + Math.random() * 0.45, 0),
        new THREE.MeshBasicMaterial({
          color: firePalette[i % firePalette.length],
          transparent: true,
          opacity: 0.92,
        })
      );
      puff.position.set(x + (Math.random() - 0.5) * 1.4, y + Math.random() * 0.8, z + (Math.random() - 0.5) * 1.4);
      this.scene.add(puff);
      const maxLife = 0.4 + Math.random() * 0.22;
      this.particles.push({
        mesh: puff,
        vx: (Math.random() - 0.5) * 6.5,
        vy: 3.5 + Math.random() * 5.0,
        vz: (Math.random() - 0.5) * 6.5,
        life: maxLife,
        maxLife,
        gravity: 2.5,
        growRate: 2.8,
        spin: 5,
        fadeOut: true,
      });
    }

    // 3. Fumée sombre qui monte
    const smokeCount = this.isSoftwareGl ? 3 : 6;
    const smokeGeo = new THREE.DodecahedronGeometry(0.9, 0);
    for (let i = 0; i < smokeCount; i++) {
      const s = new THREE.Mesh(
        smokeGeo,
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0x1f2937 : 0x374151,
          transparent: true,
          opacity: 0.72,
        })
      );
      s.position.set(x + (Math.random() - 0.5) * 2.0, y + 0.5 + Math.random() * 0.8, z + (Math.random() - 0.5) * 2.0);
      this.scene.add(s);
      const maxLife = 0.75 + Math.random() * 0.4;
      this.particles.push({
        mesh: s,
        vx: (Math.random() - 0.5) * 4,
        vy: 5.5 + Math.random() * 4.5,
        vz: (Math.random() - 0.5) * 4,
        life: maxLife,
        maxLife,
        gravity: -1.5,
        growRate: 2.2,
        spin: 2.4,
        fadeOut: true,
      });
    }

    // 4. Éclats/débris colorés tournoyants
    const shardGeo = new THREE.BoxGeometry(0.46, 0.28, 0.58);
    const shardCount = this.isSoftwareGl ? 8 : 16;
    const shardColors = [colorHex, 0xfef08a, 0x334155, 0xef4444];
    for (let i = 0; i < shardCount; i++) {
      const shardMat = new THREE.MeshBasicMaterial({
        color: shardColors[i % shardColors.length],
        transparent: true,
        opacity: 1,
      });
      const p = new THREE.Mesh(shardGeo, shardMat);
      p.position.set(x, y, z);
      this.scene.add(p);
      const maxLife = 0.65 + Math.random() * 0.35;
      this.particles.push({
        mesh: p,
        vx: (Math.random() - 0.5) * 24,
        vy: 6 + Math.random() * 14,
        vz: (Math.random() - 0.5) * 24,
        life: maxLife,
        maxLife,
        gravity: 22,
        spin: 12,
        fadeOut: true,
      });
    }
  }

  private spawnDriftEffects(x: number, w: number): void {
    const markGeo = new THREE.PlaneGeometry(0.35, 1.8);
    const markMat = new THREE.MeshBasicMaterial({ color: 0x090d16, transparent: true, opacity: 0.72 });
    [-w * 0.45, w * 0.45].forEach((offsetX) => {
      const mark = new THREE.Mesh(markGeo, markMat);
      mark.rotation.x = -Math.PI / 2;
      mark.position.set(x + offsetX, 0.032, 1.8);
      this.scene.add(mark);
      this.skidMarks.push({ mesh: mark, life: 1.35 });
    });

    const smoke = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.45, 0),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.58 })
    );
    smoke.position.set(x + (Math.random() - 0.5) * w, 0.42, 2.2);
    this.scene.add(smoke);
    this.particles.push({
      mesh: smoke,
      vx: (Math.random() - 0.5) * 3,
      vy: 2.5,
      vz: 6,
      life: 0.48,
      maxLife: 0.48,
      gravity: -1.5,
      growRate: 1.8,
      fadeOut: true,
    });

    // Étincelles orange-or sous les roues arrière en drift
    if (!this.isSoftwareGl || Math.random() < 0.5) {
      const sparkSide = Math.random() < 0.5 ? -w * 0.44 : w * 0.44;
      const spark = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.16, 0.5),
        new THREE.MeshBasicMaterial({ color: this.driftCharge >= 0.72 ? 0x67e8f9 : 0xfbbf24, transparent: true, opacity: 0.95 })
      );
      spark.position.set(x + sparkSide, 0.2, 2.3);
      this.scene.add(spark);
      this.particles.push({
        mesh: spark,
        vx: (Math.random() - 0.5) * 4.5,
        vy: 2.6 + Math.random() * 2.4,
        vz: 12 + Math.random() * 4,
        life: 0.22,
        maxLife: 0.22,
        gravity: 16,
        spin: 8,
        fadeOut: true,
      });
    }
  }

  private updateParticlesAndLights(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      const grav = pt.gravity ?? 20;
      pt.vy -= grav * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y = Math.max(0.08, pt.mesh.position.y + pt.vy * dt);
      pt.mesh.position.z += pt.vz * dt;
      if (pt.spin) {
        pt.mesh.rotation.x += pt.spin * dt;
        pt.mesh.rotation.y += pt.spin * 0.7 * dt;
      }
      if (pt.growRate) {
        const growth = 1 + pt.growRate * (1 - Math.max(0, pt.life / pt.maxLife));
        const base = pt.initialScale ?? 1;
        pt.mesh.scale.setScalar(base * growth);
      }
      if (pt.fadeOut) {
        const mat = pt.mesh.material as THREE.MeshBasicMaterial;
        if (mat && mat.transparent) {
          mat.opacity = Math.max(0, pt.life / pt.maxLife);
        }
      }
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.flashLights.length - 1; i >= 0; i--) {
      const fl = this.flashLights[i];
      fl.life -= dt;
      fl.light.intensity = fl.baseIntensity * Math.max(0, fl.life / fl.maxLife);
      if (fl.life <= 0) {
        this.scene.remove(fl.light);
        this.flashLights.splice(i, 1);
      }
    }
  }

  private showBanner(text: string): void {
    const el = this.callbacks.getHudRefs().bonusAlertEl;
    if (!el) return;
    el.textContent = text;
    el.classList.remove('hidden');
    this.bonusMsgTimer = 2.0;
  }

  private showRouteToast(text: string): void {
    const el = this.callbacks.getHudRefs().routeToastEl;
    if (!el) {
      this.showBanner(text);
      return;
    }
    el.textContent = text;
    el.classList.remove('hidden');
    this.routeToastTimer = 2.6;
  }

  private showFloatingPopup(text: string, colorCss = '#facc15'): void {
    const el = this.callbacks.getHudRefs().floatPopupEl;
    if (!el) return;
    el.textContent = text;
    el.style.color = colorCss;
    el.classList.remove('hidden', 'float-popup-anim');
    void el.offsetWidth;
    el.classList.add('float-popup-anim');
    this.floatPopupTimer = 1.15;
  }

  private triggerVoice(event: VoiceEventKey): void {
    const nowMs = performance.now();
    if (!canTriggerVoice(this.voiceGate, event, nowMs)) return;

    const spec = MALAGASY_VOICES[event];
    const picked = pickVoiceLineWithIndex(event);
    recordVoiceTrigger(this.voiceGate, event, nowMs);

    this.voiceCalloutKey++;
    this.voiceDisplayTimer = 2.8;
    this.callbacks.onVoiceCallout?.({
      text: picked.text,
      tag: spec.tag,
      colorCss: spec.colorCss,
      key: this.voiceCalloutKey,
    });

    this.audio.playRadioChirp(spec.priority);
    this.audio.playCustomVoice(event, picked.index, picked.text, spec.priority);
  }

  private updateRoadRibbons(refDist: number): number {
    const rows = 56;
    const zNear = 68;
    const stepZ = 8;
    const roadPos = this.roadRibbonMesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    const roadUv = this.roadRibbonMesh.geometry.getAttribute('uv') as THREE.BufferAttribute;
    const curbLPos = this.curbRibbonL.geometry.getAttribute('position') as THREE.BufferAttribute;
    const curbRPos = this.curbRibbonR.geometry.getAttribute('position') as THREE.BufferAttribute;
    const curbLCol = this.curbRibbonL.geometry.getAttribute('color') as THREE.BufferAttribute;
    const curbRCol = this.curbRibbonR.geometry.getAttribute('color') as THREE.BufferAttribute;
    const swLPos = this.sidewalkRibbonL.geometry.getAttribute('position') as THREE.BufferAttribute;
    const swRPos = this.sidewalkRibbonR.geometry.getAttribute('position') as THREE.BufferAttribute;
    const shLPos = this.shoulderRibbonL.geometry.getAttribute('position') as THREE.BufferAttribute;
    const shRPos = this.shoulderRibbonR.geometry.getAttribute('position') as THREE.BufferAttribute;

    const rk = this.activeRouteKey;
    const stripePhase = Math.floor(refDist / 8);
    let minRoadY = 0;

    for (let i = 0; i < rows; i++) {
      const z = zNear - i * stepZ;
      const targetD = refDist - z;
      const off = computeRelativeRoadOffset(refDist, targetD, rk);
      const tSample = sampleTrack(targetD, TRACK_LENGTH, rk);
      const hw = tSample.halfWidth;
      if (off.y < minRoadY) minRoadY = off.y;

      const v0 = i * 2;
      const v1 = v0 + 1;

      // Chaussée bitumée continue (zéro fissure sur les côtes)
      roadPos.setXYZ(v0, off.x - hw, off.y, z);
      roadPos.setXYZ(v1, off.x + hw, off.y, z);
      const uvY = targetD * 0.045;
      roadUv.setXY(v0, 0, uvY);
      roadUv.setXY(v1, 1, uvY);

      // Bordures continues bicolores rouge/blanc (légèrement surélevées)
      const curbW = 0.65;
      curbLPos.setXYZ(v0, off.x - hw - curbW, off.y + 0.18, z);
      curbLPos.setXYZ(v1, off.x - hw, off.y + 0.04, z);
      curbRPos.setXYZ(v0, off.x + hw, off.y + 0.04, z);
      curbRPos.setXYZ(v1, off.x + hw + curbW, off.y + 0.18, z);

      const isRed = ((i + stripePhase) & 1) === 0;
      const cr = isRed ? 0.76 : 0.91;
      const cg = isRed ? 0.25 : 0.90;
      const cb = isRed ? 0.06 : 0.89;
      curbLCol.setXYZ(v0, cr, cg, cb);
      curbLCol.setXYZ(v1, cr, cg, cb);
      curbRCol.setXYZ(v0, cr, cg, cb);
      curbRCol.setXYZ(v1, cr, cg, cb);

      // Trottoirs béton continus
      const swOuter = hw + 4.8;
      swLPos.setXYZ(v0, off.x - swOuter, off.y + 0.16, z);
      swLPos.setXYZ(v1, off.x - hw - curbW, off.y + 0.18, z);
      swRPos.setXYZ(v0, off.x + hw + curbW, off.y + 0.18, z);
      swRPos.setXYZ(v1, off.x + swOuter, off.y + 0.16, z);

      // Talus latéraux empêchant tout jour vide sous la chaussée (creusés sous le Pont de Tetezana pour voir l'Ikopa)
      const shOuter = hw + 38;
      if (tSample.isBridge) {
        shLPos.setXYZ(v0, off.x - shOuter, off.y - 0.55, z);
        shLPos.setXYZ(v1, off.x - swOuter, off.y - 0.55, z);
        shRPos.setXYZ(v0, off.x + swOuter, off.y - 0.55, z);
        shRPos.setXYZ(v1, off.x + shOuter, off.y - 0.55, z);
      } else {
        shLPos.setXYZ(v0, off.x - shOuter, off.y - 0.18, z);
        shLPos.setXYZ(v1, off.x - swOuter, off.y + 0.12, z);
        shRPos.setXYZ(v0, off.x + swOuter, off.y + 0.12, z);
        shRPos.setXYZ(v1, off.x + shOuter, off.y - 0.18, z);
      }
    }

    roadPos.needsUpdate = true;
    roadUv.needsUpdate = true;
    curbLPos.needsUpdate = true;
    curbRPos.needsUpdate = true;
    curbLCol.needsUpdate = true;
    curbRCol.needsUpdate = true;
    swLPos.needsUpdate = true;
    swRPos.needsUpdate = true;
    shLPos.needsUpdate = true;
    shRPos.needsUpdate = true;

    this.roadRibbonMesh.geometry.computeVertexNormals();
    return minRoadY;
  }

  private scrollRoad(delta: number): void {
    const refDist = this.player ? this.player.distance : this.menuDist;
    const rk = this.activeRouteKey;
    const minRoadY = this.updateRoadRibbons(refDist);

    // Garde-corps métalliques du pont court Tetezana inclinés à la pente
    this.bridgeRailings.forEach((rail, idx) => {
      let z = this.bridgeRailingZs[idx] + delta;
      if (z > 60) z -= 440;
      this.bridgeRailingZs[idx] = z;
      const targetD = refDist - z;
      const off = computeRelativeRoadOffset(refDist, targetD, rk);
      const tSample = sampleTrack(targetD, TRACK_LENGTH, rk);
      rail.position.set(off.x, off.y, z);
      rail.rotation.x = Math.atan(tSample.slope);
      rail.visible = tSample.isBridge;
    });

    // Rivière courte passant STRICTEMENT sous le Pont de Tetezana (s ≈ 116m)
    const lapDist = ((refDist % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
    let bridgeRelD = 116 - lapDist;
    if (bridgeRelD < -120) bridgeRelD += TRACK_LENGTH;
    if (bridgeRelD > TRACK_LENGTH - 120) bridgeRelD -= TRACK_LENGTH;
    if (bridgeRelD > -80 && bridgeRelD < 360) {
      const bOff = computeRelativeRoadOffset(refDist, refDist + bridgeRelD, rk);
      this.bridgeWaterCrossing.position.set(bOff.x, bOff.y, -bridgeRelD);
      this.bridgeWaterCrossing.visible = true;
    } else {
      this.bridgeWaterCrossing.visible = false;
    }

    if (this.groundMesh) {
      this.groundMesh.position.y = Math.min(-0.22, minRoadY - 0.28);
    }

    this.neonPairs.forEach((n) => {
      n.position.z += delta;
      if (n.position.z > 60) n.position.z -= 432;
      const off = computeRelativeRoadOffset(refDist, refDist - n.position.z, rk);
      n.position.x = off.x;
      n.position.y = off.y;
    });

    this.dashes.forEach((d) => {
      d.position.z += delta;
      if (d.position.z > 60) d.position.z -= 420;
      const ud = d.userData as { baseX?: number; baseY?: number };
      const targetD = refDist - d.position.z;
      const off = computeRelativeRoadOffset(refDist, targetD, rk);
      const tSample = sampleTrack(targetD, TRACK_LENGTH, rk);
      d.position.x = (ud.baseX ?? d.position.x) + off.x;
      d.position.y = (ud.baseY ?? 0.055) + off.y;
      d.rotation.x = -Math.PI / 2 + Math.atan(tSample.slope);
    });

    this.sceneryPool.forEach((s) => {
      s.position.z += delta;
      if (s.position.z > 60) s.position.z -= 440;
      const ud = s.userData as { baseX?: number; baseY?: number; isHouse?: boolean };
      if (ud.baseX === undefined) {
        ud.baseX = s.position.x;
        ud.baseY = s.position.y;
      }
      const targetD = refDist - s.position.z;
      const off = computeRelativeRoadOffset(refDist, targetD, rk);
      const tSample = sampleTrack(targetD, TRACK_LENGTH, rk);
      s.position.x = ud.baseX + off.x;
      s.position.y = (ud.baseY ?? 0) + off.y;

      const sSide = ud.baseX >= 0 ? 1 : -1;
      let blocked = false;

      // Ne jamais poser de maisons ni d'échoppes dans la traversée d'eau du Pont de Tetezana ni dans l'Ikopa (Route Digue)
      if (ud.isHouse) {
        const sMod = ((targetD % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH;
        if (sMod >= 80 && sMod <= 152 && Math.abs(ud.baseX) < 62) {
          blocked = true;
        } else if (tSample.hasSideRiver && sSide === -1) {
          blocked = true;
        }
      }

      // Masque les arbres/gargotes/maisons proches s'ils empiètent sur la façade d'un monument ou d'une entreprise
      if (!blocked && Math.abs(ud.baseX) < 52) {
        for (let i = 0; i < this.routeLandmarksPool.length; i++) {
          const lm = this.routeLandmarksPool[i];
          const lmUd = lm.userData as { baseX?: number; clearanceZ?: number };
          const lmX = lmUd.baseX ?? lm.position.x;
          if (Math.abs(lmX) < 1) continue; // rivière lointaine
          const lmSide = lmX >= 0 ? 1 : -1;
          const radius = ud.isHouse ? (lmUd.clearanceZ ?? 28) : 26;
          if (lmSide === sSide && Math.abs(lm.position.z - s.position.z) < radius) {
            if (!ud.isHouse || Math.abs(ud.baseX) < (lmUd.clearanceZ ? lmUd.clearanceZ + 8 : 42)) {
              blocked = true;
              break;
            }
          }
        }
      }
      s.visible = !blocked;
    });

    this.landmarksPool.forEach((lm) => {
      lm.position.z += delta;
      if (lm.position.z > 80) lm.position.z -= TRACK_LENGTH;
      const ud = lm.userData as { baseX?: number; baseY?: number };
      if (ud.baseX === undefined) {
        ud.baseX = lm.position.x;
        ud.baseY = lm.position.y;
      }
      const off = computeRelativeRoadOffset(refDist, refDist - lm.position.z, rk);
      lm.position.x = ud.baseX + off.x;
      lm.position.y = (ud.baseY ?? 0) + off.y;
    });

    this.routeLandmarksPool.forEach((lm) => {
      lm.position.z += delta;
      if (lm.position.z > 140) lm.position.z -= TRACK_LENGTH;
      const ud = lm.userData as { baseX?: number; baseY?: number };
      if (ud.baseX === undefined) {
        ud.baseX = lm.position.x;
        ud.baseY = lm.position.y;
      }
      const off = computeRelativeRoadOffset(refDist, refDist - lm.position.z, rk);
      lm.position.x = ud.baseX + off.x;
      lm.position.y = (ud.baseY ?? 0) + off.y;
    });

    if (this.cloudsGroup) {
      this.cloudsGroup.children.forEach((cloud, idx) => {
        cloud.position.x += (0.8 + (idx % 3) * 0.4) * (delta > 0 ? 0.04 : 0.02);
        if (cloud.position.x > 260) cloud.position.x = -260;
      });
    }
    if (this.rainLines && this.rainLines.visible) {
      const posAttr = this.rainLines.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i += 2) {
        let y = posAttr.getY(i) - 0.9;
        if (y < 0) y = 26;
        posAttr.setY(i, y);
        posAttr.setY(i + 1, y - 1.9);
      }
      posAttr.needsUpdate = true;
    }
  }

  private updateMenu(dt: number): void {
    this.menuElapsed += dt;
    this.menuDist += 18 * dt;
    this.scrollRoad(18 * dt);
    const sway = Math.sin(this.menuElapsed * 0.35) * 5.2;
    const height = 8.4 + Math.sin(this.menuElapsed * 0.5) * 0.8;
    this.camera.position.set(sway, height, 18);
    this.camera.lookAt(sway * 0.25, 3.0, -45);
    this.audio.updateContinuous(0, false, false);
  }

  private updateCountdown(dt: number): void {
    if (!this.player) return;

    this.countdownElapsed += dt;
    const info = getCountdownStep(this.countdownElapsed);

    // Permet au joueur de faire rugir son moteur au départ ("revving")
    const revving =
      this.keys.has('KeyW') || this.keys.has('KeyZ') || this.keys.has('ArrowUp');
    const idleRatio = revving ? 0.42 + Math.sin(this.countdownElapsed * 22) * 0.08 : 0.14;
    this.audio.updateContinuous(idleRatio, false, true);

    // Petite vibration des moteurs sur la grille
    const pShake = revving ? Math.sin(this.countdownElapsed * 48) * 0.035 : 0;
    this.player.mesh.position.set(this.player.x, Math.abs(pShake), 0);

    // Caisses bonus qui tournent gentiment au-dessus de leur halo au sol
    this.orbs.forEach((orb) => {
      const ud = orb.mesh.userData as { cube?: THREE.Mesh; ring?: THREE.Mesh; groundHalo?: THREE.Mesh };
      if (ud.cube) {
        ud.cube.rotation.y += dt * 2.1;
        ud.cube.rotation.x = Math.sin(this.countdownElapsed * 2.2 + orb.distance) * 0.14;
        ud.cube.position.y = 1.45 + Math.sin(this.countdownElapsed * 3.5 + orb.distance) * 0.2;
      }
      if (ud.ring) {
        ud.ring.rotation.z += dt * 2.6;
        ud.ring.position.y = 1.45 + Math.sin(this.countdownElapsed * 3.5 + orb.distance) * 0.2;
      }
    });

    // Approche cinématique façon Blur pendant 3 - 2 - 1 (+ recul adaptatif portrait/tablette)
    const framing = computeResponsiveCameraFraming(64, this.camera.aspect, this.cameraViewKey);
    const t = Math.min(1, this.countdownElapsed / 2.76);
    const camZ = 19.5 - t * 4.5 + framing.extraZ;
    const camY = 9.2 - t * 1.4 + framing.extraY;
    this.camera.fov = framing.fov;
    this.camera.updateProjectionMatrix();
    this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 1.8);
    const shake = this.cameraTrauma * this.cameraTrauma * 0.65;
    this.camera.position.set(
      (Math.random() - 0.5) * shake,
      camY + (Math.random() - 0.5) * shake * 0.5,
      camZ
    );
    this.camera.lookAt(0, 2.35, -26);

    if (info.shouldStartRace) {
      this.triggerCountdownStep('GO', 3);
      this.goBannerTimer = COUNTDOWN_GO_BANNER_SEC;

      // Boost de départ arcade si le joueur maintient l'accélérateur au moment du "GO !"
      if (revving) {
        this.player.speed = this.player.profile.maxSpeed * 0.34;
        this.player.turboTimer = 0.85;
        this.showBanner('DÉPART PARFAIT !');
      }
      this.setPhase('RACING');
    } else if (info.stepIndex !== this.lastCountdownStepIndex && info.step) {
      this.triggerCountdownStep(info.step, info.stepIndex);
    }

    this.updateHUD();
    this.updateRivalNameplates();
    this.drawRadar();
  }

  private updateRacing(dt: number): void {
    if (!this.player) return;

    // Efface progressivement le bandeau "GO !"
    if (this.goBannerTimer > 0) {
      this.goBannerTimer -= dt;
      if (this.goBannerTimer <= 0) {
        this.callbacks.onCountdownChange(null, this.countdownEventKey + 1);
      }
    }

    // Mini hitstop sur grosse explosion tout en laissant le shake caméra tourner
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 1.6);
      return;
    }

    this.raceTime += dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.comboCount = 1;
      }
    }
    if (this.hornCooldown > 0) this.hornCooldown -= dt;
    if (this.bonusMsgTimer > 0) {
      this.bonusMsgTimer -= dt;
      if (this.bonusMsgTimer <= 0) {
        const el = this.callbacks.getHudRefs().bonusAlertEl;
        if (el) el.classList.add('hidden');
      }
    }
    if (this.routeToastTimer > 0) {
      this.routeToastTimer -= dt;
      if (this.routeToastTimer <= 0) {
        const el = this.callbacks.getHudRefs().routeToastEl;
        if (el) el.classList.add('hidden');
      }
    }
    if (this.floatPopupTimer > 0) {
      this.floatPopupTimer -= dt;
      if (this.floatPopupTimer <= 0) {
        const el = this.callbacks.getHudRefs().floatPopupEl;
        if (el) el.classList.add('hidden');
      }
    }

    // Minuteries spécifiques aux modes Express & Élimination (+ bip d'alerte 10s)
    if (this.activeModeKey === 'express') {
      this.expressRemainingSec = Math.max(0, this.expressRemainingSec - dt);
      const ceilSec = Math.ceil(this.expressRemainingSec);
      if (ceilSec <= 10 && ceilSec >= 1 && ceilSec !== this.lastWarningSec) {
        this.lastWarningSec = ceilSec;
        this.audio.playCountdownTick(ceilSec <= 3 ? '1' : '2');
      } else if (ceilSec > 10) {
        this.lastWarningSec = -1;
      }
      if (this.expressRemainingSec <= 0) {
        this.finishRace(true);
        return;
      }
    } else if (this.activeModeKey === 'elimination') {
      this.eliminationTimerSec -= dt;
      const ceilSec = Math.ceil(this.eliminationTimerSec);
      if (ceilSec <= 10 && ceilSec >= 1 && ceilSec !== this.lastWarningSec) {
        this.lastWarningSec = ceilSec;
        this.audio.playCountdownTick(ceilSec <= 3 ? '1' : '2');
      } else if (ceilSec > 10) {
        this.lastWarningSec = -1;
      }
      if (this.eliminationTimerSec <= 0) {
        this.eliminationTimerSec = ELIMINATION_INTERVAL_SEC;
        this.lastWarningSec = -1;
        const racers = [this.player!, ...this.rivals];
        const target = findLastActiveRacer(racers);
        if (target) {
          target.eliminated = true;
          if (target.isPlayer) {
            this.finishRace(false);
            return;
          }
          this.showBanner(`${target.name.toUpperCase()} ÉLIMINÉ !`);
          this.audio.playRivalEliminatedHit();
          this.triggerVoice('elimination_cut');
          const aliveRivals = this.rivals.filter((r) => !r.eliminated);
          if (aliveRivals.length === 0) {
            this.finishRace(true);
            return;
          }
        }
      }
    }

    const p = this.player;
    const prof = p.profile;
    const pData = p.mesh.userData as BusMeshUserData;

    if (p.turboTimer > 0) p.turboTimer = Math.max(0, p.turboTimer - dt);
    if (p.shieldTimer > 0) p.shieldTimer = Math.max(0, p.shieldTimer - dt);
    if (p.blindTimer > 0) p.blindTimer = Math.max(0, p.blindTimer - dt);
    const prevFlash = this.damageFlashTimer;
    if (this.damageFlashTimer > 0) this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt);
    if (this.damageFlashTimer > prevFlash + 0.05) {
      this.hpShakeTimer = 0.36;
    }
    if (this.hpShakeTimer > 0) this.hpShakeTimer = Math.max(0, this.hpShakeTimer - dt);

    pData.shieldMesh.visible = p.shieldTimer > 0;
    const isNitroOn = p.turboTimer > 0;
    pData.nitroFlame.visible = isNitroOn;
    pData.nitroFlame2.visible = isNitroOn;
    if (isNitroOn) {
      const pulse = 0.88 + Math.sin(this.raceTime * 48) * 0.28 + Math.random() * 0.14;
      pData.nitroFlame.scale.set(1, pulse, 1);
      pData.nitroFlame2.scale.set(1, pulse * 0.96, 1);
      this.nitroSparkTimer -= dt;
      if (this.nitroSparkTimer <= 0) {
        this.nitroSparkTimer = this.isSoftwareGl ? 0.08 : 0.04;
        const side = Math.random() < 0.5 ? -0.58 : 0.58;
        const spark = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, 0.18, 0.65),
          new THREE.MeshBasicMaterial({
            color: Math.random() < 0.55 ? 0x67e8f9 : 0xfacc15,
            transparent: true,
            opacity: 0.95,
          })
        );
        spark.position.set(p.x + side, 0.52 + (Math.random() - 0.5) * 0.2, 3.0);
        this.scene.add(spark);
        this.particles.push({
          mesh: spark,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 0.8 + Math.random() * 1.4,
          vz: 16 + Math.random() * 6,
          life: 0.24,
          maxLife: 0.24,
          gravity: 3,
          fadeOut: true,
        });
      }
    }

    const refs = this.callbacks.getHudRefs();
    if (refs.shieldEl) refs.shieldEl.classList.toggle('hidden', p.shieldTimer <= 0);
    if (refs.nitroEl) refs.nitroEl.classList.toggle('hidden', p.turboTimer <= 0);
    if (refs.fxNitroEl) refs.fxNitroEl.style.opacity = isNitroOn ? '1' : '0';
    if (refs.fxSmokeEl) refs.fxSmokeEl.style.opacity = p.blindTimer > 0 ? '1' : '0';
    if (refs.fxHitEl) refs.fxHitEl.style.opacity = `${Math.min(1, (this.damageFlashTimer / 0.24) * 1.15)}`;
    if (refs.hpWrapEl) refs.hpWrapEl.classList.toggle('hp-hit-shake', this.hpShakeTimer > 0);

    const up = this.keys.has('KeyW') || this.keys.has('KeyZ') || this.keys.has('ArrowUp');
    const down = this.keys.has('KeyS') || this.keys.has('ArrowDown');
    const left = this.keys.has('KeyA') || this.keys.has('KeyQ') || this.keys.has('ArrowLeft');
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight');
    const drift = this.keys.has('Space');

    pData.brakeLights.forEach((mat) => {
      mat.color.setHex(down ? 0xff1e1e : 0x7f1d1d);
    });

    // Traînées de feux stop rouges au freinage à haute vitesse
    if (down && p.speed > 20) {
      this.brakeTrailTimer -= dt;
      if (this.brakeTrailTimer <= 0) {
        this.brakeTrailTimer = this.isSoftwareGl ? 0.08 : 0.04;
        [-0.78, 0.78].forEach((sideX) => {
          const glow = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.14, 0.85),
            new THREE.MeshBasicMaterial({ color: 0xff2e2e, transparent: true, opacity: 0.78 })
          );
          glow.position.set(p.x + sideX, 0.92, 2.95);
          this.scene.add(glow);
          this.particles.push({
            mesh: glow,
            vx: 0,
            vy: 0,
            vz: 18,
            life: 0.22,
            maxLife: 0.22,
            fadeOut: true,
          });
        });
      }
    }

    const weather = WEATHER_PRESETS[this.activeWeatherKey];
    const effectiveMaxSpeed =
      prof.maxSpeed *
      (p.turboTimer > 0 ? 1.42 : 1.0) *
      (this.slipstreamActive ? 1.14 : 1.0) *
      (p.blindTimer > 0 ? 0.72 : 1.0);
    const effectiveAccel = prof.accel * (p.turboTimer > 0 ? 1.65 : 1.0);

    const autoAccel = shouldAutoAccelerate(this.touchControlsActive, this.autoGasEnabled, down);
    if (up || autoAccel || p.turboTimer > 0) {
      p.speed += effectiveAccel * dt;
    } else if (down) {
      p.speed -= effectiveAccel * 1.4 * dt;
    } else {
      p.speed -= 14 * dt;
    }

    if (drift && p.speed > 20) {
      p.speed -= 4.5 * dt;
    }
    p.speed = Math.max(0, Math.min(effectiveMaxSpeed, p.speed));
    const speedDelta = (p.speed - this.prevSpeed) / Math.max(0.008, dt);
    this.prevSpeed = p.speed;
    const targetPitch = Math.max(-0.045, Math.min(0.045, speedDelta * 0.00085));
    this.accelPitch += (targetPitch - this.accelPitch) * Math.min(1, dt * 8);

    const currentTrack = sampleTrack(p.distance, TRACK_LENGTH, this.activeRouteKey);
    if (currentTrack.zoneName !== this.lastZoneName) {
      this.lastZoneName = currentTrack.zoneName;
      if (refs.zoneNameEl) refs.zoneNameEl.textContent = currentTrack.zoneName;
      if (currentTrack.isBridge) {
        this.showRouteToast('PONT DE TETEZANA (AMBODIMITA) !');
        this.triggerVoice('bridge');
      }
    }

    const steerDir = (right ? 1 : 0) - (left ? 1 : 0);
    const turnMult = drift ? 1.48 : 1.0;
    const grip = weather.gripFactor;
    const targetVx = steerDir * prof.handling * turnMult * (p.speed > 2 ? 1 : 0.25);
    p.vx += (targetVx - p.vx) * Math.min(1, dt * 10 * grip);
    // Force centrifuge réaliste mais maîtrisable dans les virages prononcés de Tana
    p.vx -= currentTrack.curvature * p.speed * p.speed * 0.24 * dt;
    p.x += p.vx * dt;

    pData.wheels.forEach((w) => {
      w.rotation.x -= p.speed * dt * 0.8;
    });
    pData.frontPivots.forEach((pv) => {
      pv.rotation.y = -steerDir * 0.35;
    });

    // Clignotants gauche/droite + feux de détresse (warning) si PV critiques (< 30%)
    const blinkOn = Math.floor(this.raceTime * 5) % 2 === 0;
    const isCriticalHp = p.hp / p.maxHp < 0.3;
    const leftBlinkColor = (isCriticalHp || left) && blinkOn ? 0xffa500 : 0x5c3a00;
    const rightBlinkColor = (isCriticalHp || right) && blinkOn ? 0xffa500 : 0x5c3a00;
    pData.leftBlinkers?.forEach((mat) => mat.color.setHex(leftBlinkColor));
    pData.rightBlinkers?.forEach((mat) => mat.color.setHex(rightBlinkColor));

    const maxSide = currentTrack.halfWidth - prof.scale.w * 0.5;
    if (p.x < -maxSide) {
      p.x = -maxSide;
      p.vx = Math.abs(p.vx) * 0.4;
    } else if (p.x > maxSide) {
      p.x = maxSide;
      p.vx = -Math.abs(p.vx) * 0.4;
    }

    // Poussière latérite rouge en bordure de route
    if (Math.abs(p.x) >= maxSide - 0.8 && p.speed > 16 && this.airY <= 0.1) {
      this.dustSpawnTimer -= dt;
      if (this.dustSpawnTimer <= 0) {
        this.dustSpawnTimer = this.isSoftwareGl ? 0.1 : 0.055;
        const sideSign = p.x >= 0 ? 1 : -1;
        const dust = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.42, 0),
          new THREE.MeshBasicMaterial({ color: 0xb45309, transparent: true, opacity: 0.62 })
        );
        dust.position.set(p.x + sideSign * 0.9, 0.35, 2.3);
        this.scene.add(dust);
        this.particles.push({
          mesh: dust,
          vx: sideSign * (1.2 + Math.random() * 1.4),
          vy: 1.6 + Math.random() * 1.2,
          vz: 8 + Math.random() * 3,
          life: 0.46,
          maxLife: 0.46,
          gravity: -0.6,
          growRate: 2.1,
          fadeOut: true,
        });
      }
    }

    // Suspension dynamique + saut sur dos-d'âne
    if (this.suspensionBounce > 0) {
      this.suspensionBounce = Math.max(0, this.suspensionBounce - dt * 2.1);
    }
    if (this.airY > 0 || this.airVy > 0) {
      this.airVy -= 22 * dt;
      this.airY += this.airVy * dt;
      if (this.airY <= 0) {
        this.airY = 0;
        this.airVy = 0;
        this.suspensionBounce = Math.max(this.suspensionBounce, 0.38);
        this.audio.playPotholeBump();
      }
    }
    const bounceY = Math.sin(this.suspensionBounce * Math.PI * 3) * this.suspensionBounce * 0.42;

    const scrollDelta = p.speed * dt;
    p.distance += scrollDelta;
    p.mesh.position.set(p.x, Math.max(0, bounceY) + this.airY, 0);
    p.mesh.rotation.y = -p.vx * (drift ? 0.022 : 0.011);
    p.mesh.rotation.z = -p.vx * 0.008;
    p.mesh.rotation.x = currentTrack.slope * 0.85 + bounceY * 0.08 + this.airVy * 0.025 + this.accelPitch;

    // Éclaboussures d'eau + éclairs occasionnels sous la pluie
    if (weather.rainOn) {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 9 + Math.random() * 11;
        this.lightningFlashAlpha = 0.62;
      }
    }
    if (this.lightningFlashAlpha > 0) {
      this.lightningFlashAlpha = Math.max(0, this.lightningFlashAlpha - dt * 2.4);
    }
    if (refs.lightningEl) {
      refs.lightningEl.style.opacity = `${this.lightningFlashAlpha}`;
    }

    if (weather.rainOn && p.speed > 18 && this.airY <= 0.05) {
      this.rainSplashTimer -= dt;
      if (this.rainSplashTimer <= 0) {
        this.rainSplashTimer = 0.07;
        [-0.85, 0.85].forEach((sideX) => {
          const drop = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.24, 0.24),
            new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.7 })
          );
          drop.position.set(p.x + sideX, 0.22, 2.2);
          this.scene.add(drop);
          this.particles.push({
            mesh: drop,
            vx: sideX * 2.5 + (Math.random() - 0.5) * 1.4,
            vy: 3.4 + Math.random() * 1.8,
            vz: 9,
            life: 0.34,
            maxLife: 0.34,
            fadeOut: true,
          });
        });
      }
    }

    const isDriftingNow = Boolean(drift && Math.abs(steerDir) > 0 && p.speed > 22);
    this.audio.updateContinuous(p.speed / prof.maxSpeed, isDriftingNow, true);
    if (refs.driftEl) refs.driftEl.classList.toggle('visible', isDriftingNow);

    // Jauge de drift avec mini-boost à la sortie
    if (isDriftingNow) {
      this.driftCharge = Math.min(1, this.driftCharge + dt * 0.9);
      this.wasDrifting = true;
      this.skidSpawnTimer -= dt;
      if (this.skidSpawnTimer <= 0) {
        this.skidSpawnTimer = 0.05;
        this.spawnDriftEffects(p.x, prof.scale.w);
      }
    } else {
      if (this.wasDrifting && this.driftCharge >= 0.72) {
        p.turboTimer = Math.max(p.turboTimer, 0.95);
        this.bumpCombo(1);
        this.audio.playBonus();
        this.showBanner(`MINI-BOOST DE DRIFT ! (x${this.comboCount})`);
        this.triggerVoice('drift_boost');
      }
      this.wasDrifting = false;
      this.driftCharge = Math.max(0, this.driftCharge - dt * 1.4);
    }

    // Fumée d'échappement proportionnelle aux dégâts du bus (+ braises critiques < 25%)
    const hpRatio = p.hp / p.maxHp;
    if (hpRatio < 0.62) {
      this.damageSmokeTimer -= dt;
      if (this.damageSmokeTimer <= 0) {
        this.damageSmokeTimer = hpRatio < 0.3 ? 0.08 : 0.2;
        const puff = new THREE.Mesh(
          new THREE.DodecahedronGeometry(hpRatio < 0.3 ? 0.5 : 0.38, 0),
          new THREE.MeshBasicMaterial({
            color: hpRatio < 0.3 ? 0x111827 : 0x64748b,
            transparent: true,
            opacity: hpRatio < 0.3 ? 0.8 : 0.52,
          })
        );
        puff.position.set(p.x + (Math.random() - 0.5) * 0.9, 0.85, 2.8);
        this.scene.add(puff);
        this.particles.push({
          mesh: puff,
          vx: (Math.random() - 0.5) * 1.6,
          vy: 3.0 + Math.random() * 1.6,
          vz: 8,
          life: 0.58,
          maxLife: 0.58,
          gravity: -1.8,
          growRate: 1.7,
          fadeOut: true,
        });

        if (hpRatio < 0.25) {
          const ember = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.18, 0.24),
            new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.95 })
          );
          ember.position.set(p.x + (Math.random() - 0.5) * 1.1, 0.95, 2.6);
          this.scene.add(ember);
          this.particles.push({
            mesh: ember,
            vx: (Math.random() - 0.5) * 3.5,
            vy: 3.2 + Math.random() * 2.8,
            vz: 9.5,
            life: 0.34,
            maxLife: 0.34,
            gravity: 6,
            spin: 9,
            fadeOut: true,
          });
        }
      }
    }

    // Détection aspiration (slipstream) derrière un rival (uniquement en mouvement)
    this.slipstreamActive =
      p.speed > 18 &&
      this.rivals.some(
        (r) => !r.eliminated && r.distance - p.distance > 10 && r.distance - p.distance < 34 && Math.abs(r.x - p.x) < 2.2
      );
    if (refs.slipstreamEl) refs.slipstreamEl.classList.toggle('hidden', !this.slipstreamActive);
    if (this.slipstreamActive) {
      this.slipstreamWindTimer -= dt;
      if (this.slipstreamWindTimer <= 0) {
        this.slipstreamWindTimer = this.isSoftwareGl ? 0.08 : 0.04;
        const streak = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 0.06, 2.6),
          new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.78 })
        );
        streak.position.set(p.x + (Math.random() - 0.5) * 3.0, 0.9 + Math.random() * 1.9, -11);
        this.scene.add(streak);
        this.particles.push({
          mesh: streak,
          vx: 0,
          vy: 0,
          vz: 42,
          life: 0.34,
          maxLife: 0.34,
          fadeOut: true,
        });
      }
    }
    if (refs.driftGaugeEl) {
      refs.driftGaugeEl.style.width = `${Math.round(this.driftCharge * 100)}%`;
      refs.driftGaugeEl.style.backgroundColor = this.driftCharge >= 0.72 ? '#38bdf8' : '#facc15';
      refs.driftGaugeEl.classList.toggle('drift-ready-glow', this.driftCharge >= 0.72);
    }

    this.scrollRoad(scrollDelta);

    // Déplace l'arche de départ derrière nous (+ drapeaux flottants)
    if (this.startGantry && this.startGantry.visible) {
      this.startGantry.position.z += scrollDelta;
      const gFlags = (this.startGantry.userData as StartGantryData).checkeredFlags;
      gFlags?.forEach((flag, idx) => {
        flag.rotation.y = Math.sin(this.raceTime * 6 + idx * 1.4) * 0.25;
      });
      if (this.startGantry.position.z > 40) {
        this.startGantry.visible = false;
      }
    }

    for (let i = this.skidMarks.length - 1; i >= 0; i--) {
      const sm = this.skidMarks[i];
      sm.life -= dt;
      sm.mesh.position.z += scrollDelta;
      if (sm.life <= 0) {
        this.scene.remove(sm.mesh);
        this.skidMarks.splice(i, 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      const t = 1 - Math.max(0, sw.life / sw.maxLife);
      const scale = 1 + t * sw.maxScale;
      sw.mesh.scale.set(scale, scale, 1);
      if (!sw.followWorld) {
        sw.mesh.position.z = -(sw.distance - p.distance);
      }
      const alpha = Math.max(0, 1 - t * t);
      if (sw.mesh instanceof THREE.Mesh) {
        const mat = sw.mesh.material as THREE.MeshBasicMaterial;
        if (mat) mat.opacity = alpha * 0.78;
      } else {
        sw.mesh.children.forEach((child, idx) => {
          const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
          if (mat) mat.opacity = alpha * (idx === 0 ? 0.74 : 0.48);
        });
      }
      if (sw.life <= 0) {
        this.scene.remove(sw.mesh);
        this.shockwaves.splice(i, 1);
      }
    }

    for (let i = this.smokeClouds.length - 1; i >= 0; i--) {
      const sc = this.smokeClouds[i];
      sc.life -= dt;
      const age = 1 - Math.max(0, sc.life / sc.maxLife);
      sc.mesh.position.z = -(sc.distance - p.distance);
      sc.mesh.position.y = Math.min(1.4, age * 2.2);
      sc.mesh.scale.setScalar(1 + age * 0.55);
      sc.mesh.rotation.y += dt * 0.7;

      if (sc.life < 2.2) {
        const fade = Math.max(0, sc.life / 2.2);
        sc.mesh.children.forEach((child) => {
          const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
          if (mat) mat.opacity = fade * 0.78;
        });
      }

      const racers: Array<PlayerEntity | RivalEntity> = [p, ...this.rivals];
      racers.forEach((racer) => {
        if (racer === sc.owner || racer.eliminated) return;
        if (Math.abs(racer.distance - sc.distance) < 5 && Math.abs(racer.x - sc.x) < 4.2) {
          racer.blindTimer = 2.4;
          racer.speed *= 0.85;
        }
      });

      if (sc.life <= 0) {
        this.scene.remove(sc.mesh);
        this.smokeClouds.splice(i, 1);
      }
    }

    this.repairGates.forEach((gate) => {
      if (gate.cooldown > 0) gate.cooldown -= dt;
      if (gate.distance < p.distance - 25) {
        gate.distance = p.distance + 450 + Math.random() * 250;
        gate.x = (Math.random() - 0.5) * (ROAD_HALF_WIDTH * 1.1);
      }
      const relZ = -(gate.distance - p.distance);
      const gateOff = computeRelativeRoadOffset(p.distance, gate.distance, this.activeRouteKey);
      gate.mesh.position.set(gate.x + gateOff.x, gateOff.y, relZ);

      if (gate.cooldown <= 0 && Math.abs(relZ) < 3.5 && Math.abs(p.x - gate.x) < 4.4) {
        gate.cooldown = 3.0;
        p.hp = Math.min(p.maxHp, p.hp + 40);
        this.audio.playBonus();
        this.showBanner('STATION GARAGE : +40 PV RESTAURÉS !');
        this.triggerVoice('repair');
      }
    });

    // Nids-de-poule sur la route
    this.potholes.forEach((ph) => {
      if (ph.cooldown > 0) ph.cooldown -= dt;
      if (ph.distance < p.distance - 25) {
        ph.distance = p.distance + 460 + Math.random() * 240;
        const phTrack = sampleTrack(ph.distance, TRACK_LENGTH, this.activeRouteKey);
        ph.x = (Math.random() - 0.5) * (phTrack.halfWidth * 1.45);
      }
      const relZ = -(ph.distance - p.distance);
      const phOff = computeRelativeRoadOffset(p.distance, ph.distance, this.activeRouteKey);
      const phSlope = sampleTrack(ph.distance, TRACK_LENGTH, this.activeRouteKey).slope;
      ph.mesh.position.set(ph.x + phOff.x, phOff.y + 0.03, relZ);
      ph.mesh.rotation.x = Math.atan(phSlope);

      if (ph.cooldown <= 0 && Math.abs(relZ) < 2.4 && Math.abs(p.x - ph.x) < 2.0 && p.shieldTimer <= 0 && this.airY < 0.25) {
        ph.cooldown = 2.0;
        this.suspensionBounce = 0.55;
        p.speed *= 0.86;
        p.hp -= 3;
        this.cameraTrauma = Math.max(this.cameraTrauma, 0.22);
        this.audio.playPotholeBump();
        this.triggerVoice('pothole');
      }
    });

    // Dos-d'âne (décollage léger de la suspension)
    this.speedBumps.forEach((sb) => {
      if (sb.cooldown > 0) sb.cooldown -= dt;
      if (sb.distance < p.distance - 25) {
        sb.distance = p.distance + TRACK_LENGTH;
      }
      const relZ = -(sb.distance - p.distance);
      const sbOff = computeRelativeRoadOffset(p.distance, sb.distance, this.activeRouteKey);
      const sbSlope = sampleTrack(sb.distance, TRACK_LENGTH, this.activeRouteKey).slope;
      sb.mesh.position.set(sb.x + sbOff.x, sbOff.y + 0.02, relZ);
      sb.mesh.rotation.x = Math.atan(sbSlope);

      if (sb.cooldown <= 0 && Math.abs(relZ) < 1.8 && Math.abs(p.x - sb.x) < 5.6 && this.airY <= 0.1) {
        sb.cooldown = 1.6;
        if (p.speed > 20) {
          this.airVy = Math.min(7.2, 3.2 + (p.speed / prof.maxSpeed) * 4.2);
          this.suspensionBounce = 0.35;
          this.cameraTrauma = Math.max(this.cameraTrauma, 0.15);
          this.audio.playPotholeBump();
          this.showBanner("DOS-D'ÂNE ! DÉCOLLAGE !");
          this.triggerVoice('speed_bump');
        }
      }
    });

    // Travaux & déviations (barrières + cônes clignotants)
    this.roadworks.forEach((rw) => {
      if (rw.cooldown > 0) rw.cooldown -= dt;
      if (rw.distance < p.distance - 30) {
        rw.distance = p.distance + TRACK_LENGTH;
        const rwTrack = sampleTrack(rw.distance, TRACK_LENGTH, this.activeRouteKey);
        rw.x = (Math.random() < 0.5 ? -1 : 1) * Math.min(4.8, rwTrack.halfWidth * 0.45);
      }
      const relZ = -(rw.distance - p.distance);
      const rwOff = computeRelativeRoadOffset(p.distance, rw.distance, this.activeRouteKey);
      rw.mesh.position.set(rw.x + rwOff.x, rwOff.y, relZ);
      const beacon = (rw.mesh.userData as { beaconMesh?: THREE.Mesh }).beaconMesh;
      if (beacon) beacon.visible = Math.floor(this.raceTime * 6) % 2 === 0;

      if (rw.cooldown <= 0 && Math.abs(relZ) < 2.6 && Math.abs(p.x - rw.x) < 2.9 && this.airY < 1.1) {
        rw.cooldown = 2.0;
        if (p.shieldTimer > 0) {
          this.spawnExplosion(rw.x + rwOff.x, 1.0 + rwOff.y, relZ, 0xf97316);
        } else {
          p.speed *= 0.62;
          p.hp -= 9;
          this.damageFlashTimer = 0.28;
          this.spawnSparkBurst(rw.x + rwOff.x, 1.0 + rwOff.y, relZ, 0xfb923c, 10);
          this.cameraTrauma = Math.max(this.cameraTrauma, 0.28);
          this.audio.playCrash();
          this.comboCount = 1;
          this.comboTimer = 0;
          this.triggerVoice('roadwork');
        }
      }
    });

    // Piétons qui traversent avec alerte klaxon
    this.pedestrians.forEach((ped) => {
      if (ped.hitCooldown > 0) ped.hitCooldown -= dt;
      if (ped.distance < p.distance - 30) {
        ped.distance = p.distance + 480 + Math.random() * 260;
        const dir = Math.random() < 0.5 ? 1 : -1;
        ped.x = -dir * 10.2;
        ped.vx = dir * (2.6 + Math.random() * 1.1);
        ped.scared = false;
        ped.warned = false;
      }

      const relZ = -(ped.distance - p.distance);
      if (Math.abs(relZ) < 95) {
        ped.x += ped.vx * dt;
        const ud = ped.mesh.userData as PedestrianMeshData;
        ped.phase += dt * (ped.scared ? 18 : 8);
        const swing = Math.sin(ped.phase) * 0.65;
        ud.leftLeg.rotation.x = swing;
        ud.rightLeg.rotation.x = -swing;
        if (ud.leftArm) ud.leftArm.rotation.x = -swing * (ped.scared ? 1.4 : 0.9);
        if (ud.rightArm) ud.rightArm.rotation.x = swing * (ped.scared ? 1.4 : 0.9);
        if (ud.head) ud.head.rotation.y = ped.scared ? Math.sin(ped.phase * 1.6) * 0.45 : 0;
        ud.alertMesh.visible = !ped.scared && Math.abs(relZ) < 75;
        ud.alertMesh.rotation.y += dt * 4;
        if (!ped.warned && !ped.scared && relZ < 0 && relZ > -52) {
          ped.warned = true;
          this.triggerVoice('pedestrian');
        }
      }
      if (ped.x > 14) ped.vx = -Math.abs(ped.vx);
      if (ped.x < -14) ped.vx = Math.abs(ped.vx);

      const pedOff = computeRelativeRoadOffset(p.distance, ped.distance, this.activeRouteKey);
      ped.mesh.position.set(ped.x + pedOff.x, pedOff.y, relZ);

      if (!ped.scared && ped.hitCooldown <= 0 && Math.abs(relZ) < 2.2 && Math.abs(p.x - ped.x) < 1.6) {
        ped.hitCooldown = 3.0;
        ped.scared = true;
        ped.vx = (ped.x >= p.x ? 1 : -1) * 18;
        p.speed *= 0.68;
        this.damageFlashTimer = 0.24;
        this.cameraTrauma = Math.max(this.cameraTrauma, 0.25);
        this.audio.playCrash();
        this.comboCount = 1;
        this.triggerVoice('crash');
      }
    });

    // Zones d'embarquement passagers aux arrêts 194 (bonus si on ralentit !)
    this.passengerZones.forEach((pz) => {
      if (pz.cooldown > 0) pz.cooldown -= dt;
      if (pz.distance < p.distance - 25) {
        pz.distance = p.distance + TRACK_LENGTH;
      }
      const relZ = -(pz.distance - p.distance);
      const pzTrack = sampleTrack(pz.distance, TRACK_LENGTH, this.activeRouteKey);
      pz.x = Math.min(pzTrack.halfWidth - 2.4, ROAD_HALF_WIDTH - 2.9);
      const pzOff = computeRelativeRoadOffset(p.distance, pz.distance, this.activeRouteKey);
      pz.mesh.position.set(pz.x + pzOff.x, pzOff.y + 0.03, relZ);
      pz.mesh.rotation.x = Math.atan(pzTrack.slope);

      if (pz.cooldown <= 0 && Math.abs(relZ) < 5.0 && Math.abs(p.x - pz.x) < 3.4) {
        pz.cooldown = 4.5;
        const slowedBonus = p.speed < 34 ? 2 : 0;
        const boarded = 2 + Math.floor(Math.random() * 3) + slowedBonus;
        this.bumpCombo(1);
        const earned = boarded * 150 * this.comboCount;
        this.passengersBoarded += boarded;
        this.raceAriaryCollected += earned;
        p.turboTimer = Math.max(p.turboTimer, slowedBonus > 0 ? 1.1 : 0.65);
        this.audio.playBoardingChime();
        if (this.activeModeKey === 'express') {
          this.expressRemainingSec += EXPRESS_PASSENGER_TIME_BONUS;
          this.showFloatingPopup(`+${boarded} PASS. · +${EXPRESS_PASSENGER_TIME_BONUS}s`, '#34d399');
          this.showBanner(`+${boarded} PASS. · +${EXPRESS_PASSENGER_TIME_BONUS}s · +${earned} Ar !`);
          this.triggerVoice('express_bonus');
        } else {
          this.showFloatingPopup(`+${boarded} PASS. · +${earned} Ar`, '#34d399');
          this.showBanner(
            `+${boarded} PASS.${slowedBonus > 0 ? ' (ARRÊT PROPRE)' : ''} · +${earned} Ar (x${this.comboCount})`
          );
          this.triggerVoice('passenger');
        }
      }
    });

    const diff = DIFFICULTY_SETTINGS[this.selectedDiffKey];
    let incomingMissile = false;

    this.rivals.forEach((r) => {
      if (r.eliminated) {
        r.mesh.visible = false;
        return;
      }

      const rData = r.mesh.userData as BusMeshUserData;
      if (r.shieldTimer > 0) r.shieldTimer -= dt;
      if (r.turboTimer > 0) r.turboTimer -= dt;
      if (r.blindTimer > 0) r.blindTimer -= dt;

      rData.shieldMesh.visible = r.shieldTimer > 0;
      rData.nitroFlame.visible = r.turboTimer > 0;
      rData.nitroFlame2.visible = r.turboTimer > 0;

      r.aiTimer -= dt;
      if (r.aiTimer <= 0) {
        r.aiTimer = 0.75 + Math.random() * 1.2;
        r.targetX = (Math.random() - 0.5) * (ROAD_HALF_WIDTH * 1.6);

        if (r.heldPowerup) {
          this.activatePowerupForRacer(r, r.heldPowerup);
          r.heldPowerup = null;
        } else if (Math.random() < 0.2 * diff.aiAggression && Math.abs(r.distance - p.distance) < 75) {
          this.spawnMissile(r);
        }
      }

      const gap = p.distance - r.distance;
      let desiredSpeed = r.profile.maxSpeed * (0.86 + diff.aiAggression * 0.08);
      if (r.turboTimer > 0) desiredSpeed *= 1.32;
      if (r.blindTimer > 0) desiredSpeed *= 0.72;
      if (gap > 65) desiredSpeed *= 1.16;
      if (gap < -85) desiredSpeed *= 0.88;

      r.speed += (desiredSpeed - r.speed) * dt * 2;
      r.distance += r.speed * dt;
      r.x += (r.targetX - r.x) * dt * 2.5;
      rData.wheels.forEach((w) => {
        w.rotation.x -= r.speed * dt * 0.8;
      });

      const relZ = -(r.distance - p.distance);
      const rOff = computeRelativeRoadOffset(p.distance, r.distance, this.activeRouteKey);
      const rTrack = sampleTrack(r.distance, TRACK_LENGTH, this.activeRouteKey);
      r.x = Math.max(-rTrack.halfWidth + 1.4, Math.min(rTrack.halfWidth - 1.4, r.x));
      r.mesh.position.set(r.x + rOff.x, rOff.y, relZ);
      r.mesh.rotation.x = rTrack.slope * 0.8;

      if (Math.abs(relZ) < 5.2 && Math.abs(r.x - p.x) < 2.2) {
        this.audio.playCrash();
        this.cameraTrauma = Math.max(this.cameraTrauma, 0.28);
        const pushDir = p.x < r.x ? -1 : 1;
        p.x += pushDir * 0.8;
        r.x -= pushDir * 0.8;

        const hitX = (p.x + r.x) * 0.5;
        if (p.shieldTimer > 0 || prof.ramPower > 1.4) {
          r.hp -= 24 * prof.ramPower;
          this.spawnSparkBurst(hitX, 1.3, relZ * 0.5, 0x67e8f9, 14);
        } else {
          r.hp -= 12 * prof.ramPower;
          p.hp -= r.shieldTimer > 0 ? 16 : 10;
          this.damageFlashTimer = 0.28;
          this.spawnSparkBurst(hitX, 1.3, relZ * 0.5, 0xfbbf24, 10);
        }

        if (r.hp <= 0 && !r.eliminated) {
          r.eliminated = true;
          p.koCount++;
          this.spawnExplosion(r.x, 1.5, relZ, 0xfef08a);
          this.showBanner(`${r.name.toUpperCase()} ÉLIMINÉ !`);
          this.triggerVoice('ko');
        } else if (p.shieldTimer <= 0 && prof.ramPower <= 1.4) {
          this.triggerVoice('crash');
        }
      }
    });

    this.traffic.forEach((car) => {
      car.distance += car.speed * dt;
      if (car.swerveVx !== 0) {
        car.x += car.swerveVx * dt;
        car.swerveVx *= 0.92;
        car.x = Math.max(-ROAD_HALF_WIDTH + 1.5, Math.min(ROAD_HALF_WIDTH - 1.5, car.x));
      }

      if (car.distance < p.distance - 35) {
        car.distance = p.distance + 240 + Math.random() * 140;
        car.x = (Math.random() - 0.5) * (ROAD_HALF_WIDTH * 1.7);
        car.swerveVx = 0;
        car.nearMissAwarded = false;
      }

      const relZ = -(car.distance - p.distance);
      const carOff = computeRelativeRoadOffset(p.distance, car.distance, this.activeRouteKey);
      const carTrack = sampleTrack(car.distance, TRACK_LENGTH, this.activeRouteKey);
      car.x = Math.max(-carTrack.halfWidth + 1.4, Math.min(carTrack.halfWidth - 1.4, car.x));
      car.mesh.position.set(car.x + carOff.x, carOff.y, relZ);
      car.mesh.rotation.x = carTrack.slope * 0.75;
      const tUd = car.mesh.userData as { wheels?: THREE.Mesh[] };
      tUd.wheels?.forEach((w) => {
        w.rotation.x -= car.speed * dt * 0.85;
      });

      const dx = Math.abs(car.x - p.x);
      if (Math.abs(relZ) < 4.2 && dx < 1.9) {
        this.audio.playCrash();
        this.cameraTrauma = Math.max(this.cameraTrauma, 0.24);
        car.nearMissAwarded = true;
        if (p.shieldTimer > 0 || prof.ramPower >= 1.8) {
          this.spawnExplosion(car.x, 1.0, relZ, 0x94a3b8);
          car.distance = p.distance + 280;
          car.nearMissAwarded = false;
        } else {
          p.speed *= 0.52;
          p.hp -= 12;
          this.damageFlashTimer = 0.3;
          this.spawnSparkBurst(car.x, 1.0, relZ, 0xfbbf24, 12);
          car.distance = p.distance + 260;
          car.nearMissAwarded = false;
          this.comboCount = 1;
          this.comboTimer = 0;
          this.triggerVoice('crash');
        }
      } else if (
        !car.nearMissAwarded &&
        p.speed > 26 &&
        relZ > -1.0 &&
        relZ < 4.2 &&
        dx >= 1.9 &&
        dx < 3.6
      ) {
        car.nearMissAwarded = true;
        this.nearMissCount++;
        this.bumpCombo(1);
        const bonusAr = 100 * this.comboCount;
        this.raceAriaryCollected += bonusAr;
        this.driftCharge = Math.min(1, this.driftCharge + 0.18);
        this.showFloatingPopup(`FRÔLEMENT +${bonusAr} Ar`, '#facc15');
        this.showBanner(`FRÔLEMENT ! +${bonusAr} Ar (x${this.comboCount})`);
        this.triggerVoice('near_miss');
      }
    });

    this.orbs.forEach((orb) => {
      const ud = orb.mesh.userData as { cube?: THREE.Mesh; ring?: THREE.Mesh; groundHalo?: THREE.Mesh };
      if (orb.cooldown > 0) {
        orb.cooldown -= dt;
        orb.mesh.visible = false;
        if (orb.cooldown <= 0) {
          orb.distance = p.distance + 180 + Math.random() * 120;
          orb.x = (Math.random() - 0.5) * (ROAD_HALF_WIDTH * 1.6);
          orb.mesh.visible = true;
        }
        return;
      }

      if (orb.distance < p.distance - 20) {
        orb.distance = p.distance + 220 + Math.random() * 150;
        orb.x = (Math.random() - 0.5) * (ROAD_HALF_WIDTH * 1.6);
      }

      const relZ = -(orb.distance - p.distance);
      const orbOff = computeRelativeRoadOffset(p.distance, orb.distance, this.activeRouteKey);
      orb.mesh.position.set(orb.x + orbOff.x, orbOff.y, relZ);
      const bob = Math.sin(this.raceTime * 4 + orb.distance) * 0.22;
      if (ud.cube) {
        ud.cube.rotation.y += dt * 2.4;
        ud.cube.rotation.x = Math.sin(this.raceTime * 2 + orb.distance) * 0.15;
        ud.cube.position.y = 1.45 + bob;
      }
      if (ud.ring) {
        ud.ring.rotation.z -= dt * 3.0;
        ud.ring.position.y = 1.45 + bob;
      }
      if (ud.groundHalo) {
        const s = 0.94 + Math.sin(this.raceTime * 5 + orb.distance) * 0.12;
        ud.groundHalo.scale.set(s, s, 1);
      }

      if (Math.abs(relZ) < 3.4 && Math.abs(orb.x - p.x) < 2.2) {
        this.audio.playBonus();
        this.spawnPickupBurst(orb.x + orbOff.x, 1.35 + orbOff.y, relZ, orb.type.color);
        orb.cooldown = 5.0;
        const emptyIdx = p.slots.findIndex((s) => s === null);
        const targetSlot = emptyIdx !== -1 ? emptyIdx : p.activeSlot;
        p.slots[targetSlot] = orb.type;
        this.callbacks.onPowerupsChange([...p.slots], p.activeSlot);
        this.showFloatingPopup(`+ ${orb.type.shortLabel.toUpperCase()}`, orb.type.textCss);
        this.showBanner(`BONUS : ${orb.type.label}`);
        this.triggerVoice('bonus');
        return;
      }

      for (const r of this.rivals) {
        if (!r.eliminated && !r.heldPowerup && Math.abs(orb.distance - r.distance) < 3.4 && Math.abs(orb.x - r.x) < 2.2) {
          orb.cooldown = 5.0;
          r.heldPowerup = orb.type.id;
          break;
        }
      }
    });

    this.missileTrailTimer -= dt;
    const emitTrailNow = this.missileTrailTimer <= 0;
    if (emitTrailNow) {
      this.missileTrailTimer = this.isSoftwareGl ? 0.08 : 0.04;
    }

    for (let i = this.missiles.length - 1; i >= 0; i--) {
      const m = this.missiles[i];
      m.life -= dt;
      m.distance += m.speed * dt;

      if (m.target && !m.target.eliminated && m.target.distance > m.distance - 5) {
        m.x += (m.target.x - m.x) * Math.min(1, dt * 4.5);
      }

      const relZ = -(m.distance - p.distance);
      const mOff = computeRelativeRoadOffset(p.distance, m.distance, this.activeRouteKey);
      m.mesh.position.set(m.x + mOff.x, 1.2 + mOff.y, relZ);

      if (emitTrailNow) {
        const trail = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.28, 0),
          new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.72 })
        );
        trail.position.set(m.x + mOff.x, 1.2 + mOff.y, relZ + 1.4);
        this.scene.add(trail);
        this.particles.push({
          mesh: trail,
          vx: (Math.random() - 0.5) * 0.8,
          vy: 0.6 + Math.random() * 0.8,
          vz: 4,
          life: 0.36,
          maxLife: 0.36,
          gravity: -1.5,
          growRate: 2.0,
          fadeOut: true,
        });
      }

      if (!m.owner.isPlayer && relZ > 0 && relZ < 75 && (m.target === p || Math.abs(m.x - p.x) < 4.5)) {
        incomingMissile = true;
        const relX = m.x - p.x;
        if (refs.missileDirEl) {
          refs.missileDirEl.textContent =
            relX < -1.6 ? '◄ GAUCHE' : relX > 1.6 ? 'DROITE ►' : '▼ CENTRE';
        }
      }

      let hit = false;
      const potentialTargets: Array<PlayerEntity | RivalEntity> = [p, ...this.rivals];
      for (const t of potentialTargets) {
        if (t === m.owner || t.eliminated) continue;
        if (Math.abs(m.distance - t.distance) < 4.3 && Math.abs(m.x - t.x) < 2.3) {
          if (t.shieldTimer <= 0) {
            t.hp -= t.isPlayer ? 24 : 55;
            t.speed *= 0.55;
            if (t.isPlayer && !m.owner.isPlayer) {
              this.damageFlashTimer = 0.44;
              this.hpShakeTimer = 0.42;
              this.triggerVoice('enemy_hit');
            }
          }
          this.spawnExplosion(t.x, 1.5, -(t.distance - p.distance));
          if (!t.isPlayer && t.hp <= 0) {
            t.eliminated = true;
            if (m.owner.isPlayer) {
              p.koCount++;
              this.bumpCombo(2);
              this.showFloatingPopup('K.O. ! x' + this.comboCount, '#f87171');
              this.showBanner(`${t.name.toUpperCase()} EXPLOSÉ ! (x${this.comboCount})`);
              this.triggerVoice('ko');
            }
          }
          hit = true;
          break;
        }
      }

      if (hit || m.life <= 0) {
        this.scene.remove(m.mesh);
        this.missiles.splice(i, 1);
      }
    }

    if (incomingMissile && !this.lastIncomingMissile) {
      this.triggerVoice('enemy_fire');
    }
    this.lastIncomingMissile = incomingMissile;

    if (refs.missileAlertEl) {
      refs.missileAlertEl.classList.toggle('hidden', !incomingMissile);
    }

    this.updateParticlesAndLights(dt);

    // Caméra dynamique (3 vues : Poursuite / Proche / Capot) + FOV boost + portrait/tablette
    const baseFov = this.cameraViewKey === 'hood' ? 74 : this.cameraViewKey === 'close' ? 68 : 62;
    const framing = computeResponsiveCameraFraming(baseFov, this.camera.aspect, this.cameraViewKey);
    const targetFov = framing.fov + (p.speed / prof.maxSpeed) * 14 + (p.turboTimer > 0 ? 10 : 0);
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 5, dt);
    this.camera.updateProjectionMatrix();

    this.cameraTrauma = Math.max(0, this.cameraTrauma - dt * 1.65);
    const shake = this.cameraTrauma * this.cameraTrauma * 0.75;

    const lookOff = computeRelativeRoadOffset(p.distance, p.distance + 28, this.activeRouteKey);
    if (this.cameraViewKey === 'hood') {
      this.camera.position.x = p.x + (Math.random() - 0.5) * shake * 0.6;
      this.camera.position.y = 2.65 + this.airY * 0.85 + (Math.random() - 0.5) * shake * 0.35;
      this.camera.position.z = -1.6;
      this.camera.lookAt(p.x * 0.92 + lookOff.x * 0.85, 2.0 + lookOff.y * 0.92 + this.airY * 0.5, -34);
    } else if (this.cameraViewKey === 'close') {
      const targetCamX = p.x * 0.78 + Math.sin(p.distance * 0.012) * 0.3;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamX, 8, dt) + (Math.random() - 0.5) * shake;
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 5.2 + framing.extraY + this.airY * 0.5, 6, dt) + (Math.random() - 0.5) * shake * 0.5;
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, 10.2 + framing.extraZ, 6, dt);
      this.camera.lookAt(p.x * 0.55 + lookOff.x * 0.62, 2.1 + lookOff.y * 0.72, -22);
    } else {
      const targetCamX = p.x * 0.65 + Math.sin(p.distance * 0.012) * 0.45;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamX, 6.5, dt) + (Math.random() - 0.5) * shake;
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 7.6 + framing.extraY + this.airY * 0.35, 5, dt) + (Math.random() - 0.5) * shake * 0.5;
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, 15.2 + framing.extraZ, 5, dt);
      this.camera.lookAt(p.x * 0.4 + lookOff.x * 0.54, 2.2 + lookOff.y * 0.66, -18);
    }

    // Détection rival proche dans le dos (flèche d'alerte arrière)
    const rearThreat = this.rivals.some(
      (r) => !r.eliminated && p.distance - r.distance > 0 && p.distance - r.distance < 34
    );
    if (refs.rearDangerEl) refs.rearDangerEl.classList.toggle('hidden', !rearThreat);

    const totalRaceDist = TRACK_LENGTH * TOTAL_LAPS;
    if (p.hp > 0 && p.hp / p.maxHp < 0.3) {
      this.triggerVoice('low_hp');
    }
    if (this.activeModeKey === 'course') {
      const nowLap = computeLap(p.distance);
      if (nowLap !== this.lastLapNumber) {
        this.lastLapNumber = nowLap;
        if (nowLap === TOTAL_LAPS) {
          this.triggerVoice('final_lap');
        }
      }
    }

    if (p.hp <= 0) {
      p.hp = 0;
      p.eliminated = true;
      this.finishRace(false);
      return;
    }
    if (this.activeModeKey === 'course' && p.distance >= totalRaceDist) {
      p.finished = true;
      p.finishTime = this.raceTime;
      this.finishRace(true);
      return;
    }

    this.updateHUD();
    this.updateRivalNameplates();
    this.drawRadar();
  }

  /**
   * Projette les noms flottants au-dessus des bus adversaires en 2D écran
   * via refs DOM directes (zéro setState React à 60Hz).
   */
  private updateRivalNameplates(): void {
    if (!this.player) return;
    const refs = this.callbacks.getHudRefs();
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    // Assure que les matrices caméra sont à jour avant project()
    this.camera.updateMatrixWorld();

    const items: Array<
      NameplateBox & {
        rival: RivalEntity;
        el: HTMLElement;
        scale: number;
        opacity: number;
        distanceMeters: number;
      }
    > = [];

    this.rivals.forEach((r) => {
      const el = refs.rivalLabelEls[r.id];
      if (!el) return;

      const rData = r.mesh.userData as BusMeshUserData;
      const distDelta = r.distance - this.player!.distance;

      _projVec.set(r.x, rData.roofAnchorY, r.mesh.position.z);
      _projVec.project(this.camera);

      const proj = computeFloatingLabelProjection({
        ndcX: _projVec.x,
        ndcY: _projVec.y,
        ndcZ: _projVec.z,
        viewportWidth: width,
        viewportHeight: height,
        distanceDelta: distDelta,
        eliminated: r.eliminated,
      });

      if (!proj.visible) {
        el.style.opacity = '0';
        return;
      }

      const scaledW = Math.max(146, Math.round(198 * proj.scale));
      const scaledH = Math.max(30, Math.round(38 * proj.scale));

      items.push({
        id: r.id,
        rival: r,
        el,
        x: proj.screenX,
        y: proj.screenY,
        width: scaledW,
        height: scaledH,
        visible: true,
        scale: proj.scale,
        opacity: proj.opacity,
        distanceMeters: proj.distanceMeters,
      });
    });

    resolveNameplateCollisions(items, 74);

    items.forEach((item) => {
      item.el.style.opacity = String(item.opacity);
      item.el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${item.scale})`;

      const distEl = item.el.querySelector<HTMLElement>('[data-rival-dist]');
      if (distEl) {
        distEl.textContent = formatDistanceGap(item.distanceMeters);
      }

      const hpEl = item.el.querySelector<HTMLElement>('[data-rival-hp]');
      if (hpEl) {
        const pct = Math.max(0, Math.min(100, (item.rival.hp / item.rival.maxHp) * 100));
        hpEl.style.width = `${pct.toFixed(0)}%`;
        hpEl.style.backgroundColor = pct > 50 ? '#34d399' : pct > 25 ? '#fbbf24' : '#ef4444';
      }
    });
  }

  private createSnapshot(survived: boolean): RaceSnapshot {
    const p = this.player;
    const pProfile = BUS_PROFILES[this.selectedBusKey];
    const diff = DIFFICULTY_SETTINGS[this.selectedDiffKey];
    const route = ROUTES_194[this.activeRouteKey];
    if (!p) {
      return {
        rankLabel: '1er',
        lap: 1,
        timeText: '00:00.0',
        raceTimeSec: 0,
        koCount: 0,
        passengersBoarded: 0,
        nearMissCount: 0,
        maxCombo: 1,
        ariaryEarned: 0,
        routeKey: this.activeRouteKey,
        weatherKey: this.activeWeatherKey,
        modeKey: this.activeModeKey,
        hp: pProfile.maxHp,
        maxHp: pProfile.maxHp,
        busName: pProfile.name,
        busLine: pProfile.line,
        diffLabel: diff.label,
        arrivalQuartier: route.quartiers[0] ?? 'Andranomena',
        arrivalStop: route.stops[0] ?? 'Terminus Andranomena',
        survived,
        standings: [],
      };
    }

    const racers = [p, ...this.rivals];
    const sorted = sortRacers(racers);
    const rankIdx = sorted.indexOf(p);
    const arrival = resolveArrivalQuartier({
      survived,
      modeKey: this.activeModeKey,
      distance: p.distance,
      stops: route.stops,
      quartiers: route.quartiers,
    });
    const ariaryEarned = computeRaceAriaryReward({
      survived,
      rankIndexZeroBased: rankIdx,
      koCount: p.koCount,
      passengersBoarded: this.passengersBoarded,
      raceAriaryCollected: this.raceAriaryCollected,
    });
    return {
      rankLabel: formatRank(rankIdx),
      lap: computeLap(p.distance),
      timeText: formatTime(this.raceTime),
      raceTimeSec: this.raceTime,
      koCount: p.koCount,
      passengersBoarded: this.passengersBoarded,
      nearMissCount: this.nearMissCount,
      maxCombo: this.maxComboInRace,
      ariaryEarned,
      routeKey: this.activeRouteKey,
      weatherKey: this.activeWeatherKey,
      modeKey: this.activeModeKey,
      hp: Math.ceil(p.hp),
      maxHp: p.maxHp,
      busName: p.profile.name,
      busLine: pProfile.line,
      diffLabel: diff.label,
      arrivalQuartier: arrival.quartier,
      arrivalStop: arrival.stop,
      survived,
      standings: buildStandings(racers, p.distance, this.raceTime),
    };
  }

  private updateHUD(): void {
    const p = this.player;
    if (!p) return;

    const refs = this.callbacks.getHudRefs();
    const sorted = sortRacers([p, ...this.rivals]);
    const rankIdx = sorted.indexOf(p);
    const aliveCount = sorted.filter((r) => !r.eliminated).length;
    const currentLap = computeLap(p.distance);
    const kmh = Math.round(p.speed * 1.95);

    if (refs.posEl) {
      refs.posEl.textContent = `${formatRank(rankIdx)} / ${this.activeModeKey === 'elimination' ? aliveCount : 6}`;
    }
    if (refs.lapEl) {
      if (this.activeModeKey === 'express') {
        refs.lapEl.textContent = `T${currentLap}`;
      } else if (this.activeModeKey === 'elimination') {
        refs.lapEl.textContent = `${aliveCount} actifs`;
      } else {
        refs.lapEl.textContent = `${currentLap} / ${TOTAL_LAPS}`;
      }
    }
    if (refs.modeTimerLabelEl) {
      refs.modeTimerLabelEl.textContent =
        this.activeModeKey === 'express'
          ? 'Restant'
          : this.activeModeKey === 'elimination'
            ? 'Proch. K.O.'
            : 'Temps';
    }
    if (refs.timeEl) {
      if (this.activeModeKey === 'express') {
        refs.timeEl.textContent = formatTime(this.expressRemainingSec);
      } else if (this.activeModeKey === 'elimination') {
        refs.timeEl.textContent = `${Math.ceil(this.eliminationTimerSec)}s`;
      } else {
        refs.timeEl.textContent = formatTime(this.raceTime);
      }
    }
    if (refs.koEl) refs.koEl.textContent = String(p.koCount);
    if (refs.speedEl) refs.speedEl.textContent = String(kmh);
    if (refs.ariaryEl) refs.ariaryEl.textContent = `${this.raceAriaryCollected} Ar`;
    if (refs.passengersEl) refs.passengersEl.textContent = String(this.passengersBoarded);
    if (refs.comboEl) {
      if (this.comboCount > 1 && this.comboTimer > 0) {
        refs.comboEl.textContent = `COMBO x${this.comboCount}`;
        refs.comboEl.classList.remove('hidden');
      } else {
        refs.comboEl.classList.add('hidden');
      }
    }

    const route = ROUTES_194[this.activeRouteKey];
    const prog = getRouteProgress(p.distance, route.stops, route.quartiers);
    if (refs.quartierEl) refs.quartierEl.textContent = prog.quartier;
    if (refs.currentStopEl) refs.currentStopEl.textContent = prog.currentStop;
    if (refs.nextStopEl) refs.nextStopEl.textContent = prog.nextStop;
    if (prog.stopIndex !== this.lastStopIndex) {
      const hadPrevious = this.lastStopIndex !== -1;
      this.lastStopIndex = prog.stopIndex;
      this.refreshBusStopSigns(prog.stopIndex);
      if (hadPrevious && this.phase === 'RACING' && p.distance > 25) {
        this.showRouteToast(`ARRIVÉE : ${prog.quartier.toUpperCase()}`);
      }
    }

    // Barre de progression en haut : position des 6 bus sur le parcours total
    const totalBarDist = this.activeModeKey === 'course' ? TRACK_LENGTH * TOTAL_LAPS : TRACK_LENGTH;
    const pctForDist = (d: number) => {
      const val =
        this.activeModeKey === 'course'
          ? (d / totalBarDist) * 100
          : (((d % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH / TRACK_LENGTH) * 100;
      return Math.max(0, Math.min(100, val));
    };
    if (refs.lapBarPlayerEl) {
      refs.lapBarPlayerEl.style.left = `${pctForDist(p.distance)}%`;
    }
    if (refs.lapBarRivalEls) {
      this.rivals.forEach((r) => {
        const dot = refs.lapBarRivalEls?.[r.id];
        if (!dot) return;
        dot.style.display = r.eliminated ? 'none' : 'block';
        dot.style.left = `${pctForDist(r.distance)}%`;
      });
    }

    // Arc SVG vitesse/régime (0..180 km/h) virant ambre -> cyan sous Nitro
    if (refs.speedArcEl) {
      const arcLen = 157;
      const ratio = Math.max(0, Math.min(1, kmh / 180));
      refs.speedArcEl.style.strokeDashoffset = `${arcLen * (1 - ratio)}`;
      refs.speedArcEl.style.stroke = p.turboTimer > 0 ? '#38bdf8' : kmh > 130 ? '#f97316' : '#facc15';
    }

    const hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
    if (refs.hpTextEl) refs.hpTextEl.textContent = `${Math.ceil(p.hp)} / ${p.maxHp} PV`;
    if (refs.hpBarEl) {
      refs.hpBarEl.style.width = `${hpPct}%`;
      refs.hpBarEl.style.background =
        hpPct > 50
          ? 'linear-gradient(90deg, #10b981, #34d399)'
          : hpPct > 25
            ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
            : 'linear-gradient(90deg, #dc2626, #ef4444)';
      refs.hpBarEl.classList.toggle('hp-critical-pulse', hpPct < 30 && hpPct > 0);
    }
    if (refs.shieldBarEl) {
      refs.shieldBarEl.style.width = `${Math.max(0, Math.min(100, (p.shieldTimer / 6.0) * 100))}%`;
    }
    if (refs.nitroBarEl) {
      refs.nitroBarEl.style.width = `${Math.max(0, Math.min(100, (p.turboTimer / 3.2) * 100))}%`;
    }
  }

  private drawRadar(): void {
    const canvas = this.callbacks.getHudRefs().radarCanvas;
    if (!canvas || !this.player) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(16, 0, w - 32, h);

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 0, w - 32, h);

    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(w / 2, 0);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
    ctx.setLineDash([]);

    const p = this.player;
    const radarRangeAhead = 180;
    const radarRangeBehind = 50;
    const totalRange = radarRangeAhead + radarRangeBehind;

    const mapX = (worldX: number) => w / 2 + (worldX / ROAD_HALF_WIDTH) * ((w - 38) / 2);
    const mapY = (worldDist: number) => {
      const rel = worldDist - p.distance;
      return ((radarRangeAhead - rel) / totalRange) * h;
    };

    let aheadTrafficCount = 0;
    this.traffic.forEach((car) => {
      const rel = car.distance - p.distance;
      if (rel > 20 && rel < 160) aheadTrafficCount++;
    });

    if (aheadTrafficCount >= 4) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.fillRect(18, 12, w - 36, 48);
      ctx.fillStyle = '#fca5a5';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BOUCHON', w / 2, 24);
      if (this.phase === 'RACING') {
        this.triggerVoice('traffic_jam');
      }
    }

    ctx.fillStyle = '#10b981';
    this.repairGates.forEach((g) => {
      const y = mapY(g.distance);
      if (y >= 0 && y <= h) {
        ctx.fillRect(mapX(g.x) - 8, y - 2, 16, 4);
      }
    });

    ctx.fillStyle = '#94a3b8';
    this.traffic.forEach((car) => {
      const y = mapY(car.distance);
      if (y >= 0 && y <= h) {
        ctx.fillRect(mapX(car.x) - 2.5, y - 3, 5, 6);
      }
    });

    this.rivals.forEach((r) => {
      if (r.eliminated) return;
      const y = mapY(r.distance);
      if (y >= -6 && y <= h + 6) {
        ctx.fillStyle = r.stripeCss;
        ctx.beginPath();
        ctx.arc(mapX(r.x), y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    const py = mapY(p.distance);
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(mapX(p.x), py, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  private finishRace(survived: boolean): void {
    this.audio.silenceLoops();
    this.callbacks.onCountdownChange(null, this.countdownEventKey + 1);
    const refs = this.callbacks.getHudRefs();
    if (refs.fxNitroEl) refs.fxNitroEl.style.opacity = '0';
    if (refs.fxSmokeEl) refs.fxSmokeEl.style.opacity = '0';
    if (refs.fxHitEl) refs.fxHitEl.style.opacity = '0';
    if (refs.nitroEl) refs.nitroEl.classList.add('hidden');
    if (refs.shieldEl) refs.shieldEl.classList.add('hidden');
    if (refs.missileAlertEl) refs.missileAlertEl.classList.add('hidden');
    this.hideAllRivalLabels();

    const snapshot = this.createSnapshot(survived);
    if (!survived) {
      this.audio.playEliminatedFail();
      this.triggerVoice('eliminated');
    } else if (snapshot.rankLabel === '1er') {
      this.audio.playVictoryFanfare();
      this.triggerVoice('victory');
      this.victoryFireworksActive = true;
      this.victoryFireworkTimer = 0.65;
      this.spawnVictoryFirework();
      this.spawnVictoryFirework();
      this.spawnVictoryFirework();
    } else {
      this.audio.playArrivalFinish();
      this.triggerVoice('finish');
    }
    this.callbacks.onFinish(snapshot);
    this.setPhase('FINISHED');
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.isTimeoutFrame = true;
          this.frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          this.isTimeoutFrame = true;
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.isTimeoutFrame = true;
      this.frameId = window.setTimeout(poll, 6);
    } else {
      this.isTimeoutFrame = true;
      this.frameId = window.setTimeout(cb, 90);
    }
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.isTimeoutFrame = false;
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = Math.max(0.001, (now - this.lastFrameTime) / 1000);
    const dt = Math.min(0.05, rawDt);
    // Pour le compte à rebours façon Blur, garde une cadence temps réel même sous WebGL logiciel
    const countdownDt = Math.min(0.35, rawDt);
    this.lastFrameTime = now;

    if (this.voiceDisplayTimer > 0 && this.phase !== 'PAUSED') {
      this.voiceDisplayTimer -= countdownDt;
      if (this.voiceDisplayTimer <= 0) {
        this.voiceDisplayTimer = 0;
        this.callbacks.onVoiceCallout?.(null);
      }
    }

    if (this.phase === 'MENU') {
      this.updateMenu(dt);
    } else if (this.phase === 'COUNTDOWN') {
      this.updateCountdown(countdownDt);
    } else if (this.phase === 'RACING') {
      this.updateRacing(dt);
    } else if (this.phase === 'FINISHED' && this.victoryFireworksActive) {
      this.victoryFireworkTimer -= dt;
      if (this.victoryFireworkTimer <= 0) {
        this.victoryFireworkTimer = 0.55 + Math.random() * 0.4;
        this.spawnVictoryFirework();
      }
      this.updateParticlesAndLights(dt);
    }
    // En PAUSED (ou FINISHED sans victoire), le rendu reste figé sur la dernière frame.

    if (this.nightFixturesActive && this.cityLights.beacons.length > 0) {
      const blinkOn = Math.sin(now * 0.0055) > -0.1;
      for (const b of this.cityLights.beacons) {
        b.visible = blinkOn;
      }
    }

    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  };

  public dispose(): void {
    this.disposed = true;
    if (this.isTimeoutFrame) {
      clearTimeout(this.frameId);
    } else {
      cancelAnimationFrame(this.frameId);
    }
    window.removeEventListener('resize', this.handleResizeBound);
    window.removeEventListener('keydown', this.handleKeyDownBound);
    window.removeEventListener('keyup', this.handleKeyUpBound);
    window.removeEventListener('blur', this.handleBlurBound);
    document.removeEventListener('visibilitychange', this.handleVisibilityBound);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLostBound);
    this.audio.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
