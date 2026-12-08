/**
 * Construtores da cena 3D do Globo (Banca: Robert C. Martin — uma função, uma responsabilidade).
 * O componente React só orquestra; cada peça da cena nasce aqui.
 */
import * as THREE from 'three';
import { latLonToXYZ, EARTH_RADIUS_KM } from '../../../lib/orbital/geo';
import type { SatelliteState } from '../../../lib/orbital/satellitePropagation';

export const vec3FromLatLon = (lat: number, lon: number, radius: number): THREE.Vector3 =>
  new THREE.Vector3(...latLonToXYZ(lat, lon, radius));

export const radiusFromAltitude = (altKm: number): number => 1 + altKm / EARTH_RADIUS_KM;

export function createStars(scene: THREE.Scene, count = 1400): void {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 16 + Math.random() * 18;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.06, transparent: true, opacity: 0.75 })));
}

/** Modo de pintura da Terra no shader. */
export const EARTH_MODE = { DAY_NIGHT: 0, NIGHT_ONLY: 1, RELIEF: 2 } as const;

/**
 * Terra com terminador dia/noite real: o lado iluminado usa a textura do dia,
 * o lado escuro mostra as luzes das cidades (Black Marble).
 */
export function createEarth(scene: THREE.Scene, dayMap: THREE.Texture, nightMap: THREE.Texture) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      dayMap: { value: dayMap },
      nightMap: { value: nightMap },
      sunDir: { value: new THREE.Vector3(1, 0, 0) },
      mode: { value: EARTH_MODE.DAY_NIGHT },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        vUv = uv;
        vNormal = normalize(normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D dayMap;
      uniform sampler2D nightMap;
      uniform vec3 sunDir;
      uniform int mode;
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        float cosSun = dot(normalize(vNormal), normalize(sunDir));
        float dayMix = smoothstep(-0.10, 0.16, cosSun);
        vec3 day = texture2D(dayMap, vUv).rgb;
        vec3 night = texture2D(nightMap, vUv).rgb;
        vec3 color;
        if (mode == 1) {
          color = night * 1.5 + day * 0.03;
        } else if (mode == 2) {
          float h = day.r;
          color = mix(vec3(0.02, 0.09, 0.13), vec3(0.20, 0.83, 0.75), h) * (0.55 + 0.45 * dayMix);
        } else {
          vec3 lit = day * (0.22 + 1.0 * max(cosSun, 0.0));
          color = mix(night * 1.6 + day * 0.035, lit, dayMix);
        }
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 96), material);
  scene.add(mesh);
  return { mesh, material };
}

export function createAtmosphere(scene: THREE.Scene): void {
  const material = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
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
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.065, 64, 64), material));
}

export interface PinObject {
  id: string;
  label: string;
  mesh: THREE.Mesh;
  ring: THREE.Mesh;
}

export function createPins(scene: THREE.Scene, pins: Array<{ id: string; label: string; lat: number; lon: number }>): PinObject[] {
  return pins.map((pin) => {
    const pos = vec3FromLatLon(pin.lat, pin.lon, 1.012);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    mesh.position.copy(pos);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.03, 0.046, 32),
      new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.position.copy(pos);
    ring.lookAt(pos.clone().multiplyScalar(2));
    scene.add(mesh, ring);
    return { id: pin.id, label: pin.label, mesh, ring };
  });
}

export interface SatelliteObject {
  norad: number;
  nome: string;
  body: THREE.Mesh;
  halo: THREE.Mesh;
  track: THREE.Line;
}

/** Satélite = ponto brilhante + halo (área de clique maior) + rastro orbital real. */
export function createFleet(scene: THREE.Scene, fleet: Array<{ norad: number; nome: string; cor: string }>): SatelliteObject[] {
  return fleet.map((sat) => {
    const color = new THREE.Color(sat.cor);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 16), new THREE.MeshBasicMaterial({ color }));
    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 16, 16),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false })
    );
    const track = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5 })
    );
    body.visible = halo.visible = false;
    scene.add(body, halo, track);
    return { norad: sat.norad, nome: sat.nome, body, halo, track };
  });
}

export function updateFleetPositions(objects: SatelliteObject[], positions: Map<number, SatelliteState>): void {
  for (const o of objects) {
    const s = positions.get(o.norad);
    o.body.visible = o.halo.visible = !!s;
    if (!s) continue;
    const p = vec3FromLatLon(s.lat, s.lon, radiusFromAltitude(s.altKm));
    o.body.position.copy(p);
    o.halo.position.copy(p);
  }
}

export function updateFleetTracks(objects: SatelliteObject[], tracks: Map<number, SatelliteState[]>): void {
  for (const o of objects) {
    const pts = (tracks.get(o.norad) ?? []).map((s) => vec3FromLatLon(s.lat, s.lon, radiusFromAltitude(s.altKm)));
    o.track.geometry.dispose();
    o.track.geometry = new THREE.BufferGeometry().setFromPoints(pts);
  }
}

/** Libera toda geometria e material da cena (evita vazamento de memória de GPU). */
export function disposeScene(scene: THREE.Scene): void {
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
}
