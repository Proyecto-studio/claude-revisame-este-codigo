import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { timeline, type Shot } from "./timeline";
import { STAGE_H, STAGE_W } from "./theme";
import { Fuentes } from "./Fuentes";
import { Humano } from "./escenas/Humano";
import { Robot } from "./escenas/Robot";
import { Portatil } from "./escenas/Portatil";
import { Subtitulos } from "./escenas/Subtitulos";
import { CorteFlash, Grano, Vineta } from "./escenas/PostFx";

/** Un plano concreto: elige la escena 3D o la pantalla del portátil. */
const Plano: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const frameGlobal = shot.startFrame + frame;

  return (
    <AbsoluteFill style={{ width: STAGE_W, height: STAGE_H, overflow: "hidden", background: "#040a24" }}>
      {shot.tipo === "humano" && (
        <Humano shot={shot} frameGlobal={frameGlobal} marca={timeline.marca} />
      )}
      {shot.tipo === "robot" && <Robot shot={shot} frameGlobal={frameGlobal} />}
      {(shot.tipo === "rating" || shot.tipo === "final") && (
        <Portatil shot={shot} frameInShot={frame} />
      )}

      {/* Capas 2D comunes a todos los planos */}
      <Vineta />
      {shot.tipo !== "rating" && shot.tipo !== "final" && <Grano frame={frameGlobal} opacidad={0.085} />}
      {shot.tipo === "rating" && <Grano frame={frameGlobal} opacidad={0.05} />}
      {shot.tipo === "final" && <Grano frame={frameGlobal} opacidad={0.05} />}
      <CorteFlash frame={frame} dur={shot.durFrame} />
    </AbsoluteFill>
  );
};

export const Short: React.FC = () => {
  const { width, height } = useVideoConfig();
  const k = width / STAGE_W;

  return (
    <AbsoluteFill style={{ background: "#02040e", overflow: "hidden" }}>
      <Fuentes />

      {/* Lienzo lógico 1080×1920 escalado al tamaño real de la composición */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: STAGE_W,
          height: STAGE_H,
          transform: `scale(${k})`,
          transformOrigin: "0 0",
        }}
      >
        {timeline.shots.map((shot) => (
          <Sequence
            key={shot.id}
            from={shot.startFrame}
            durationInFrames={shot.durFrame}
            name={`${shot.id} · ${shot.tipo}`}
          >
            <Plano shot={shot} />
          </Sequence>
        ))}

        {/* Subtítulos por encima de todos los planos */}
        <Subtitulos />

        {/* Nombre de la composición oculto para no afectar al layout */}
        <div style={{ display: "none" }}>{height}</div>
      </div>

      {/* Pista de audio completa (voz + música + SFX) */}
      <Audio src={staticFile("audio/master.wav")} volume={1} />
    </AbsoluteFill>
  );
};
