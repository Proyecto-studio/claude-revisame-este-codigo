import React from "react";
import { useVideoConfig } from "remotion";
import type { Shot } from "../timeline";
import { FUENTE_CUERPO, FUENTE_TITULO, TONOS, interp } from "../theme";

/* ------------------------------------------------------------------ */
/*  Iconos                                                             */
/* ------------------------------------------------------------------ */

/** Estrella de 4 puntas (sustituye al emoji ✨ para que se vea igual en CI). */
export const Sparkle: React.FC<{ size?: number; color?: string; style?: React.CSSProperties }> = ({
  size = 34,
  color = "currentColor",
  style,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="-50 -50 100 100"
    style={{ display: "inline-block", verticalAlign: "middle", ...style }}
  >
    <path
      d="M0 -46 C5 -18 18 -5 46 0 C18 5 5 18 0 46 C-5 18 -18 5 -46 0 C-18 -5 -5 -18 0 -46 Z"
      fill={color}
    />
    <path
      d="M31 -40 C32 -29 36 -25 46 -23 C36 -21 32 -17 31 -6 C29 -17 26 -21 16 -23 C26 -25 29 -29 31 -40 Z"
      fill={color}
      opacity={0.92}
    />
  </svg>
);

/** Icono naranja de 8 rayos (estilo Claude) para la píldora superior. */
const IconoClaude: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5].map((a) => (
      <rect key={a} x={-46} y={-5.5} width={92} height={11} rx={5.5} fill="#e97a4c" transform={`rotate(${a})`} />
    ))}
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Editor de código con barras de colores                             */
/* ------------------------------------------------------------------ */
const PALETA = ["#8fb5f7", "#b7d98c", "#f7a26e", "#f4e39b", "#c9a6f2", "#8fd3d8", "#f27b74"];

const LINEAS: [number, number][][] = [
  [[96, 0], [112, 1], [72, 2], [122, 3]],
  [[80, 2], [118, 0], [74, 3]],
  [[70, 4], [128, 5], [78, 1], [106, 2]],
  [[116, 0], [82, 3], [98, 1]],
  [[96, 5], [72, 2], [120, 0]],
  [[82, 1], [114, 4], [58, 2]],
  [[104, 3], [90, 0], [80, 6]],
  [[72, 2], [118, 5], [92, 1], [66, 4]],
  [[100, 0], [78, 1], [108, 3]],
  [[122, 2], [72, 0], [96, 4]],
  [[86, 1], [106, 5], [70, 3]],
  [[112, 4], [78, 0], [88, 2]],
  [[72, 3], [116, 1], [82, 0], [60, 6]],
];

