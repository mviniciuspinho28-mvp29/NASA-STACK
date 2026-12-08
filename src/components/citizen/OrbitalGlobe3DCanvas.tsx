'use client';

import React, { useEffect, useRef, useState } from 'react';

export interface GlobeTargetPin {
  id: string;
  label: string;
  lat: number;
  lon: number;
}

interface OrbitalGlobe3DCanvasProps {
  pins: GlobeTargetPin[];
  selectedPinId: string;
  onSelectPin: (id: string) => void;
  layer: 'blue_marble' | 'infrared_nisar' | 'night_lights';
  autoRotate: boolean;
  zoom: number;
}

interface OrbitingSatellite {
  name: string;
  inclinationDeg: number;
  phaseOffset: number;
  speed: number;
  altitudeRatio: number;
  color: string;
}

const ORBIT_FLEET: OrbitingSatellite[] = [
  { name: 'ISS', inclinationDeg: 51.6, phaseOffset: 0.2, speed: 0.55, altitudeRatio: 1.14, color: '#38bdf8' },
  { name: 'NISAR', inclinationDeg: 98.4, phaseOffset: 1.7, speed: 0.38, altitudeRatio: 1.18, color: '#34d399' },
  { name: 'MODIS', inclinationDeg: 98.2, phaseOffset: 3.1, speed: 0.34, altitudeRatio: 1.16, color: '#facc15' },
  { name: 'GRACE-FO', inclinationDeg: 89.0, phaseOffset: 4.4, speed: 0.42, altitudeRatio: 1.21, color: '#a78bfa' },
  { name: 'PACE', inclinationDeg: 98.0, phaseOffset: 5.5, speed: 0.31, altitudeRatio: 1.19, color: '#fb7185' },
];

const DEG2RAD = Math.PI / 180;

function projectLatLon(
  latDeg: number,
  lonDeg: number,
  rotLonDeg: number,
  rotLatDeg: number,
  radius: number,
  cx: number,
  cy: number
) {
  const lat = latDeg * DEG2RAD;
  const lon = (lonDeg - rotLonDeg) * DEG2RAD;
  const tilt = rotLatDeg * DEG2RAD;

  const x0 = Math.cos(lat) * Math.sin(lon);
  const y0 = Math.sin(lat);
  const z0 = Math.cos(lat) * Math.cos(lon);

  const y1 = y0 * Math.cos(tilt) - z0 * Math.sin(tilt);
  const z1 = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);

  return {
    x: cx + x0 * radius,
    y: cy - y1 * radius,
    z: z1,
    visible: z1 > -0.05,
  };
}

/**
 * Globo 3D Ortográfico Interativo em Canvas HTML5 (60 FPS, zero dependências externas).
 * Inspirado na visualização de órbitas e sinais vitais de referência pública, com arquitetura 100% original MVP29.
 */
