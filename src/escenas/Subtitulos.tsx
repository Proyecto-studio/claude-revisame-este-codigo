import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { beatActivo, timeline } from "../timeline";
import { FUENTE_CUERPO, interp } from "../theme";

/**
 * Subtítulos globales (capa 2D): toman la frase activa del timeline.
 * Se mantienen durante el plano siguiente (p. ej. sobre la pantalla de nota),
 * igual que en el short original.
 */
export const Subtitulos: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const beat = beatActivo(t);
  if (!beat) return null;

  const start = beat.start - 0.14;
  const end = beat.start + beat.dur + 0.42;
  const fIn = (t - start) * fps;
  const fOut = (end - t) * fps;
  const op = Math.min(interp(fIn, [0, 5], [0, 1]), interp(fOut, [0, 6], [0, 1]));

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 512,
        width: 1080,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 60,
      }}
    >
      <div
        style={{
          maxWidth: 930,
          textAlign: "center",
          fontFamily: FUENTE_CUERPO,
          fontWeight: 800,
          fontSize: 50,
          lineHeight: 1.18,
          letterSpacing: 0.2,
          color: "#ffffff",
          textShadow:
            "0 3px 8px rgba(0,0,0,0.92), 0 0 20px rgba(0,0,0,0.6), 0 1px 2px rgba(0,0,0,0.9)",
          opacity: op,
          transform: `translateY(${(1 - op) * 6}px)`,
        }}
      >
        {beat.text}
      </div>
    </div>
  );
};

/** Pequeño indicador de marca de tiempo/plano para depurar (no se usa por defecto). */
export const _debugShot = (frame: number) => {
  const s = timeline.shots.find((x) => frame >= x.startFrame && frame < x.startFrame + x.durFrame);
  return s ? `${s.id} ${s.tipo}` : "-";
};
