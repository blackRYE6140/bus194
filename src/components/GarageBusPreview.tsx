import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  BUS_PROFILES,
  ROUTES_194,
  type BusKey,
  type RouteKey,
  type StickerPresetKey,
} from '../game/config';
import { createBusMesh, type BusMeshUserData } from '../game/meshes';
import {
  createContactShadowTexture,
  createGirouetteTexture,
  createSideWindowSheetTexture,
  createWindshieldPlacardTexture,
  createWindshieldStickerTexture,
} from '../game/textures';

interface GarageBusPreviewProps {
  busKey: BusKey;
  routeKey: RouteKey;
  roofRackEnabled: boolean;
  ledLightsEnabled: boolean;
  activeSticker: StickerPresetKey;
}

export function GarageBusPreview({
  busKey,
  routeKey,
  roofRackEnabled,
  ledLightsEnabled,
  activeSticker,
}: GarageBusPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const busGroupRef = useRef<THREE.Group | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const width = el.clientWidth || 380;
    const height = el.clientHeight || 168;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.2, 60);
    camera.position.set(6.3, 3.45, 9.0);
    camera.lookAt(0, 1.3, 0);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;

    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    // Éclairage showroom studio
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x334155, 1.25);
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.0);
    keyLight.position.set(6, 9, 8);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-7, 4, -5);
    scene.add(hemi, keyLight, rimLight);

    // Socle tournant
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(4.1, 4.35, 0.16, 40),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.35 })
    );
    disc.position.y = -0.08;
    scene.add(disc);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(3.85, 4.02, 48),
      new THREE.MeshBasicMaterial({ color: 0xf4c414, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);

    const profile = BUS_PROFILES[busKey];
    const route = ROUTES_194[routeKey];
    const shadowTex = createContactShadowTexture();
    const sheetTex = createSideWindowSheetTexture();
    const girouetteTex = createGirouetteTexture('194', route.terminusShort, route.lowerColorCss);
    const placardTex = createWindshieldPlacardTexture('194', route.terminusShort, route.lowerColorCss);

    const bus = createBusMesh(profile, shadowTex, girouetteTex, placardTex, sheetTex);
    // Vue 3/4 avant immédiate pour admirer le pare-brise, le bandeau, la rampe LED et la galerie
    bus.rotation.y = Math.PI * 0.78;
    scene.add(bus);
    busGroupRef.current = bus;

    let rafId = 0;
    let disposed = false;
    let lastTs = performance.now();

    const syncSize = () => {
      if (disposed || !el) return;
      const w = el.clientWidth || 320;
      const h = el.clientHeight || 136;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    resizeObserver?.observe(el);

    const animate = (ts: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (busGroupRef.current) {
        busGroupRef.current.rotation.y += dt * 0.52;
      }
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      shadowTex.dispose();
      sheetTex.dispose();
      girouetteTex.dispose();
      placardTex.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      busGroupRef.current = null;
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
    };
  }, [busKey, routeKey]);

  // Synchronise instantanément galerie toit, rampe LED & bandeau pare-brise
  useEffect(() => {
    const bus = busGroupRef.current;
    if (!bus) return;
    const ud = bus.userData as BusMeshUserData;
    ud.roofRackGroup.visible = roofRackEnabled;
    ud.ledBarGroup.visible = ledLightsEnabled;
    ud.headlightBeamsGroup.visible = ledLightsEnabled;

    if (activeSticker === 'classic') {
      ud.stickerMesh.visible = false;
    } else {
      ud.stickerMesh.visible = true;
      const tex =
        activeSticker === 'fihavanana'
          ? createWindshieldStickerTexture('FIHAVANANA 194', '#f4c414', '#0f172a')
          : createWindshieldStickerTexture('TSARA BE 194', '#059669', '#f8fafc');
      ud.stickerMat.color.setHex(0xffffff);
      ud.stickerMat.map?.dispose();
      ud.stickerMat.map = tex;
      ud.stickerMat.needsUpdate = true;
    }
  }, [roofRackEnabled, ledLightsEnabled, activeSticker, busKey, routeKey]);

  const route = ROUTES_194[routeKey];

  return (
    <div className="relative mb-4 overflow-hidden rounded-xl border border-white/15 bg-slate-950 shadow-inner">
      <div
        ref={containerRef}
        data-testid="garage-bus-preview"
        className="h-[136px] w-full sm:h-[172px]"
      />
      <div className="pointer-events-none absolute left-3 top-2.5 flex items-center gap-2">
        <span
          className="rounded px-2 py-0.5 font-display text-[10px] font-extrabold text-white shadow"
          style={{ backgroundColor: route.lowerColorCss }}
        >
          {route.label}
        </span>
        <span className="text-[11px] font-semibold text-slate-300">
          Aperçu 3D en direct
        </span>
      </div>
      <div className="pointer-events-none absolute bottom-1.5 right-2.5 rounded bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
        {roofRackEnabled ? 'Galerie ON' : 'Galerie OFF'} · {ledLightsEnabled ? 'LED ON' : 'LED OFF'}
      </div>
    </div>
  );
}
