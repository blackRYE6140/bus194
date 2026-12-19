import type { CameraViewKey } from './config';

/**
 * Ajuste dynamiquement le champ de vision (FOV) et le recul de caméra
 * sur smartphone/tablette en mode portrait pour garder les 3 voies lisibles.
 */
export function computeResponsiveCameraFraming(
  baseFov: number,
  aspect: number,
  view: CameraViewKey
): { fov: number; extraZ: number; extraY: number } {
  const safeAspect = Number.isFinite(aspect) && aspect > 0.1 ? aspect : 16 / 9;

  if (safeAspect >= 1.15) {
    return { fov: baseFov, extraZ: 0, extraY: 0 };
  }

  // Portrait ou quasi-carré : élargit le FOV vertical et recule légèrement la vue
  const deficit = Math.min(1, (1.15 - safeAspect) / 0.72);
  const fovBoost = view === 'hood' ? 14 * deficit : 22 * deficit;
  const extraZ = view === 'hood' ? 0 : (view === 'close' ? 3.2 : 4.6) * deficit;
  const extraY = view === 'hood' ? 0 : (view === 'close' ? 1.1 : 1.8) * deficit;

  return {
    fov: Math.min(88, Math.round((baseFov + fovBoost) * 10) / 10),
    extraZ: Math.round(extraZ * 100) / 100,
    extraY: Math.round(extraY * 100) / 100,
  };
}

/**
 * Détermine la direction de braquage tactile à partir de la position horizontale
 * relative (0..1) dans le pavé gauche (supporte le glissement du pouce).
 */
export function resolveTouchSteerDirection(normX: number): -1 | 0 | 1 {
  if (!Number.isFinite(normX)) return 0;
  if (normX < 0.44) return -1;
  if (normX > 0.56) return 1;
  return 0;
}

/**
 * Indique si le mode auto-accélération mobile doit maintenir la vitesse.
 */
export function shouldAutoAccelerate(
  touchControlsActive: boolean,
  autoGasEnabled: boolean,
  brakePressed: boolean
): boolean {
  return touchControlsActive && autoGasEnabled && !brakePressed;
}

/**
 * Détecte si l'écran est un format tactile mobile/tablette (ou petit viewport).
 */
export function detectTouchLayout(viewportWidth: number, viewportHeight: number, hasCoarsePointer: boolean): {
  showTouchControls: boolean;
  isPhone: boolean;
  isTablet: boolean;
  isShortLandscape: boolean;
} {
  const isShortLandscape = viewportHeight > 0 && viewportHeight <= 480 && viewportWidth > viewportHeight;
  const isPhone = viewportWidth < 640 || isShortLandscape;
  const isTablet = !isPhone && viewportWidth < 1180;
  const showTouchControls = hasCoarsePointer || viewportWidth < 1024 || isShortLandscape;
  return { showTouchControls, isPhone, isTablet, isShortLandscape };
}
