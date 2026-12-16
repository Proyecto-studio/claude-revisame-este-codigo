import React, { useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Shot } from "../timeline";
import { makeGlowTexture } from "../glow";
import { clamp, hash, interp } from "../theme";
import { FondoRobot } from "./FondoRobot";

const NAVY = "#273d73";
const NAVY_OSC = "#1d2f5e";
const NARANJA = "#e8702c";
const PANEL = "#f29b8d";
const CREMA = "#ffe3c4";
const GRIS = "#8d88a3";

const Mirar: React.FC<{ target: [number, number, number] }> = ({ target }) => {
  const camera = useThree((s) => s.camera);
  useCurrentFrame();
  useLayoutEffect(() => {
    camera.lookAt(target[0], target[1], target[2]);
    camera.updateMatrixWorld();
  });
  return null;
};

/** Estrella de 8 puntas del pecho (4 barras cruzadas). */
const Estrella: React.FC = () => {
  return (
    <group position={[0, 1.24, 0.398]}>
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} rotation={[0, 0, (k * Math.PI) / 4]}>
          <boxGeometry args={[0.43, 0.056, 0.03]} />
          <meshStandardMaterial
            color="#ffe7cc"
            emissive="#ffcf9c"
            emissiveIntensity={2.6}
            roughness={0.4}
          />
        </mesh>
      ))}
    </group>
  );
};

type RobotProps = {
  bocaAbierta: number;
  ojoL: number;
  ojoR: number;
  pulsoLuz: number;
  glowOjo: THREE.Texture;
  glowCalido: THREE.Texture;
};

