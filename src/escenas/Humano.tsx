import React, { useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Shot } from "../timeline";
import { abollar } from "../glow";
import { FUENTE_CUERPO, clamp, hash, interp, lerp } from "../theme";
import { FondoHumano } from "./FondoHumano";
import { Marca } from "./Marca";

const PIEL = "#dba791";
const PIEL_SOMBRA = "#cc9882";
const PELO = "#15151d";
const GAFAS = "#4f6188";
const OJO = "#26375a";

/** Fija el objetivo de la cámara en cada frame. */
const Mirar: React.FC<{ target: [number, number, number] }> = ({ target }) => {
  const camera = useThree((s) => s.camera);
  useCurrentFrame();
  useLayoutEffect(() => {
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateMatrixWorld();
  });
  return null;
};

const Picos: { x: number; y: number; z: number; r: number; h: number; tz: number; tx: number }[] = [
  { x: -0.42, y: 0.9, z: 0.02, r: 0.105, h: 0.24, tz: 0.5, tx: -0.12 },
  { x: -0.27, y: 0.98, z: 0.13, r: 0.115, h: 0.28, tz: 0.24, tx: -0.05 },
  { x: -0.1, y: 1.0, z: 0.2, r: 0.12, h: 0.32, tz: 0.06, tx: 0.02 },
  { x: 0.08, y: 1.02, z: 0.16, r: 0.115, h: 0.3, tz: -0.14, tx: 0.04 },
  { x: 0.24, y: 0.99, z: 0.09, r: 0.12, h: 0.34, tz: -0.32, tx: 0.02 },
  { x: 0.41, y: 0.92, z: 0.0, r: 0.105, h: 0.28, tz: -0.52, tx: -0.05 },
  { x: -0.2, y: 0.93, z: -0.16, r: 0.125, h: 0.32, tz: 0.28, tx: 0.3 },
  { x: 0.05, y: 0.97, z: -0.22, r: 0.135, h: 0.36, tz: -0.04, tx: 0.34 },
  { x: 0.28, y: 0.9, z: -0.12, r: 0.12, h: 0.3, tz: -0.34, tx: 0.24 },
  { x: -0.36, y: 0.86, z: -0.1, r: 0.11, h: 0.24, tz: 0.62, tx: 0.2 },
];

const Gafas: React.FC = () => {
  const HW = 0.265;
  const HH = 0.195;
  const T = 0.054;
  const D = 0.072;
  const Y = 0.52;
  const Z = 0.52;
  const marco = (
    <>
      {/* barra superior e inferior */}
      <mesh position={[0, Y + HH - T / 2, Z]}>
        <boxGeometry args={[2 * HW, T, D]} />
        <meshStandardMaterial color={GAFAS} roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[0, Y - HH + T / 2, Z]}>
        <boxGeometry args={[2 * HW, T, D]} />
        <meshStandardMaterial color={GAFAS} roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[-HW + T / 2, Y, Z]}>
        <boxGeometry args={[T, 2 * HH - 2 * T, D]} />
        <meshStandardMaterial color={GAFAS} roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[HW - T / 2, Y, Z]}>
        <boxGeometry args={[T, 2 * HH - 2 * T, D]} />
        <meshStandardMaterial color={GAFAS} roughness={0.45} metalness={0.35} />
      </mesh>
    </>
  );
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.335, 0, 0]}>
          {marco}
          {/* lente semitransparente */}
          <mesh position={[0, Y, Z - 0.012]}>
            <planeGeometry args={[2 * HW - 2 * T + 0.02, 2 * HH - 2 * T + 0.02]} />
            <meshStandardMaterial
              color="#f4d3cd"
              transparent
              opacity={0.17}
              roughness={0.1}
              metalness={0}
              depthWrite={false}
            />
          </mesh>
          {/* brillo diagonal en la lente */}
          <mesh position={[-0.03, Y + 0.03, Z - 0.008]} rotation={[0, 0, 0.6]}>
            <planeGeometry args={[0.3, 0.03]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.1} depthWrite={false} />
          </mesh>
          {/* patilla */}
          <mesh position={[s * (HW + 0.02), Y + 0.02, -0.3]}>
            <boxGeometry args={[0.05, 0.058, 0.78]} />
            <meshStandardMaterial color={GAFAS} roughness={0.45} metalness={0.35} />
          </mesh>
        </group>
      ))}
      {/* puente */}
      <mesh position={[0, Y + 0.035, Z]}>
        <boxGeometry args={[0.16, 0.056, 0.06]} />
        <meshStandardMaterial color={GAFAS} roughness={0.45} metalness={0.35} />
      </mesh>
    </group>
  );
};

