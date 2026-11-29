import { CanvasTexture, RepeatWrapping } from "three";

/**
 * Gera uma textura procedural leve de metal escovado (256×256) para `bumpMap` e
 * `roughnessMap`. Evita assets pesados externos e melhora a percepção tátil dos
 * 56 blocos metálicos mantendo 60 FPS no desktop e no mobile.
 */
export function createBrushedMetalTexture(): CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#888888";
  ctx.fillRect(0, 0, size, size);

  // Riscos horizontais sutis determinísticos (sem Math.random para consistência visual).
  let seed = 0x51a7;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let y = 0; y < size; y++) {
    const lum = Math.floor(116 + next() * 34);
    ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
    ctx.fillRect(0, y, size, 1);

    if (next() > 0.65) {
      const x = Math.floor(next() * size);
      const w = Math.floor(24 + next() * 110);
      const streak = Math.floor(148 + next() * 36);
      ctx.fillStyle = `rgba(${streak},${streak},${streak},0.45)`;
      ctx.fillRect(x, y, w, 1);
    }
  }

  // Sutis junções mecânicas de borda para reforçar o chanfro metálico.
  ctx.strokeStyle = "rgba(55,55,55,0.45)";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, size - 4, size - 4);

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}
