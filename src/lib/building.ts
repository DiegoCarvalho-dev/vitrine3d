// Tipos e dados de exemplo do prédio, compartilhados pelo desenho em SVG
// (página inicial) e pela cena 3D (/lab/3d). Na Sprint 4 os status passam a
// vir do banco (tabela unidades); por enquanto são fixos e determinísticos.

export type UnitStatus = "disponivel" | "reservado" | "vendido";

export const UNIT_STATUSES: UnitStatus[] = [
  "disponivel",
  "reservado",
  "vendido",
];

export const STATUS_LABEL: Record<UnitStatus, string> = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
};

// Box sizes in the 3D scene (scene units ≈ meters / 3), shared with the layout.
export const UNIT_W = 2;
export const UNIT_H = 1;
export const UNIT_D = 3;
export const UNIT_GAP = 0.12;

export type PlacedUnit = {
  floor: number;
  position: number;
  number: string;
  status: UnitStatus;
  /** Center of the box in the scene (building centered on x = 0). */
  x: number;
  y: number;
};

/**
 * Where each unit goes in the 3D building. `statusAt` returns null for a
 * position without a unit (it stays as bare structure). `numberAt` lets the
 * real number from the database win over the computed one.
 */
export function layoutUnits(
  floors: number,
  unitsPerFloor: number,
  statusAt: (floor: number, position: number) => UnitStatus | null,
  numberAt: (floor: number, position: number) => string = unitNumber,
): PlacedUnit[] {
  const list: PlacedUnit[] = [];
  for (let floor = 1; floor <= floors; floor++) {
    for (let position = 1; position <= unitsPerFloor; position++) {
      const status = statusAt(floor, position);
      if (!status) continue;
      list.push({
        floor,
        position,
        number: numberAt(floor, position),
        status,
        x: (position - 1 - (unitsPerFloor - 1) / 2) * (UNIT_W + UNIT_GAP),
        y: (floor - 1) * (UNIT_H + UNIT_GAP) + UNIT_H / 2,
      });
    }
  }
  return list;
}

/** Width of the row of units (from the first glass to the last). */
export function facadeWidth(unitsPerFloor: number): number {
  return unitsPerFloor * (UNIT_W + UNIT_GAP) - UNIT_GAP;
}

export const FIN_W = 0.26; // concrete fin between two units
export const END_FIN_W = 0.4; // the building's side walls

/**
 * The vertical concrete fins of the facade (issue #112): one between each
 * pair of units and a wider one at each end, so the glass sits inside a
 * frame (like the drawing on the home page) instead of floating boxes.
 */
export function facadeFins(unitsPerFloor: number): { x: number; w: number }[] {
  const half = facadeWidth(unitsPerFloor) / 2;
  const fins = [{ x: -half - END_FIN_W / 2 + 0.06, w: END_FIN_W }];
  for (let i = 1; i < unitsPerFloor; i++) {
    fins.push({ x: -half + i * (UNIT_W + UNIT_GAP) - UNIT_GAP / 2, w: FIN_W });
  }
  fins.push({ x: half + END_FIN_W / 2 - 0.06, w: END_FIN_W });
  return fins;
}

/**
 * Where the trees of the garden go: beside the building, never in front of
 * it (they would hide the lower floors). Fixed, not random, so the scene is
 * always the same. `size` scales the crown (0.8 … 1.2).
 */
export function treeSpots(
  unitsPerFloor: number,
): { x: number; z: number; size: number }[] {
  const side = facadeWidth(unitsPerFloor) / 2 + 1.6;
  // Sizes differ per side so the garden doesn't look mirrored.
  const rows = [
    { z: -1.8, right: 1.1, left: 1 },
    { z: 0, right: 0.9, left: 1.2 },
    { z: 1.7, right: 1.2, left: 0.8 },
  ];
  return [-1, 1].flatMap((dir) =>
    rows.map(({ z, right, left }, i) => ({
      x: dir * (side + (i % 2) * 0.5),
      z,
      size: dir > 0 ? right : left,
    })),
  );
}

/** "1 disponível", "2 disponíveis", "3 reservadas" (counting "unidades"). */
const STATUS_COUNT: Record<UnitStatus, [string, string]> = {
  disponivel: ["disponível", "disponíveis"],
  reservado: ["reservada", "reservadas"],
  vendido: ["vendida", "vendidas"],
};
export function statusCountLabel(status: UnitStatus, count: number): string {
  return `${count} ${STATUS_COUNT[status][count === 1 ? 0 : 1]}`;
}

// Cores em hex para o WebGL, que não lê variáveis CSS.
// Mantenha iguais aos tokens --status-* em src/app/globals.css.
export const STATUS_HEX: Record<UnitStatus, string> = {
  disponivel: "#2e9d6b",
  reservado: "#e5a823",
  vendido: "#a3a9b1",
};

export const DEMO_FLOORS = 10;
export const DEMO_UNITS_PER_FLOOR = 4;
export const DEMO_HIGHLIGHTED_UNIT = { floor: 9, position: 3 };

/** Número da unidade como o corretor fala: andar 9, posição 2 → "902". */
export function unitNumber(floor: number, position: number): string {
  return `${floor}${String(position).padStart(2, "0")}`;
}

/** Status de exemplo, fixo (não aleatório) para a página renderizar sempre igual. */
export function demoStatus(floor: number, position: number): UnitStatus {
  if (
    floor === DEMO_HIGHLIGHTED_UNIT.floor &&
    position === DEMO_HIGHLIGHTED_UNIT.position
  ) {
    return "disponivel";
  }
  const n = (floor * 7 + position * 3) % 10;
  if (n < 4) return "disponivel";
  if (n < 7) return "reservado";
  return "vendido";
}

export function demoStatusCount(
  floors = DEMO_FLOORS,
  unitsPerFloor = DEMO_UNITS_PER_FLOOR,
): Record<UnitStatus, number> {
  const count: Record<UnitStatus, number> = {
    disponivel: 0,
    reservado: 0,
    vendido: 0,
  };
  for (let floor = 1; floor <= floors; floor++) {
    for (let position = 1; position <= unitsPerFloor; position++) {
      count[demoStatus(floor, position)]++;
    }
  }
  return count;
}
