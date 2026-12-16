import React, { useMemo } from "react";
import { rng } from "../theme";

/**
 * Fondo 2D (capa CSS) para los planos del humano: noche azul, estrellas,
 * bokeh cálido abajo y siluetas de edificios en los bordes.
 * Va DEBAJO del canvas 3D (que es transparente) para que la marca del cielo
 * quede detrás del pelo, como en el short original.
 */
export const FondoHumano: React.FC<{ frame: number }> = ({ frame }) => {
  const stars = useMemo(() => {
    const r = rng(41);
    return Array.from({ length: 80 }, () => ({
      x: r() * 1080,
      y: r() * 1180,
      s: 2 + r() * 4.2,
      o: 0.22 + r() * 0.62,
      tw: r() * 6.28,
      sp: 0.03 + r() * 0.05,
    }));
  }, []);

  const bokeh = useMemo(() => {
    const r = rng(97);
    return Array.from({ length: 16 }, (_, i) => ({
      x: r() * 1080,
      y: 980 + r() * 720,
      s: 28 + r() * 78,
      c: i % 3 === 0 ? "118,158,255" : i % 3 === 1 ? "255,228,190" : "255,196,140",
      o: 0.1 + r() * 0.3,
      b: 6 + r() * 14,
    }));
  }, []);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {/* Cielo nocturno */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, #02061a 0%, #051033 26%, #0a1d58 52%, #122c72 74%, #0c1c4c 100%)",
        }}
      />
      {/* Resplandor azul superior derecho */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 62% 42% at 74% 16%, rgba(48,96,214,0.5) 0%, rgba(20,50,140,0.22) 45%, rgba(0,0,0,0) 75%)",
        }}
      />
      {/* Estrellas */}
      {stars.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x,
            top: s.y,
            width: s.s,
            height: s.s,
            borderRadius: "50%",
            background: "#eaf1ff",
            opacity: s.o * (0.78 + 0.22 * Math.sin(frame * s.sp + s.tw)),
            boxShadow: "0 0 6px rgba(200,220,255,0.7)",
          }}
        />
      ))}
      {/* Bokeh inferior */}
      {bokeh.map((b, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: b.x - b.s / 2,
            top: b.y - b.s / 2,
            width: b.s,
            height: b.s,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(${b.c},${b.o}) 0%, rgba(${b.c},${b.o * 0.65}) 55%, rgba(${b.c},0) 72%)`,
            filter: `blur(${b.b}px)`,
          }}
        />
      ))}
      {/* Silueta de edificio a la derecha */}
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 1090,
          width: 330,
          height: 830,
          background: "linear-gradient(180deg, #081536 0%, #050b22 40%, #030714 100%)",
          clipPath: "polygon(0 6%, 100% 0, 100% 100%, 0 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 0,
          top: 1270,
          width: 330,
          height: 16,
          background: "rgba(70,110,220,0.22)",
          filter: "blur(8px)",
        }}
      />
      {/* Ventanas lejanas del edificio */}
      {[
        [940, 1180, 16, 22, 0.55],
        [985, 1150, 12, 16, 0.35],
        [1020, 1240, 14, 18, 0.45],
        [905, 1330, 12, 14, 0.3],
      ].map(([x, y, w, h, o], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x,
            top: y,
            width: w,
            height: h,
            background: "#ffd9a0",
            opacity: o,
            filter: "blur(1.2px)",
            borderRadius: 3,
          }}
        />
      ))}
      {/* Silueta izquierda inferior */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 1220,
          width: 140,
          height: 700,
          background: "linear-gradient(180deg, #071230 0%, #04091c 60%, #030612 100%)",
          clipPath: "polygon(0 0, 100% 8%, 100% 100%, 0 100%)",
        }}
      />
      {/* Atmósfera cálida rasante abajo */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 80% 30% at 40% 100%, rgba(255,150,90,0.16) 0%, rgba(0,0,0,0) 70%)",
        }}
      />
    </div>
  );
};
