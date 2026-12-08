'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface GlobeTargetPin {
  id: string;
  label: string;
  lat: number;
  lon: number;
}

export type GlobeLayer = 'blue_marble' | 'relief' | 'night_lights';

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

interface OrbitingSatelliteSpec {
  name: string;
  inclinationDeg: number;
  ascNodeDeg: number;
  phaseOffset: number;
  speed: number;
  radius: number;
  color: number;
  hex: string;
}

const ORBIT_FLEET: OrbitingSatelliteSpec[] = [
  { name: 'ISS', inclinationDeg: 51.6, ascNodeDeg: 20, phaseOffset: 0.2, speed: 0.45, radius: 1.15, color: 0x38bdf8, hex: '#38bdf8' },
  { name: 'NISAR', inclinationDeg: 98.4, ascNodeDeg: 75, phaseOffset: 1.7, speed: 0.34, radius: 1.21, color: 0x34d399, hex: '#34d399' },
  { name: 'MODIS', inclinationDeg: 98.2, ascNodeDeg: 135, phaseOffset: 3.1, speed: 0.30, radius: 1.18, color: 0xfacc15, hex: '#facc15' },
  { name: 'GRACE-FO', inclinationDeg: 89.0, ascNodeDeg: 210, phaseOffset: 4.4, speed: 0.38, radius: 1.24, color: 0xa78bfa, hex: '#a78bfa' },
  { name: 'PACE', inclinationDeg: 98.0, ascNodeDeg: 290, phaseOffset: 5.5, speed: 0.28, radius: 1.20, color: 0xfb7185, hex: '#fb7185' },
];

const DEG2RAD = Math.PI / 180;

/**
 * Converte latitude/longitude (graus) para coordenadas 3D na esfera Three.js.
 * Alinhado com o mapeamento equiretangular padrão (SphereGeometry).
 */
