import raw from "./timeline.json";
import type { Tono } from "./theme";

export type Badge = { nota: string; label: string; tono: Tono };

export type Shot = {
  id: string;
  tipo: "humano" | "robot" | "rating" | "final";
  startFrame: number;
  durFrame: number;
  start: number;
  dur: number;
  sub?: string;
  linea?: string;
  voz?: { start: number; dur: number };
  zoom?: "close";
  badge?: Badge;
  pop?: number;
};

export type Beat = {
  id: string;
  shot: string;
  who: "humano" | "robot" | "sfx";
  text: string;
  start: number;
  dur: number;
};

export type Timeline = {
  fps: number;
  width: number;
  height: number;
  marca: string;
  total: number;
  totalFrames: number;
  shots: Shot[];
  beats: Beat[];
};

export const timeline = raw as unknown as Timeline;

export const shotDeFrame = (frame: number): Shot => {
  const s = timeline.shots.find(
    (x) => frame >= x.startFrame && frame < x.startFrame + x.durFrame,
  );
  return s ?? timeline.shots[timeline.shots.length - 1];
};

// Frase (voz) activa en un instante dado, si existe
export const beatActivo = (time: number): Beat | undefined =>
  timeline.beats.find(
    (b) => time >= b.start - 0.14 && time <= b.start + b.dur + 0.42,
  );

// Ventana de habla (en segundos) de una frase concreta
export const ventanaVoz = (beatId: string | undefined) => {
  const b = timeline.beats.find((x) => x.id === beatId);
  if (!b) return null;
  return { start: b.start, end: b.start + b.dur };
};