export const OrbitalGlobe3DCanvas: React.FC<OrbitalGlobe3DCanvasProps> = ({
  pins,
  selectedPinId,
  onSelectPin,
  layer,
  autoRotate,
  zoom,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotRef = useRef<{ lon: number; lat: number }>({ lon: -48, lat: -15 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; moved: boolean }>({
    active: false,
    x: 0,
    y: 0,
    moved: false,
  });
  const [hoveredPin, setHoveredPin] = useState<string | null>(null);

  // Centraliza suavemente quando o usuário seleciona um pin na barra lateral
  useEffect(() => {
    const target = pins.find((p) => p.id === selectedPinId);
    if (target) {
      rotRef.current = {
        lon: target.lon,
        lat: Math.max(-45, Math.min(45, target.lat * 0.65)),
      };
    }
  }, [selectedPinId, pins]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let t = 0;

    const render = () => {
      t += 0.016;
      if (autoRotate && !dragRef.current.active) {
        rotRef.current.lon = (rotRef.current.lon + 0.14) % 360;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = canvas.clientWidth || 400;
      if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const radius = size * 0.34 * Math.max(0.8, Math.min(1.25, zoom));

      // Halo atmosférico externo conforme camada ativa
      const haloColor =
        layer === 'infrared_nisar'
          ? 'rgba(16, 185, 129, 0.28)'
          : layer === 'night_lights'
          ? 'rgba(245, 158, 11, 0.26)'
          : 'rgba(56, 189, 248, 0.32)';

      const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.28);
      halo.addColorStop(0, haloColor);
      halo.addColorStop(1, 'rgba(2, 6, 17, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.28, 0, Math.PI * 2);
      ctx.fill();

      // Esfera base do planeta
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.35,
        cy - radius * 0.35,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      if (layer === 'infrared_nisar') {
        sphereGrad.addColorStop(0, '#0f5132');
        sphereGrad.addColorStop(0.55, '#062c24');
        sphereGrad.addColorStop(1, '#020c0e');
      } else if (layer === 'night_lights') {
        sphereGrad.addColorStop(0, '#1e1b4b');
        sphereGrad.addColorStop(0.55, '#0b1026');
        sphereGrad.addColorStop(1, '#02040a');
      } else {
        sphereGrad.addColorStop(0, '#0ea5e9');
        sphereGrad.addColorStop(0.45, '#073660');
        sphereGrad.addColorStop(1, '#020b1c');
      }

      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Grade geodésica 3D (paralelos e meridianos)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      const gridColor =
        layer === 'infrared_nisar'
          ? 'rgba(52, 211, 153, 0.25)'
          : layer === 'night_lights'
          ? 'rgba(251, 191, 36, 0.22)'
          : 'rgba(125, 211, 252, 0.24)';
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 0.8;

      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = projectLatLon(lat, lon, rotRef.current.lon, rotRef.current.lat, radius, cx, cy);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -90; lat <= 90; lat += 6) {
          const p = projectLatLon(lat, lon, rotRef.current.lon, rotRef.current.lat, radius, cx, cy);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      ctx.restore();

      // Borda da atmosfera
      ctx.strokeStyle = haloColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Órbitas e satélites animados em 3D
      ORBIT_FLEET.forEach((sat) => {
        const inc = sat.inclinationDeg * DEG2RAD;
        const rOrbit = radius * sat.altitudeRatio;

        ctx.strokeStyle = `${sat.color}33`;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.12) {
          const ox = rOrbit * Math.cos(a);
          const oy = rOrbit * Math.sin(a) * Math.cos(inc);
          if (a === 0) ctx.moveTo(cx + ox, cy + oy);
          else ctx.lineTo(cx + ox, cy + oy);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        const angle = sat.phaseOffset + t * sat.speed;
        const sx = cx + rOrbit * Math.cos(angle);
        const sy = cy + rOrbit * Math.sin(angle) * Math.cos(inc);
        const sz = Math.sin(angle) * Math.sin(inc);

        if (sz > -0.35) {
          ctx.fillStyle = sat.color;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = 'bold 9px monospace';
          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(sat.name, sx + 6, sy + 3);
        }
      });

      // Pins georreferenciados reais em 3D
      pins.forEach((pin) => {
        const proj = projectLatLon(
          pin.lat,
          pin.lon,
          rotRef.current.lon,
          rotRef.current.lat,
          radius,
          cx,
          cy
        );
        if (!proj.visible) return;
        const isSelected = pin.id === selectedPinId;
        const isHover = pin.id === hoveredPin;

        if (isSelected) {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(proj.x, proj.y, 11 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = isSelected ? '#facc15' : isHover ? '#67e8f9' : '#22d3ee';
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, isSelected ? 6 : 4.5, 0, Math.PI * 2);
        ctx.fill();

        const shortLabel = pin.label.split('(')[0].trim();
        ctx.font = 'bold 10px monospace';
        ctx.fillStyle = isSelected ? '#fef08a' : '#cffafe';
        ctx.fillText(shortLabel, proj.x + 8, proj.y + 3);
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [pins, selectedPinId, hoveredPin, layer, autoRotate, zoom]);

  const findPinAt = (clientX: number, clientY: number): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const size = rect.width;
    const radius = size * 0.34 * Math.max(0.8, Math.min(1.25, zoom));
    const cx = size / 2;
    const cy = size / 2;

    for (const pin of pins) {
      const proj = projectLatLon(
        pin.lat,
        pin.lon,
        rotRef.current.lon,
        rotRef.current.lat,
        radius,
        cx,
        cy
      );
      if (proj.visible && Math.hypot(x - proj.x, y - proj.y) < 16) {
        return pin.id;
      }
    }
    return null;
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        dragRef.current = { active: true, x: e.clientX, y: e.clientY, moved: false };
      }}
      onPointerMove={(e) => {
        if (dragRef.current.active) {
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragRef.current.moved = true;
          rotRef.current.lon = (rotRef.current.lon - dx * 0.35) % 360;
          rotRef.current.lat = Math.max(-65, Math.min(65, rotRef.current.lat + dy * 0.3));
          dragRef.current.x = e.clientX;
          dragRef.current.y = e.clientY;
        } else {
          setHoveredPin(findPinAt(e.clientX, e.clientY));
        }
      }}
      onPointerUp={(e) => {
        const wasMoved = dragRef.current.moved;
        dragRef.current.active = false;
        if (!wasMoved) {
          const hit = findPinAt(e.clientX, e.clientY);
          if (hit) onSelectPin(hit);
        }
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
        setHoveredPin(null);
      }}
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      title="Arraste para girar o Globo 3D ou clique em um marcador orbital"
    />
  );
};
