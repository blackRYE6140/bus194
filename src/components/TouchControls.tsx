import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronUp, Flame, Megaphone, RefreshCw, Zap } from 'lucide-react';
import type { PowerupType } from '../game/config';
import { resolveTouchSteerDirection } from '../game/mobile';
import { PowerupIcon } from './PowerupIcons';

interface TouchControlsProps {
  isPhone: boolean;
  isShortLandscape: boolean;
  autoGasEnabled: boolean;
  activePower: PowerupType | null;
  powerupSlots: Array<PowerupType | null>;
  activeSlot: number;
  onVirtualKey: (code: string, pressed: boolean) => void;
  onTriggerHorn: () => void;
  onUsePowerup: () => void;
  onSlotClick: (idx: number) => void;
  onCycleSlot: () => void;
}

export function TouchControls({
  isPhone,
  isShortLandscape,
  autoGasEnabled,
  activePower,
  powerupSlots,
  activeSlot,
  onVirtualKey,
  onTriggerHorn,
  onUsePowerup,
  onSlotClick,
  onCycleSlot,
}: TouchControlsProps) {
  const [steerDir, setSteerDir] = useState<-1 | 0 | 1>(0);
  const [gasPressed, setGasPressed] = useState(false);
  const [brakePressed, setBrakePressed] = useState(false);
  const [driftPressed, setDriftPressed] = useState(false);
  const [hornPulse, setHornPulse] = useState(false);

  const steerPointerIdRef = useRef<number | null>(null);
  const steerDirRef = useRef<-1 | 0 | 1>(0);
  const gasPointerIdRef = useRef<number | null>(null);
  const brakePointerIdRef = useRef<number | null>(null);
  const driftPointerIdRef = useRef<number | null>(null);

  const applySteerDirection = useCallback(
    (next: -1 | 0 | 1) => {
      if (steerDirRef.current === next) return;
      steerDirRef.current = next;
      setSteerDir(next);
      onVirtualKey('ArrowLeft', next === -1);
      onVirtualKey('ArrowRight', next === 1);
    },
    [onVirtualKey]
  );

  // Cleanly release any held virtual keys if unmounted (e.g. pause / end / resize)
  useEffect(() => {
    return () => {
      onVirtualKey('ArrowLeft', false);
      onVirtualKey('ArrowRight', false);
      onVirtualKey('ArrowUp', false);
      onVirtualKey('ArrowDown', false);
      onVirtualKey('Space', false);
    };
  }, [onVirtualKey]);

  const handleSteerFromEvent = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 0.5;
    applySteerDirection(resolveTouchSteerDirection(normX));
  };

  const handleSteerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (steerPointerIdRef.current !== null) return;
    e.preventDefault();
    e.stopPropagation();
    steerPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer capture support
    }
    handleSteerFromEvent(e);
  };

  const handleSteerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (steerPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    handleSteerFromEvent(e);
  };

  const handleSteerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (steerPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    steerPointerIdRef.current = null;
    applySteerDirection(0);
  };

  const bindHoldKey = (
    code: string,
    pointerIdRef: React.MutableRefObject<number | null>,
    setPressed: (v: boolean) => void
  ) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (pointerIdRef.current !== null) return;
      e.preventDefault();
      e.stopPropagation();
      pointerIdRef.current = e.pointerId;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic events
      }
      setPressed(true);
      onVirtualKey(code, true);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (pointerIdRef.current !== e.pointerId) return;
      e.preventDefault();
      pointerIdRef.current = null;
      setPressed(false);
      onVirtualKey(code, false);
    },
    onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (pointerIdRef.current !== e.pointerId) return;
      pointerIdRef.current = null;
      setPressed(false);
      onVirtualKey(code, false);
    },
  });

  const filledCount = powerupSlots.filter(Boolean).length;

  const steerSizeClass = isShortLandscape
    ? 'h-[64px] w-[148px]'
    : isPhone
      ? 'h-[76px] w-[156px]'
      : 'h-[88px] w-[192px]';

  const hornSizeClass = isShortLandscape
    ? 'h-[44px] w-[44px]'
    : isPhone
      ? 'h-[48px] w-[48px]'
      : 'h-[56px] w-[56px]';

  const driftSizeClass = isShortLandscape
    ? 'h-[48px] w-[54px]'
    : isPhone
      ? 'h-[54px] w-[60px]'
      : 'h-[62px] w-[70px]';

  const fireSizeClass = isShortLandscape
    ? 'h-[56px] w-[56px]'
    : isPhone
      ? 'h-[64px] w-[64px]'
      : 'h-[76px] w-[76px]';

  const brakeSizeClass = isShortLandscape
    ? 'h-[56px] w-[56px]'
    : isPhone
      ? 'h-[66px] w-[64px]'
      : 'h-[78px] w-[74px]';

  const gasSizeClass = isShortLandscape
    ? 'h-[68px] w-[66px]'
    : isPhone
      ? 'h-[84px] w-[76px]'
      : 'h-[98px] w-[88px]';

  return (
    <div
      className="touch-control-surface safe-hud-pad pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between"
      data-testid="touch-controls-pad"
    >
      {/* Zone Pouce Gauche : Pavé directionnel glissable multi-touch */}
      <div className="pointer-events-auto flex flex-col items-start gap-2">
        {isPhone && (
          <div className="flex items-center gap-1.5" data-testid="mobile-powerup-slots">
            {[0, 1, 2].map((idx) => {
              const item = powerupSlots[idx];
              const isSelected = idx === activeSlot;
              return (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Emplacement bonus ${idx + 1}${item ? ` : ${item.shortLabel}` : ' vide'}`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onSlotClick(idx);
                  }}
                  className={`touch-pad-btn relative flex items-center justify-center rounded-xl border-2 shadow-lg ${
                    isShortLandscape ? 'h-9 w-9' : 'h-11 w-11'
                  } ${isSelected ? 'scale-105 shadow-[0_0_12px_rgba(250,204,21,0.5)]' : 'opacity-90'}`}
                  style={{
                    backgroundColor: 'rgba(11, 17, 32, 0.84)',
                    borderColor: isSelected ? '#facc15' : item ? item.borderCss : 'rgba(148,163,184,0.3)',
                  }}
                >
                  {item ? (
                    <PowerupIcon id={item.id} size={isShortLandscape ? 20 : 24} />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-slate-400/35" aria-hidden="true" />
                  )}
                  <span className="absolute -left-1 -top-1.5 rounded bg-slate-950/90 px-1 text-[9px] font-bold text-slate-300">
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div
          role="group"
          aria-label="Direction tactile gauche droite"
          data-testid="touch-steer-pad"
          onPointerDown={handleSteerDown}
          onPointerMove={handleSteerMove}
          onPointerUp={handleSteerUp}
          onPointerCancel={handleSteerUp}
          className={`touch-control-surface relative flex overflow-hidden rounded-2xl border-2 border-white/25 bg-slate-950/65 shadow-2xl backdrop-blur-sm ${steerSizeClass}`}
        >
          <div
            data-testid="touch-steer-left"
            data-pressed={steerDir === -1 ? 'true' : 'false'}
            className={`flex flex-1 items-center justify-center border-r border-white/15 transition-colors duration-75 ${
              steerDir === -1
                ? 'bg-amber-400/90 text-slate-950 shadow-[inset_0_0_20px_rgba(255,255,255,0.45)]'
                : 'text-white/90'
            }`}
          >
            <ArrowLeft className={isShortLandscape ? 'h-7 w-7 stroke-[2.6]' : 'h-8 w-8 stroke-[2.6]'} aria-hidden="true" />
          </div>
          <div
            data-testid="touch-steer-right"
            data-pressed={steerDir === 1 ? 'true' : 'false'}
            className={`flex flex-1 items-center justify-center transition-colors duration-75 ${
              steerDir === 1
                ? 'bg-amber-400/90 text-slate-950 shadow-[inset_0_0_20px_rgba(255,255,255,0.45)]'
                : 'text-white/90'
            }`}
          >
            <ArrowRight className={isShortLandscape ? 'h-7 w-7 stroke-[2.6]' : 'h-8 w-8 stroke-[2.6]'} aria-hidden="true" />
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-[8px] font-extrabold uppercase tracking-[0.2em] text-white/45"
          >
            Glisser
          </span>
        </div>
      </div>

      {/* Zone Pouce Droit : Bonus / Drift / Klaxon + Pédales Frein & Gaz */}
      <div className="pointer-events-auto flex flex-col items-end gap-2">
        {/* Rangée actions : Klaxon, Changer slot (si >1), Drift, Tir / Bonus */}
        <div className="flex items-end gap-2">
          <button
            type="button"
            data-testid="touch-horn-btn"
            data-pressed={hornPulse ? 'true' : 'false'}
            aria-label="Klaxonner"
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setHornPulse(true);
              onTriggerHorn();
              window.setTimeout(() => setHornPulse(false), 180);
            }}
            className={`touch-pad-btn flex flex-col items-center justify-center rounded-xl border-2 shadow-xl backdrop-blur-sm ${hornSizeClass} ${
              hornPulse
                ? 'border-amber-300 bg-amber-400 text-slate-950'
                : 'border-white/20 bg-slate-950/65 text-amber-300'
            }`}
          >
            <Megaphone className="h-5 w-5" aria-hidden="true" />
            <span className="mt-0.5 text-[8px] font-extrabold uppercase tracking-wide">KLX</span>
          </button>

          {filledCount > 1 && (
            <button
              type="button"
              data-testid="touch-cycle-slot-btn"
              aria-label="Changer de bonus"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onCycleSlot();
              }}
              className="touch-pad-btn flex h-11 w-11 flex-col items-center justify-center rounded-xl border-2 border-sky-400/50 bg-slate-950/75 text-sky-300 shadow-lg backdrop-blur-sm"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span className="text-[8px] font-extrabold uppercase">SLT</span>
            </button>
          )}

          <button
            type="button"
            data-testid="touch-drift-btn"
            data-pressed={driftPressed ? 'true' : 'false'}
            aria-label="Drifter"
            {...bindHoldKey('Space', driftPointerIdRef, setDriftPressed)}
            className={`touch-pad-btn flex flex-col items-center justify-center rounded-xl border-2 shadow-xl backdrop-blur-sm ${driftSizeClass} ${
              driftPressed
                ? 'border-orange-300 bg-orange-500 text-slate-950 shadow-[0_0_16px_rgba(249,115,22,0.75)]'
                : 'border-orange-400/45 bg-slate-950/70 text-orange-300'
            }`}
          >
            <Flame className="h-5 w-5" aria-hidden="true" />
            <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider">Drift</span>
          </button>

          <button
            type="button"
            data-testid="touch-fire-btn"
            aria-label={activePower ? `Utiliser ${activePower.label}` : 'Aucun bonus prêt'}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onUsePowerup();
            }}
            className={`touch-pad-btn relative flex flex-col items-center justify-center rounded-2xl border-2 shadow-2xl backdrop-blur-sm ${fireSizeClass} ${
              activePower ? 'shadow-[0_0_20px_rgba(250,204,21,0.5)]' : 'opacity-70'
            }`}
            style={{
              backgroundColor: activePower ? 'rgba(24, 36, 58, 0.92)' : 'rgba(15, 23, 42, 0.62)',
              borderColor: activePower ? activePower.borderCss : 'rgba(148, 163, 184, 0.35)',
            }}
          >
            {activePower ? (
              <>
                <PowerupIcon id={activePower.id} size={isShortLandscape ? 28 : 34} />
                <span
                  className="mt-0.5 max-w-full truncate px-1 text-[8px] font-extrabold uppercase leading-none"
                  style={{ color: activePower.textCss }}
                >
                  TIR
                </span>
              </>
            ) : (
              <>
                <Zap className="h-5 w-5 text-slate-400" aria-hidden="true" />
                <span className="mt-0.5 text-[8px] font-extrabold uppercase text-slate-400">Bonus</span>
              </>
            )}
          </button>
        </div>

        {/* Rangée pédales : Frein & Gaz */}
        <div className="flex items-end gap-2">
          <button
            type="button"
            data-testid="touch-brake-btn"
            data-pressed={brakePressed ? 'true' : 'false'}
            aria-label="Freiner"
            {...bindHoldKey('ArrowDown', brakePointerIdRef, setBrakePressed)}
            className={`touch-pad-btn flex flex-col items-center justify-center rounded-2xl border-2 shadow-2xl backdrop-blur-sm ${brakeSizeClass} ${
              brakePressed
                ? 'border-red-300 bg-red-600 text-white shadow-[0_0_18px_rgba(239,68,68,0.8)]'
                : 'border-red-400/55 bg-red-950/75 text-red-200'
            }`}
          >
            <ChevronDown className="h-7 w-7 stroke-[2.8]" aria-hidden="true" />
            <span className="text-[9px] font-extrabold uppercase tracking-wider">Frein</span>
          </button>

          <button
            type="button"
            data-testid="touch-gas-btn"
            data-pressed={gasPressed ? 'true' : 'false'}
            aria-label={autoGasEnabled ? 'Accélérer (Auto-Gaz actif)' : 'Accélérer'}
            {...bindHoldKey('ArrowUp', gasPointerIdRef, setGasPressed)}
            className={`touch-pad-btn relative flex flex-col items-center justify-center rounded-2xl border-2 shadow-2xl backdrop-blur-sm ${gasSizeClass} ${
              gasPressed
                ? 'border-emerald-200 bg-emerald-500 text-slate-950 shadow-[0_0_22px_rgba(16,185,129,0.85)]'
                : autoGasEnabled
                  ? 'border-emerald-400/60 bg-emerald-950/65 text-emerald-200'
                  : 'border-emerald-400/75 bg-emerald-900/75 text-emerald-100'
            }`}
          >
            {autoGasEnabled && (
              <span className="absolute top-1.5 rounded bg-emerald-400/25 px-1.5 py-px text-[8px] font-extrabold uppercase tracking-wider text-emerald-200">
                Auto
              </span>
            )}
            <ChevronUp className="mt-1 h-8 w-8 stroke-[3]" aria-hidden="true" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider">Gaz</span>
          </button>
        </div>
      </div>
    </div>
  );
}