const ModeloRobot: React.FC<RobotProps> = ({ bocaAbierta, ojoL, ojoR, pulsoLuz, glowOjo, glowCalido }) => {
  const geoPantalla = <meshStandardMaterial color="#05070e" roughness={0.18} metalness={0.25} emissive="#0a1630" emissiveIntensity={0.6} />;

  return (
    <group>
      {/* piernas y pies */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.25, 0.48, 0]}>
            <boxGeometry args={[0.34, 0.62, 0.42]} />
            <meshStandardMaterial color={GRIS} roughness={0.62} />
          </mesh>
          <mesh position={[s * 0.25, 0.08, 0.05]}>
            <boxGeometry args={[0.38, 0.16, 0.52]} />
            <meshStandardMaterial color="#64617e" roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* torso naranja */}
      <mesh position={[0, 1.24, 0]}>
        <boxGeometry args={[1.04, 0.86, 0.64]} />
        <meshStandardMaterial color={NARANJA} roughness={0.55} />
      </mesh>
      {/* panel del pecho */}
      <mesh position={[0, 1.24, 0.34]}>
        <boxGeometry args={[0.68, 0.66, 0.08]} />
        <meshStandardMaterial color={PANEL} roughness={0.45} emissive="#ff8f7a" emissiveIntensity={0.5} />
      </mesh>
      <Estrella />

      {/* cuello */}
      <mesh position={[0, 1.72, 0]}>
        <boxGeometry args={[0.26, 0.16, 0.26]} />
        <meshStandardMaterial color="#5d618a" roughness={0.5} />
      </mesh>

      {/* cabeza */}
      <mesh position={[0, 2.14, 0]}>
        <boxGeometry args={[1.04, 0.78, 0.78]} />
        <meshStandardMaterial color={NAVY} roughness={0.42} />
      </mesh>

      {/* pantalla / cara */}
      <mesh position={[-0.03, 2.14, 0.395]}>
        <boxGeometry args={[0.86, 0.62, 0.05]} />
        {geoPantalla}
      </mesh>

      {/* ojos emisivos */}
      {([
        [-0.23, ojoL],
        [0.17, ojoR],
      ] as [number, number][]).map(([x, sc], i) => (
        <group key={i} position={[x, 2.24, 0.43]}>
          <mesh scale={[1, Math.max(0.12, sc), 1]}>
            <boxGeometry args={[0.18, 0.1, 0.03]} />
            <meshBasicMaterial color="#fff8ec" toneMapped={false} />
          </mesh>
          <sprite position={[0, 0, 0.05]} scale={[0.52 * sc + 0.1, 0.4 * sc + 0.08, 1]}>
            <spriteMaterial
              map={glowOjo}
              color="#fff2dd"
              transparent
              opacity={0.5 * sc}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        </group>
      ))}

      {/* barrita de boca emisiva */}
      <group position={[-0.11, 2.0, 0.43]}>
        <mesh scale={[0.6 + 0.4 * bocaAbierta, Math.max(0.3, bocaAbierta), 1]} position={[-(1 - bocaAbierta) * 0.06, 0, 0]}>
          <boxGeometry args={[0.14, 0.065, 0.03]} />
          <meshBasicMaterial color="#fff8ec" toneMapped={false} />
        </mesh>
      </group>

      {/* acento rojo lateral */}
      <mesh position={[-0.43, 2.13, 0.425]} rotation={[0, 0, -0.12]}>
        <boxGeometry args={[0.13, 0.34, 0.08]} />
        <meshStandardMaterial color="#cf1f1f" roughness={0.5} emissive="#c41616" emissiveIntensity={0.8} />
      </mesh>

      {/* orejas laterales */}
      <mesh position={[-0.54, 2.12, 0.02]}>
        <boxGeometry args={[0.12, 0.46, 0.54]} />
        <meshStandardMaterial color="#2e467f" roughness={0.45} />
      </mesh>
      <mesh position={[0.54, 2.12, 0.02]}>
        <boxGeometry args={[0.12, 0.46, 0.54]} />
        <meshStandardMaterial color="#2e467f" roughness={0.45} />
      </mesh>

      {/* luna creciente en la oreja derecha */}
      <mesh position={[0.612, 2.1, 0.03]} rotation={[0, Math.PI / 2, 0.55]}>
        <torusGeometry args={[0.13, 0.046, 8, 28, Math.PI * 1.45]} />
        <meshStandardMaterial color="#ffd2a6" roughness={0.5} emissive="#ff9c60" emissiveIntensity={1.5} />
      </mesh>

      {/* antena */}
      <group position={[0.25, 2.52, 0.05]}>
        <mesh position={[0, 0.26, 0]}>
          <cylinderGeometry args={[0.03, 0.034, 0.52, 8]} />
          <meshStandardMaterial color="#cfcfdb" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <sphereGeometry args={[0.09, 18, 14]} />
          <meshBasicMaterial color="#ffe6c2" toneMapped={false} />
        </mesh>
        {/* halo / bloom de la bombilla */}
        <sprite position={[0, 0.56, 0.02]} scale={[1.5 * (0.75 + 0.25 * pulsoLuz), 1.5 * (0.75 + 0.25 * pulsoLuz), 1]}>
          <spriteMaterial
            map={glowCalido}
            color="#ffb072"
            transparent
            opacity={0.62 * pulsoLuz}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
        <pointLight position={[0, 0.52, 0.15]} intensity={10 * pulsoLuz} color="#ff9a5c" distance={7} decay={2} />
      </group>

      {/* brazos y manos */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.7, 1.24, 0]}>
            <boxGeometry args={[0.26, 0.86, 0.34]} />
            <meshStandardMaterial color="#cf6e55" roughness={0.55} />
          </mesh>
          <mesh position={[s * 0.7, 0.72, 0]}>
            <boxGeometry args={[0.24, 0.22, 0.3]} />
            <meshStandardMaterial color={NARANJA} roughness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const EscenaRobot: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tAbs = (shot.startFrame + frame) / fps;
  const dur = shot.durFrame;
  const p = clamp(frame / Math.max(1, dur - 1), 0, 1);

  const glowOjo = useMemo(() => makeGlowTexture("rgba(255,255,255,1)", "rgba(255,244,220,0.5)"), []);
  const glowCalido = useMemo(() => makeGlowTexture("rgba(255,246,228,1)", "rgba(255,170,110,0.55)"), []);

  // ¿Está hablando el robot en este frame?
  const voz = shot.voz;
  let hablando = false;
  if (voz) {
    const v0 = (voz.start - shot.start) * fps;
    const v1 = v0 + voz.dur * fps;
    hablando = frame >= v0 - 1 && frame <= v1 + 1;
  }

  let ojoL = 1;
  let ojoR = 1;
  let boca = 1;
  if (hablando) {
    const tick = Math.floor(tAbs * 10.5);
    const todo = hash(tick * 0.77 + 4.2);
    if (todo > 0.84) {
      // parpadeo total: solo se ve la barrita de boca
      ojoL = 0.14;
      ojoR = 0.14;
      boca = 0.55;
    } else {
      ojoL = hash(tick * 1.3 + 0.7) > 0.16 ? 1 : 0.16;
      ojoR = hash(tick * 2.1 + 3.2) > 0.2 ? 1 : 0.16;
      boca = hash(tick * 3.7 + 5.1) > 0.3 ? 1 : 0.35;
    }
  } else {
    // parpadeo natural cada ~2.7 s
    const fase = (tAbs + 0.7) % 2.7;
    if (fase < 0.1) {
      const k = Math.abs(Math.cos((fase / 0.1) * Math.PI)) * 0.88 + 0.12;
      ojoL = k;
      ojoR = k;
    }
  }

  // Pulso de la bombilla (se estremece al hablar)
  const base = 0.82 + 0.18 * Math.sin(tAbs * 3.3);
  const pulsoLuz = hablando
    ? base * (hash(Math.floor(tAbs * 14) * 1.91) > 0.14 ? 1 : 0.55)
    : base;

  // Movimiento (balanceo + empuje de cámara)
  const scale = interp(p, [0, 1], [0.96, 1.025]);
  const bobY = 0.02 + Math.sin(tAbs * 1.5) * 0.018;
  const rotY = -0.17 + Math.sin(tAbs * 0.6) * 0.02;
  const rotZ = Math.sin(tAbs * 0.8 + 0.5) * 0.012;

  return (
    <group position={[0, bobY, 0]} scale={scale} rotation={[0, rotY, rotZ]}>
      <ModeloRobot
        bocaAbierta={boca}
        ojoL={ojoL}
        ojoR={ojoR}
        pulsoLuz={pulsoLuz}
        glowOjo={glowOjo}
        glowCalido={glowCalido}
      />
    </group>
  );
};

/** Plano del robot: fondo CSS de ciudad nocturna + canvas 3D transparente. */
export const Robot: React.FC<{ shot: Shot; frameGlobal: number }> = ({ shot, frameGlobal }) => {
  const { width, height } = useVideoConfig();
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#040a24" }}>
      <FondoRobot frame={frameGlobal} />
      <div style={{ position: "absolute", inset: 0 }}>
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ position: [0.55, 1.95, 6.4], fov: 34, near: 0.1, far: 60 }}
          gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
        >
          <Mirar target={[0.0, 1.92, 0]} />
          <ambientLight intensity={0.52} color="#8b9be0" />
          <hemisphereLight args={["#34458f", "#1b1322", 0.5]} />
          <directionalLight position={[3.0, 3.4, 4.6]} intensity={2.9} color="#ffcfa8" />
          <directionalLight position={[-3.2, 2.2, -2.6]} intensity={2.8} color="#4a70ff" />
          <directionalLight position={[-2.2, 1.4, 4.2]} intensity={0.8} color="#8fa2ff" />
          <EscenaRobot shot={shot} />
        </ThreeCanvas>
      </div>
    </div>
  );
};
