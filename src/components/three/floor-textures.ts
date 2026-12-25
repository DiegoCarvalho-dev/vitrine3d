import {
  CanvasTexture,
  RepeatWrapping,
  SRGBColorSpace,
  type Texture,
} from "three";

import type { RoomType } from "@/lib/validacoes/comodo";

// Light floor textures drawn in code (issue #113, T7): no image to download.
// They are near white, so the room's color (vertex color) tints them. The
// floor's UVs are the plan's meters; one picture covers 2 × 2 m.

export type Finish = "wood" | "tile" | "terracotta";

export const FINISH: Record<RoomType, Finish> = {
  sala: "wood",
  quarto: "wood",
  suite: "wood",
  outro: "wood",
  cozinha: "tile",
  banheiro: "tile",
  lavanderia: "tile",
  varanda: "terracotta",
};

const SIZE = 256;
const METERS = 2;

/** Gray level 0..255 as a CSS color. */
const gray = (level: number) => `rgb(${level},${level},${level})`;

/** Planks of 25 cm, each a slightly different shade, with end joints. */
function drawWood(ctx: CanvasRenderingContext2D) {
  const plank = SIZE / 8;
  for (let row = 0; row < 8; row++) {
    // Fixed, not random: the floor looks the same on every visit.
    const joint = ((row * 97) % SIZE) + 10;
    const shade = (i: number) => 228 + (((row + i) * 53) % 28);
    ctx.fillStyle = gray(shade(0));
    ctx.fillRect(0, row * plank, joint, plank);
    ctx.fillStyle = gray(shade(3));
    ctx.fillRect(joint, row * plank, SIZE - joint, plank);
    ctx.fillStyle = gray(190);
    ctx.fillRect(0, row * plank, SIZE, 1);
    ctx.fillRect(joint, row * plank, 1.5, plank);
  }
}

/** Square tiles with light grout. */
function drawTiles(ctx: CanvasRenderingContext2D, side: number) {
  const tile = SIZE / side;
  ctx.fillStyle = gray(205);
  ctx.fillRect(0, 0, SIZE, SIZE);
  for (let row = 0; row < side; row++)
    for (let col = 0; col < side; col++) {
      ctx.fillStyle = gray(240 + ((row * 7 + col * 11) % 16));
      ctx.fillRect(col * tile + 1, row * tile + 1, tile - 2, tile - 2);
    }
}

export function floorTexture(finish: Finish): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    if (finish === "wood") drawWood(ctx);
    else drawTiles(ctx, finish === "tile" ? 4 : 8);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(1 / METERS, 1 / METERS);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4; // the floor is seen at a low angle
  return texture;
}
