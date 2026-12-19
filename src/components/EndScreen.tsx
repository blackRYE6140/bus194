import { Award, Wrench } from 'lucide-react';
import { ACHIEVEMENTS, GAME_MODES, ROUTES_194, type AchievementId } from '../game/config';
import type { RaceSnapshot } from '../game/engine';
import { formatArrivalTitle } from '../game/rules';
import { formatAriary } from '../game/storage';

interface EndScreenProps {
  snapshot: RaceSnapshot;
  isNewRecord: boolean;
  unlockedAchievements: AchievementId[];
  onReplay: () => void;
  onOpenGarage: () => void;
  onQuit: () => void;
}

export function EndScreen({
  snapshot,
  isNewRecord,
  unlockedAchievements,
  onReplay,
  onOpenGarage,
  onQuit,
}: EndScreenProps) {
  const modeDef = GAME_MODES[snapshot.modeKey];
  const routeDef = ROUTES_194[snapshot.routeKey];
  const title = formatArrivalTitle(
    snapshot.survived,
    snapshot.rankLabel,
    snapshot.arrivalQuartier
  );
  const isVictory = snapshot.survived && snapshot.rankLabel === '1er';
  const CONFETTI_COLORS = ['#FC3D32', '#F8FAFC', '#007E3A', '#F4C414'];

  return (
    <div
      className="safe-hud-pad fixed inset-0 z-30 flex items-center justify-center overflow-y-auto"
      style={{
        backgroundColor: isVictory ? 'rgba(2, 6, 23, 0.32)' : 'rgba(24, 6, 10, 0.86)',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="end-screen-title"
    >
      {isVictory && (
        <div
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
          aria-hidden="true"
          data-testid="victory-confetti-overlay"
        >
          {Array.from({ length: 28 }).map((_, idx) => (
            <span
              key={idx}
              className="victory-confetti fixed top-0 block rounded-sm"
              style={{
                left: `${(idx * 3.7 + 1) % 98}%`,
                width: idx % 3 === 0 ? '10px' : '7px',
                height: idx % 2 === 0 ? '14px' : '9px',
                backgroundColor: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                animationDuration: `${2.4 + (idx % 5) * 0.45}s`,
                animationDelay: `${(idx % 8) * 0.25}s`,
              }}
            />
          ))}
        </div>
      )}
      <div
        className={`relative z-10 my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border-2 p-4 sm:p-6 shadow-2xl ${
          isVictory
            ? 'border-amber-400/70 shadow-[0_0_45px_rgba(244,196,20,0.22)]'
            : 'border-red-500/45 shadow-[0_0_35px_rgba(185,28,28,0.2)]'
        }`}
        style={{ backgroundColor: isVictory ? 'rgba(6, 28, 22, 0.88)' : 'rgba(20, 11, 16, 0.96)' }}
      >
        <div
          className={`mb-1 flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wider ${
            isVictory ? 'text-amber-300' : 'text-red-300'
          }`}
        >
          <span>{routeDef.label} · {modeDef.label} · {snapshot.diffLabel}</span>
          {isNewRecord && (
            <span className="rounded-md bg-emerald-500/25 px-2 py-0.5 text-[10px] font-extrabold uppercase text-emerald-300">
              Nouveau Record !
            </span>
          )}
        </div>
        <h2
          id="end-screen-title"
          data-testid="end-screen-title"
          className={`font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight ${
            isVictory ? 'text-[#F4C414]' : 'text-red-100'
          }`}
        >
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          Arrêt : <span className="font-semibold text-white">{snapshot.arrivalStop}</span> · {snapshot.nearMissCount} frôlements · Combo max x{snapshot.maxCombo}
        </p>

        <div className="my-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-slate-800/80 p-3 text-center">
            <div className="font-display tabular-nums text-xl font-extrabold text-amber-300">
              {snapshot.rankLabel} / 6
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Classement</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-800/80 p-3 text-center">
            <div className="font-display tabular-nums text-xl font-extrabold text-white">
              {snapshot.timeText}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Temps total</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-800/80 p-3 text-center">
            <div className="font-display tabular-nums text-xl font-extrabold text-sky-300">
              {snapshot.passengersBoarded}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Passagers · {snapshot.koCount} K.O.</div>
          </div>
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 p-3 text-center">
            <div className="font-display tabular-nums text-xl font-extrabold text-amber-300">
              +{formatAriary(snapshot.ariaryEarned)}
            </div>
            <div className="mt-0.5 text-[11px] text-amber-200/80">Recette gagnée</div>
          </div>
        </div>

        {unlockedAchievements.length > 0 && (
          <div className="mb-4 rounded-xl border border-emerald-400/40 bg-emerald-500/12 p-3">
            <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Trophées débloqués !</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {unlockedAchievements.map((id) => {
                const def = ACHIEVEMENTS.find((a) => a.id === id);
                if (!def) return null;
                return (
                  <span
                    key={id}
                    className="rounded-md border border-emerald-400/35 bg-slate-900/80 px-2 py-0.5 text-xs font-bold text-white"
                  >
                    {def.title} (+{formatAriary(def.rewardAriary)})
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <div className="mb-4 overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead className="bg-slate-800/80 text-[11px] sm:text-xs uppercase text-slate-400">
              <tr>
                <th className="px-2.5 sm:px-3.5 py-2 font-semibold">Pos</th>
                <th className="px-2.5 sm:px-3.5 py-2 font-semibold">Taxi-be / Ligne</th>
                <th className="px-2.5 sm:px-3.5 py-2 font-semibold text-right">Statut / Temps</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {snapshot.standings.map((row) => (
                <tr
                  key={row.id}
                  className={row.isPlayer ? 'bg-amber-500/18 font-bold text-white' : 'text-slate-200'}
                >
                  <td className="tabular-nums px-2.5 sm:px-3.5 py-2">{row.rankLabel}</td>
                  <td className="px-2.5 sm:px-3.5 py-2">
                    {row.name} {row.isPlayer ? '(Vous)' : ''}
                  </td>
                  <td className="tabular-nums whitespace-nowrap px-2.5 sm:px-3.5 py-2 text-right">{row.statusText}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            data-start="true"
            onClick={onReplay}
            className="font-display flex min-h-[48px] flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-amber-500 px-6 py-3 text-base font-extrabold uppercase tracking-wide text-slate-950 transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Rejouer la course
          </button>
          <button
            type="button"
            onClick={onOpenGarage}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-amber-400/50 bg-amber-500/15 px-5 py-3 text-sm font-extrabold text-amber-300 transition-colors hover:bg-amber-500/25"
          >
            <Wrench className="h-4 w-4" aria-hidden="true" />
            <span>Garage</span>
          </button>
          <button
            type="button"
            onClick={onQuit}
            className="flex min-h-[46px] flex-1 items-center justify-center whitespace-nowrap rounded-xl border border-white/15 bg-slate-800 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            Menu
          </button>
        </div>
      </div>
    </div>
  );
}
