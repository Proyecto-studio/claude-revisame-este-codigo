// Escenario lógico: todo el diseño 2D se hace en coordenadas de 1080×1920 y
// luego se escala al tamaño real de la composición (ver Short.tsx).

export const STAGE_W = 1080;
export const STAGE_H = 1920;

export const FUENTE_CUERPO = "'Nunito', system-ui, sans-serif";
export const FUENTE_TITULO = "'Fredoka', 'Nunito', sans-serif";

// PRNG determinista (para estrellas, bokeh, etc. iguales en cada frame)
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// Hash determinista 0..1 a partir de un número
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t, 0, 1);

// Interpolación con clamp
export const interp = (f: number, input: number[], output: number[]) => {
  if (f <= input[0]) return output[0];
  const last = input.length - 1;
  if (f >= input[last]) return output[last];
  for (let i = 0; i < last; i++) {
    if (f >= input[i] && f <= input[i + 1]) {
      const t = (f - input[i]) / (input[i + 1] - input[i] || 1);
      return output[i] + (output[i + 1] - output[i]) * t;
    }
  }
  return output[last];
};

export const TONOS = {
  rojo: { acento: "#e0192a", fondo: "#f8f6f2", brillo: "rgba(224,25,42,0.45)" },
  verde: { acento: "#2f9e5b", fondo: "#f1f9f2", brillo: "rgba(47,158,91,0.45)" },
  oro: { acento: "#d9a312", fondo: "#fbf7ea", brillo: "rgba(217,163,18,0.45)" },
} as const;

export type Tono = keyof typeof TONOS;