const Editor: React.FC = () => {
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#171923 0%,#101119 55%,#0b0c12 100%)" }}>
      {/* ventana blanca asomando por la izquierda (como en el original) */}
      <div
        style={{
          position: "absolute",
          left: -84,
          top: 268,
          width: 160,
          height: 540,
          background: "linear-gradient(180deg,#f4f5f7,#dfe2e9)",
          borderRadius: 16,
          boxShadow: "0 14px 40px rgba(0,0,0,0.45)",
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 70,
              top: 70 + i * 64,
              width: 80,
              height: 14,
              borderRadius: 7,
              background: "rgba(120,130,155,0.35)",
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 14,
          top: 214,
          fontFamily: FUENTE_CUERPO,
          fontWeight: 900,
          fontSize: 40,
          color: "#cfd5e6",
          letterSpacing: 0.5,
        }}
      >
        ar
      </div>

      {/* píldora Claude */}
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 34,
          width: 256,
          height: 66,
          borderRadius: 16,
          background: "linear-gradient(180deg,#2c2d36,#1f2027)",
          display: "flex",
          alignItems: "center",
          gap: 14,
          paddingLeft: 18,
          boxSizing: "border-box",
          boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
        }}
      >
        <IconoClaude size={34} />
        <span style={{ fontFamily: FUENTE_CUERPO, fontWeight: 800, fontSize: 33, color: "#f1f3f9" }}>
          Claude
        </span>
      </div>

      {/* barra de dirección */}
      <div
        style={{
          position: "absolute",
          left: 30,
          top: 116,
          width: 1004,
          height: 56,
          borderRadius: 18,
          background: "#191a21",
          display: "flex",
          alignItems: "center",
          paddingLeft: 64,
          boxSizing: "border-box",
          fontFamily: FUENTE_CUERPO,
          fontWeight: 700,
          fontSize: 27,
          color: "#9aa1ae",
        }}
      >
        claude.ai/new
      </div>

      {/* panel del editor */}
      <div
        style={{
          position: "absolute",
          left: 128,
          top: 302,
          width: 810,
          height: 700,
          borderRadius: 14,
          overflow: "hidden",
          background: "linear-gradient(180deg,#2c3150 0%,#20243c 9%,#15182a 22%,#101222 100%)",
          border: "1px solid rgba(120,140,220,0.16)",
          boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            padding: "17px 26px 16px",
            background: "#2c3253",
            borderBottomRightRadius: 10,
            fontFamily: FUENTE_CUERPO,
            fontWeight: 800,
            fontSize: 27,
            color: "#eef0f8",
            letterSpacing: 0.3,
          }}
        >
          codigo_practicante.js
        </div>
        <div style={{ position: "absolute", left: 0, top: 70, right: 0, bottom: 0, filter: "blur(0.35px)" }}>
          {LINEAS.map((barras, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", height: 44 }}>
              <div
                style={{
                  width: 50,
                  textAlign: "right",
                  paddingRight: 14,
                  boxSizing: "border-box",
                  fontFamily: FUENTE_CUERPO,
                  fontWeight: 700,
                  fontSize: 21,
                  color: "#5a6382",
                }}
              >
                {i + 1}
              </div>
              <div style={{ display: "flex", gap: 10, paddingLeft: 20 }}>
                {barras.map(([w, c], j) => (
                  <div
                    key={j}
                    style={{
                      width: w,
                      height: 18,
                      borderRadius: 9,
                      background: PALETA[c],
                      boxShadow: `0 0 12px ${PALETA[c]}44`,
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* reflejo/brillo del cristal */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(118deg, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.0) 26%), radial-gradient(ellipse 80% 60% at 50% 108%, rgba(0,0,0,0.35), rgba(0,0,0,0) 60%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Sello de nota (1/10 HORRIBLE, 10/10 UNA JOYA...)                   */
/* ------------------------------------------------------------------ */
const Sello: React.FC<{ shot: Shot; frame: number }> = ({ shot, frame }) => {
  const { fps } = useVideoConfig();
  const badge = shot.badge;
  if (!badge) return null;
  const tono = TONOS[badge.tono] ?? TONOS.rojo;
  const popF = Math.round((shot.pop ?? 0.2) * fps);
  if (frame < popF) return null;

  const f = frame - popF;
  const escala = interp(f, [0, 3, 8, 13], [2.5, 0.9, 1.07, 1.0]);
  const escalaFinal = escala * (1 + 0.012 * Math.sin(f * 0.1));
  const rot = -7 + interp(f, [0, 12], [-17, -7]);
  const op = interp(f, [0, 2], [0, 1]);
  const flash = Math.max(0, 1 - f / 7);
  const label = badge.label.replace("✨", "").trim();
  const conBrillo = badge.label.includes("✨");

  // Trazos rojos tipo rotulador (se dibujan tras el sello)
  const tinta = Math.min(1, Math.max(0, (f - 2) / 10));

  return (
    <>
      {/* destello del impacto */}
      {flash > 0 && (
        <div
          style={{
            position: "absolute",
            left: 500 - 420,
            top: 640 - 420,
            width: 840,
            height: 840,
            borderRadius: "50%",
            background: `radial-gradient(circle, rgba(255,255,255,${0.55 * flash}) 0%, ${tono.brillo} 30%, rgba(0,0,0,0) 68%)`,
            opacity: flash,
            pointerEvents: "none",
          }}
        />
      )}

      {/* garabatos de rotulador rojo */}
      <svg
        viewBox="0 0 1064 1000"
        width={1064}
        height={1000}
        style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", overflow: "visible" }}
      >
        <g fill="none" stroke={badge.tono === "verde" || badge.tono === "oro" ? "#e0192a" : "#ff2b2b"} strokeWidth={9} strokeLinecap="round">
          <path d="M 176 500 C 300 480, 520 492, 712 474" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tinta} />
          <path d="M 186 534 C 330 520, 505 536, 676 512" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, Math.min(1, (f - 6) / 10))} />
          <path d="M 150 792 C 300 772, 480 794, 648 778" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, Math.min(1, (f - 10) / 10))} />
        </g>
      </svg>

      {/* tarjeta del sello */}
      <div
        style={{
          position: "absolute",
          left: 498,
          top: 636,
          transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${escalaFinal})`,
          opacity: op,
          width: 610,
          padding: "26px 0 32px",
          boxSizing: "border-box",
          borderRadius: 36,
          border: `15px solid ${tono.acento}`,
          background: tono.fondo,
          boxShadow: "0 28px 60px rgba(0,0,0,0.58), inset 0 0 0 3px rgba(255,255,255,0.55)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: FUENTE_TITULO,
            fontWeight: 700,
            fontSize: 166,
            lineHeight: 0.9,
            color: tono.acento,
            letterSpacing: -3,
          }}
        >
          {badge.nota}
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: FUENTE_TITULO,
            fontWeight: 700,
            fontSize: 56,
            lineHeight: 1,
            color: tono.acento,
            letterSpacing: 1.5,
            textTransform: "uppercase",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          {label}
          {conBrillo && <Sparkle size={44} color={tono.acento} />}
        </div>
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/*  Tarjeta final «Tu app»                                             */
/* ------------------------------------------------------------------ */
const TarjetaFinal: React.FC<{ shot: Shot; frame: number }> = ({ shot, frame }) => {
  const { fps } = useVideoConfig();
  const popF = Math.round((shot.pop ?? 0.3) * fps);
  if (frame < popF) return null;
  const f = frame - popF;
  const escala = interp(f, [0, 5, 11, 16], [0.7, 1.035, 0.99, 1.0]);
  const op = interp(f, [0, 5], [0, 1]);
  const y = interp(f, [0, 10], [34, 0]);
  const brilloIzq = interp(f, [4, 10, 22], [0, 1, 0.35]);
  const latido = 1 + 0.02 * Math.sin(Math.max(0, f - 14) * 0.16);
  const pulso = interp(f, [6, 12, 18], [1, 1.05, 1]);

  // chispas decorativas
  const chispas = [
    { x: -40, y: -20, s: 40, t: 8, c: "#f2c230" },
    { x: 420, y: 40, s: 30, t: 12, c: "#f2c230" },
    { x: 380, y: 470, s: 36, t: 16, c: "#f2c230" },
    { x: -60, y: 420, s: 26, t: 20, c: "#ffe08a" },
  ];

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* capa que oscurece la pantalla de fondo */}
      <div style={{ position: "absolute", inset: 0, background: "rgba(6,8,19,0.7)" }} />

      <div
        style={{
          position: "absolute",
          left: 532,
          top: 656,
          transform: `translate(-50%, -50%) translateY(${y}px) scale(${escala})`,
          opacity: op,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 800,
            boxSizing: "border-box",
            padding: "36px 30px 40px",
            borderRadius: 32,
            background: "#f4f4f5",
            boxShadow: "0 34px 90px rgba(0,0,0,0.62)",
          }}
        >
          <div
            style={{
              textAlign: "center",
              fontFamily: FUENTE_CUERPO,
              fontWeight: 900,
              fontSize: 58,
              color: "#0f1014",
              letterSpacing: 0.4,
              marginBottom: 26,
            }}
          >
            Tu app
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            {/* Mitad de Claude */}
            <div
              style={{
                flex: 1,
                boxSizing: "border-box",
                border: "7px solid #e5b30f",
                background: "#faf5e2",
                borderRadius: 24,
                padding: "32px 8px 30px",
                minHeight: 500,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                transform: `scale(${pulso})`,
                boxShadow: `0 0 0 ${5 * brilloIzq}px rgba(229,179,15,${0.28 * brilloIzq}), 0 0 ${46 * brilloIzq}px rgba(245,196,36,${0.55 * brilloIzq})`,
              }}
            >
              <div
                style={{
                  fontFamily: FUENTE_CUERPO,
                  fontWeight: 800,
                  fontSize: 40,
                  lineHeight: 1.08,
                  color: "#a67a10",
                }}
              >
                La mitad
                <br />
                de Claude
              </div>
              <div
                style={{
                  marginTop: 26,
                  fontFamily: FUENTE_CUERPO,
                  fontWeight: 900,
                  fontSize: 122,
                  lineHeight: 0.95,
                  color: "#dc9c08",
                  letterSpacing: -2,
                  transform: `scale(${latido})`,
                }}
              >
                10/10
              </div>
              <div
                style={{
                  marginTop: 22,
                  fontFamily: FUENTE_CUERPO,
                  fontWeight: 900,
                  fontSize: 43,
                  lineHeight: 1.04,
                  color: "#dc9c08",
                  letterSpacing: 0.5,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <span>
                  OBRA
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  MAESTRA
                  <Sparkle size={36} color="#e5a80e" />
                </span>
              </div>
            </div>

            {/* Tu mitad */}
            <div
              style={{
                flex: 1,
                boxSizing: "border-box",
                border: "7px solid #c9cdd8",
                background: "#eceef2",
                borderRadius: 24,
                padding: "32px 8px 30px",
                minHeight: 500,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: FUENTE_CUERPO,
                  fontWeight: 800,
                  fontSize: 40,
                  lineHeight: 1.08,
                  color: "#767c8a",
                }}
              >
                Tu mitad
              </div>
              <div
                style={{
                  marginTop: 26,
                  fontFamily: FUENTE_CUERPO,
                  fontWeight: 900,
                  fontSize: 122,
                  lineHeight: 0.95,
                  color: "#e02424",
                  letterSpacing: -2,
                }}
              >
                1/10
              </div>
              <div style={{ marginTop: 44, display: "flex", gap: 16 }}>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      background: "#767c8a",
                      opacity: 0.5 + 0.5 * (0.5 + 0.5 * Math.sin(f * 0.22 - i * 0.8)),
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* chispas alrededor de la tarjeta */}
        {chispas.map((c, i) => {
          const fc = f - c.t;
          if (fc < 0) return null;
          const o = interp(fc, [0, 4, 20, 34], [0, 1, 1, 0]);
          const sc = interp(fc, [0, 6, 14], [0.2, 1.25, 1.0]);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: c.x + 30,
                top: c.y + 30,
                transform: `scale(${sc}) rotate(${fc * 3}deg)`,
                opacity: o * 0.95,
              }}
            >
              <Sparkle size={c.s} color={c.c} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Escena completa del portátil                                       */
/* ------------------------------------------------------------------ */
export const Portatil: React.FC<{ shot: Shot; frameInShot: number }> = ({ shot, frameInShot }) => {
  const esFinal = shot.tipo === "final";
  const p = Math.min(1, frameInShot / Math.max(1, shot.durFrame - 1));
  const filas = 4;
  const teclas = 14;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background:
          "linear-gradient(180deg,#02071c 0%,#061233 24%,#0a1a48 42%,#070d24 52%,#0a0a16 66%,#151222 100%)",
      }}
    >
      {/* estrellas y bokeh del cielo */}
      {[
        [940, 120, 5, 0.5],
        [1010, 260, 7, 0.4],
        [120, 80, 4, 0.55],
        [310, 170, 4, 0.35],
        [720, 70, 4, 0.5],
        [520, 220, 3, 0.4],
        [860, 300, 26, 0.16],
        [130, 300, 34, 0.12],
      ].map(([x, y, s, o], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: x - s / 2,
            top: y - s / 2,
            width: s,
            height: s,
            borderRadius: "50%",
            background: i >= 6 ? "rgba(255,226,180,0.9)" : "#eaf1ff",
            opacity: o,
            filter: i >= 6 ? "blur(10px)" : "none",
          }}
        />
      ))}

      {/* superficie del escritorio */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 1380,
          width: 1080,
          height: 540,
          background: "linear-gradient(180deg,#131226 0%,#1e1a33 28%,#2b2239 62%,#171326 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 1380,
          width: 1080,
          height: 70,
          background: "linear-gradient(180deg, rgba(0,0,0,0.55), rgba(0,0,0,0))",
          filter: "blur(4px)",
        }}
      />

      {/* CONJUNTO PORTÁTIL CON PERSPECTIVA */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: 2500,
          perspectiveOrigin: "50% 42%",
        }}
      >
        {/* pantalla + bisel */}
        <div
          style={{
            position: "absolute",
            left: -22,
            top: 350,
            width: 1124,
            transform: `rotateY(${9.5 - p * 1.6}deg) rotateX(2.2deg) rotateZ(-0.7deg) translateY(${-p * 12}px)`,
            transformStyle: "preserve-3d",
          }}
        >
          <div
            style={{
              background: "#05060b",
              borderRadius: 28,
              padding: "26px 26px 14px",
              boxSizing: "border-box",
              boxShadow: "0 44px 100px rgba(0,0,0,0.7), inset 0 1px 0 rgba(120,140,200,0.18)",
            }}
          >
            <div
              style={{
                position: "relative",
                width: 1072,
                height: 1000,
                borderRadius: 12,
                overflow: "hidden",
                background: "#0e0f15",
                boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.8)",
              }}
            >
              <Editor />
              {shot.tipo === "rating" && <Sello shot={shot} frame={frameInShot} />}
              {esFinal && <TarjetaFinal shot={shot} frame={frameInShot} />}
            </div>
            {/* barbilla del portátil */}
            <div
              style={{
                height: 34,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
              }}
            >
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#1b1e2e" }} />
              <div style={{ width: 120, height: 8, borderRadius: 4, background: "#10121e" }} />
            </div>
          </div>
        </div>

        {/* bisagra */}
        <div
          style={{
            position: "absolute",
            left: 36,
            top: 1408,
            width: 1008,
            height: 26,
            borderRadius: 10,
            background: "linear-gradient(180deg,#090a11 0%,#20243c 55%,#0b0c16 100%)",
            boxShadow: "0 8px 18px rgba(0,0,0,0.6)",
          }}
        />

        {/* base con teclado (foreshortened) */}
        <div
          style={{
            position: "absolute",
            left: -50,
            top: 1424,
            width: 1180,
            height: 560,
            perspective: 1500,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transformOrigin: "50% 0%",
              transform: "rotateX(64deg)",
              background: "linear-gradient(180deg,#1d2039 0%,#161830 40%,#0c0e1d 100%)",
              borderRadius: 24,
              borderTop: "4px solid #3a3f63",
              boxShadow: "0 40px 70px rgba(0,0,0,0.65)",
              padding: "38px 80px 0",
              boxSizing: "border-box",
            }}
          >
            {Array.from({ length: filas }).map((_, r) => (
              <div key={r} style={{ display: "flex", gap: 10, marginBottom: 12 }}>
                {Array.from({ length: teclas }).map((__, c) => (
                  <div
                    key={c}
                    style={{
                      flex: 1,
                      height: 46,
                      borderRadius: 9,
                      background: "linear-gradient(180deg,#2a2e4f 0%,#1f2340 100%)",
                      boxShadow:
                        "inset 0 -4px 0 rgba(0,0,0,0.4), inset 0 2px 0 rgba(255,255,255,0.08)",
                    }}
                  />
                ))}
              </div>
            ))}
            {/* barra espaciadora + touchpad */}
            <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>
              <div
                style={{
                  width: 520,
                  height: 46,
                  borderRadius: 9,
                  background: "linear-gradient(180deg,#2a2e4f 0%,#1f2340 100%)",
                  boxShadow: "inset 0 -4px 0 rgba(0,0,0,0.4), inset 0 2px 0 rgba(255,255,255,0.08)",
                }}
              />
            </div>
            <div
              style={{
                margin: "36px auto 0",
                width: 420,
                height: 170,
                borderRadius: 16,
                background: "rgba(255,255,255,0.045)",
                border: "2px solid rgba(255,255,255,0.05)",
              }}
            />
          </div>
        </div>
      </div>

      {/* teléfono en el escritorio */}
      <div
        style={{
          position: "absolute",
          left: 512,
          top: 1752,
          width: 196,
          height: 150,
          transform: "perspective(700px) rotateX(56deg) rotateZ(-7deg)",
          background: "linear-gradient(180deg,#0e1019 0%,#05060c 100%)",
          borderRadius: 20,
          border: "2px solid #1c2033",
          boxShadow: "0 14px 30px rgba(0,0,0,0.65)",
        }}
      >
        <div
          style={{
            padding: "12px 22px 0 0",
            textAlign: "right",
            fontFamily: FUENTE_CUERPO,
            fontWeight: 700,
            fontSize: 26,
            color: "#5d6376",
          }}
        >
          3:00
        </div>
      </div>

      {/* luz ambiental cálida del escritorio */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(ellipse 70% 30% at 50% 86%, rgba(150,90,170,0.18) 0%, rgba(0,0,0,0) 70%)",
        }}
      />
    </div>
  );
};
