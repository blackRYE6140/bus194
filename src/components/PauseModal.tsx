import { Gauge, LogOut, Play, RotateCcw, Volume2 } from 'lucide-react';
import { TOTAL_LAPS } from '../game/config';
import type { RaceSnapshot } from '../game/engine';
import type { AudioSettings } from '../game/storage';

interface PauseModalProps {
  snapshot: RaceSnapshot;
  audioSettings: AudioSettings;
  showTouchControls: boolean;
  autoGasEnabled: boolean;
  onToggleAutoGas: () => void;
  onAudioChange: (next: AudioSettings) => void;
  onResume: () => void;
  onRestart: () => void;
  onQuit: () => void;
}

export function PauseModal({
  snapshot,
  audioSettings,
  showTouchControls,
  autoGasEnabled,
  onToggleAutoGas,
  onAudioChange,
  onResume,
  onRestart,
  onQuit,
}: PauseModalProps) {
  return (
    <div
      className="safe-hud-pad fixed inset-0 z-30 flex items-center justify-center overflow-y-auto"
      style={{ backgroundColor: 'rgba(2, 6, 23, 0.72)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div
        className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 p-4 sm:p-6 shadow-2xl"
        style={{ backgroundColor: 'rgba(11, 17, 32, 0.96)' }}
      >
        <div className="mb-1 text-xs font-semibold tracking-wider text-amber-400">
          BUS 194 · {snapshot.busName} · {snapshot.diffLabel}
        </div>
        <h2
          id="pause-modal-title"
          className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white"
        >
          Course en pause
        </h2>

        <div className="my-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-white/10 bg-slate-800/75 p-3 text-center">
            <div className="font-display tabular-nums text-xl font-extrabold text-amber-300">
              {snapshot.rankLabel}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Position</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-800/75 p-3 text-center">
            <div className="font-display tabular-nums text-xl font-extrabold text-white">
              {snapshot.lap} / {TOTAL_LAPS}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Tour</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-800/75 p-3 text-center">
            <div className="font-display tabular-nums text-xl font-extrabold text-white">
              {snapshot.timeText}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Temps</div>
          </div>
        </div>

        {/* Mixage audio */}
        <div className="mb-4 rounded-xl border border-white/10 bg-slate-800/60 p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-400">
            <span className="flex items-center gap-1.5">
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mixage audio</span>
            </span>
            <button
              type="button"
              onClick={() => onAudioChange({ ...audioSettings, radioEnabled: !audioSettings.radioEnabled })}
              className={`rounded px-2 py-0.5 text-[10px] font-extrabold ${
                audioSettings.radioEnabled
                  ? 'bg-emerald-500/25 text-emerald-300'
                  : 'bg-slate-700 text-slate-400'
              }`}
            >
              Radio {audioSettings.radioEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          {[
            { key: 'engineVol' as const, label: 'Moteur' },
            { key: 'voiceVol' as const, label: 'Voix malgaches' },
            { key: 'radioVol' as const, label: 'Radio Salegy' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-2.5 text-xs text-slate-200">
              <span className="w-28 shrink-0">{item.label}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audioSettings[item.key]}
                onChange={(e) =>
                  onAudioChange({ ...audioSettings, [item.key]: Number(e.target.value) })
                }
                className="h-1.5 flex-1 accent-amber-400"
              />
              <span className="w-8 text-right tabular-nums text-[11px] text-slate-400">
                {Math.round(audioSettings[item.key] * 100)}%
              </span>
            </label>
          ))}
        </div>

        {showTouchControls && (
          <button
            type="button"
            data-testid="pause-autogas-toggle"
            onClick={onToggleAutoGas}
            className={`mb-4 flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-colors ${
              autoGasEnabled
                ? 'border-emerald-400/60 bg-emerald-500/18 text-emerald-200'
                : 'border-white/15 bg-slate-800/75 text-slate-300'
            }`}
          >
            <span className="flex items-center gap-2">
              <Gauge className="h-4 w-4" aria-hidden="true" />
              <span>Auto-Gaz (accélération tactile)</span>
            </span>
            <span className={`rounded px-2 py-0.5 text-[10px] font-extrabold uppercase ${
              autoGasEnabled ? 'bg-emerald-500/30 text-emerald-200' : 'bg-slate-700 text-slate-300'
            }`}>
              {autoGasEnabled ? 'ON' : 'OFF'}
            </span>
          </button>
        )}

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="font-display flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-amber-500 px-5 py-3 text-base font-extrabold uppercase tracking-wide text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>Reprendre la course</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-slate-800 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Recommencer la course</span>
          </button>

          <button
            type="button"
            onClick={onQuit}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-red-500/40 bg-red-500/15 px-5 py-2.5 text-sm font-bold text-red-300 transition-colors hover:bg-red-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Quitter vers le menu</span>
          </button>
        </div>

        <p className="mt-4 hidden text-center text-xs text-slate-400 lg:block">
          Appuyez sur Échap ou P pour reprendre immédiatement.
        </p>
      </div>
    </div>
  );
}
