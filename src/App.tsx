/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { EndScreen } from './components/EndScreen';
import { GameHud } from './components/GameHud';
import { GarageModal } from './components/GarageModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PauseModal } from './components/PauseModal';
import { StartScreen } from './components/StartScreen';
import type {
  AchievementId,
  BusKey,
  CameraViewKey,
  CountdownStep,
  DifficultyKey,
  GameModeKey,
  GamePhase,
  HornPresetKey,
  PowerupType,
  RouteKey,
  StickerPresetKey,
  UpgradeKey,
  WeatherKey,
} from './game/config';
import { TaxiBeEngine, type HudDomRefs, type RaceSnapshot } from './game/engine';
import { detectTouchLayout } from './game/mobile';
import {
  buyOrSelectHorn,
  buyOrSelectSticker,
  buyUpgrade,
  evaluateNewAchievements,
  getModeRecordKey,
  loadSaveData,
  persistSaveData,
  toggleOrBuyLedLights,
  toggleOrBuyRoofRack,
  type AudioSettings,
  type SaveData,
} from './game/storage';
import type { VoiceCallout } from './game/voices';

const DEFAULT_SNAPSHOT: RaceSnapshot = {
  rankLabel: '6e',
  lap: 1,
  timeText: '00:00.0',
  raceTimeSec: 0,
  koCount: 0,
  passengersBoarded: 0,
  nearMissCount: 0,
  maxCombo: 1,
  ariaryEarned: 0,
  routeKey: 'bleu',
  weatherKey: 'day',
  modeKey: 'course',
  hp: 100,
  maxHp: 100,
  busName: '194 Bleu',
  busLine: 'BUS 194',
  diffLabel: 'Heure de pointe',
  arrivalQuartier: 'Andranomena',
  arrivalStop: 'Terminus Andranomena',
  survived: true,
  standings: [],
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<TaxiBeEngine | null>(null);

  const hudRefsObj = useRef<HudDomRefs>({
    posEl: null,
    lapEl: null,
    timeEl: null,
    koEl: null,
    speedEl: null,
    hpTextEl: null,
    hpBarEl: null,
    shieldEl: null,
    shieldBarEl: null,
    nitroEl: null,
    nitroBarEl: null,
    driftEl: null,
    missileAlertEl: null,
    bonusAlertEl: null,
    fxNitroEl: null,
    fxHitEl: null,
    fxSmokeEl: null,
    quartierEl: null,
    currentStopEl: null,
    nextStopEl: null,
    ariaryEl: null,
    passengersEl: null,
    driftGaugeEl: null,
    slipstreamEl: null,
    comboEl: null,
    modeTimerLabelEl: null,
    rearDangerEl: null,
    zoneNameEl: null,
    radarCanvas: null,
    rivalLabelEls: {},
    routeToastEl: null,
    floatPopupEl: null,
    speedArcEl: null,
    missileDirEl: null,
    hpWrapEl: null,
    lapBarPlayerEl: null,
    lapBarRivalEls: {},
    lightningEl: null,
  });

  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const saveRef = useRef<SaveData>(saveData);
  const [garageOpen, setGarageOpen] = useState(false);

  const [phase, setPhase] = useState<GamePhase>('MENU');
  const [selectedBus, setSelectedBus] = useState<BusKey>('sprinter');
  const [activeRoute, setActiveRoute] = useState<RouteKey>('bleu');
  const [activeWeather, setActiveWeather] = useState<WeatherKey>('day');
  const [selectedMode, setSelectedMode] = useState<GameModeKey>('course');
  const [cameraView, setCameraView] = useState<CameraViewKey>('chase');
  const [selectedDiff, setSelectedDiff] = useState<DifficultyKey>('rush');
  const selectedDiffRef = useRef<DifficultyKey>('rush');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [radioEnabled, setRadioEnabled] = useState(saveData.audio.radioEnabled);
  const [countdownStep, setCountdownStep] = useState<CountdownStep>(null);
  const [countdownKey, setCountdownKey] = useState(0);
  const [powerupSlots, setPowerupSlots] = useState<Array<PowerupType | null>>([null, null, null]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [pauseSnapshot, setPauseSnapshot] = useState<RaceSnapshot>(DEFAULT_SNAPSHOT);
  const [endSnapshot, setEndSnapshot] = useState<RaceSnapshot>(DEFAULT_SNAPSHOT);
  const [endIsNewRecord, setEndIsNewRecord] = useState(false);
  const [endNewAchievements, setEndNewAchievements] = useState<AchievementId[]>([]);
  const [voiceCallout, setVoiceCallout] = useState<VoiceCallout | null>(null);
  const [touchLayout, setTouchLayout] = useState(() => {
    if (typeof window === 'undefined') {
      return { showTouchControls: false, isPhone: false, isTablet: false, isShortLandscape: false };
    }
    const hasCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    return detectTouchLayout(window.innerWidth, window.innerHeight, hasCoarse);
  });
  const [autoGasEnabled, setAutoGasEnabled] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('bus194_autogas_v1');
      if (saved === '0') return false;
      if (saved === '1') return true;
    } catch {
      // Ignore storage access errors
    }
    return true;
  });

  const commitSave = (next: SaveData) => {
    saveRef.current = next;
    setSaveData(next);
    persistSaveData(next);
    engineRef.current?.updateSaveConfig(next);
    setRadioEnabled(next.audio.radioEnabled);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new TaxiBeEngine(container, {
      onPhaseChange: (nextPhase) => setPhase(nextPhase),
      onCountdownChange: (step, key) => {
        setCountdownStep(step);
        setCountdownKey(key);
      },
      onPowerupsChange: (slots, active) => {
        setPowerupSlots(slots);
        setActiveSlot(active);
      },
      onSoundChange: (enabled) => setSoundEnabled(enabled),
      onRadioChange: (enabled) => {
        setRadioEnabled(enabled);
        const updated: SaveData = {
          ...saveRef.current,
          audio: { ...saveRef.current.audio, radioEnabled: enabled },
        };
        saveRef.current = updated;
        setSaveData(updated);
        persistSaveData(updated);
      },
      onWeatherChange: (weatherKey) => setActiveWeather(weatherKey),
      onCameraViewChange: (view) => setCameraView(view),
      onRouteChange: (routeKey) => setActiveRoute(routeKey),
      onPauseSnapshot: (snapshot) => setPauseSnapshot(snapshot),
      onFinish: (snapshot) => {
        setEndSnapshot(snapshot);
        const cur = saveRef.current;
        const prevBest = cur.bestTimesSec[snapshot.routeKey];
        const modeRecKey = getModeRecordKey(
          snapshot.routeKey,
          snapshot.modeKey,
          selectedDiffRef.current
        );
        const prevModeBest = cur.bestTimesByMode?.[modeRecKey];
        const isRecord =
          snapshot.modeKey === 'course' &&
          snapshot.survived &&
          (prevBest === undefined || snapshot.raceTimeSec < prevBest);
        const isModeRecord =
          snapshot.survived &&
          (prevModeBest === undefined || snapshot.raceTimeSec < prevModeBest);
        const newBest = isRecord ? snapshot.raceTimeSec : prevBest;

        const baseUpdated: SaveData = {
          ...cur,
          ariary: cur.ariary + snapshot.ariaryEarned,
          totalRaces: cur.totalRaces + 1,
          totalWins: cur.totalWins + (snapshot.survived && snapshot.rankLabel === '1er' ? 1 : 0),
          totalKo: cur.totalKo + snapshot.koCount,
          totalPassengers: cur.totalPassengers + snapshot.passengersBoarded,
          bestCombo: Math.max(cur.bestCombo, snapshot.maxCombo),
          bestTimesSec:
            newBest !== undefined
              ? { ...cur.bestTimesSec, [snapshot.routeKey]: newBest }
              : cur.bestTimesSec,
          bestTimesByMode: isModeRecord
            ? { ...(cur.bestTimesByMode ?? {}), [modeRecKey]: snapshot.raceTimeSec }
            : cur.bestTimesByMode ?? {},
        };
        const achRes = evaluateNewAchievements(baseUpdated, {
          survived: snapshot.survived,
          rankLabel: snapshot.rankLabel,
          weatherKey: snapshot.weatherKey,
          maxComboInRace: snapshot.maxCombo,
        });
        const finalSave: SaveData = {
          ...baseUpdated,
          ariary: baseUpdated.ariary + achRes.bonusAriary,
          unlockedAchievements: Array.from(
            new Set([...baseUpdated.unlockedAchievements, ...achRes.newlyUnlocked])
          ),
        };
        setEndIsNewRecord(isRecord);
        setEndNewAchievements(achRes.newlyUnlocked);
        commitSave(finalSave);
      },
      onVoiceCallout: (callout) => setVoiceCallout(callout),
      getHudRefs: () => hudRefsObj.current,
    });

    engineRef.current = engine;
    engine.updateSaveConfig(saveRef.current);

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startRace('sprinter', 'rush');
    }

    const unlockOnce = () => {
      engine.unlockAmbientMusic();
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const scene = garageOpen ? 'garage' : phase === 'MENU' ? 'menu' : 'off';
    engineRef.current?.setMusicScene(scene);
  }, [phase, garageOpen]);

  useEffect(() => {
    const updateLayout = () => {
      const hasCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
      setTouchLayout(detectTouchLayout(window.innerWidth, window.innerHeight, hasCoarse));
    };
    const handleVisibilityOrBlur = () => {
      if (document.hidden) engineRef.current?.clearHeldKeys();
    };
    updateLayout();
    window.addEventListener('resize', updateLayout);
    window.addEventListener('orientationchange', updateLayout);
    window.addEventListener('blur', handleVisibilityOrBlur);
    document.addEventListener('visibilitychange', handleVisibilityOrBlur);
    return () => {
      window.removeEventListener('resize', updateLayout);
      window.removeEventListener('orientationchange', updateLayout);
      window.removeEventListener('blur', handleVisibilityOrBlur);
      document.removeEventListener('visibilitychange', handleVisibilityOrBlur);
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setTouchOptions(touchLayout.showTouchControls, autoGasEnabled);
  }, [touchLayout.showTouchControls, autoGasEnabled]);

  const handleToggleAutoGas = () => {
    setAutoGasEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('bus194_autogas_v1', next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleStart = () => {
    setGarageOpen(false);
    engineRef.current?.setWeather(activeWeather, false);
    engineRef.current?.startRace(selectedBus, selectedDiff, selectedMode);
  };

  const handleTogglePause = () => {
    engineRef.current?.togglePause();
  };

  const handleRestart = () => {
    setGarageOpen(false);
    engineRef.current?.restartRace();
  };

  const handleQuitToMenu = () => {
    setGarageOpen(false);
    engineRef.current?.quitToMenu();
  };

  const handleToggleSound = () => {
    engineRef.current?.toggleSound();
  };

  const handleToggleRadio = () => {
    engineRef.current?.toggleRadio();
  };

  const handleSelectWeather = (wk: WeatherKey) => {
    setActiveWeather(wk);
    engineRef.current?.setWeather(wk, false);
    engineRef.current?.playMenuSelect('select');
  };

  const handleSelectBus = (bus: BusKey) => {
    setSelectedBus(bus);
    engineRef.current?.playMenuSelect('route');
  };

  const handleSelectDiff = (diff: DifficultyKey) => {
    setSelectedDiff(diff);
    selectedDiffRef.current = diff;
    engineRef.current?.playMenuSelect('select');
  };

  const handleSelectMode = (mode: GameModeKey) => {
    setSelectedMode(mode);
    engineRef.current?.playMenuSelect('select');
  };

  const handleAudioChange = (nextAudio: AudioSettings) => {
    const updated: SaveData = { ...saveRef.current, audio: nextAudio };
    saveRef.current = updated;
    setSaveData(updated);
    persistSaveData(updated);
    engineRef.current?.setAudioMix(nextAudio);
  };

  const handleToggleVoice = () => {
    const curAudio = saveRef.current.audio;
    const nextVoiceVol = curAudio.voiceVol > 0 ? 0 : 0.9;
    handleAudioChange({ ...curAudio, voiceVol: nextVoiceVol });
  };

  const handleBuyUpgrade = (key: UpgradeKey) => {
    const res = buyUpgrade(saveRef.current, key);
    if (res.ok) {
      commitSave(res.save);
      engineRef.current?.playMenuSelect('buy');
    } else {
      engineRef.current?.playMenuSelect('error');
    }
  };

  const handleSelectHorn = (key: HornPresetKey) => {
    const res = buyOrSelectHorn(saveRef.current, key);
    if (res.ok) {
      commitSave(res.save);
      engineRef.current?.previewHorn(key);
    } else {
      engineRef.current?.playMenuSelect('error');
    }
  };

  const handleSelectSticker = (key: StickerPresetKey) => {
    const res = buyOrSelectSticker(saveRef.current, key);
    if (res.ok) {
      commitSave(res.save);
      engineRef.current?.playMenuSelect('buy');
    } else {
      engineRef.current?.playMenuSelect('error');
    }
  };

  const handleToggleRoofRack = () => {
    const res = toggleOrBuyRoofRack(saveRef.current);
    if (res.ok) {
      commitSave(res.save);
      engineRef.current?.playMenuSelect('buy');
    } else {
      engineRef.current?.playMenuSelect('error');
    }
  };

  const handleToggleLedLights = () => {
    const res = toggleOrBuyLedLights(saveRef.current);
    if (res.ok) {
      commitSave(res.save);
      engineRef.current?.playMenuSelect('buy');
    } else {
      engineRef.current?.playMenuSelect('error');
    }
  };

  const showHud = phase === 'COUNTDOWN' || phase === 'RACING' || phase === 'PAUSED';

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#0b1120]">
      <OfflineIndicator />
      {/* Conteneur WebGL isolé — ne se démonte jamais lors des mises à jour React */}
      <div
        ref={mountRef}
        data-testid="game-canvas-container"
        className="fixed inset-0 z-[1] h-full w-full"
      />

      {phase === 'MENU' && (
        <StartScreen
          selectedBus={selectedBus}
          selectedDiff={selectedDiff}
          selectedWeather={activeWeather}
          selectedMode={selectedMode}
          ariary={saveData.ariary}
          upgrades={saveData.upgrades}
          musicEnabled={radioEnabled && soundEnabled}
          voiceEnabled={saveData.audio.voiceVol > 0}
          onToggleMusic={handleToggleRadio}
          onToggleVoice={handleToggleVoice}
          onSelectBus={handleSelectBus}
          onSelectDiff={handleSelectDiff}
          onSelectWeather={handleSelectWeather}
          onSelectMode={handleSelectMode}
          onOpenGarage={() => {
            engineRef.current?.playMenuSelect('select');
            setGarageOpen(true);
          }}
          onStart={handleStart}
        />
      )}

      <GameHud
        visible={showHud}
        showNameplates={phase === 'COUNTDOWN' || phase === 'RACING'}
        showTouchControls={touchLayout.showTouchControls}
        isPhone={touchLayout.isPhone}
        isTablet={touchLayout.isTablet}
        isShortLandscape={touchLayout.isShortLandscape}
        autoGasEnabled={autoGasEnabled}
        selectedBus={selectedBus}
        activeRoute={activeRoute}
        activeWeather={activeWeather}
        cameraView={cameraView}
        selectedDiff={selectedDiff}
        soundEnabled={soundEnabled}
        radioEnabled={radioEnabled}
        voiceEnabled={saveData.audio.voiceVol > 0}
        countdownStep={phase === 'PAUSED' ? null : countdownStep}
        countdownKey={countdownKey}
        powerupSlots={powerupSlots}
        activeSlot={activeSlot}
        voiceCallout={phase === 'PAUSED' ? null : voiceCallout}
        hudRefsObj={hudRefsObj}
        onToggleSound={handleToggleSound}
        onToggleRadio={handleToggleRadio}
        onToggleVoice={handleToggleVoice}
        onToggleAutoGas={handleToggleAutoGas}
        onCycleWeather={() => engineRef.current?.cycleWeather()}
        onCycleCameraView={() => engineRef.current?.cycleCameraView()}
        onTogglePause={handleTogglePause}
        onSwitchRoute={() => engineRef.current?.switchRoute()}
        onSlotClick={(idx) => engineRef.current?.selectPowerupSlot(idx, true)}
        onTriggerHorn={() => engineRef.current?.triggerHorn()}
        onUsePowerup={() => engineRef.current?.useActivePowerup()}
        onCycleSlot={() => engineRef.current?.cyclePowerupSlot()}
        onVirtualKey={(code, pressed) => engineRef.current?.setVirtualKey(code, pressed)}
      />

      {phase === 'PAUSED' && (
        <PauseModal
          snapshot={pauseSnapshot}
          audioSettings={saveData.audio}
          showTouchControls={touchLayout.showTouchControls}
          autoGasEnabled={autoGasEnabled}
          onToggleAutoGas={handleToggleAutoGas}
          onAudioChange={handleAudioChange}
          onResume={handleTogglePause}
          onRestart={handleRestart}
          onQuit={handleQuitToMenu}
        />
      )}

      {phase === 'FINISHED' && (
        <EndScreen
          snapshot={endSnapshot}
          isNewRecord={endIsNewRecord}
          unlockedAchievements={endNewAchievements}
          onReplay={handleRestart}
          onOpenGarage={() => setGarageOpen(true)}
          onQuit={handleQuitToMenu}
        />
      )}

      {garageOpen && (
        <GarageModal
          save={saveData}
          selectedBus={selectedBus}
          selectedRoute={
            selectedBus === 'mazda' ? 'rouge' : selectedBus === 'boeing' ? 'vert' : 'bleu'
          }
          musicEnabled={radioEnabled && soundEnabled}
          onToggleMusic={handleToggleRadio}
          onClose={() => {
            engineRef.current?.playMenuSelect('select');
            setGarageOpen(false);
          }}
          onBuyUpgrade={handleBuyUpgrade}
          onSelectHorn={handleSelectHorn}
          onPreviewHorn={(key) => engineRef.current?.previewHorn(key)}
          onSelectSticker={handleSelectSticker}
          onToggleRoofRack={handleToggleRoofRack}
          onToggleLedLights={handleToggleLedLights}
        />
      )}
    </main>
  );
}
