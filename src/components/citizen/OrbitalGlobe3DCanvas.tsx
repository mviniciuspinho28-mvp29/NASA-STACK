'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { subsolarPoint } from '../../lib/orbital/solarPosition';
import { propagateTle, type SatelliteState } from '../../lib/orbital/satellitePropagation';
import { useSatellitePositions, type FleetEntry } from '../../hooks/useSatellitePositions';
import { useNasaGibsLatest } from '../../hooks/useNasaGibsLatest';
import {
  EARTH_MODE,
  createAtmosphere,
  createEarth,
  createFleet,
  createPins,
  createStars,
  disposeScene,
  radiusFromAltitude,
  updateFleetPositions,
  updateFleetTracks,
  vec3FromLatLon,
  type PinObject,
  type SatelliteObject,
} from './globe/sceneBuilders';

export interface GlobeTargetPin {
  id: string;
  label: string;
  lat: number;
  lon: number;
}

export type GlobeLayer = 'blue_marble' | 'today_modis' | 'night_lights' | 'relief';

interface OrbitalGlobe3DCanvasProps {
  pins: GlobeTargetPin[];
  selectedPinId: string;
  onSelectPin: (id: string) => void;
  layer: GlobeLayer;
  autoRotate: boolean;
  zoom: number;
  /** Incrementar para recentralizar a câmera no alvo selecionado. */
  resetToken?: number;
}

const SUN_UPDATE_MS = 10_000;

interface EngineRefs {
  scene?: THREE.Scene;
  camera?: THREE.PerspectiveCamera;
  renderer?: THREE.WebGLRenderer;
  earthMat?: THREE.ShaderMaterial;
  textures?: { blue: THREE.Texture; night: THREE.Texture; topo: THREE.Texture; today?: THREE.Texture };
  pins?: PinObject[];
  fleet?: SatelliteObject[];
  targetCamPos?: THREE.Vector3 | null;
}

/**
 * Globo 3D WebGL da MVP29 (código 100% original).
 * Satélites reais (CelesTrak + SGP4), dia/noite real pela posição do Sol,
 * imagem do dia da NASA (GIBS/MODIS), tela cheia e foto para compartilhar.
 */
