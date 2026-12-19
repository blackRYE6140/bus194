import { useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CloudSun,
  Gauge,
  Megaphone,
  Mic,
  MicOff,
  Music,
  Pause,
  Repeat,
  Settings,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BUS_PROFILES,
  CAMERA_VIEW_LABELS,
  DIFFICULTY_SETTINGS,
  RIVAL_SPECS,
  ROUTES_194,
  WEATHER_PRESETS,
  type BusKey,
  type CameraViewKey,
  type CountdownStep,
  type DifficultyKey,
  type PowerupType,
  type RouteKey,
  type WeatherKey,
} from '../game/config';
import type { HudDomRefs } from '../game/engine';
import type { VoiceCallout } from '../game/voices';
import { PowerupIcon } from './PowerupIcons';
import { TouchControls } from './TouchControls';

interface GameHudProps {
  visible: boolean;
  showNameplates: boolean;
  showTouchControls: boolean;
  isPhone: boolean;
  isTablet: boolean;
  isShortLandscape: boolean;
  autoGasEnabled: boolean;
  selectedBus: BusKey;
  activeRoute: RouteKey;
  activeWeather: WeatherKey;
  cameraView: CameraViewKey;
  selectedDiff: DifficultyKey;
  soundEnabled: boolean;
  radioEnabled: boolean;
  voiceEnabled: boolean;
  countdownStep: CountdownStep;
  countdownKey: number;
  powerupSlots: Array<PowerupType | null>;
  activeSlot: number;
  voiceCallout: VoiceCallout | null;
  hudRefsObj: React.MutableRefObject<HudDomRefs>;
  onToggleSound: () => void;
  onToggleRadio: () => void;
  onToggleVoice: () => void;
  onToggleAutoGas: () => void;
  onCycleWeather: () => void;
  onCycleCameraView: () => void;
  onTogglePause: () => void;
  onSwitchRoute: () => void;
  onSlotClick: (idx: number) => void;
  onTriggerHorn: () => void;
  onUsePowerup: () => void;
  onCycleSlot: () => void;
  onVirtualKey: (code: string, pressed: boolean) => void;
}

