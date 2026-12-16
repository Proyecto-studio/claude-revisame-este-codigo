import React from "react";
import { FUENTE_CUERPO, hash } from "../theme";

/**
 * Marca de agua brillante en el cielo (solo planos del humano).
 * Se dibuja DEBAJO del canvas 3D para que el pelo la tape parcialmente.
 */
export const Marca: React.FC<{ frame: number; texto: string }> = ({ frame, texto }) => {
  const pulso = 0.9 + 0.1 * Math.sin(frame * 0.5) + 0.03 * Math.sin(frame * 1.7 + 1);
  const parpadeo = hash(Math.floor(frame / 3) * 1.7) > 0.05 ? 1 : 0.74;
  const base: React.CSSProperties = {
    fontFamily: FUENTE_CUERPO,
    fontWeight: 900,
    fontSize: 84,
    lineHeight: 1,
    letterSpacing: 1,
    whiteSpace: "nowrap",
  };

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 148,
        width: 1080,
        height: 220,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div style={{ position: "relative", transform: "rotate(-5deg) skewX(-5deg)" }}>
        {/* Halos */}
        <div
          style={{
            ...base,
            position: "absolute",
            inset: 0,
            color: "#4d7dff",
            filter: "blur(34px)",
            opacity: 0.8 * pulso,
          }}
        >
          {texto}
        </div>
        <div
          style={{
            ...base,
            position: "absolute",
            inset: 0,
            color: "#a9c8ff",
            filter: "blur(13px)",
            opacity: 0.92 * pulso,
          }}
        >
          {texto}
        </div>
        {/* Texto nítido */}
        <div
          style={{
            ...base,
            position: "relative",
            color: "#f4f8ff",
            opacity: pulso * parpadeo,
            textShadow:
              "0 0 10px rgba(210,230,255,0.95), 0 0 26px rgba(130,180,255,0.9), 0 0 58px rgba(70,120,255,0.75)",
          }}
        >
          {texto}
        </div>
      </div>
    </div>
  );
};
