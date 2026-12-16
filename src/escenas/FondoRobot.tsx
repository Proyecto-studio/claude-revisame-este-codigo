import React, { useMemo } from "react";
import { rng } from "../theme";

type Edificio = { x: number; w: number; top: number; h: number; lejos: boolean };

/**
 * Fondo 2D para los planos del robot: cielo nocturno, skyline con ventanas
 * encendidas y luces bokeh cálidas en el horizonte (aspecto de ciudad
 * desenfocada). Va debajo del canvas 3D transparente.
 */
export const FondoRobot: React.FC<{ frame: number }> = ({ frame }) => {
  const stars = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 64 }, () => ({
      x: r() * 1080,
      y: r() * 860,
      s: 2 + r() * 4,
      o: 0.2 + r() * 0.55,
      tw: r() * 6.28,
      sp: 0.03 + r() * 0.05,
    }));
  }, []);

  const edificios = useMemo<Edificio[]>(() => {
    const r = rng(23);
    const out: Edificio[] = [];
    // capa lejana
    let x = -40;
    while (x < 1080) {
      const w = 90 + r() * 130;
      const top = 930 + r() * 110;
      out.push({ x, w, top, h: 1260 - top, lejos: true });
      x += w * (0.72 + r() * 0.3);
    }
    // capa cercana
    x = -60;
    while (x < 1080) {
      const w = 130 + r() * 170;
      const top = 1040 + r() * 90;
      out.push({ x, w, top, h: 1260 - top, lejos: false });
      x += w * (0.82 + r() * 0.35);
    }
    return out;
  }, []);

  const ventanas = useMemo(() => {
    const r = rng(51);
    const out: { x: number; y: number; w: number; h: number; c: string; o: number; b: number }[] = [];
    for (const e of edificios) {
      const cols = Math.max(2, Math.floor(e.w / 26));
      const rows = Math.max(2, Math.floor(e.h / 30));
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          if (r() > (e.lejos ? 0.2 : 0.13)) continue;
          const c = r() > 0.28 ? "255,216,150" : "190,214,255";
          out.push({
            x: e.x + 11 + i * (e.w - 20) / cols,
            y: e.top + 14 + j * (e.h - 20) / rows,
            w: 7 + r() * 7,
            h: 8 + r() * 8,
            c,
            o: 0.35 + r() * 0.55,
            b: 0.6 + r() * 1.6,
          });
        }
      }
    }
    return out;
  }, [edificios]);

  const bokeh = useMemo(() => {
    const r = rng(88);
    return Array.from({ length: 46 }, (_, i) => {
      const grande = i < 16;
      return {
        x: 30 + r() * 1020,
        y: 960 + r() * 260,
        s: grande ? 26 + r() * 44 : 10 + r() * 18,
        c: i % 4 === 0 ? "190,214,255" : i % 4 === 1 ? "255,232,196" : "255,205,146",
        o: grande ? 0.3 + r() * 0.35 : 0.45 + r() * 0.45,
        b: grande ? 8 + r() * 10 : 1.5 + r() * 3,
      };
    });
  }, []);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {/* Cielo */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, #02061a 0%, #051033 24%, #0a1e5c 46%, #142f80 58%, #1a3a8e 64%, #0b1540 68%, #060a1c 100%)",
        }}
      />
      {/* Resplandor de ciudad en el horizonte */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 75% 26% at 52% 62%, rgba(70,110,230,0.42) 0%, rgba(30,60,170,0.2) 45%, rgba(0,0,0,0) 75%)",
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
      {/* Edificios */}
      {edificios.map((e, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: e.x,
            top: e.top,
            width: e.w,
            height: e.h,
            background: e.lejos
              ? "linear-gradient(180deg, #101d52 0%, #0a143c 100%)"
              : "linear-gradient(180deg, #070e2c 0%, #04081c 100%)",
          }}
        />
      ))}
      {/* Ventanas */}
      {ventanas.map((v, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: v.x,
            top: v.y,
            width: v.w,
            height: v.h,
            borderRadius: 2,
            background: `rgba(${v.c},${v.o})`,
            filter: `blur(${v.b}px)`,
          }}
        />
      ))}
      {/* Bokeh */}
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
            background: `radial-gradient(circle, rgba(${b.c},${b.o}) 0%, rgba(${b.c},${b.o * 0.6}) 55%, rgba(${b.c},0) 72%)`,
            filter: `blur(${b.b}px)`,
          }}
        />
      ))}
      {/* Suelo / calle */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 1245,
          width: 1080,
          height: 675,
          background: "linear-gradient(180deg, #14112a 0%, #100d22 30%, #0a0818 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 1245,
          width: 1080,
          height: 40,
          background: "linear-gradient(180deg, rgba(40,60,140,0.35), rgba(0,0,0,0))",
          filter: "blur(6px)",
        }}
      />
      {/* Charco de luz cálida en el suelo */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 55% 24% at 50% 90%, rgba(255,130,100,0.20) 0%, rgba(0,0,0,0) 70%)",
        }}
      />
    </div>
  );
};