export function GameHud({
  visible,
  showNameplates,
  showTouchControls,
  isPhone,
  isTablet,
  isShortLandscape,
  autoGasEnabled,
  selectedBus,
  activeRoute,
  activeWeather,
  cameraView,
  selectedDiff,
  soundEnabled,
  radioEnabled,
  voiceEnabled,
  countdownStep,
  countdownKey,
  powerupSlots,
  activeSlot,
  voiceCallout,
  hudRefsObj,
  onToggleSound,
  onToggleRadio,
  onToggleVoice,
  onToggleAutoGas,
  onCycleWeather,
  onCycleCameraView,
  onTogglePause,
  onSwitchRoute,
  onSlotClick,
  onTriggerHorn,
  onUsePowerup,
  onCycleSlot,
  onVirtualKey,
}: GameHudProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const bus = BUS_PROFILES[selectedBus];
  const route = ROUTES_194[activeRoute];
  const weather = WEATHER_PRESETS[activeWeather];
  const diff = DIFFICULTY_SETTINGS[selectedDiff];
  const activePower = powerupSlots[activeSlot];

  const getCountdownPalette = (step: CountdownStep) => {
    switch (step) {
      case '3':
        return { text: '#fde047', ring: 'rgba(253, 224, 71, 0.75)', lamps: 1 };
      case '2':
        return { text: '#fb923c', ring: 'rgba(251, 146, 60, 0.8)', lamps: 2 };
      case '1':
        return { text: '#f87171', ring: 'rgba(248, 113, 113, 0.85)', lamps: 3 };
      case 'GO':
        return { text: '#34d399', ring: 'rgba(52, 211, 153, 0.9)', lamps: 3 };
      default:
        return { text: '#fff', ring: 'rgba(255,255,255,0.4)', lamps: 0 };
    }
  };

  const cdPalette = getCountdownPalette(countdownStep);

  return (
    <div className={visible ? 'block' : 'hidden'}>
      {/* Effets d'écran plein cadre (Nitro + Speed lines, Impact rouge & Fumée diesel) */}
      <div
        ref={(el) => {
          hudRefsObj.current.fxNitroEl = el;
        }}
        className="pointer-events-none fixed inset-0 z-[5] overflow-hidden transition-opacity duration-200"
        style={{
          opacity: 0,
          boxShadow: 'inset 0 0 110px rgba(56, 189, 248, 0.72)',
        }}
      >
        <div className="fx-speed-lines absolute inset-0" />
      </div>
      <div
        ref={(el) => {
          hudRefsObj.current.fxHitEl = el;
        }}
        className="pointer-events-none fixed inset-0 z-[6] transition-opacity duration-100"
        style={{
          opacity: 0,
          boxShadow: 'inset 0 0 120px rgba(239, 68, 68, 0.85)',
          background:
            'radial-gradient(circle, rgba(239, 68, 68, 0) 52%, rgba(185, 28, 28, 0.32) 100%)',
        }}
      />
      <div
        ref={(el) => {
          hudRefsObj.current.fxSmokeEl = el;
        }}
        className="pointer-events-none fixed inset-0 z-[6] transition-opacity duration-300"
        style={{
          opacity: 0,
          background:
            'radial-gradient(circle, rgba(15, 23, 42, 0.56) 10%, rgba(2, 6, 23, 0.92) 95%)',
        }}
      />

      {/* Flash d'éclair occasionnel sous la pluie */}
      <div
        ref={(el) => {
          hudRefsObj.current.lightningEl = el;
        }}
        className="pointer-events-none fixed inset-0 z-[6] bg-sky-100/90 transition-opacity duration-75"
        style={{ opacity: 0 }}
        aria-hidden="true"
      />

      {/* Essuie-glaces animés, gouttes glissantes & buée légère sous la pluie tropicale */}
      {activeWeather === 'rain' && (
        <div
          className="pointer-events-none fixed inset-0 z-[7] overflow-hidden"
          aria-hidden="true"
          data-testid="rain-wipers-overlay"
          style={{
            boxShadow: 'inset 0 0 110px rgba(96, 165, 250, 0.28)',
          }}
        >
          {[8, 17, 29, 41, 53, 64, 76, 88, 93].map((leftPct, idx) => (
            <span
              key={leftPct}
              className="rain-glass-drop fixed top-0 rounded-full bg-sky-200/75 shadow-[0_0_6px_rgba(186,230,253,0.75)]"
              style={{
                left: `${leftPct}%`,
                width: idx % 2 === 0 ? '3px' : '4px',
                height: idx % 3 === 0 ? '18px' : '12px',
                animationDelay: `${(idx * 0.34).toFixed(2)}s`,
                animationDuration: `${2.1 + (idx % 3) * 0.55}s`,
              }}
            />
          ))}
          <div className="wiper-arm fixed bottom-[-6px] left-[28%] flex h-[38vh] w-[8px] flex-col items-center">
            <div className="h-[62%] w-[5px] rounded-full bg-slate-950/80 shadow-[0_0_6px_rgba(148,163,184,0.45)]" />
            <div className="h-[38%] w-[3px] bg-slate-800/80" />
            <div className="h-3 w-3 shrink-0 rounded-full bg-slate-900 ring-1 ring-slate-500/60" />
          </div>
          <div className="wiper-arm-delayed fixed bottom-[-6px] left-[66%] flex h-[38vh] w-[8px] flex-col items-center">
            <div className="h-[62%] w-[5px] rounded-full bg-slate-950/80 shadow-[0_0_6px_rgba(148,163,184,0.45)]" />
            <div className="h-[38%] w-[3px] bg-slate-800/80" />
            <div className="h-3 w-3 shrink-0 rounded-full bg-slate-900 ring-1 ring-slate-500/60" />
          </div>
        </div>
      )}

      {/* Noms flottants projetés au-dessus des bus adversaires */}
      <div
        className={`pointer-events-none fixed inset-0 z-[8] overflow-hidden ${
          showNameplates ? 'block' : 'hidden'
        }`}
        aria-hidden="true"
        data-testid="rival-nameplates-layer"
      >
        {RIVAL_SPECS.map((rival) => (
          <div
            key={rival.id}
            data-testid={`rival-label-${rival.id}`}
            ref={(el) => {
              hudRefsObj.current.rivalLabelEls[rival.id] = el;
            }}
            className="fixed left-0 top-0 flex flex-col items-center will-change-transform"
            style={{ opacity: 0 }}
          >
            <div
              className="flex items-center gap-1.5 rounded-md border border-white/20 px-2 py-0.5 shadow-lg"
              style={{ backgroundColor: 'rgba(11, 17, 32, 0.88)' }}
            >
              <span
                className="h-3 w-1.5 shrink-0 rounded-sm"
                style={{ backgroundColor: rival.stripeCss }}
              />
              <span className="nameplate-text-shadow font-display whitespace-nowrap text-xs font-bold tracking-wide text-white">
                {rival.name}
              </span>
              <span
                data-rival-dist
                className="tabular-nums whitespace-nowrap text-[10px] font-semibold text-amber-300"
              >
                +0 m
              </span>
            </div>
            <div className="mt-0.5 h-1 w-20 overflow-hidden rounded-full bg-slate-950/85 ring-1 ring-white/15">
              <div
                data-rival-hp
                className="h-full transition-[width] duration-150"
                style={{ width: '100%', backgroundColor: '#34d399' }}
              />
            </div>
            <div
              className="h-0 w-0 border-x-[4px] border-t-[5px] border-x-transparent"
              style={{ borderTopColor: rival.stripeCss }}
            />
          </div>
        ))}
      </div>

      {/* Compte à rebours visuel façon Blur (3 - 2 - 1 - GO !) */}
      {countdownStep && (
        <div
          className="pointer-events-none fixed inset-0 z-[15]"
          role="status"
          aria-live="assertive"
          data-testid="countdown-overlay"
        >
          {/* Onde de choc circulaire */}
          <div
            key={`ring-${countdownKey}`}
            className="countdown-ring fixed left-1/2 top-[34%] sm:top-[22%] h-40 w-40 rounded-full border-4"
            style={{ borderColor: cdPalette.ring }}
          />
          {/* Chiffre ou GO ! */}
          <div
            key={`num-${countdownKey}`}
            className={`${
              countdownStep === 'GO' ? 'countdown-go' : 'countdown-slam'
            } fixed left-1/2 top-[34%] sm:top-[22%] flex flex-col items-center`}
          >
            <span
              className="font-display race-text-stroke whitespace-nowrap font-extrabold italic tracking-tight"
              style={{
                fontSize: countdownStep === 'GO' ? 'clamp(4.5rem, 15vw, 8.5rem)' : 'clamp(5rem, 17vw, 9.5rem)',
                lineHeight: 0.95,
                color: cdPalette.text,
              }}
            >
              {countdownStep === 'GO' ? 'GO !' : countdownStep}
            </span>

            {/* Rampe de 3 feux de départ façon Blur */}
            {countdownStep !== 'GO' && (
              <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-white/15 bg-slate-950/80 px-3.5 py-2 shadow-xl">
                {[1, 2, 3].map((lamp) => {
                  const lit = lamp <= cdPalette.lamps;
                  return (
                    <span
                      key={lamp}
                      className="h-3.5 w-8 rounded-sm transition-colors duration-150"
                      style={{
                        backgroundColor: lit ? cdPalette.text : 'rgba(51, 65, 85, 0.7)',
                        boxShadow: lit ? `0 0 12px ${cdPalette.ring}` : 'none',
                      }}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Alertes & callouts partagés */}
      {showTouchControls ? (
        <div
          className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between"
          data-testid="mobile-hud-root"
        >
          {/* Bandeau supérieur ultra-compact pour mobile & tablette */}
          <div className="safe-hud-pad flex flex-col gap-1.5">
            <div
              className="flex items-center justify-between gap-2 rounded-xl border border-white/15 px-2.5 py-1.5 shadow-xl backdrop-blur-sm"
              style={{ backgroundColor: 'rgba(11, 17, 32, 0.86)' }}
            >
              {/* Route + Zone */}
              <div className="flex min-w-0 items-center gap-1.5">
                <span
                  className="shrink-0 rounded px-1.5 py-0.5 font-display text-[10px] font-extrabold text-white"
                  style={{ backgroundColor: route.lowerColorCss }}
                >
                  {route.label.replace('194 ', '')}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span
                      ref={(el) => {
                        hudRefsObj.current.posEl = el;
                      }}
                      className="font-display tabular-nums text-sm font-extrabold leading-none text-amber-300"
                    >
                      6e / 6
                    </span>
                    <span className="text-[10px] text-slate-500">·</span>
                    <span
                      ref={(el) => {
                        hudRefsObj.current.lapEl = el;
                      }}
                      className="font-display tabular-nums text-xs font-extrabold leading-none text-white"
                    >
                      1 / 3
                    </span>
                  </div>
                  <div
                    ref={(el) => {
                      hudRefsObj.current.zoneNameEl = el;
                    }}
                    data-testid="track-zone-name"
                    className="mt-0.5 max-w-[105px] truncate text-[10px] font-semibold leading-none text-slate-300 sm:max-w-[170px]"
                  >
                    Andranomena
                  </div>
                </div>
              </div>

              {/* Chrono + Vitesse + Carrosserie */}
              <div className="flex items-center gap-2.5 sm:gap-4">
                {!isPhone ? (
                  <div className="text-center">
                    <div
                      ref={(el) => {
                        hudRefsObj.current.modeTimerLabelEl = el;
                      }}
                      className="text-[9px] font-bold uppercase tracking-wider text-slate-400"
                    >
                      Temps
                    </div>
                    <div
                      ref={(el) => {
                        hudRefsObj.current.timeEl = el;
                      }}
                      className="font-display tabular-nums text-xs font-extrabold leading-none text-white"
                    >
                      00:00.0
                    </div>
                  </div>
                ) : (
                  <span
                    ref={(el) => {
                      hudRefsObj.current.timeEl = el;
                    }}
                    className="font-display tabular-nums text-xs font-bold leading-none text-slate-200"
                  >
                    00:00.0
                  </span>
                )}

                {!isPhone && (
                  <div className="hidden items-center gap-3 md:flex">
                    <div className="text-center">
                      <div className="text-[9px] font-bold uppercase text-slate-400">K.O.</div>
                      <div
                        ref={(el) => {
                          hudRefsObj.current.koEl = el;
                        }}
                        className="font-display tabular-nums text-xs font-extrabold leading-none text-white"
                      >
                        0
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-[9px] font-bold uppercase text-sky-400">Pass.</div>
                      <div
                        ref={(el) => {
                          hudRefsObj.current.passengersEl = el;
                        }}
                        className="font-display tabular-nums text-xs font-extrabold leading-none text-sky-300"
                      >
                        0
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-[9px] font-bold uppercase text-amber-400">Recette</div>
                      <div
                        ref={(el) => {
                          hudRefsObj.current.ariaryEl = el;
                        }}
                        className="font-display tabular-nums whitespace-nowrap text-xs font-extrabold leading-none text-amber-300"
                      >
                        0 Ar
                      </div>
                    </div>
                  </div>
                )}

                <div
                  ref={(el) => {
                    hudRefsObj.current.hpWrapEl = el;
                  }}
                  className="flex flex-col items-end gap-0.5 rounded-lg border border-white/10 bg-slate-900/70 px-2 py-1"
                >
                  <div className="flex items-baseline gap-1">
                    <span
                      ref={(el) => {
                        hudRefsObj.current.speedEl = el;
                      }}
                      className="font-display tabular-nums text-sm font-extrabold leading-none text-white sm:text-base"
                    >
                      0
                    </span>
                    <span className="text-[9px] font-bold text-amber-400">KM/H</span>
                  </div>
                  <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-800 sm:w-20">
                    <div
                      ref={(el) => {
                        hudRefsObj.current.hpBarEl = el;
                      }}
                      className="h-full transition-[width] duration-150"
                      style={{
                        width: '100%',
                        background: 'linear-gradient(90deg, #10b981, #34d399)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Boutons Pause & Menu rapide (40x40 minimum) */}
              <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="mobile-quick-menu-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setMobileMenuOpen((open) => !open);
                  }}
                  aria-label="Ouvrir les réglages rapides"
                  aria-expanded={mobileMenuOpen}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                    mobileMenuOpen
                      ? 'border-amber-400 bg-amber-500/25 text-amber-300'
                      : 'border-white/20 bg-slate-800/90 text-slate-200'
                  }`}
                >
                  {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Settings className="h-4 w-4" aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setMobileMenuOpen(false);
                    onTogglePause();
                  }}
                  aria-label="Mettre en pause"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-slate-800/90 text-white"
                >
                  <Pause className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Barre de progression très fine du tour */}
            <div className="flex items-center gap-2 px-1">
              <div className="relative h-1.5 flex-1 rounded-full bg-slate-900/75 ring-1 ring-white/10">
                <span
                  className="absolute top-0 h-full w-0.5 bg-sky-400/75"
                  style={{ left: '14%' }}
                />
                {RIVAL_SPECS.map((rv) => (
                  <span
                    key={rv.id}
                    ref={(el) => {
                      if (!hudRefsObj.current.lapBarRivalEls) hudRefsObj.current.lapBarRivalEls = {};
                      hudRefsObj.current.lapBarRivalEls[rv.id] = el;
                    }}
                    className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-950 transition-[left] duration-100"
                    style={{ left: '0%', backgroundColor: rv.stripeCss }}
                  />
                ))}
                <span
                  ref={(el) => {
                    hudRefsObj.current.lapBarPlayerEl = el;
                  }}
                  className="absolute top-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-[#F4C414] shadow-[0_0_6px_rgba(244,196,20,0.9)] transition-[left] duration-100"
                  style={{ left: '0%' }}
                />
              </div>
              <div
                ref={(el) => {
                  hudRefsObj.current.comboEl = el;
                }}
                className="hidden rounded border border-amber-400/70 bg-amber-500/25 px-1.5 py-0.5 font-display text-[10px] font-extrabold text-amber-200"
              >
                x2
              </div>
              <div
                ref={(el) => {
                  hudRefsObj.current.slipstreamEl = el;
                }}
                className="hidden rounded border border-sky-300/85 bg-sky-600/90 px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow"
              >
                ASP+
              </div>
            </div>

            {/* Indicateurs compacts bouclier / nitro / drift sous le bandeau */}
            <div className="flex flex-wrap items-center gap-1.5 px-1">
              <div
                ref={(el) => {
                  hudRefsObj.current.shieldEl = el;
                }}
                className="hidden items-center gap-1.5 rounded-md border border-emerald-400/80 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-200"
              >
                <span>Bélier</span>
                <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-950/80">
                  <div
                    ref={(el) => {
                      hudRefsObj.current.shieldBarEl = el;
                    }}
                    className="h-full rounded-full bg-emerald-400"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
              <div
                ref={(el) => {
                  hudRefsObj.current.nitroEl = el;
                }}
                className="hidden items-center gap-1.5 rounded-md border border-sky-400/80 bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-200"
              >
                <span>Nitro</span>
                <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-950/80">
                  <div
                    ref={(el) => {
                      hudRefsObj.current.nitroBarEl = el;
                    }}
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-amber-300"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5 rounded-md border border-white/15 bg-slate-950/75 px-2 py-0.5">
                <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-300">
                  Drift
                </span>
                <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-800">
                  <div
                    ref={(el) => {
                      hudRefsObj.current.driftGaugeEl = el;
                    }}
                    className="h-full transition-[width] duration-75"
                    style={{ width: '0%', backgroundColor: '#facc15' }}
                  />
                </div>
                <span
                  ref={(el) => {
                    hudRefsObj.current.driftEl = el;
                  }}
                  className="hidden text-[9px] font-extrabold uppercase text-orange-400 [&.visible]:inline"
                >
                  ACTIF
                </span>
              </div>
            </div>

            {/* Notification discrète de trajet / quartier / météo */}
            <div className="flex justify-center">
              <div
                ref={(el) => {
                  hudRefsObj.current.routeToastEl = el;
                }}
                data-testid="route-toast"
                className="hidden rounded-lg border border-amber-400/60 bg-slate-950/90 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-300 shadow-lg"
              />
            </div>

            {/* Tiroir dépliable de réglages rapides tactiles */}
            {mobileMenuOpen && (
              <div
                data-testid="mobile-quick-drawer"
                className="pointer-events-auto ml-auto grid w-full max-w-[340px] grid-cols-2 gap-1.5 rounded-2xl border border-white/15 p-2.5 shadow-2xl backdrop-blur-md"
                style={{ backgroundColor: 'rgba(11, 17, 32, 0.94)' }}
              >
                <button
                  type="button"
                  data-testid="switch-route-btn"
                  onClick={() => onSwitchRoute()}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/20 px-2.5 text-xs font-extrabold text-white"
                  style={{ backgroundColor: route.lowerColorCss }}
                >
                  <Repeat className="h-4 w-4" aria-hidden="true" />
                  <span>{route.label}</span>
                </button>
                <button
                  type="button"
                  data-testid="cycle-weather-btn"
                  onClick={() => onCycleWeather()}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-800 px-2.5 text-xs font-bold text-white"
                >
                  <CloudSun className="h-4 w-4" style={{ color: weather.accentCss }} aria-hidden="true" />
                  <span>{weather.shortLabel}</span>
                </button>
                <button
                  type="button"
                  data-testid="cycle-camera-btn"
                  onClick={() => onCycleCameraView()}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-slate-800 px-2.5 text-xs font-bold text-slate-100"
                >
                  <Camera className="h-4 w-4 text-sky-300" aria-hidden="true" />
                  <span>{CAMERA_VIEW_LABELS[cameraView]}</span>
                </button>
                <button
                  type="button"
                  data-testid="toggle-autogas-btn"
                  onClick={() => onToggleAutoGas()}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold ${
                    autoGasEnabled
                      ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                      : 'border-white/15 bg-slate-800 text-slate-300'
                  }`}
                >
                  <Gauge className="h-4 w-4" aria-hidden="true" />
                  <span>Auto-Gaz {autoGasEnabled ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  data-testid="toggle-radio-btn"
                  onClick={() => onToggleRadio()}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold ${
                    radioEnabled
                      ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                      : 'border-white/15 bg-slate-800 text-slate-400'
                  }`}
                >
                  <Music className="h-4 w-4" aria-hidden="true" />
                  <span>Radio {radioEnabled ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  data-testid="toggle-voice-btn"
                  onClick={() => onToggleVoice()}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold ${
                    voiceEnabled
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                      : 'border-white/15 bg-slate-800 text-slate-400'
                  }`}
                >
                  {voiceEnabled ? <Mic className="h-4 w-4" aria-hidden="true" /> : <MicOff className="h-4 w-4" aria-hidden="true" />}
                  <span>Voix {voiceEnabled ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleSound()}
                  className={`col-span-2 flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold ${
                    soundEnabled
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/15 bg-slate-800 text-slate-400'
                  }`}
                >
                  {soundEnabled ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
                  <span>{soundEnabled ? 'Effets sonores actifs' : 'Son coupé'}</span>
                </button>
              </div>
            )}

            {/* Radar compact uniquement sur tablette (hors paysage bas) */}
            {isTablet && !isShortLandscape && (
              <div className="flex items-start justify-between gap-2 px-1">
                <div
                  className="hidden sm:flex items-center gap-2 rounded-lg border border-[#F4C414]/60 px-2.5 py-1 text-[11px] shadow-lg"
                  style={{ backgroundColor: 'rgba(11, 17, 32, 0.85)' }}
                >
                  <span
                    ref={(el) => {
                      hudRefsObj.current.quartierEl = el;
                    }}
                    className="font-bold text-[#F4C414]"
                  >
                    {route.quartiers[0]}
                  </span>
                  <span className="text-slate-500">→</span>
                  <span
                    ref={(el) => {
                      hudRefsObj.current.nextStopEl = el;
                    }}
                    className="max-w-[200px] truncate text-emerald-300"
                  >
                    {route.stops[1]}
                  </span>
                </div>
                <div
                  className="flex flex-col items-center rounded-xl border border-white/12 p-1.5 shadow-lg"
                  style={{ backgroundColor: 'rgba(11, 17, 32, 0.8)' }}
                >
                  <canvas
                    ref={(el) => {
                      hudRefsObj.current.radarCanvas = el;
                    }}
                    width={92}
                    height={118}
                    className="rounded-md border border-white/10 bg-[#090d16]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Bulle voix malgache placée sous la barre haute sans gêner le centre */}
          {voiceCallout && (
            <div
              key={voiceCallout.key}
              data-testid="voice-callout"
              role="status"
              aria-live="polite"
              className={`pointer-events-none fixed left-3 z-12 flex max-w-[260px] items-start gap-2 rounded-xl border-2 px-2.5 py-1.5 shadow-2xl ${
                isShortLandscape
                  ? 'top-[96px]'
                  : isTablet
                    ? 'top-[152px]'
                    : 'top-[116px]'
              }`}
              style={{
                backgroundColor: 'rgba(11, 17, 32, 0.92)',
                borderColor: voiceCallout.colorCss,
              }}
            >
              <div
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-950"
                style={{ backgroundColor: voiceCallout.colorCss }}
              >
                <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div
                  className="text-[9px] font-extrabold uppercase tracking-wider"
                  style={{ color: voiceCallout.colorCss }}
                >
                  194 · {voiceCallout.tag}
                </div>
                <div className="font-display text-xs font-extrabold leading-tight text-white">
                  « {voiceCallout.text} »
                </div>
              </div>
            </div>
          )}

          {/* Pop-up score flottant */}
          <div
            ref={(el) => {
              hudRefsObj.current.floatPopupEl = el;
            }}
            className="font-display race-text-stroke pointer-events-none fixed left-1/2 top-[30%] z-12 hidden text-lg sm:text-2xl font-extrabold uppercase tracking-wide"
          />

          {/* Alertes centrales compactes au-dessus des contrôles tactiles */}
          <div
            className={`pointer-events-none fixed left-1/2 z-12 flex w-[88%] max-w-sm -translate-x-1/2 flex-col items-center gap-1.5 text-center ${
              isShortLandscape ? 'bottom-[138px]' : 'bottom-[190px]'
            }`}
          >
            <div
              ref={(el) => {
                hudRefsObj.current.missileAlertEl = el;
              }}
              className="alert-missile-anim hidden items-center gap-1.5 rounded-lg border-2 border-red-300 bg-red-600/95 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white shadow-xl"
            >
              <span>Danger missile</span>
              <span
                ref={(el) => {
                  hudRefsObj.current.missileDirEl = el;
                }}
                className="rounded bg-slate-950/50 px-1.5 py-0.5 text-[10px] text-amber-300"
              >
                ▼ CENTRE
              </span>
            </div>
            <div
              ref={(el) => {
                hudRefsObj.current.bonusAlertEl = el;
              }}
              className="hidden rounded-lg border border-emerald-300 bg-emerald-600/95 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-white shadow-xl"
            >
              Bonus récupéré
            </div>
            <div
              ref={(el) => {
                hudRefsObj.current.rearDangerEl = el;
              }}
              className="hidden items-center gap-1 rounded-full border border-red-300/70 bg-red-600/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white shadow-lg"
            >
              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
              <span>Rival derrière !</span>
            </div>
          </div>

          {/* Dock central 3 bonus pour tablette */}
          {!isPhone && (
            <div className="safe-hud-pad pointer-events-none fixed inset-x-0 bottom-0 z-15 flex justify-center">
              <div
                className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-white/15 px-3 py-2 shadow-2xl backdrop-blur-sm"
                style={{ backgroundColor: 'rgba(11, 17, 29, 0.88)' }}
              >
                {[0, 1, 2].map((idx) => {
                  const item = powerupSlots[idx];
                  const isSelected = idx === activeSlot;
                  return (
                    <button
                      key={idx}
                      type="button"
                      tabIndex={-1}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onSlotClick(idx);
                      }}
                      aria-label={`Emplacement bonus ${idx + 1}${item ? ` : ${item.shortLabel}` : ' vide'}`}
                      className={`touch-pad-btn relative flex h-14 w-14 items-center justify-center rounded-xl border-2 ${
                        isSelected ? 'scale-105 shadow-[0_0_16px_rgba(250,204,21,0.45)]' : ''
                      }`}
                      style={{
                        backgroundColor: 'rgba(24, 36, 58, 0.94)',
                        borderColor: isSelected ? '#facc15' : item ? item.borderCss : '#334155',
                      }}
                    >
                      <span className="absolute -left-1.5 -top-2 rounded border border-white/15 bg-[#0b111d] px-1.5 py-px text-[10px] font-bold text-slate-200">
                        {idx + 1}
                      </span>
                      {item ? (
                        <div key={`${idx}-${item.id}`} className="slot-pickup-pop">
                          <PowerupIcon id={item.id} size={30} />
                        </div>
                      ) : (
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-400/25" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Game-pad tactile complet multi-touch */}
          <TouchControls
            isPhone={isPhone}
            isShortLandscape={isShortLandscape}
            autoGasEnabled={autoGasEnabled}
            activePower={activePower}
            powerupSlots={powerupSlots}
            activeSlot={activeSlot}
            onVirtualKey={onVirtualKey}
            onTriggerHorn={onTriggerHorn}
            onUsePowerup={onUsePowerup}
            onSlotClick={onSlotClick}
            onCycleSlot={onCycleSlot}
          />
        </div>
      ) : (
        <>
          {/* Bulle radio de voix malgache du chauffeur (desktop) */}
          {voiceCallout && (
            <div
              key={voiceCallout.key}
              data-testid="voice-callout"
              role="status"
              aria-live="polite"
              className="pointer-events-none fixed left-4 top-[174px] z-12 flex max-w-[300px] items-start gap-2.5 rounded-xl border-2 px-3 py-2 shadow-2xl"
              style={{
                backgroundColor: 'rgba(11, 17, 32, 0.94)',
                borderColor: voiceCallout.colorCss,
              }}
            >
              <div
                className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-950"
                style={{ backgroundColor: voiceCallout.colorCss }}
              >
                <Megaphone className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div
                  className="text-[10px] font-extrabold uppercase tracking-wider"
                  style={{ color: voiceCallout.colorCss }}
                >
                  Chauffeur 194 · {voiceCallout.tag}
                </div>
                <div className="font-display text-sm font-extrabold leading-tight text-white">
                  « {voiceCallout.text} »
                </div>
              </div>
            </div>
          )}

          {/* Pop-up score flottant rapide (+Ar, +Pass., Frôlement, K.O.) */}
          <div
            ref={(el) => {
              hudRefsObj.current.floatPopupEl = el;
            }}
            className="font-display race-text-stroke pointer-events-none fixed left-1/2 top-[34%] z-12 hidden text-xl sm:text-2xl font-extrabold uppercase tracking-wide"
          />

          {/* Alertes centrales (missile directionnel & bonus) */}
          <div className="pointer-events-none fixed left-1/2 bottom-[170px] z-12 flex w-[90%] max-w-md -translate-x-1/2 flex-col items-center gap-2 text-center">
            <div
              ref={(el) => {
                hudRefsObj.current.missileAlertEl = el;
              }}
              className="alert-missile-anim hidden items-center gap-2 rounded-lg border-2 border-red-300 bg-red-600/95 px-4 py-1.5 text-sm font-extrabold uppercase tracking-wide text-white shadow-xl"
            >
              <span>Danger missile</span>
              <span
                ref={(el) => {
                  hudRefsObj.current.missileDirEl = el;
                }}
                className="rounded bg-slate-950/50 px-1.5 py-0.5 text-xs text-amber-300"
              >
                ▼ CENTRE
              </span>
            </div>
            <div
              ref={(el) => {
                hudRefsObj.current.bonusAlertEl = el;
              }}
              className="hidden rounded-lg border border-emerald-300 bg-emerald-600/95 px-4 py-1.5 text-sm font-extrabold uppercase tracking-wide text-white shadow-xl"
            >
              Bonus récupéré
            </div>
            <div
              ref={(el) => {
                hudRefsObj.current.rearDangerEl = el;
              }}
              className="hidden items-center gap-1.5 rounded-full border border-red-300/70 bg-red-600/90 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-white shadow-lg"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Rival derrière !</span>
            </div>
          </div>

          {/* HUD principal desktop */}
          <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-4">
            {/* Barre supérieure */}
            <div className="flex flex-wrap items-start justify-between gap-2.5">
              {/* Infos Bus 194 + actions rapides Pause, Son & Ligne */}
              <div
                className="rounded-xl border border-white/12 px-3.5 py-2.5 shadow-lg"
                style={{ backgroundColor: 'rgba(11, 17, 32, 0.88)' }}
              >
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-extrabold uppercase tracking-wide text-[#F4C414]">
                    Bus 194
                  </span>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-extrabold text-white"
                    style={{ backgroundColor: route.lowerColorCss }}
                  >
                    {route.label}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-300">
                  <span>Trafic : {diff.label}</span>
                  <span className="text-slate-600">·</span>
                  <span
                    ref={(el) => {
                      hudRefsObj.current.zoneNameEl = el;
                    }}
                    data-testid="track-zone-name"
                    className="font-bold text-amber-300"
                  >
                    Andranomena
                  </span>
                </div>
                <div className="pointer-events-auto mt-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onTogglePause();
                    }}
                    aria-label="Mettre en pause"
                    title="Pause (Échap ou P)"
                    className="flex h-8 items-center gap-1 whitespace-nowrap rounded-lg border border-white/20 bg-slate-800 px-2.5 text-xs font-bold text-white transition-colors hover:bg-slate-700"
                  >
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onToggleSound();
                    }}
                    aria-label={soundEnabled ? 'Couper le son' : 'Activer le son'}
                    title="Son (M)"
                    className="flex h-8 items-center gap-1 whitespace-nowrap rounded-lg border border-white/20 bg-slate-800 px-2.5 text-xs font-bold text-white transition-colors hover:bg-slate-700"
                  >
                    {soundEnabled ? (
                      <Volume2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    )}
                    <span>{soundEnabled ? 'Son' : 'Muet'}</span>
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="switch-route-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSwitchRoute();
                    }}
                    aria-label="Changer de trajet 194"
                    title="Changer de trajet (touche L)"
                    className="flex h-8 items-center gap-1 whitespace-nowrap rounded-lg border border-white/25 px-2.5 text-xs font-extrabold text-white transition-colors hover:brightness-110"
                    style={{ backgroundColor: route.lowerColorCss }}
                  >
                    <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>[L]</span>
                  </button>
                </div>
                <div className="pointer-events-auto mt-1.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="cycle-weather-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onCycleWeather();
                    }}
                    aria-label="Changer de météo"
                    title="Météo (touche T)"
                    className="flex h-7 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-white/15 bg-slate-800/90 px-2 text-[11px] font-bold text-white transition-colors hover:bg-slate-700"
                  >
                    <CloudSun className="h-3.5 w-3.5" style={{ color: weather.accentCss }} aria-hidden="true" />
                    <span>{weather.shortLabel} [T]</span>
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="toggle-radio-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onToggleRadio();
                    }}
                    aria-label={radioEnabled ? 'Couper la radio Salegy' : 'Activer la radio Salegy'}
                    title="Radio Salegy (touche R)"
                    className={`flex h-7 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 text-[11px] font-bold transition-colors ${
                      radioEnabled
                        ? 'border-amber-400/50 bg-amber-500/20 text-amber-300'
                        : 'border-white/15 bg-slate-800/90 text-slate-400'
                    }`}
                  >
                    <Music className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Radio [R]</span>
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="cycle-camera-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onCycleCameraView();
                    }}
                    aria-label="Changer de caméra"
                    title="Caméra (touche V)"
                    className="flex h-7 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-white/15 bg-slate-800/90 px-2 text-[11px] font-bold text-slate-200 transition-colors hover:bg-slate-700"
                  >
                    <Camera className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                    <span>{CAMERA_VIEW_LABELS[cameraView]} [V]</span>
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    data-testid="toggle-voice-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onToggleVoice();
                    }}
                    aria-label={voiceEnabled ? 'Couper les voix malgaches' : 'Activer les voix malgaches'}
                    title="Voix chauffeur ON/OFF"
                    className={`flex h-7 items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 text-[11px] font-bold transition-colors ${
                      voiceEnabled
                        ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                        : 'border-white/15 bg-slate-800/90 text-slate-400'
                    }`}
                  >
                    {voiceEnabled ? <Mic className="h-3.5 w-3.5" aria-hidden="true" /> : <MicOff className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>Voix</span>
                  </button>
                </div>
              </div>

              {/* Bandeau plaque Taxi-be 194 (Quartier, Arrêt actuel, Prochain arrêt) */}
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className="flex items-center gap-5 rounded-xl border border-white/12 px-4 py-2 shadow-lg"
                  style={{ backgroundColor: 'rgba(11, 17, 32, 0.88)' }}
                >
                  <div className="text-center">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Position
                    </div>
                    <div
                      ref={(el) => {
                        hudRefsObj.current.posEl = el;
                      }}
                      className="font-display tabular-nums text-lg font-extrabold text-amber-300"
                    >
                      6e / 6
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Tour
                    </div>
                    <div
                      ref={(el) => {
                        hudRefsObj.current.lapEl = el;
                      }}
                      className="font-display tabular-nums text-lg font-extrabold text-white"
                    >
                      1 / 3
                    </div>
                  </div>
                  <div className="text-center">
                    <div
                      ref={(el) => {
                        hudRefsObj.current.modeTimerLabelEl = el;
                      }}
                      className="text-[10px] font-semibold uppercase tracking-wider text-slate-400"
                    >
                      Temps
                    </div>
                    <div
                      ref={(el) => {
                        hudRefsObj.current.timeEl = el;
                      }}
                      className="font-display tabular-nums text-lg font-extrabold text-white"
                    >
                      00:00.0
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      K.O.
                    </div>
                    <div
                      ref={(el) => {
                        hudRefsObj.current.koEl = el;
                      }}
                      className="font-display tabular-nums text-lg font-extrabold text-white"
                    >
                      0
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                      Pass.
                    </div>
                    <div
                      ref={(el) => {
                        hudRefsObj.current.passengersEl = el;
                      }}
                      className="font-display tabular-nums text-lg font-extrabold text-sky-300"
                    >
                      0
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                      Recette
                    </div>
                    <div
                      ref={(el) => {
                        hudRefsObj.current.ariaryEl = el;
                      }}
                      className="font-display tabular-nums whitespace-nowrap text-lg font-extrabold text-amber-300"
                    >
                      0 Ar
                    </div>
                  </div>
                </div>

                {/* Plaque Taxi-be malgache temps réel */}
                <div
                  data-testid="route-plaque-banner"
                  className="flex items-center gap-3 rounded-lg border-2 border-[#F4C414] px-3 py-1 shadow-xl"
                  style={{ backgroundColor: 'rgba(11, 17, 32, 0.92)' }}
                >
                  <span
                    className="rounded px-2 py-0.5 font-display text-xs font-extrabold text-white whitespace-nowrap"
                    style={{ backgroundColor: route.lowerColorCss }}
                  >
                    {route.label}
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold uppercase tracking-wide text-[#F4C414]">
                      Quartier :
                    </span>
                    <span
                      ref={(el) => {
                        hudRefsObj.current.quartierEl = el;
                      }}
                      className="font-semibold text-white whitespace-nowrap"
                    >
                      {route.quartiers[0]}
                    </span>
                    <span className="text-slate-500">·</span>
                    <span className="font-bold uppercase tracking-wide text-slate-400">
                      Arrêt :
                    </span>
                    <span
                      ref={(el) => {
                        hudRefsObj.current.currentStopEl = el;
                      }}
                      className="max-w-[200px] truncate font-bold text-white"
                    >
                      {route.stops[0]}
                    </span>
                    <span className="text-slate-500">→</span>
                    <span
                      ref={(el) => {
                        hudRefsObj.current.nextStopEl = el;
                      }}
                      className="max-w-[180px] truncate text-emerald-300"
                    >
                      {route.stops[1]}
                    </span>
                  </div>
                </div>

                {/* Barre de progression du tour / course avec les 6 bus & repère pont */}
                <div
                  data-testid="lap-progress-bar"
                  className="flex w-full max-w-[540px] items-center gap-3.5 rounded-lg border border-white/12 px-3.5 py-1.5"
                  style={{ backgroundColor: 'rgba(11, 17, 32, 0.86)' }}
                >
                  <span className="shrink-0 text-[9px] font-extrabold uppercase tracking-wider text-slate-400">Départ</span>
                  <div className="relative mx-1.5 h-2 flex-1 rounded-full bg-slate-800">
                    <span
                      className="absolute top-0 h-full w-0.5 bg-sky-400/70"
                      style={{ left: '14%' }}
                      title="Pont de Tetezana"
                    />
                    {RIVAL_SPECS.map((rv) => (
                      <span
                        key={rv.id}
                        ref={(el) => {
                          if (!hudRefsObj.current.lapBarRivalEls) hudRefsObj.current.lapBarRivalEls = {};
                          hudRefsObj.current.lapBarRivalEls[rv.id] = el;
                        }}
                        className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-950 transition-[left] duration-100"
                        style={{ left: '0%', backgroundColor: rv.stripeCss }}
                      />
                    ))}
                    <span
                      ref={(el) => {
                        hudRefsObj.current.lapBarPlayerEl = el;
                      }}
                      className="absolute top-1/2 z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#F4C414] shadow-[0_0_8px_rgba(244,196,20,0.9)] transition-[left] duration-100"
                      style={{ left: '0%' }}
                    />
                  </div>
                  <span className="text-[9px] font-extrabold uppercase tracking-wider text-amber-400">Arrivée</span>
                </div>

                {/* Notification discrète de trajet / quartier / météo */}
                <div
                  ref={(el) => {
                    hudRefsObj.current.routeToastEl = el;
                  }}
                  data-testid="route-toast"
                  className="hidden rounded-lg border border-amber-400/60 bg-slate-950/90 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wide text-amber-300 shadow-lg"
                />
              </div>

              {/* Radar Trafic */}
              <div
                className="flex flex-col items-center rounded-xl border border-white/12 p-2 shadow-lg"
                style={{ backgroundColor: 'rgba(11, 17, 32, 0.88)' }}
              >
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Radar Trafic
                </div>
                <canvas
                  ref={(el) => {
                    hudRefsObj.current.radarCanvas = el;
                  }}
                  width={112}
                  height={146}
                  className="rounded-md border border-white/10 bg-[#090d16]"
                />
              </div>
            </div>

            {/* Zone basse : Carrosserie, Dock de bonus, Compteur vitesse */}
            <div className="flex flex-wrap items-end justify-between gap-2.5">
              {/* Panneau Carrosserie */}
              <div
                ref={(el) => {
                  hudRefsObj.current.hpWrapEl = el;
                }}
                className="min-w-[215px] max-w-[300px] rounded-xl border border-white/12 px-3.5 py-2.5 shadow-lg"
                style={{ backgroundColor: 'rgba(11, 17, 32, 0.86)' }}
              >
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-100">
                  <span>Carrosserie</span>
                  <span
                    ref={(el) => {
                      hudRefsObj.current.hpTextEl = el;
                    }}
                    className="tabular-nums"
                  >
                    {bus.maxHp} / {bus.maxHp} PV
                  </span>
                </div>
                <div className="mb-1.5 h-3 w-full overflow-hidden rounded-md border border-white/15 bg-slate-800">
                  <div
                    ref={(el) => {
                      hudRefsObj.current.hpBarEl = el;
                    }}
                    className="h-full transition-[width] duration-150"
                    style={{
                      width: '100%',
                      background: 'linear-gradient(90deg, #10b981, #34d399)',
                    }}
                  />
                </div>
                <div
                  ref={(el) => {
                    hudRefsObj.current.shieldEl = el;
                  }}
                  className="mb-1 hidden rounded border border-emerald-400/80 bg-emerald-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-300"
                >
                  <div className="mb-0.5 flex items-center justify-between">
                    <span>Pare-buffle Bélier</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950/80">
                    <div
                      ref={(el) => {
                        hudRefsObj.current.shieldBarEl = el;
                      }}
                      className="h-full rounded-full bg-emerald-400 transition-[width] duration-75"
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>
                <div
                  ref={(el) => {
                    hudRefsObj.current.nitroEl = el;
                  }}
                  className="mb-1 hidden rounded border border-sky-400/80 bg-sky-500/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-sky-300"
                >
                  <div className="mb-0.5 flex items-center justify-between">
                    <span>Nitro Turbo Actif</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950/80">
                    <div
                      ref={(el) => {
                        hudRefsObj.current.nitroBarEl = el;
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-amber-300 transition-[width] duration-75"
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>
                <div className="text-[11px] text-slate-300">
                  ZQSD : Conduire · L : Trajet · Espace : Drift · H : Klaxon
                </div>
              </div>

              {/* Dock central de 3 bonus */}
              <div
                className="pointer-events-auto flex flex-col items-center rounded-2xl border border-white/10 px-4 pt-3 pb-2 shadow-2xl"
                style={{ backgroundColor: 'rgba(11, 17, 29, 0.92)' }}
              >
                <div className="flex items-center gap-3">
                  {[0, 1, 2].map((idx) => {
                    const item = powerupSlots[idx];
                    const isSelected = idx === activeSlot;
                    return (
                      <button
                        key={idx}
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          onSlotClick(idx);
                        }}
                        aria-label={`Emplacement bonus ${idx + 1}${item ? ` : ${item.shortLabel}` : ' vide'}`}
                        className={`relative flex h-16 w-16 items-center justify-center rounded-xl border-2 transition-transform duration-150 hover:-translate-y-0.5 ${
                          isSelected ? 'scale-105 shadow-[0_0_16px_rgba(250,204,21,0.45)]' : ''
                        }`}
                        style={{
                          backgroundColor: 'rgba(24, 36, 58, 0.94)',
                          borderColor: isSelected ? '#facc15' : item ? item.borderCss : '#334155',
                        }}
                      >
                        <span className="absolute -left-1.5 -top-2 rounded border border-white/15 bg-[#0b111d] px-1.5 py-px text-[11px] font-bold text-slate-200">
                          {idx + 1}
                        </span>
                        {item ? (
                          <div key={`${idx}-${item.id}`} className="slot-pickup-pop">
                            <PowerupIcon id={item.id} size={34} />
                          </div>
                        ) : (
                          <span className="h-2.5 w-2.5 rounded-full bg-slate-400/25" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div
                  className="mt-1.5 min-h-[1.1em] text-xs font-extrabold uppercase tracking-wide"
                  style={{ color: activePower ? activePower.textCss : '#94a3b8' }}
                >
                  {activePower ? `[E] ${activePower.label}` : 'Emplacement vide'}
                </div>
              </div>

              {/* Compteur de vitesse + Jauge Drift, Combo & Aspiration */}
              <div className="flex flex-col items-end gap-1.5">
                <div
                  ref={(el) => {
                    hudRefsObj.current.comboEl = el;
                  }}
                  className="hidden rounded-md border border-amber-400/70 bg-amber-500/25 px-2.5 py-0.5 font-display text-xs font-extrabold uppercase tracking-wider text-amber-200"
                >
                  COMBO x2
                </div>
                <div
                  ref={(el) => {
                    hudRefsObj.current.slipstreamEl = el;
                  }}
                  className="hidden rounded-md border border-sky-400/60 bg-sky-500/25 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-200"
                >
                  Aspiration +14%
                </div>
                <div
                  className="relative min-w-[144px] rounded-xl border border-white/12 px-4 pt-2 pb-2.5 text-center shadow-lg"
                  style={{ backgroundColor: 'rgba(11, 17, 32, 0.88)' }}
                >
                  <svg viewBox="0 0 120 68" className="mx-auto block h-14 w-28" aria-hidden="true">
                    <path
                      d="M 10 60 A 50 50 0 0 1 110 60"
                      fill="none"
                      stroke="rgba(51, 65, 85, 0.7)"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <path
                      ref={(el) => {
                        hudRefsObj.current.speedArcEl = el as unknown as SVGCircleElement | null;
                      }}
                      d="M 10 60 A 50 50 0 0 1 110 60"
                      fill="none"
                      stroke="#facc15"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray="157"
                      strokeDashoffset="157"
                    />
                  </svg>
                  <div className="-mt-11 flex flex-col items-center">
                    <div
                      ref={(el) => {
                        hudRefsObj.current.speedEl = el;
                      }}
                      className="font-display tabular-nums text-3xl font-extrabold leading-none text-white"
                    >
                      0
                    </div>
                    <div className="text-[10px] font-bold tracking-wider text-amber-400">KM/H</div>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      ref={(el) => {
                        hudRefsObj.current.driftGaugeEl = el;
                      }}
                      className="h-full transition-[width] duration-75"
                      style={{ width: '0%', backgroundColor: '#facc15' }}
                    />
                  </div>
                  <div
                    ref={(el) => {
                      hudRefsObj.current.driftEl = el;
                    }}
                    className="invisible mt-0.5 text-[10px] font-extrabold text-orange-400 [&.visible]:visible"
                  >
                    Drift actif
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
