import { useState } from 'react';
import { Award, Check, Lightbulb, Luggage, Music, Play, Volume2, VolumeX, Wrench, X } from 'lucide-react';
import {
  ACHIEVEMENTS,
  DIFFICULTY_SETTINGS,
  GAME_MODES,
  HORN_PRESETS,
  LED_LIGHTS_COST,
  ROOF_RACK_COST,
  ROUTES_194,
  STICKER_PRESETS,
  UPGRADE_DEFS,
  type BusKey,
  type DifficultyKey,
  type HornPresetKey,
  type RouteKey,
  type StickerPresetKey,
  type UpgradeKey,
} from '../game/config';
import { formatTime } from '../game/rules';
import { formatAriary, getModeRecordKey, getNextUpgradeCost, type SaveData } from '../game/storage';
import { GarageBusPreview } from './GarageBusPreview';

interface GarageModalProps {
  save: SaveData;
  selectedBus: BusKey;
  selectedRoute: RouteKey;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onClose: () => void;
  onBuyUpgrade: (key: UpgradeKey) => void;
  onSelectHorn: (key: HornPresetKey) => void;
  onPreviewHorn: (key: HornPresetKey) => void;
  onSelectSticker: (key: StickerPresetKey) => void;
  onToggleRoofRack: () => void;
  onToggleLedLights: () => void;
}

const ROUTE_KEYS: RouteKey[] = ['bleu', 'rouge', 'vert'];
const DIFF_KEYS: DifficultyKey[] = ['fluide', 'rush', 'infernal'];