const Ojos: React.FC<{ parpadeo: number }> = ({ parpadeo }) => {
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.335, 0.52, 0.395]} scale={[1, parpadeo, 1]}>
          <mesh>
            <sphereGeometry args={[0.1, 20, 16]} />
            <meshStandardMaterial color={OJO} roughness={0.12} metalness={0.4} />
          </mesh>
          {/* brillo especular del ojo */}
          <mesh position={[s * -0.03 + 0.01, 0.04, 0.082]}>
            <sphereGeometry args={[0.027, 10, 8]} />
            <meshBasicMaterial color="#f6fbff" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  );
};

const Cabeza: React.FC<{ mouthOpen: number; parpadeo: number }> = ({ mouthOpen, parpadeo }) => {
  const geoCabeza = useMemo(() => abollar(new THREE.IcosahedronGeometry(1, 1), 0.035, 2.4), []);
  const geoPlaca = useMemo(() => abollar(new THREE.IcosahedronGeometry(1, 1), 0.04, 2.9), []);
  const geoChin = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const geoPelo = useMemo(() => abollar(new THREE.IcosahedronGeometry(1, 1), 0.07, 2.2), []);

  const altoBoca = 0.05 + 0.115 * clamp(mouthOpen, 0, 1);

  return (
    <group>
      {/* rostro: elipsoide facetado */}
      <mesh geometry={geoCabeza} scale={[0.5, 0.56, 0.45]} position={[0, 0.5, 0]}>
        <meshStandardMaterial color={PIEL} roughness={0.82} flatShading />
      </mesh>
      {/* placa frontal (mejillas / frente plana) */}
      <mesh geometry={geoPlaca} scale={[0.45, 0.45, 0.16]} position={[0, 0.44, 0.31]}>
        <meshStandardMaterial color={PIEL} roughness={0.82} flatShading />
      </mesh>
      {/* mentón facetado */}
      <mesh geometry={geoChin} scale={[0.22, 0.2, 0.2]} position={[0.03, 0.03, 0.24]} rotation={[0.3, 0.4, 0.2]}>
        <meshStandardMaterial color={PIEL_SOMBRA} roughness={0.85} flatShading />
      </mesh>
      {/* orejas */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.515, 0.5, 0.0]}>
          <boxGeometry args={[0.085, 0.26, 0.2]} />
          <meshStandardMaterial color={PIEL_SOMBRA} roughness={0.85} />
        </mesh>
      ))}
      {/* cuello */}
      <mesh position={[0, -0.02, -0.02]}>
        <cylinderGeometry args={[0.18, 0.2, 0.28, 10]} />
        <meshStandardMaterial color={PIEL_SOMBRA} roughness={0.85} flatShading />
      </mesh>

      {/* pelo: casquete + pinchos */}
      <mesh geometry={geoPelo} scale={[0.52, 0.34, 0.48]} position={[0, 0.89, -0.05]}>
        <meshStandardMaterial color={PELO} roughness={0.9} flatShading />
      </mesh>
      {Picos.map((p, i) => (
        <mesh key={i} position={[p.x, p.y + p.h * 0.32, p.z]} rotation={[p.tx, 0, p.tz]}>
          <coneGeometry args={[p.r, p.h, 4]} />
          <meshStandardMaterial color={PELO} roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* ojos, gafas y boca */}
      <Ojos parpadeo={parpadeo} />
      <Gafas />
      <mesh position={[0.02, 0.15, 0.455]}>
        <boxGeometry args={[0.35, altoBoca, 0.055]} />
        <meshStandardMaterial color="#3b1b1b" roughness={0.7} />
      </mesh>
    </group>
  );
};