function latLonToVector3(latDeg: number, lonDeg: number, radius: number): THREE.Vector3 {
  const phi = (90 - latDeg) * DEG2RAD;
  const theta = (lonDeg + 180) * DEG2RAD;
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Globo 3D WebGL Interativo em Three.js (60 FPS, texturas locais NASA Blue/Black Marble,
 * atmosfera Fresnel, OrbitControls com inércia/zoom e frota orbital 3D).
 * Arquitetura 100% original MVP29.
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
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Refs para sincronizar props sem recriar o contexto WebGL
  const onSelectPinRef = useRef(onSelectPin);
  onSelectPinRef.current = onSelectPin;
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const selectedPinIdRef = useRef(selectedPinId);
  selectedPinIdRef.current = selectedPinId;

  const sceneRefs = useRef<{
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    earthMat?: THREE.MeshPhongMaterial;
    textures?: {
      blue: THREE.Texture;
      night: THREE.Texture;
      topo: THREE.Texture;
      water: THREE.Texture;
    };
    pinMeshes?: Array<{ id: string; label: string; mesh: THREE.Mesh; ring: THREE.Mesh }>;
    targetCamPos?: THREE.Vector3 | null;
  }>({});

  // Inicialização única do motor WebGL Three.js
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError('WebGL indisponível neste navegador.');
      return;
    }

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    // Inicia voltado para o Brasil/América do Sul (-23.5, -47.6)
    const initPos = latLonToVector3(-15, -52, 2.85 / Math.max(0.7, zoom));
    camera.position.copy(initPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 1.55;
    controls.maxDistance = 4.8;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.8;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 0.55;

    // Iluminação solar realista + luz ambiente espacial
    const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.85);
    scene.add(ambientLight);
    const sunLight = new THREE.DirectionalLight(0xffffff, 2.2);
    sunLight.position.set(5, 2.5, 4);
    scene.add(sunLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rimLight.position.set(-4, -2, -4);
    scene.add(rimLight);

    // Campo de estrelas 3D
    const starCount = 1200;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 16 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.06, transparent: true, opacity: 0.75 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Carregamento instantâneo das texturas locais em public/textures/
    const texLoader = new THREE.TextureLoader();
    const blueTex = texLoader.load('/textures/earth-blue-marble.jpg');
    blueTex.colorSpace = THREE.SRGBColorSpace;
    const nightTex = texLoader.load('/textures/earth-night.jpg');
    nightTex.colorSpace = THREE.SRGBColorSpace;
    const topoTex = texLoader.load('/textures/earth-topology.png');
    const waterTex = texLoader.load('/textures/earth-water.png');

    // Esfera da Terra 3D
    const earthGeo = new THREE.SphereGeometry(1, 64, 64);
    const earthMat = new THREE.MeshPhongMaterial({
      map: blueTex,
      bumpMap: topoTex,
      bumpScale: 0.025,
      specularMap: waterTex,
      specular: new THREE.Color(0x38bdf8),
      shininess: 18,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);

    // Atmosfera Fresnel 3D
    const atmosGeo = new THREE.SphereGeometry(1.065, 64, 64);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(0.22, 0.74, 0.98, 1.0) * intensity * 0.95;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    scene.add(atmosMesh);

    // Órbitas e Satélites 3D
    const satObjects: Array<{ mesh: THREE.Mesh; spec: OrbitingSatelliteSpec; q: THREE.Quaternion }> = [];
    ORBIT_FLEET.forEach((spec) => {
      const q = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(spec.inclinationDeg * DEG2RAD, spec.ascNodeDeg * DEG2RAD, 0, 'YXZ')
      );

      const ringPts: THREE.Vector3[] = [];
      const segments = 96;
      for (let i = 0; i < segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const p = new THREE.Vector3(Math.cos(a) * spec.radius, 0, Math.sin(a) * spec.radius).applyQuaternion(q);
        ringPts.push(p);
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(ringPts);
      const orbitMat = new THREE.LineBasicMaterial({ color: spec.color, transparent: true, opacity: 0.28 });
      const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
      scene.add(orbitLine);

      const satGeo = new THREE.SphereGeometry(0.022, 16, 16);
      const satMat = new THREE.MeshBasicMaterial({ color: spec.color });
      const satMesh = new THREE.Mesh(satGeo, satMat);
      scene.add(satMesh);
      satObjects.push({ mesh: satMesh, spec, q });
    });

    // Pinos Interativos 3D na superfície
    const pinMeshes: Array<{ id: string; label: string; mesh: THREE.Mesh; ring: THREE.Mesh }> = [];
    pins.forEach((pin) => {
      const pos = latLonToVector3(pin.lat, pin.lon, 1.018);
      const pinGeo = new THREE.SphereGeometry(0.024, 16, 16);
      const pinMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
      const pinMesh = new THREE.Mesh(pinGeo, pinMat);
      pinMesh.position.copy(pos);
      scene.add(pinMesh);

      const ringGeo = new THREE.RingGeometry(0.032, 0.048, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(pos);
      ringMesh.lookAt(pos.clone().multiplyScalar(2));
      scene.add(ringMesh);

      pinMeshes.push({ id: pin.id, label: pin.label, mesh: pinMesh, ring: ringMesh });
    });

    sceneRefs.current = {
      camera,
      controls,
      earthMat,
      textures: { blue: blueTex, night: nightTex, topo: topoTex, water: waterTex },
      pinMeshes,
      targetCamPos: null,
    };

    // Raycaster para clique e hover nos pinos 3D
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      sceneRefs.current.targetCamPos = null; // Usuário assumiu o controle
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pinMeshes.map((p) => p.mesh));
      if (hits.length > 0) {
        const found = pinMeshes.find((p) => p.mesh === hits[0].object);
        setHoveredLabel(found ? found.label : null);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredLabel(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pinMeshes.map((p) => p.mesh));
      if (hits.length > 0) {
        const found = pinMeshes.find((p) => p.mesh === hits[0].object);
        if (found) onSelectPinRef.current(found.id);
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // Resize responsivo
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Loop de renderização 60 FPS
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      controls.autoRotate = autoRotateRef.current;

      // Interpolação suave quando usuário clica em um alvo na barra lateral
      if (sceneRefs.current.targetCamPos) {
        camera.position.lerp(sceneRefs.current.targetCamPos, 0.08);
        if (camera.position.distanceTo(sceneRefs.current.targetCamPos) < 0.02) {
          sceneRefs.current.targetCamPos = null;
        }
      }

      controls.update();

      // Atualiza posição 3D dos satélites em órbita
      satObjects.forEach(({ mesh, spec, q }) => {
        const angle = elapsed * spec.speed + spec.phaseOffset;
        const pos = new THREE.Vector3(
          Math.cos(angle) * spec.radius,
          0,
          Math.sin(angle) * spec.radius
        ).applyQuaternion(q);
        mesh.position.copy(pos);
      });

      // Destaque pulsante do pino selecionado
      pinMeshes.forEach((p) => {
        const isSelected = p.id === selectedPinIdRef.current;
        const mat = p.mesh.material as THREE.MeshBasicMaterial;
        const rMat = p.ring.material as THREE.MeshBasicMaterial;
        if (isSelected) {
          mat.color.setHex(0x34d399);
          const pulse = 1 + Math.sin(elapsed * 4) * 0.22;
          p.ring.scale.set(pulse, pulse, 1);
          rMat.opacity = 0.9;
        } else {
          mat.color.setHex(0xfbbf24);
          p.ring.scale.set(0.75, 0.75, 1);
          rMat.opacity = 0.45;
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      // Libera TODA a geometria e material da cena (órbitas, satélites e pinos incluídos)
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      blueTex.dispose();
      nightTex.dispose();
      topoTex.dispose();
      waterTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [pins]);

  // Atualiza camada visual (Dia / Radar NISAR / Luzes Noturnas)
  useEffect(() => {
    const { earthMat, textures } = sceneRefs.current;
    if (!earthMat || !textures) return;
    if (layer === 'night_lights') {
      earthMat.map = textures.night;
      earthMat.color.setHex(0xffffff);
      earthMat.emissive.setHex(0x1e293b);
      earthMat.emissiveMap = textures.night;
      earthMat.emissiveIntensity = 0.9;
    } else if (layer === 'relief') {
      earthMat.map = textures.topo;
      earthMat.color.setHex(0x2dd4bf);
      earthMat.emissive.setHex(0x0f172a);
      earthMat.emissiveMap = null;
      earthMat.emissiveIntensity = 0.25;
    } else {
      earthMat.map = textures.blue;
      earthMat.color.setHex(0xffffff);
      earthMat.emissive.setHex(0x000000);
      earthMat.emissiveMap = null;
      earthMat.emissiveIntensity = 0;
    }
    earthMat.needsUpdate = true;
  }, [layer]);

  // Voo suave para o pino selecionado ou ajuste de zoom pelos botões
  useEffect(() => {
    const { camera } = sceneRefs.current;
    if (!camera) return;
    const target = pins.find((p) => p.id === selectedPinId);
    const dist = Math.max(1.6, Math.min(4.5, 2.85 / Math.max(0.65, zoom)));
    if (target) {
      sceneRefs.current.targetCamPos = latLonToVector3(target.lat, target.lon, dist);
    }
  }, [selectedPinId, zoom, pins, resetToken]);

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      {webglError ? (
        <div className="w-full max-w-[440px] aspect-square rounded-full bg-slate-900 border border-amber-400/50 flex items-center justify-center p-6 text-center text-xs font-mono text-amber-300">
          {webglError}
        </div>
      ) : (
        <div
          ref={mountRef}
          className="w-full max-w-[460px] aspect-square rounded-full overflow-hidden shadow-[0_0_55px_rgba(14,165,233,0.22)] border border-amber-400/40 select-none"
        />
      )}

      {hoveredLabel && (
        <div className="pointer-events-none mt-2 px-3 py-1 rounded-full bg-slate-900/95 border border-amber-400/70 text-[11px] font-mono text-amber-200 shadow-lg">
          📍 {hoveredLabel}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[10px] font-mono text-slate-300">
        {ORBIT_FLEET.map((s) => (
          <span
            key={s.name}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-900/80 border border-slate-700"
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.hex }} />
            {s.name}
          </span>
        ))}
      </div>
      <p className="mt-2 text-center text-[9px] font-mono text-slate-500 max-w-[460px]">
        Órbitas ilustrativas • Imagens: NASA Blue Marble / Black Marble — Domínio Público (sem endosso da NASA) • Texturas via three-globe (MIT)
      </p>
    </div>
  );
};