export const OrbitalGlobe3DCanvas: React.FC<OrbitalGlobe3DCanvasProps> = ({
  pins,
  selectedPinId,
  onSelectPin,
  layer,
  autoRotate,
  zoom,
  resetToken = 0,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [webglError] = useState<string | null>(() => {
    const probe = document.createElement('canvas');
    return probe.getContext('webgl2') || probe.getContext('webgl') ? null : 'WebGL indisponível neste navegador.';
  });
  const [selectedSat, setSelectedSat] = useState<FleetEntry | null>(null);
  const [satState, setSatState] = useState<SatelliteState | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const orbital = useSatellitePositions();
  const gibs = useNasaGibsLatest(layer === 'today_modis');

  // Refs lidos pelo loop de animação sem recriar o motor (sincronizados num efeito, abaixo)
  const onSelectPinRef = useRef(onSelectPin);
  const autoRotateRef = useRef(autoRotate);
  const selectedPinIdRef = useRef(selectedPinId);
  const fleetDataRef = useRef<FleetEntry[]>([]);
  const selectSatRef = useRef<(norad: number) => void>(() => undefined);
  const orbitalRefs = useRef(orbital);
  const applyLayerRef = useRef<() => void>(() => undefined);

  const engine = useRef<EngineRefs>({});

  // ---------------------------------------------------------------------------
  // Motor WebGL: criado uma única vez por lista de pinos (estável na capa)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return; // sem WebGL: o aviso já é exibido pelo estado webglError
    }
    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 100);
    camera.position.copy(vec3FromLatLon(-15, -52, 2.85 / Math.max(0.7, zoom)));

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.3;
    controls.maxDistance = 4.8;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.8;
    controls.autoRotateSpeed = 0.45;

    const loader = new THREE.TextureLoader();
    const blue = loader.load('/textures/earth-blue-marble.jpg');
    const night = loader.load('/textures/earth-night.jpg');
    const topo = loader.load('/textures/earth-topology.png');
    blue.colorSpace = THREE.SRGBColorSpace;
    night.colorSpace = THREE.SRGBColorSpace;
    blue.anisotropy = night.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    createStars(scene);
    const { material: earthMat } = createEarth(scene, blue, night);
    createAtmosphere(scene);
    const pinObjects = createPins(scene, pins);

    engine.current = {
      ...engine.current,
      scene,
      camera,
      renderer,
      earthMat,
      textures: { blue, night, topo },
      pins: pinObjects,
      fleet: [],
      targetCamPos: null,
    };
    applyLayerRef.current();

    // Sol real: atualiza a direção do Sol a cada 10 s
    const updateSun = () => {
      const s = subsolarPoint(new Date());
      earthMat.uniforms.sunDir.value.copy(vec3FromLatLon(s.lat, s.lon, 1).normalize());
    };
    updateSun();
    const sunTimer = setInterval(updateSun, SUN_UPDATE_MS);

    // Interação: hover e clique em pinos e satélites
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downAt = { x: 0, y: 0 };
    const pick = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const fleet = engine.current.fleet ?? [];
      const targets = [...pinObjects.map((p) => p.mesh), ...fleet.filter((f) => f.halo.visible).map((f) => f.halo)];
      const hit = raycaster.intersectObjects(targets)[0]?.object;
      if (!hit) return null;
      const pin = pinObjects.find((p) => p.mesh === hit);
      if (pin) return { kind: 'pin' as const, id: pin.id, label: pin.label };
      const sat = fleet.find((f) => f.halo === hit);
      return sat ? { kind: 'sat' as const, norad: sat.norad, label: `🛰️ ${sat.nome}` } : null;
    };
    const onDown = (e: PointerEvent) => {
      downAt = { x: e.clientX, y: e.clientY };
      engine.current.targetCamPos = null;
    };
    const onMove = (e: PointerEvent) => {
      const found = pick(e);
      setHoveredLabel(found ? found.label : null);
      renderer.domElement.style.cursor = found ? 'pointer' : 'grab';
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6) return;
      const found = pick(e);
      if (found?.kind === 'pin') onSelectPinRef.current(found.id);
      if (found?.kind === 'sat') selectSatRef.current(found.norad);
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerup', onUp);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Economia de bateria: não desenha quando o globo está fora da tela
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(container);

    let animId = 0;
    let appliedTracksVersion = -1;
    let appliedFleet: SatelliteObject[] | undefined;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!visible || document.hidden) return;
      const t = clock.getElapsedTime();

      controls.autoRotate = autoRotateRef.current;
      const target = engine.current.targetCamPos;
      if (target) {
        camera.position.lerp(target, 0.08);
        if (camera.position.distanceTo(target) < 0.02) engine.current.targetCamPos = null;
      }
      controls.update();

      const fleet = engine.current.fleet ?? [];
      updateFleetPositions(fleet, orbitalRefs.current.positionsRef.current);
      // Redesenha os rastros quando chegam rastros novos OU quando a frota foi recriada
      if (orbitalRefs.current.tracksVersionRef.current !== appliedTracksVersion || fleet !== appliedFleet) {
        appliedTracksVersion = orbitalRefs.current.tracksVersionRef.current;
        appliedFleet = fleet;
        updateFleetTracks(fleet, orbitalRefs.current.tracksRef.current);
      }
      const pulse = 1 + Math.sin(t * 4) * 0.25;
      for (const f of fleet) f.halo.scale.setScalar(pulse);

      for (const p of pinObjects) {
        const selected = p.id === selectedPinIdRef.current;
        (p.mesh.material as THREE.MeshBasicMaterial).color.setHex(selected ? 0x34d399 : 0xfbbf24);
        p.ring.scale.set(selected ? pulse : 0.75, selected ? pulse : 0.75, 1);
        (p.ring.material as THREE.MeshBasicMaterial).opacity = selected ? 0.9 : 0.45;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(sunTimer);
      resizeObserver.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerup', onUp);
      controls.dispose();
      disposeScene(scene);
      [blue, night, topo, engine.current.textures?.today].forEach((tx) => tx?.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      engine.current = {};
    };
    // O motor só é recriado se a lista de pinos mudar (ela é memorizada na capa).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pins]);

  // ---------------------------------------------------------------------------
  // Frota real: (re)cria os satélites quando os TLEs chegam
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const { scene } = engine.current;
    if (!scene) return;
    const objects = createFleet(scene, orbital.fleet);
    engine.current.fleet = objects;
    return () => {
      for (const o of objects) {
        scene.remove(o.body, o.halo, o.track);
        [o.body, o.halo, o.track].forEach((m) => {
          m.geometry.dispose();
          (m.material as THREE.Material).dispose();
        });
      }
      if (engine.current.fleet === objects) engine.current.fleet = [];
    };
  }, [orbital.fleet, pins]);

  // ---------------------------------------------------------------------------
  // Camadas: Blue Marble (dia/noite real), Imagem do Dia (GIBS), Luzes Noturnas, Relevo
  // ---------------------------------------------------------------------------
  const applyLayer = useCallback(() => {
    const { earthMat, textures } = engine.current;
    if (!earthMat || !textures) return;
    const u = earthMat.uniforms;
    if (layer === 'night_lights') {
      u.dayMap.value = textures.blue;
      u.mode.value = EARTH_MODE.NIGHT_ONLY;
    } else if (layer === 'relief') {
      u.dayMap.value = textures.topo;
      u.mode.value = EARTH_MODE.RELIEF;
    } else if (layer === 'today_modis' && textures.today) {
      u.dayMap.value = textures.today;
      u.mode.value = EARTH_MODE.DAY_NIGHT;
    } else {
      u.dayMap.value = textures.blue;
      u.mode.value = EARTH_MODE.DAY_NIGHT;
    }
  }, [layer]);

  useEffect(() => {
    applyLayer();
  }, [applyLayer]);

  // Carrega a imagem do dia (GIBS) uma única vez, quando disponível
  useEffect(() => {
    const textures = engine.current.textures;
    if (layer !== 'today_modis' || !gibs.url || !textures || textures.today) return;
    const tex = new THREE.TextureLoader().load(gibs.url, () => applyLayerRef.current());
    tex.colorSpace = THREE.SRGBColorSpace;
    textures.today = tex;
  }, [layer, gibs.url]);

  // ---------------------------------------------------------------------------
  // Câmera: voo suave até o pino, zoom e recentralizar
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const target = pins.find((p) => p.id === selectedPinId);
    const dist = Math.max(1.6, Math.min(4.5, 2.85 / Math.max(0.65, zoom)));
    if (target && engine.current.camera) {
      engine.current.targetCamPos = vec3FromLatLon(target.lat, target.lon, dist);
    }
  }, [selectedPinId, zoom, pins, resetToken]);

  // ---------------------------------------------------------------------------
  // Satélite selecionado: card com dados ao vivo (1x por segundo)
  // ---------------------------------------------------------------------------
  const selectSat = useCallback((norad: number) => {
    const sat = fleetDataRef.current.find((s) => s.norad === norad) ?? null;
    setSelectedSat(sat);
    const s = sat ? propagateTle(sat, new Date()) : null;
    setSatState(s);
    if (s) engine.current.targetCamPos = vec3FromLatLon(s.lat, s.lon, Math.max(2.2, radiusFromAltitude(s.altKm) + 1.1));
  }, []);

  // Sincroniza os refs lidos pelo motor depois de cada render (regra do React: nada de ref no render)
  useEffect(() => {
    onSelectPinRef.current = onSelectPin;
    autoRotateRef.current = autoRotate;
    selectedPinIdRef.current = selectedPinId;
    fleetDataRef.current = orbital.fleet;
    orbitalRefs.current = orbital;
    applyLayerRef.current = applyLayer;
    selectSatRef.current = selectSat;
  });

  useEffect(() => {
    if (!selectedSat) return;
    const timer = setInterval(() => setSatState(propagateTle(selectedSat, new Date())), 1000);
    return () => clearInterval(timer);
  }, [selectedSat]);

  // ---------------------------------------------------------------------------
  // Tela cheia e foto para compartilhar
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === wrapperRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void wrapperRef.current?.requestFullscreen?.();
  };

  const takePhoto = async () => {
    const { renderer, scene, camera } = engine.current;
    if (!renderer || !scene || !camera) return;
    renderer.render(scene, camera); // garante o quadro atual no buffer antes de capturar
    const blob = await new Promise<Blob | null>((resolve) => renderer.domElement.toBlob(resolve, 'image/png'));
    if (!blob) return;
    const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
    const file = new File([blob], `globo-nasa-stack-mvp29-${stamp}.png`, { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
    if (nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], title: 'Planeta Terra agora — NASA Stack Brasil (MVP29)' });
        return;
      } catch {
        // usuário cancelou: cai para o download
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ---------------------------------------------------------------------------
  // Legenda honesta: de onde vem cada coisa que está na tela
  // ---------------------------------------------------------------------------
  const orbitalLegend =
    orbital.status === 'ao-vivo'
      ? `Satélites em posição real: CelesTrak (TLE) + SGP4${orbital.atualizadoEm ? ` • TLE de ${new Date(orbital.atualizadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}` : ''}`
      : orbital.status === 'cache-antigo'
        ? 'Satélites: último TLE válido (CelesTrak fora do ar agora)'
        : orbital.status === 'carregando'
          ? 'Carregando posições reais dos satélites…'
          : 'Posições dos satélites indisponíveis agora (CelesTrak). Não exibimos órbita inventada.';
  const layerLegend =
    layer === 'today_modis'
      ? gibs.origem === 'nasa-gibs'
        ? `Imagem do Dia: NASA GIBS / MODIS Terra de ${gibs.data?.split('-').reverse().join('/')}`
        : gibs.origem === 'carregando'
          ? 'Buscando a imagem mais recente da NASA…'
          : 'Imagem do Dia indisponível agora: exibindo Blue Marble'
      : layer === 'relief'
        ? 'Relevo: mapa ilustrativo (não é dado de radar)'
        : layer === 'night_lights'
          ? 'Luzes noturnas: NASA Black Marble'
          : 'Blue Marble (NASA) com dia e noite reais, pela posição do Sol agora';

  return (
    <div ref={wrapperRef} className={`relative flex flex-col items-center justify-center w-full ${isFullscreen ? 'bg-[#020611] h-full p-4' : ''}`}>
      {webglError ? (
        <div className="w-full max-w-[440px] aspect-square rounded-full bg-slate-900 border border-amber-400/50 flex items-center justify-center p-6 text-center text-xs font-mono text-amber-300">
          {webglError}
        </div>
      ) : (
        <div
          ref={mountRef}
          className={`aspect-square rounded-full overflow-hidden shadow-[0_0_55px_rgba(14,165,233,0.22)] border border-amber-400/40 select-none touch-none ${
            isFullscreen ? 'w-[min(92vw,80vh)]' : 'w-full max-w-[460px]'
          }`}
        />
      )}

      <div className="absolute top-2 right-2 flex gap-1.5 z-10">
        <button
          type="button"
          onClick={takePhoto}
          className="px-2.5 py-1 rounded-full bg-slate-950/85 border border-amber-400/50 text-[10px] font-mono text-amber-200 hover:bg-slate-800 cursor-pointer"
          title="Salvar ou compartilhar uma foto do globo agora"
        >
          📸 Foto
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          className="px-2.5 py-1 rounded-full bg-slate-950/85 border border-cyan-500/40 text-[10px] font-mono text-cyan-200 hover:bg-slate-800 cursor-pointer"
          title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
        >
          {isFullscreen ? '✕ Sair' : '⛶ Tela cheia'}
        </button>
      </div>

      {hoveredLabel && (
        <div className="pointer-events-none mt-2 px-3 py-1 rounded-full bg-slate-900/95 border border-amber-400/70 text-[11px] font-mono text-amber-200 shadow-lg">
          📍 {hoveredLabel}
        </div>
      )}

      {selectedSat && (
        <div className="mt-3 w-full max-w-[460px] rounded-2xl bg-slate-950/95 border border-slate-700 p-3 text-[11px] font-mono text-slate-200 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <span className="font-extrabold text-sm" style={{ color: selectedSat.cor }}>
              🛰️ {selectedSat.nome} <span className="text-slate-500 text-[10px]">NORAD {selectedSat.norad}</span>
            </span>
            <button type="button" onClick={() => setSelectedSat(null)} className="text-slate-400 hover:text-white cursor-pointer" title="Fechar">
              ✕
            </button>
          </div>
          <p className="text-slate-400 mt-1">{selectedSat.missao}</p>
          {satState ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2">
              <span>Altitude: <b className="text-cyan-300">{satState.altKm.toFixed(0)} km</b></span>
              <span>Velocidade: <b className="text-cyan-300">{(satState.velKms * 3600).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} km/h</b></span>
              <span>Latitude: {satState.lat.toFixed(2)}°</span>
              <span>Longitude: {satState.lon.toFixed(2)}°</span>
            </div>
          ) : (
            <p className="mt-2 text-amber-300">Posição indisponível agora.</p>
          )}
          <p className="mt-2 text-[9px] text-slate-500">Calculado agora no seu navegador (SGP4) a partir do TLE oficial do CelesTrak.</p>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono text-slate-300">
        {orbital.fleet.map((s) => (
          <button
            key={s.norad}
            type="button"
            onClick={() => selectSat(s.norad)}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-900/80 border border-slate-700 hover:border-slate-400 cursor-pointer"
            title={s.missao}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.cor }} />
            {s.nome}
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-[9px] font-mono text-slate-400 max-w-[460px]">{layerLegend}</p>
      <p className="mt-0.5 text-center text-[9px] font-mono text-slate-500 max-w-[460px]">{orbitalLegend}</p>
      <p className="mt-0.5 text-center text-[9px] font-mono text-slate-600 max-w-[460px]">
        Imagens: NASA Blue Marble / Black Marble / GIBS — Domínio Público, sem endosso da NASA • Texturas base via three-globe (MIT)
      </p>
    </div>
  );
};
