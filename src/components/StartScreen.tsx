import { Mic, MicOff, Music, VolumeX, Wrench } from 'lucide-react';
import {
  BUS_PROFILES,
  DIFFICULTY_SETTINGS,
  GAME_MODES,
  MODE_ORDER,
  WEATHER_ORDER,
  WEATHER_PRESETS,
  type BusKey,
  type DifficultyKey,
  type GameModeKey,
  type WeatherKey,
} from '../game/config';
import {
  computeEffectiveBusStats,
  formatAriary,
  type SaveData,
} from '../game/storage';
import { PWAInstallButton } from './PWAInstallButton';

interface StartScreenProps {
  selectedBus: BusKey;
  selectedDiff: DifficultyKey;
  selectedWeather: WeatherKey;
  selectedMode: GameModeKey;
  ariary: number;
  upgrades: SaveData['upgrades'];
  musicEnabled: boolean;
  voiceEnabled: boolean;
  onToggleMusic: () => void;
  onToggleVoice: () => void;
  onSelectBus: (bus: BusKey) => void;
  onSelectDiff: (diff: DifficultyKey) => void;
  onSelectWeather: (weather: WeatherKey) => void;
  onSelectMode: (mode: GameModeKey) => void;
  onOpenGarage: () => void;
  onStart: () => void;
}

const BUS_ORDER: BusKey[] = ['sprinter', 'mazda', 'boeing'];
const DIFF_ORDER: DifficultyKey[] = ['fluide', 'rush', 'infernal'];