export function GarageModal({
  save,
  selectedBus,
  selectedRoute,
  musicEnabled,
  onToggleMusic,
  onClose,
  onBuyUpgrade,
  onSelectHorn,
  onPreviewHorn,
  onSelectSticker,
  onToggleRoofRack,
  onToggleLedLights,
}: GarageModalProps) {
  const [tab, setTab] = useState<'atelier' | 'trophees'>('atelier');

  return (
    <div
      className="safe-hud-pad fixed inset-0 z-40 flex items-center justify-center overflow-y-auto"
      style={{ backgroundColor: 'rgba(2, 6, 23, 0.85)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="garage-title"
    >
      <div
        className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 p-3.5 sm:p-6 shadow-2xl"
        style={{ backgroundColor: 'rgba(11, 17, 32, 0.98)' }}
      >
        {/* Header */}
        <div className="mb-3 sm:mb-4 flex flex-wrap items-start justify-between gap-2.5 border-b border-white/10 pb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-400">
              <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Atelier Bus 194 · Antananarivo</span>
            </div>
            <h2 id="garage-title" className="font-display text-xl sm:text-3xl font-extrabold uppercase text-white">
              Garage &amp; Trophées
            </h2>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl border border-amber-400/50 bg-amber-500/15 px-3 py-1.5 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Solde</div>
              <div className="font-display tabular-nums text-base font-extrabold text-amber-300">
                {formatAriary(save.ariary)}
              </div>
            </div>
            <button
              type="button"
              data-testid="garage-music-toggle"
              onClick={onToggleMusic}
              aria-label={musicEnabled ? 'Couper la musique du garage' : 'Activer la musique du garage'}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                musicEnabled
                  ? 'border-amber-400/50 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                  : 'border-white/15 bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {musicEnabled ? <Music className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le garage"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-slate-800 text-slate-200 transition-colors hover:bg-slate-700"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Onglets */}
        <div className="mb-4 flex gap-2">
          <button
            type="button"
            data-testid="garage-tab-atelier"
            onClick={() => setTab('atelier')}
            className={`flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide transition-colors ${
              tab === 'atelier'
                ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                : 'border-white/10 bg-slate-800/70 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Atelier</span>
          </button>
          <button
            type="button"
            data-testid="garage-tab-trophees"
            onClick={() => setTab('trophees')}
            className={`flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide transition-colors ${
              tab === 'trophees'
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                : 'border-white/10 bg-slate-800/70 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Trophées ({save.unlockedAchievements.length}/{ACHIEVEMENTS.length})
            </span>
          </button>
        </div>

        {tab === 'trophees' ? (
          <section className="mb-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = save.unlockedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                    unlocked
                      ? 'border-emerald-400/50 bg-emerald-500/12'
                      : 'border-white/10 bg-slate-800/60 opacity-80'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5 font-display text-sm font-bold text-white">
                      {unlocked && <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />}
                      <span>{ach.title}</span>
                    </div>
                    <div className="text-xs text-slate-300">{ach.description}</div>
                  </div>
                  <div className={`shrink-0 text-xs font-extrabold ${unlocked ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {unlocked ? 'Obtenu' : `+${formatAriary(ach.rewardAriary)}`}
                  </div>
                </div>
              );
            })}
          </section>
        ) : (
        <>
        {/* Aperçu 3D temps réel du bus sélectionné */}
        <GarageBusPreview
          busKey={selectedBus}
          routeKey={selectedRoute}
          roofRackEnabled={save.roofRackEnabled}
          ledLightsEnabled={save.ledLightsEnabled}
          activeSticker={save.activeSticker}
        />

        {/* Mécanique */}
        <section className="mb-5">
          <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-amber-400">
            Préparation mécanique
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {UPGRADE_DEFS.map((def) => {
              const lvl = save.upgrades[def.key] ?? 0;
              const cost = getNextUpgradeCost(save, def.key);
              const canAfford = cost !== null && save.ariary >= cost;
              return (
                <div
                  key={def.key}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-slate-800/75 p-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-white">{def.label}</span>
                      <span className="text-xs font-bold text-amber-300">
                        Niv. {lvl}/{def.maxLevel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{def.description}</p>
                    <div className="mt-2 flex gap-1.5">
                      {[1, 2, 3].map((step) => (
                        <div
                          key={step}
                          className="h-1.5 flex-1 rounded-full"
                          style={{
                            backgroundColor: step <= lvl ? '#f4c414' : 'rgba(15, 23, 42, 0.9)',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={cost === null || !canAfford}
                    onClick={() => onBuyUpgrade(def.key)}
                    className={`mt-3 min-h-[44px] w-full rounded-lg px-3 py-2 text-xs font-extrabold uppercase tracking-wide transition-colors ${
                      cost === null
                        ? 'cursor-default bg-emerald-500/20 text-emerald-300'
                        : canAfford
                          ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                          : 'cursor-not-allowed bg-slate-700/70 text-slate-400'
                    }`}
                  >
                    {cost === null ? 'Niveau Maximum' : `Améliorer · ${formatAriary(cost)}`}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Accessoires & style */}
        <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Klaxons de Tana</span>
            </h3>
            <div className="space-y-1.5">
              {HORN_PRESETS.map((h) => {
                const owned = save.unlockedHorns.includes(h.key);
                const active = save.activeHorn === h.key;
                return (
                  <div key={h.key} className="flex items-stretch gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectHorn(h.key)}
                      disabled={!owned && save.ariary < h.cost}
                      className={`flex min-h-[44px] flex-1 items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/15 text-white'
                          : owned
                            ? 'border-white/10 bg-slate-800/80 text-slate-200 hover:border-white/25'
                            : save.ariary >= h.cost
                              ? 'border-white/10 bg-slate-800/60 text-slate-200 hover:border-amber-400/50'
                              : 'cursor-not-allowed border-white/5 bg-slate-900/60 text-slate-500'
                      }`}
                    >
                      <div>
                        <div className="font-bold">{h.label}</div>
                        <div className="text-[11px] text-slate-400">{h.description}</div>
                      </div>
                      <span className="shrink-0 font-bold text-amber-300">
                        {active ? <Check className="h-4 w-4" /> : owned ? 'Équiper' : formatAriary(h.cost)}
                      </span>
                    </button>
                    <button
                      type="button"
                      data-testid={`preview-horn-${h.key}`}
                      onClick={() => onPreviewHorn(h.key)}
                      aria-label={`Écouter le klaxon ${h.label}`}
                      title="Écouter"
                      className="flex min-h-[44px] w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-slate-800/90 text-amber-300 transition-colors hover:border-amber-400 hover:bg-slate-700"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                Bandeau pare-brise
              </h3>
              <div className="space-y-1.5">
                {STICKER_PRESETS.map((s) => {
                  const owned = save.unlockedStickers.includes(s.key);
                  const active = save.activeSticker === s.key;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => onSelectSticker(s.key)}
                      disabled={!owned && save.ariary < s.cost}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'border-amber-400 bg-amber-500/15 text-white'
                          : owned
                            ? 'border-white/10 bg-slate-800/80 text-slate-200 hover:border-white/25'
                            : save.ariary >= s.cost
                              ? 'border-white/10 bg-slate-800/60 text-slate-200 hover:border-amber-400/50'
                              : 'cursor-not-allowed border-white/5 bg-slate-900/60 text-slate-500'
                      }`}
                    >
                      <span className="font-bold">{s.label}</span>
                      <span className="font-bold text-amber-300">
                        {active ? <Check className="h-4 w-4" /> : owned ? 'Équiper' : formatAriary(s.cost)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onToggleRoofRack}
                disabled={!save.hasRoofRack && save.ariary < ROOF_RACK_COST}
                className={`flex flex-col items-start rounded-lg border p-2.5 text-left text-xs transition-colors ${
                  save.roofRackEnabled
                    ? 'border-emerald-400 bg-emerald-500/15 text-white'
                    : save.hasRoofRack || save.ariary >= ROOF_RACK_COST
                      ? 'border-white/10 bg-slate-800/80 text-slate-200 hover:border-amber-400/50'
                      : 'cursor-not-allowed border-white/5 bg-slate-900/60 text-slate-500'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <Luggage className="h-3.5 w-3.5 text-amber-400" />
                  <span>Galerie toit</span>
                </div>
                <span className="mt-1 text-[11px] font-bold text-amber-300">
                  {save.hasRoofRack ? (save.roofRackEnabled ? 'Activée' : 'Masquée') : formatAriary(ROOF_RACK_COST)}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleLedLights}
                disabled={!save.hasLedLights && save.ariary < LED_LIGHTS_COST}
                className={`flex flex-col items-start rounded-lg border p-2.5 text-left text-xs transition-colors ${
                  save.ledLightsEnabled
                    ? 'border-sky-400 bg-sky-500/15 text-white'
                    : save.hasLedLights || save.ariary >= LED_LIGHTS_COST
                      ? 'border-white/10 bg-slate-800/80 text-slate-200 hover:border-amber-400/50'
                      : 'cursor-not-allowed border-white/5 bg-slate-900/60 text-slate-500'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <Lightbulb className="h-3.5 w-3.5 text-sky-300" />
                  <span>Rampe LED</span>
                </div>
                <span className="mt-1 text-[11px] font-bold text-amber-300">
                  {save.hasLedLights ? (save.ledLightsEnabled ? 'Activée' : 'Masquée') : formatAriary(LED_LIGHTS_COST)}
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Records */}
        <section className="rounded-xl border border-white/10 bg-slate-800/60 p-3">
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Meilleurs temps &amp; Carrière ({save.totalRaces} courses · {save.totalWins} victoires · {save.totalPassengers} passagers · Combo max x{save.bestCombo})
          </div>
          <div className="mb-2.5 grid grid-cols-3 gap-2 text-center">
            {ROUTE_KEYS.map((rk) => {
              const best = save.bestTimesSec[rk];
              return (
                <div key={rk} className="rounded-lg bg-slate-900/80 px-2 py-1.5">
                  <div className="text-[10px] font-bold uppercase" style={{ color: ROUTES_194[rk].lowerColorCss }}>
                    {ROUTES_194[rk].label}
                  </div>
                  <div className="font-display tabular-nums text-sm font-bold text-white">
                    {best ? formatTime(best) : '--:--.-'}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
            {DIFF_KEYS.map((dk) => {
              const key = getModeRecordKey(selectedRoute, 'course', dk);
              const val = save.bestTimesByMode?.[key];
              return (
                <div key={dk} className="rounded border border-white/5 bg-slate-950/60 px-1.5 py-1">
                  <span className="font-semibold text-slate-400">{GAME_MODES.course.shortLabel} · {DIFFICULTY_SETTINGS[dk].label}</span>
                  <div className="font-display tabular-nums text-xs font-bold text-amber-300">
                    {val ? formatTime(val) : '--:--.-'}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
        </>
        )}
      </div>
    </div>
  );
}