const Cuerpo: React.FC = () => {
  return (
    <group>
      {/* camiseta */}
      <mesh position={[0, -0.7, -0.12]}>
        <boxGeometry args={[1.85, 1.22, 0.8]} />
        <meshStandardMaterial color="#c9994f" roughness={0.9} />
      </mesh>
      {/* cuello de la camiseta */}
      <mesh position={[0, -0.125, 0.06]}>
        <boxGeometry args={[1.15, 0.13, 0.56]} />
        <meshStandardMaterial color="#b4863f" roughness={0.9} />
      </mesh>
      {/* dos tiras claras */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.235, -0.44, 0.292]}>
          <boxGeometry args={[0.08, 0.54, 0.03]} />
          <meshStandardMaterial color="#c4d0e8" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};

const EscenaHumano: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = shot.durFrame;
  const tAbs = (shot.startFrame + frame) / fps;
  const t = frame / fps;

  // Progreso del plano (0..1) para el push-in
  const p = clamp(frame / Math.max(1, dur - 1), 0, 1);
  const zoom =
    shot.zoom === "close"
      ? interp(p, [0, 1], [1.06, 1.14])
      : interp(p, [0, 1], [0.915, 0.975]);

  // Boca: se mueve solo mientras habla esta frase
  const voz = shot.voz;
  const hablando =
    voz !== null &&
    voz !== undefined &&
    (() => {
      const v0 = (voz.start - shot.start) * fps;
      const v1 = v0 + voz.dur * fps;
      return frame >= v0 - 1 && frame <= v1 + 1;
    })();
  const mouthOpen = hablando
    ? 0.5 +
      0.34 * Math.sin(tAbs * 21.0) * Math.cos(tAbs * 5.3 + 0.8) +
      0.24 * Math.sin(tAbs * 13.7 + 1.9)
    : 0.08 + 0.06 * Math.sin(tAbs * 1.6);

  // Parpadeo cada ~2.6 s
  const faseParpadeo = (tAbs + 0.4) % 2.6;
  const parpadeo = faseParpadeo < 0.11 ? Math.abs(Math.cos((faseParpadeo / 0.11) * Math.PI)) * 0.9 + 0.08 : 1;

  // Balanceo sutil
  const rotZ = Math.sin(tAbs * 0.9) * 0.012 + Math.sin(tAbs * 0.33) * 0.008;
  const rotY = Math.sin(tAbs * 0.7 + 1) * 0.022;
  const posY = -0.1 + Math.sin(tAbs * 1.5) * 0.008;
  const posX = Math.sin(tAbs * 0.8 + 0.4) * 0.006;

  return (
    <group position={[posX, posY, 0]} scale={zoom} rotation={[0, rotY, rotZ]}>
      <Cabeza mouthOpen={mouthOpen} parpadeo={parpadeo} />
      <Cuerpo />
    </group>
  );
};

/** Plano del humano: fondo CSS + marca + canvas 3D transparente. */
export const Humano: React.FC<{ shot: Shot; frameGlobal: number; marca: string }> = ({
  shot,
  frameGlobal,
  marca,
}) => {
  const { width, height } = useVideoConfig();

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#040a24" }}>
      <FondoHumano frame={frameGlobal} />
      <Marca frame={frameGlobal} texto={marca} />
      <div style={{ position: "absolute", inset: 0 }}>
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ position: [0.0, 0.22, 4.6], fov: 30, near: 0.1, far: 50 }}
          gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
        >
          <Mirar target={[0, 0.22, 0]} />
          <ambientLight intensity={0.6} color="#8f9ee0" />
          <hemisphereLight args={["#3c4fa8", "#1c1322", 0.55]} />
          <directionalLight position={[-2.4, 2.6, 3.8]} intensity={2.7} color="#ffd6b0" />
          <directionalLight position={[2.8, 1.0, 2.4]} intensity={0.85} color="#9db0ff" />
          <directionalLight position={[2.6, 2.2, -3.0]} intensity={2.4} color="#4f74ff" />
          <pointLight position={[-1.5, -0.9, 2.0]} intensity={9} color="#ff9060" distance={6} decay={2} />
          <EscenaHumano shot={shot} />
        </ThreeCanvas>
      </div>
      {/* texto de depuración desactivado por defecto */}
      <div style={{ display: "none", fontFamily: FUENTE_CUERPO }}>{lerp(0, 1, hash(frameGlobal))}</div>
    </div>
  );
};
