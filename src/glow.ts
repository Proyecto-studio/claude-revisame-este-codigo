import * as THREE from "three";

/**
 * Textura radial (para sprites aditivos que simulan bloom alrededor de
 * luces emisivas: ojos del robot, bombilla de la antena...).
 */
export const makeGlowTexture = (
  inner = "rgba(255,255,255,1)",
  mid = "rgba(255,236,205,0.42)",
): THREE.CanvasTexture => {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d") as CanvasRenderingContext2D;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner);
  g.addColorStop(0.22, mid);
  g.addColorStop(0.55, "rgba(255,220,170,0.10)");
  g.addColorStop(1, "rgba(255,220,170,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
};

/** Desplaza los vértices de una geometría de forma determinista (aspecto tallado a mano). */
export const abollar = (geo: THREE.BufferGeometry, amp: number, freq = 2.7) => {
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const k =
      1 +
      amp *
        (Math.sin(x * freq + 1.3) * Math.cos(y * freq * 0.9 + 0.4) +
          0.6 * Math.sin(z * freq * 1.3 + y * 2.1));
    pos.setXYZ(i, x * k, y * k, z * k);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
};