export function StartScreen({
  selectedBus,
  selectedDiff,
  selectedWeather,
  selectedMode,
  ariary,
  upgrades,
  musicEnabled,
  voiceEnabled,
  onToggleMusic,
  onToggleVoice,
  onSelectBus,
  onSelectDiff,
  onSelectWeather,
  onSelectMode,
  onOpenGarage,
  onStart,
}: StartScreenProps) {
  return (
    <div
      className="safe-hud-pad fixed inset-0 z-20 flex flex-col items-center overflow-y-auto"
      style={{
        background:
          'radial-gradient(circle at center, rgba(15, 23, 42, 0.56) 0%, rgba(7, 11, 20, 0.90) 100%)',
      }}
    >
      <div
        className="my-auto w-full max-w-4xl rounded-2xl border border-white/15 p-3 sm:p-5 shadow-2xl"
        style={{ backgroundColor: 'rgba(11, 17, 32, 0.92)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="min-w-0">
            <div className="mb-0.5 truncate text-[10px] sm:text-[11px] font-semibold tracking-wider text-amber-400">
              Andranomena · Ankorondrano · Route Digue · Mausolée · Antanimora
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-white [text-wrap:balance]">
              Bus <span className="text-[#F4C414]">194</span>
            </h1>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            <PWAInstallButton />
            <button
              type="button"
              data-testid="menu-voice-toggle"
              onClick={onToggleVoice}
              aria-label={voiceEnabled ? 'Couper les voix malgaches' : 'Activer les voix malgaches'}
              className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                voiceEnabled
                  ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                  : 'border-white/15 bg-slate-800/80 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {voiceEnabled ? <Mic className="h-3.5 w-3.5" aria-hidden="true" /> : <MicOff className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{voiceEnabled ? 'Voix ON' : 'Voix OFF'}</span>
            </button>
            <button
              type="button"
              data-testid="menu-music-toggle"
              onClick={onToggleMusic}
              aria-label={musicEnabled ? 'Couper la musique' : 'Activer la musique'}
              className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                musicEnabled
                  ? 'border-amber-400/50 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                  : 'border-white/15 bg-slate-800/80 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {musicEnabled ? <Music className="h-3.5 w-3.5" aria-hidden="true" /> : <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{musicEnabled ? 'Musique ON' : 'Musique OFF'}</span>
            </button>
          </div>
        </div>

        <p className="mt-1 mb-3 max-w-2xl text-xs sm:text-sm text-slate-300 leading-snug">
          Mercedes-Benz Sprinter bicolore officiel d&apos;Antananarivo : choisissez votre trajet, doublez le trafic et changez de ligne à la volée avec la touche L.
        </p>

        <section aria-labelledby="bus-section-heading" className="mb-3">
          <h2
            id="bus-section-heading"
            className="mb-2 text-[11px] font-bold uppercase tracking-wider text-amber-400"
          >
            1. Choisis ton trajet officiel Bus 194
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {BUS_ORDER.map((key) => {
              const bus = BUS_PROFILES[key];
              const effective = computeEffectiveBusStats(bus, upgrades);
              const isSelected = selectedBus === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectBus(key)}
                  aria-pressed={isSelected}
                  className={`relative flex flex-col overflow-hidden rounded-xl border-2 p-3 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                    isSelected
                      ? 'border-amber-400 bg-amber-500/12 shadow-[0_0_24px_rgba(245,158,11,0.18)]'
                      : 'border-white/10 bg-slate-800/75 hover:border-amber-400/50 hover:bg-slate-800/95'
                  }`}
                >
                  {/* Bande bicolore officielle 194 (haut jaune + bas trajet) */}
                  <div className="mb-2 -mx-3 -mt-3 flex h-1.5">
                    <div className="flex-1 bg-[#F4C414]" />
                    <div className="flex-1" style={{ backgroundColor: bus.badgeColor }} />
                  </div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="font-display whitespace-nowrap text-[14px] font-bold text-white">{bus.name}</span>
                    <span
                      className="shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[10px] font-bold text-white"
                      style={{ backgroundColor: bus.badgeColor }}
                    >
                      {bus.line}
                    </span>
                  </div>
                  <p className="mb-2 text-[11px] leading-snug text-slate-300">{bus.description}</p>
                  <div className="mt-auto space-y-1 text-[11px]">
                    {[
                      { label: 'Vitesse', base: bus.stats.speed, val: effective.speed },
                      { label: 'Blindage', base: bus.stats.armor, val: effective.armor },
                      { label: 'Maniabilité', base: bus.stats.handling, val: effective.handling },
                    ].map((st) => {
                      const bonus = Math.max(0, st.val - st.base);
                      return (
                        <div key={st.label} className="flex items-center gap-2">
                          <span className="w-18 shrink-0 text-slate-300">{st.label}</span>
                          <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-950/90">
                            <div
                              className="h-full rounded-full bg-emerald-400"
                              style={{ width: `${st.val}%` }}
                            />
                            <div
                              className="absolute inset-y-0 left-0 rounded-full bg-amber-400"
                              style={{ width: `${st.base}%` }}
                            />
                          </div>
                          {bonus > 0 && (
                            <span className="shrink-0 text-[10px] font-extrabold text-emerald-300">
                              +{bonus}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="diff-section-heading" className="mb-3">
          <h2
            id="diff-section-heading"
            className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400"
          >
            2. Densité des Embouteillages de Tana
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {DIFF_ORDER.map((key) => {
              const diff = DIFFICULTY_SETTINGS[key];
              const isSelected = selectedDiff === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectDiff(key)}
                  aria-pressed={isSelected}
                  className="min-h-[46px] rounded-xl border-2 px-3 py-2 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                  style={{
                    borderColor: isSelected ? diff.accentColor : 'rgba(255,255,255,0.08)',
                    backgroundColor: isSelected
                      ? `${diff.accentColor}22`
                      : 'rgba(30, 41, 59, 0.72)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-bold uppercase tracking-wide text-white">
                      {diff.title}
                    </span>
                    <span
                      className="text-[11px] font-bold"
                      style={{ color: isSelected ? diff.accentColor : '#94a3b8' }}
                    >
                      {diff.trafficCount} véh.
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-300">{diff.subtitle}</div>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="weather-section-heading" className="mb-3">
          <h2
            id="weather-section-heading"
            className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400"
          >
            3. Ambiance &amp; Météo à Antananarivo
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {WEATHER_ORDER.map((wk) => {
              const preset = WEATHER_PRESETS[wk];
              const isSelected = selectedWeather === wk;
              return (
                <button
                  key={wk}
                  type="button"
                  onClick={() => onSelectWeather(wk)}
                  aria-pressed={isSelected}
                  className="min-h-[44px] rounded-xl border-2 px-3 py-2 text-left transition-all duration-150"
                  style={{
                    borderColor: isSelected ? preset.accentCss : 'rgba(255,255,255,0.08)',
                    backgroundColor: isSelected ? `${preset.accentCss}24` : 'rgba(30, 41, 59, 0.72)',
                  }}
                >
                  <div className="font-display text-xs font-bold uppercase text-white">
                    {preset.shortLabel}
                  </div>
                  <div className="truncate text-[11px] text-slate-300">
                    {wk === 'rain' ? 'Glissant' : wk === 'night' ? 'Phares ON' : wk === 'sunset' ? 'Heure dorée' : 'Clair'}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="mode-section-heading" className="mb-3">
          <h2
            id="mode-section-heading"
            className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400"
          >
            4. Mode de jeu
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {MODE_ORDER.map((mk) => {
              const mode = GAME_MODES[mk];
              const isSelected = selectedMode === mk;
              return (
                <button
                  key={mk}
                  type="button"
                  data-testid={`mode-btn-${mk}`}
                  onClick={() => onSelectMode(mk)}
                  aria-pressed={isSelected}
                  className="rounded-xl border-2 px-3 py-1.5 text-left transition-all duration-150"
                  style={{
                    borderColor: isSelected ? mode.accentCss : 'rgba(255,255,255,0.08)',
                    backgroundColor: isSelected ? `${mode.accentCss}24` : 'rgba(30, 41, 59, 0.72)',
                  }}
                >
                  <div className="font-display text-xs font-bold uppercase text-white">
                    {mode.label}
                  </div>
                  <div className="text-[11px] text-slate-300">{mode.description}</div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="sticky bottom-0 -mx-3 -mb-3 flex flex-row gap-2 rounded-b-2xl border-t border-white/10 bg-[#0b1120]/95 p-2.5 backdrop-blur-sm sm:static sm:mx-0 sm:mb-0 sm:gap-2.5 sm:border-t-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="font-display flex min-h-[46px] flex-[1.4] items-center justify-center whitespace-nowrap rounded-xl bg-amber-500 px-3 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-lg font-extrabold uppercase tracking-wider text-slate-950 shadow-lg shadow-amber-600/30 transition-all duration-150 hover:bg-amber-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Démarrer · {GAME_MODES[selectedMode].shortLabel}
          </button>

          <button
            type="button"
            data-testid="open-garage-btn"
            onClick={onOpenGarage}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-amber-400/50 bg-slate-800/90 px-3 sm:px-5 py-2 text-xs sm:text-sm font-extrabold text-amber-300 transition-colors hover:bg-slate-700"
          >
            <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Garage<span className="hidden sm:inline"> · {formatAriary(ariary)}</span>
            </span>
          </button>
        </div>

        <div className="mt-2.5 hidden text-center text-[11px] text-slate-400 lg:block">
          ZQSD : Conduire · L : Trajet · T : Météo · V : Caméra · R : Radio · Espace : Drift · H : Klaxon · E : Bonus · Échap/P : Pause
        </div>
      </div>
    </div>
  );
}
