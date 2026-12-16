import React from "react";
import { staticFile } from "remotion";

/** Viñeta y oscurecimiento suave de bordes (capa 2D sobre el canvas 3D). */
export const Vineta: React.FC = () => {
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 78% 70% at 50% 46%, rgba(0,0,0,0) 52%, rgba(2,4,18,0.42) 86%, rgba(1,2,10,0.68) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(1,3,14,0.34) 0%, rgba(0,0,0,0) 12%, rgba(0,0,0,0) 86%, rgba(1,2,10,0.5) 100%)",
        }}
      />
    </>
  );
};

/** Grano de película animado (usa public/textures/grain.png). */
export const Grano: React.FC<{ frame: number; opacidad?: number }> = ({ frame, opacidad = 0.09 }) => {
  const x = (frame * 37) % 540;
  const y = (frame * 53) % 540;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        backgroundImage: `url(${staticFile("textures/grain.png")})`,
        backgroundSize: "540px 540px",
        backgroundPosition: `${x}px ${y}px`,
        opacity: opacidad,
        mixBlendMode: "overlay",
      }}
    />
  );
};

/** Destello muy leve al entrar un plano (transición de corte). */
export const CorteFlash: React.FC<{ frame: number; dur: number }> = ({ frame, dur }) => {
  const k = Math.max(0, 1 - frame / 5);
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: "#dfe9ff",
        opacity: 0.1 * k,
        zIndex: 50,
      }}
    />
  );
};
