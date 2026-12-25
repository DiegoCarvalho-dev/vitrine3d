"use client";

import { useEffect, useMemo } from "react";
import {
  BackSide,
  BoxGeometry,
  type BufferGeometry,
  Color,
  Float32BufferAttribute,
  Shape,
  ShapeGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import type { RoomType } from "@/lib/validacoes/comodo";
import type { FloorPlan, Point } from "@/lib/validacoes/planta";
import { unitOpenings } from "@/lib/planta/doors";
import { planFurniture } from "@/lib/planta/furniture";

import { type Finish, FINISH, floorTexture } from "./floor-textures";
import { Furniture } from "./furniture";
import {
  buildWalls,
  WALL_THICKNESS,
  wallLength,
  wallPieces,
} from "@/lib/planta/walls";

// The apartment in 3D (issue #48): a floor per room (color by room type) and
// walls along the room edges, shared walls only once. Everything merged into
// 2–3 meshes, built once per set of rooms. Plan (x, y) → 3D (x, 0, -y): the
// plan's "up" points away from the camera, like looking at the 2D preview.

export type ModelRoom = {
  id: string;
  type: RoomType;
  points: readonly Point[];
  height: number;
};

const FLOOR_COLOR: Record<RoomType, string> = {
  sala: "#d6ae7e", // wood
  quarto: "#cfa87c",
  suite: "#cfa87c",
  outro: "#d6ae7e",
  cozinha: "#e3ddd2", // tile
  banheiro: "#d3e0e4",
  lavanderia: "#e3ddd2",
  varanda: "#c58e6d", // terracotta
};
const WALL_COLOR = "#f6f0e6";
const BASEBOARD_COLOR = "#cdb99c";
const BASEBOARD_HEIGHT = 0.08;

function paint(geometry: BufferGeometry, hex: string) {
  const color = new Color(hex);
  const count = geometry.getAttribute("position").count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) color.toArray(colors, i * 3);
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return geometry;
}

function roomShape(points: readonly Point[]) {
  const shape = new Shape();
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
  return shape;
}

/** Floor of one room, lying flat at `elevation` (plan y → -z). */
function flatShape(points: readonly Point[], elevation: number) {
  const geometry = new ShapeGeometry(roomShape(points));
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, elevation, 0);
  return geometry;
}

/** Builds the merged geometries (pure: easy to reuse in other views). */
export function buildUnitGeometry(
  rooms: readonly ModelRoom[],
  { ceiling = false, plan }: { ceiling?: boolean; plan?: ModelPlan } = {},
) {
  // One mesh per floor finish (each has its own texture).
  const floorParts: Record<Finish, BufferGeometry[]> = {
    wood: [],
    tile: [],
    terracotta: [],
  };
  for (const room of rooms)
    floorParts[FINISH[room.type]].push(
      paint(flatShape(room.points, 0), FLOOR_COLOR[room.type]),
    );
  // Built only when asked for (it's hidden in most views).
  const ceilings = ceiling
    ? rooms.map((room) => flatShape(room.points, room.height))
    : [];
  // Doors (saved or automatic, #49) and windows are holes in the walls.
  const openings = unitOpenings(rooms, plan);
  const half = WALL_THICKNESS / 2;
  const walls = wallPieces(buildWalls(rooms), openings).flatMap((piece) => {
    const [ax, ay] = piece.a;
    const [bx, by] = piece.b;
    const length = wallLength(piece);
    // Corner ends grow half a thickness so the corners close; ends next to
    // a door or window don't (the opening keeps its width).
    const growA = piece.extendA ? half : 0;
    const growB = piece.extendB ? half : 0;
    const shift = (growB - growA) / 2 / length;
    const box = new BoxGeometry(
      length + growA + growB,
      piece.top - piece.bottom,
      WALL_THICKNESS,
    );
    box.rotateY(Math.atan2(by - ay, bx - ax));
    box.translate(
      (ax + bx) / 2 + (bx - ax) * shift,
      (piece.bottom + piece.top) / 2,
      -((ay + by) / 2 + (by - ay) * shift),
    );
    const parts = [paint(box, WALL_COLOR)];
    // A baseboard along the pieces that reach the floor: gives depth.
    if (piece.bottom === 0) {
      const base = new BoxGeometry(
        // A hair longer than the wall, so the end faces don't flicker.
        length + growA + growB + 0.004,
        BASEBOARD_HEIGHT,
        WALL_THICKNESS + 0.02,
      );
      base.rotateY(Math.atan2(by - ay, bx - ax));
      base.translate(
        (ax + bx) / 2 + (bx - ax) * shift,
        BASEBOARD_HEIGHT / 2,
        -((ay + by) / 2 + (by - ay) * shift),
      );
      parts.push(paint(base, BASEBOARD_COLOR));
    }
    return parts;
  });
  const merge = (parts: BufferGeometry[]) => {
    if (!parts.length) return null;
    const flat = parts.map((g) => (g.index ? g.toNonIndexed() : g));
    const merged = mergeGeometries(flat);
    for (const part of parts) part.dispose();
    return merged;
  };
  return {
    floors: (Object.keys(floorParts) as Finish[]).flatMap((finish) => {
      const geometry = merge(floorParts[finish]);
      return geometry ? [{ finish, geometry }] : [];
    }),
    walls: merge(walls),
    ceiling: merge(ceilings),
  };
}

export type ModelPlan = Pick<
  FloorPlan,
  "portas" | "janelas" | "portas_definidas" | "moveis"
>;

export function UnitModel({
  rooms,
  plan,
  showCeiling = false,
}: {
  rooms: readonly ModelRoom[];
  /** Saved doors and windows (tipologias.planta); no doors → automatic. */
  plan?: ModelPlan;
  /** Hidden in the top view; from below it's seen only from inside anyway. */
  showCeiling?: boolean;
}) {
  const geometry = useMemo(
    () => buildUnitGeometry(rooms, { ceiling: showCeiling, plan }),
    [rooms, showCeiling, plan],
  );
  const furniture = useMemo(() => planFurniture(rooms, plan), [rooms, plan]);
  const textures = useMemo(
    () => ({
      wood: floorTexture("wood"),
      tile: floorTexture("tile"),
      terracotta: floorTexture("terracotta"),
    }),
    [],
  );
  useEffect(
    () => () => Object.values(textures).forEach((t) => t.dispose()),
    [textures],
  );
  useEffect(
    () => () => {
      geometry.floors.forEach((floor) => floor.geometry.dispose());
      geometry.walls?.dispose();
      geometry.ceiling?.dispose();
    },
    [geometry],
  );

  return (
    <group>
      {geometry.floors.map(({ finish, geometry: floor }) => (
        <mesh key={finish} geometry={floor} receiveShadow>
          <meshStandardMaterial
            vertexColors
            map={textures[finish]}
            roughness={finish === "tile" ? 0.45 : 0.75}
          />
        </mesh>
      ))}
      {geometry.walls && (
        <mesh geometry={geometry.walls} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.9} />
        </mesh>
      )}
      <Furniture pieces={furniture} />
      {showCeiling && geometry.ceiling && (
        // Faces up, drawn from behind: visible from inside the room only.
        <mesh geometry={geometry.ceiling}>
          {/* Unlit: a bright, even ceiling (light falls on it only from below). */}
          <meshBasicMaterial color="#ebe8e2" side={BackSide} />
        </mesh>
      )}
    </group>
  );
}
