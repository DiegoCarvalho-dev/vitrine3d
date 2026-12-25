import { describe, expect, it } from "vitest";

import { blockingSegments, collides } from "./collision";
import { isInside, rectToPolygon } from "./geometry";
import {
  clearLine,
  findPath,
  reachableFrom,
  roomFacing,
  roomSpot,
  walkGrid,
} from "./path";

// Sala 0..4 × 0..3 e quarto 4..7 × 0..3, porta automática na parede x = 4.
const rooms = [
  {
    id: "sala",
    type: "sala" as const,
    points: rectToPolygon({ x: 0, y: 0, width: 4, depth: 3 }),
    height: 2.7,
  },
  {
    id: "quarto",
    type: "quarto" as const,
    points: rectToPolygon({ x: 4, y: 0, width: 3, depth: 3 }),
    height: 2.7,
  },
];
// Sem móveis: o teste é do caminho pelas paredes e portas.
const walls = blockingSegments(rooms, {
  portas: [{ de: [4, 1.1], ate: [4, 1.9] }],
  janelas: [],
  moveis: false,
} as Parameters<typeof blockingSegments>[1]);
const grid = walkGrid(walls, { x0: 0, y0: 0, x1: 7, y1: 3 });

const walkable = (from: [number, number], path: [number, number][]) => {
  let at = from;
  for (const p of path) {
    if (!clearLine(at, p, walls)) return false;
    at = p;
  }
  return true;
};

describe("tocar no chão para andar (#108)", () => {
  it("em linha reta quando não há parede no caminho", () => {
    expect(findPath(grid, walls, [1, 1], [3, 2])).toEqual([[3, 2]]);
  });

  it("de um cômodo ao outro, passando pela porta", () => {
    const from: [number, number] = [1, 0.6];
    const to: [number, number] = [6, 0.6];
    expect(clearLine(from, to, walls)).toBe(false); // a parede no meio
    const path = findPath(grid, walls, from, to);
    expect(path.at(-1)).toEqual(to);
    expect(walkable(from, path)).toBe(true);
    // Passa perto da porta (x = 4, y entre 1,1 e 1,9).
    expect(
      path.some((p) => Math.abs(p[0] - 4) < 0.5 && p[1] > 0.9 && p[1] < 2.1),
    ).toBe(true);
  });

  it("grade de planta enorme cabe no limite, sem pedaço inalcançável", () => {
    const big = walkGrid([], { x0: 0, y0: 0, x1: 120, y1: 120 });
    expect(big.cols * big.rows).toBeLessThanOrEqual(250_000);
    expect(big.free.every((f) => f === 1)).toBe(true);
  });

  it("toque fora do apartamento: vai até o ponto alcançável mais perto", () => {
    const path = findPath(grid, walls, [1, 1.5], [-3, 1.5]);
    const end = path.at(-1)!;
    expect(collides(end, walls)).toBe(false);
    expect(end[0]).toBeLessThan(0.8); // encostou do lado de dentro
  });
});

describe("ir até um cômodo pelo nome (#113)", () => {
  it("para no meio do cômodo, num lugar livre e alcançável", () => {
    const spot = roomSpot(grid, rooms[1].points)!;
    expect(isInside(rooms[1].points, spot)).toBe(true);
    expect(Math.hypot(spot[0] - 5.5, spot[1] - 1.5)).toBeLessThan(0.2);
    const path = findPath(grid, walls, [1, 0.6], spot);
    expect(path.at(-1)).toEqual(spot);
    expect(walkable([1, 0.6], path)).toBe(true);
  });

  it("desvia de um móvel no meio do cômodo, sem sair dele", () => {
    const bed = { x: 4.8, y: 0.8, width: 1.4, depth: 1.4 };
    const spot = roomSpot(grid, rooms[1].points, [bed])!;
    expect(isInside(rooms[1].points, spot)).toBe(true);
    const insideBed =
      spot[0] > bed.x &&
      spot[0] < bed.x + bed.width &&
      spot[1] > bed.y &&
      spot[1] < bed.y + bed.depth;
    expect(insideBed).toBe(false);
  });

  it("ao chegar, olha para o lado comprido do cômodo, não pela porta", () => {
    const narrow = rectToPolygon({ x: 0, y: 0, width: 2, depth: 6 });
    const facing = roomFacing([1, 1], narrow);
    expect(facing[1]).toBeGreaterThan(0.9); // o fundo, não as paredes ao lado
  });

  it("cômodo sem acesso não é destino: o visitante fica onde está", () => {
    // Um cômodo que não encosta nos outros nunca ganha porta.
    const apart = [
      rooms[0],
      {
        ...rooms[1],
        points: rectToPolygon({ x: 5, y: 0, width: 3, depth: 3 }),
      },
    ];
    const closed = blockingSegments(apart, {
      portas: [],
      janelas: [],
      moveis: false,
    } as Parameters<typeof blockingSegments>[1]);
    const closedGrid = walkGrid(closed, { x0: 0, y0: 0, x1: 8, y1: 3 });
    const reach = reachableFrom(closedGrid, [1, 1]);
    expect(roomSpot(reach, apart[1].points)).toBeNull();
    expect(roomSpot(reach, apart[0].points)).not.toBeNull();
    // Com a porta, o quarto é alcançável.
    expect(
      roomSpot(reachableFrom(grid, [1, 1]), rooms[1].points),
    ).not.toBeNull();
  });

  it("cômodo sem nenhum espaço livre: nada", () => {
    const all = { x: 4, y: 0, width: 3, depth: 3 };
    expect(roomSpot(grid, rooms[1].points, [all])).toBeNull();
  });
});
