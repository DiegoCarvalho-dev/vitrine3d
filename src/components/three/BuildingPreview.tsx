"use client";

import {
  ContactShadows,
  Edges,
  OrbitControls,
  useCursor,
} from "@react-three/drei";
import {
  Canvas,
  type ThreeEvent,
  useFrame,
  useThree,
} from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  IcosahedronGeometry,
  type InstancedMesh,
  MathUtils,
  type Material,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type PerspectiveCamera,
  SphereGeometry,
  Vector3,
} from "three";

import {
  demoStatus,
  END_FIN_W,
  facadeFins,
  facadeWidth,
  layoutUnits,
  STATUS_HEX,
  UNIT_D,
  UNIT_GAP as GAP,
  UNIT_H,
  UNIT_STATUSES,
  UNIT_W,
  type UnitStatus,
  treeSpots,
} from "@/lib/building";
import {
  isLowEndDevice,
  isSlowFrameRate,
  MEASURE_MS,
  readDeviceHints,
  WARMUP_MS,
} from "@/lib/device";

export type SelectedUnit = {
  floor: number;
  position: number;
  number: string;
  status: UnitStatus;
};

type BuildingPreviewProps = {
  floors: number;
  unitsPerFloor: number;
  /**
   * Status de cada unidade; por padrão usa os dados de exemplo. `null` =
   * posição sem unidade (fica só a estrutura).
   */
  getStatus?: (floor: number, position: number) => UnitStatus | null;
  /** Número da unidade (o do banco); por padrão andar + posição (101…). */
  getNumber?: (floor: number, position: number) => string;
  selected?: string | null;
  onSelectUnit?: (unit: SelectedUnit) => void;
  /** Cor de detalhe (marquise da entrada): a marca do corretor. */
  accentColor?: string;
  /** true = unit outside the filters: drawn faded (still selectable). */
  isDimmed?: (floor: number, position: number) => boolean;
  /** Floor "cut": floors above it disappear and the camera looks at it from above. */
  cutFloor?: number | null;
  /**
   * "Ver por dentro" (#110): the camera flies up to the selected unit's
   * facade (~1 s) before the unit page opens.
   */
  entering?: boolean;
};

const LOBBY_H = 1.3; // térreo mais alto que os andares
const CONCRETE = "#dcd7cd";
// Sky (#112): blue at the top, warm and pale at the horizon. The fog has the
// horizon color, so the ground fades into the sky with no edge.
const SKY_TOP = "#8fb6de";
const HORIZON = "#e6ecef";
const LAWN = "#c4cfae";
const PAVING = "#e7e2d8";
// Se o dedo/mouse andou mais que isso entre apertar e soltar, foi para girar a
// câmera, não para escolher uma unidade.
const MAX_CLICK_DRAG_PX = 6;

const SELECTED_EDGE = "#1b365d"; // --primary (azul-tinta)

export function BuildingPreview({
  floors,
  unitsPerFloor,
  getStatus = demoStatus,
  getNumber,
  selected = null,
  onSelectUnit,
  accentColor = SELECTED_EDGE,
  isDimmed,
  cutFloor = null,
  entering = false,
}: BuildingPreviewProps) {
  // Weak phone (#112): less detail (no trees or window frames, 1x pixels).
  // Decided by the device hints, then by the frame rate at the start (same
  // idea as adaptive-quality.tsx; afterwards the scene only draws on demand,
  // and the pauses would look like a low frame rate).
  const [lowDetail, setLowDetail] = useState(() =>
    isLowEndDevice(readDeviceHints()),
  );
  const [measuring, setMeasuring] = useState(!lowDetail);

  // Térreo + andares + cobertura.
  const height = LOBBY_H + floors * (UNIT_H + GAP) + 1;
  const width = unitsPerFloor * (UNIT_W + GAP);
  // Raio da "esfera" que envolve o prédio: base para enquadrar e limitar o zoom.
  const radius = 0.5 * Math.hypot(width, height, UNIT_D);
  const floorRadius = 0.5 * Math.hypot(width, UNIT_D, UNIT_H * 2);
  const cut =
    cutFloor !== null && cutFloor >= 1 && cutFloor <= floors ? cutFloor : null;
  // The selected unit's place in the scene (the camera goes to it, #110).
  const focus = useMemo(
    () =>
      selected
        ? (layoutUnits(floors, unitsPerFloor, getStatus, getNumber).find(
            (unit) => unit.number === selected,
          ) ?? null)
        : null,
    [selected, floors, unitsPerFloor, getStatus, getNumber],
  );
  const view: CameraView =
    entering && focus
      ? {
          // Close to its facade, as if walking in.
          target: [focus.x, LOBBY_H + focus.y, UNIT_D / 2],
          radius: UNIT_W * 0.9,
          direction: ENTER_DIRECTION,
          seconds: 1,
        }
      : cut
        ? {
            target: [0, LOBBY_H + (cut - 1) * (UNIT_H + GAP) + UNIT_H / 2, 0],
            radius: floorRadius,
            direction: TOP_DIRECTION,
          }
        : focus
          ? {
              // The whole building stays; the camera turns to the unit.
              target: [focus.x, LOBBY_H + focus.y, 0],
              radius: Math.max(floorRadius, radius * 0.6),
              direction: VIEW_DIRECTION,
            }
          : { target: [0, height / 2, 0], radius, direction: VIEW_DIRECTION };

  return (
    <Canvas
      // Só redesenha quando algo muda (girar, tocar): poupa bateria no celular.
      // No começo (~2,5 s) desenha sem parar, para medir o celular.
      frameloop={measuring ? "always" : "demand"}
      // Telas de celular têm densidade 3x; limitar a 2x evita renderizar 2,25x mais pixels.
      dpr={lowDetail ? 1 : [1, 2]}
      camera={{ fov: 40 }}
      data-detail={lowDetail ? "baixo" : "alto"}
      // Quem usa este componente confere o WebGL antes (o fallback do Canvas
      // não aparece quando o navegador tem <canvas> mas não tem WebGL).
      fallback={
        <p className="p-4 text-sm text-muted-foreground">
          Seu navegador não conseguiu abrir o 3D (WebGL indisponível).
        </p>
      }
    >
      {measuring && (
        <MeasureFrameRate
          onResult={(slow) => {
            if (slow) setLowDetail(true);
            setMeasuring(false);
          }}
        />
      )}
      {/* Background color under the sky (seen only for a split second). */}
      <color attach="background" args={[HORIZON]} />
      <Sky radius={radius * 9} />
      {/* Neblina da cor do horizonte: o chão "some" no céu, sem borda. */}
      <fog attach="fog" args={[HORIZON, height * 3, height * 8]} />
      {/* Luz de fim de tarde: céu azul, sol baixo e quente pela direita. */}
      <hemisphereLight args={["#e3edf8", "#b8b09c", 1.6]} />
      <directionalLight
        position={[10, 12, 8]}
        intensity={2.2}
        color="#fff0dc"
      />
      <directionalLight
        position={[-8, 6, -6]}
        intensity={0.55}
        color="#dfe8f2"
      />

      <Building
        lowDetail={lowDetail}
        floors={floors}
        unitsPerFloor={unitsPerFloor}
        getStatus={getStatus}
        getNumber={getNumber}
        selected={selected}
        onSelectUnit={onSelectUnit}
        accentColor={accentColor}
        isDimmed={isDimmed}
        cutFloor={cut}
      />
      {/* Sombra suave no chão, calculada uma vez (frames={1}): quase de graça. */}
      <ContactShadows
        // New building size → new shadow (it is drawn only once).
        key={`${floors}x${unitsPerFloor}`}
        position={[0, 0.01, 0]}
        scale={Math.max(width, UNIT_D) * 2.2}
        far={height}
        blur={2.2}
        opacity={0.45}
        resolution={lowDetail ? 256 : 512}
        frames={1}
      />

      {/* Chão: gramado e, em volta do prédio, a calçada. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[height * 10, 48]} />
        <meshStandardMaterial color={LAWN} roughness={1} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.005, UNIT_D * 0.35]}
        raycast={() => null}
      >
        <planeGeometry args={[width + 2.2, UNIT_D + 3.4]} />
        <meshStandardMaterial color={PAVING} roughness={1} />
      </mesh>

      <OrbitControls
        makeDefault // deixa os controles acessíveis ao FitCamera
        enableDamping
        enablePan={false} // no celular, arrastar com 2 dedos não "perde" o prédio
        // The smaller view's limit, so switching views never jumps.
        minDistance={entering ? UNIT_W : floorRadius * 1.2}
        maxDistance={radius * 8}
        maxPolarAngle={Math.PI / 2 - 0.05} // não deixa a câmera ir para baixo do chão
      />
      <FitCamera
        targetX={view.target[0]}
        targetY={view.target[1]}
        targetZ={view.target[2]}
        radius={view.radius}
        direction={view.direction}
        seconds={view.seconds}
      />
    </Canvas>
  );
}

// Direção de onde a câmera olha o prédio: frente-direita, um pouco de cima.
// Só o que usamos dos OrbitControls (evita depender do pacote interno three-stdlib).
type OrbitControlsLike = {
  target: Vector3;
  update: () => void;
  addEventListener: (type: "start", listener: () => void) => void;
  removeEventListener: (type: "start", listener: () => void) => void;
};

const VIEW_DIRECTION = new Vector3(0.55, 0.3, 0.78).normalize();
// Walking up to a unit: almost straight in front of it, at its height.
const ENTER_DIRECTION = new Vector3(0.2, 0.12, 0.97).normalize();

type CameraView = {
  target: [number, number, number];
  radius: number;
  direction: Vector3;
  /** How long the slide to this view takes (default 0,6 s). */
  seconds?: number;
};
// Vendo um andar cortado: bem de cima, ainda um pouco de lado.
const TOP_DIRECTION = new Vector3(0.3, 0.85, 0.45).normalize();
const ANIMATION_SECONDS = 0.6;

/**
 * Posiciona a câmera para o que importa caber na tela (o prédio inteiro ou o
 * andar cortado), em qualquer formato de tela. Entre uma vista e outra a
 * câmera desliza (0,6 s) em vez de pular; a primeira vista é direta.
 */
function FitCamera({
  targetX,
  targetY,
  targetZ,
  radius,
  direction,
  seconds = ANIMATION_SECONDS,
}: {
  targetX: number;
  targetY: number;
  targetZ: number;
  radius: number;
  direction: Vector3;
  seconds?: number;
}) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const size = useThree((state) => state.size);
  const controls = useThree(
    (state) => state.controls,
  ) as OrbitControlsLike | null;
  const invalidate = useThree((state) => state.invalidate);
  const animation = useRef<{
    fromPosition: Vector3;
    fromTarget: Vector3;
    toPosition: Vector3;
    toTarget: Vector3;
    progress: number;
    seconds: number;
  } | null>(null);

  // Which view the camera last fitted (an animation only when it changes).
  const lastView = useRef<string | null>(null);

  useEffect(() => {
    const target = new Vector3(targetX, targetY, targetZ);
    const verticalFov = MathUtils.degToRad(camera.fov);
    const horizontalFov =
      2 * Math.atan(Math.tan(verticalFov / 2) * (size.width / size.height));
    // Cabe se a esfera que envolve o objeto cabe no MENOR ângulo de visão.
    const distance =
      (radius / Math.sin(Math.min(verticalFov, horizontalFov) / 2)) * 1.02;
    const position = target.clone().addScaledVector(direction, distance);
    const view = `${targetX}|${targetY}|${targetZ}|${radius}|${direction.toArray().join(",")}`;
    const viewChanged = lastView.current !== null && lastView.current !== view;

    if (viewChanged && controls) {
      // A different view (another floor, the whole building): slide there.
      animation.current = {
        fromPosition: camera.position.clone(),
        fromTarget: controls.target.clone(),
        toPosition: position,
        toTarget: target,
        progress: 0,
        seconds,
      };
    } else if (lastView.current === null || !controls) {
      // First fit: place it directly.
      camera.position.copy(position);
      camera.lookAt(target);
      if (controls) {
        controls.target.copy(target);
        controls.update();
      }
    }
    // Only the screen size changed (e.g. the phone's address bar hid): keep
    // the angle the visitor chose.
    if (controls) lastView.current = view;
    invalidate();
  }, [
    camera,
    controls,
    size.width,
    size.height,
    targetX,
    targetY,
    targetZ,
    radius,
    direction,
    seconds,
    invalidate,
  ]);

  // The visitor's own drag or pinch wins over the animation.
  useEffect(() => {
    if (!controls) return;
    const stop = () => {
      animation.current = null;
    };
    controls.addEventListener("start", stop);
    return () => controls.removeEventListener("start", stop);
  }, [controls]);

  useFrame((_, delta) => {
    const anim = animation.current;
    if (!anim || !controls) return;
    anim.progress = Math.min(1, anim.progress + delta / anim.seconds);
    const t = 1 - (1 - anim.progress) ** 3; // começa rápido, chega devagar
    camera.position.lerpVectors(anim.fromPosition, anim.toPosition, t);
    controls.target.lerpVectors(anim.fromTarget, anim.toTarget, t);
    // OrbitControls updates itself every frame (drei); just keep frames coming.
    if (anim.progress < 1) invalidate();
    else animation.current = null;
  });

  return null;
}

/**
 * Counts the frames at the start (#112): skips the first WARMUP_MS (the
 * phone is still compiling the 3D), then counts for MEASURE_MS. The verdict
 * is a fixed frame rate, the same on 60 Hz and 120 Hz screens.
 */
function MeasureFrameRate({ onResult }: { onResult: (slow: boolean) => void }) {
  const start = useRef<number | null>(null);
  const frames = useRef(0);
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    const now = performance.now();
    start.current ??= now;
    const elapsed = now - start.current;
    if (elapsed < WARMUP_MS) return;
    frames.current++;
    if (elapsed >= WARMUP_MS + MEASURE_MS) {
      done.current = true;
      onResult(isSlowFrameRate(frames.current, elapsed - WARMUP_MS));
    }
  });
  return null;
}

/**
 * Sky dome (#112): a big low-poly sphere around the scene, pale at the
 * horizon and blue above, so the horizon stays at the horizon when the
 * camera turns. One draw call, colors per vertex, no texture.
 */
function Sky({ radius }: { radius: number }) {
  const { geometry, material } = useMemo(() => {
    const geometry = new SphereGeometry(radius, 24, 12);
    const top = new Color(SKY_TOP);
    const horizon = new Color(HORIZON);
    const position = geometry.getAttribute("position");
    const colors = new Float32Array(position.count * 3);
    const color = new Color();
    for (let i = 0; i < position.count; i++) {
      // 0 at the horizon (and below), 1 from ~17° up.
      const t = MathUtils.clamp(position.getY(i) / (radius * 0.3), 0, 1);
      color.lerpColors(horizon, top, Math.sqrt(t));
      color.toArray(colors, i * 3);
    }
    geometry.setAttribute("color", new BufferAttribute(colors, 3));
    const material = new MeshBasicMaterial({
      vertexColors: true,
      side: BackSide,
      fog: false,
      depthWrite: false,
    });
    return { geometry, material };
  }, [radius]);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  return (
    <mesh
      geometry={geometry}
      material={material}
      renderOrder={-1}
      raycast={() => null}
    />
  );
}

type PlacedUnit = SelectedUnit;
type BandKind = UnitStatus | "dimmed";
type Placement<T = undefined> = {
  x: number;
  y: number;
  z: number;
  scaleX?: number;
  scaleY?: number;
  scaleZ?: number;
  item?: T;
};

/** Writes the instance positions (three.js objects, outside React). */
function placeInstances(
  mesh: InstancedMesh,
  items: readonly Placement<unknown>[],
) {
  const matrix = new Matrix4();
  items.forEach((item, i) => {
    matrix.makeScale(item.scaleX ?? 1, item.scaleY ?? 1, item.scaleZ ?? 1);
    matrix.setPosition(item.x, item.y, item.z);
    mesh.setMatrixAt(i, matrix);
  });
  mesh.count = items.length; // the rest of the buffer isn't drawn
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere(); // so taps hit the right instance
}

/**
 * Many copies of one box in ONE draw call (instancing). `onPick` / `onHover`
 * make it tappable: the tapped copy is found by its index.
 */
function Instances<T>({
  items,
  geometry,
  material,
  capacity,
  onPick,
  onHover,
}: {
  items: readonly Placement<T>[];
  geometry: BufferGeometry;
  material: Material;
  /** The most copies it will ever hold (allocated once). */
  capacity: number;
  onPick?: (item: T, event: ThreeEvent<MouseEvent>) => void;
  onHover?: (item: T | null) => void;
}) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    if (mesh.current) placeInstances(mesh.current, items);
  }, [items]);
  const itemAt = (index: number | undefined) =>
    index === undefined ? undefined : items[index]?.item;
  const interactive = Boolean(onPick || onHover);
  return (
    <instancedMesh
      // Allocated once for `capacity`; changes only set how many are drawn.
      key={capacity}
      ref={mesh}
      args={[geometry, material, Math.max(1, capacity)]}
      {...(interactive
        ? {
            onClick: (event: ThreeEvent<MouseEvent>) => {
              const item = itemAt(event.instanceId);
              if (item !== undefined) onPick?.(item, event);
            },
            onPointerMove: (event: ThreeEvent<PointerEvent>) => {
              event.stopPropagation();
              onHover?.(itemAt(event.instanceId) ?? null);
            },
            onPointerOut: () => onHover?.(null),
          }
        : { raycast: () => null })}
    />
  );
}

function Building({
  floors,
  unitsPerFloor,
  getStatus,
  getNumber,
  selected,
  onSelectUnit,
  accentColor,
  isDimmed,
  cutFloor,
  lowDetail,
}: Required<
  Pick<
    BuildingPreviewProps,
    "floors" | "unitsPerFloor" | "getStatus" | "accentColor"
  >
> &
  Pick<
    BuildingPreviewProps,
    "getNumber" | "selected" | "onSelectUnit" | "isDimmed" | "cutFloor"
  > & {
    /** Weak phone: no trees and no window frames (#112). */
    lowDetail: boolean;
  }) {
  const [hovered, setHovered] = useState<string | null>(null);

  // Geometrias e materiais compartilhados por todas as unidades (poucas
  // alocações; o celular agradece).
  const shared = useMemo(
    () => ({
      glassGeometry: new BoxGeometry(
        UNIT_W - 0.08,
        UNIT_H - 0.1,
        UNIT_D - 0.25,
      ),
      glassMaterial: new MeshStandardMaterial({
        color: "#8eadc6",
        roughness: 0.1,
        metalness: 0.3,
        emissive: "#c9dcec", // a bit of sky reflected, even in the shade
        emissiveIntensity: 0.12,
      }),
      // Outside the filters: see-through glass and a gray band.
      dimmedGlassMaterial: new MeshStandardMaterial({
        color: "#9db3c4",
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      }),
      dimmedBandMaterial: new MeshStandardMaterial({
        color: "#a3a9b1",
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
      }),
      bandGeometry: new BoxGeometry(UNIT_W - 0.16, 0.26, 0.1),
      slabGeometry: new BoxGeometry(1, 0.1, UNIT_D + 0.35),
      slabMaterial: new MeshStandardMaterial({
        color: "#eeeae3",
        roughness: 0.9,
      }),
      // Concrete fins (scaled to the tower height and to their width).
      finGeometry: new BoxGeometry(1, 1, UNIT_D + 0.2),
      concreteMaterial: new MeshStandardMaterial({
        color: CONCRETE,
        roughness: 0.95,
      }),
      // Window frames: thin dark bars that split the glass into panes.
      mullionGeometry: new BoxGeometry(0.045, 1, 0.04),
      mullionMaterial: new MeshStandardMaterial({
        color: "#3a4550",
        roughness: 0.6,
      }),
      // Outline of the chosen unit: a bit bigger than the glass, so its lines
      // pass in front of the fins and slabs instead of hiding behind them.
      outlineGeometry: new BoxGeometry(
        UNIT_W + 0.4,
        UNIT_H + 0.16,
        UNIT_D + 0.5,
      ),
      // Lobby columns.
      columnGeometry: new BoxGeometry(0.22, LOBBY_H, 0.22),
      // Trees: a low-poly crown on a trunk, all in two draw calls.
      crownGeometry: new IcosahedronGeometry(0.75, 0),
      crownMaterial: new MeshStandardMaterial({
        color: "#7c9f6e",
        roughness: 0.9,
        flatShading: true,
      }),
      trunkGeometry: new CylinderGeometry(0.07, 0.1, 0.8, 5),
      trunkMaterial: new MeshStandardMaterial({
        color: "#8a7560",
        roughness: 1,
      }),
    }),
    [],
  );
  const {
    glassGeometry,
    glassMaterial,
    dimmedGlassMaterial,
    dimmedBandMaterial,
    bandGeometry,
    slabGeometry,
    slabMaterial,
    finGeometry,
    concreteMaterial,
    mullionGeometry,
    mullionMaterial,
    outlineGeometry,
    columnGeometry,
    crownGeometry,
    crownMaterial,
    trunkGeometry,
    trunkMaterial,
  } = shared;
  // Free the GPU memory when the 3D leaves the screen (R3F doesn't dispose
  // objects passed as props).
  useEffect(
    () => () => Object.values(shared).forEach((item) => item.dispose()),
    [shared],
  );
  const bandMaterials = useMemo(
    () =>
      Object.fromEntries(
        UNIT_STATUSES.map((status) => [
          status,
          new MeshStandardMaterial({
            color: STATUS_HEX[status],
            roughness: 0.5,
            emissive: STATUS_HEX[status],
            emissiveIntensity: 0.18, // keeps the status readable in the shade
          }),
        ]),
      ) as Record<UnitStatus, MeshStandardMaterial>,
    [],
  );

  useEffect(
    () => () => Object.values(bandMaterials).forEach((m) => m.dispose()),
    [bandMaterials],
  );

  const units = useMemo(
    () => layoutUnits(floors, unitsPerFloor, getStatus, getNumber),
    [floors, unitsPerFloor, getStatus, getNumber],
  );
  // A unit removed by the cut can't stay "hovered" (no pointerout fires).
  const hoveredUnit = units.some(
    (unit) => unit.number === hovered && (!cutFloor || unit.floor <= cutFloor),
  )
    ? hovered
    : null;
  useCursor(hoveredUnit !== null); // mãozinha no desktop ao passar sobre uma unidade

  function handleClick(event: ThreeEvent<MouseEvent>, unit: SelectedUnit) {
    event.stopPropagation(); // só a caixa mais à frente recebe o clique
    if (event.delta > MAX_CLICK_DRAG_PX) return;
    onSelectUnit?.(unit);
  }

  const visibleUnits = useMemo(
    () => units.filter((unit) => !cutFloor || unit.floor <= cutFloor),
    [units, cutFloor],
  );
  const glassFront = (UNIT_D - 0.25) / 2;
  const { glass, bands, mullions } = useMemo(() => {
    const glass: Record<"normal" | "dimmed", Placement<PlacedUnit>[]> = {
      normal: [],
      dimmed: [],
    };
    const bands = Object.fromEntries(
      [...UNIT_STATUSES, "dimmed"].map((kind) => [kind, []]),
    ) as unknown as Record<BandKind, Placement<PlacedUnit>[]>;
    const mullions: Placement[] = [];
    for (const { x, y, ...unit } of visibleUnits) {
      const dimmed = isDimmed?.(unit.floor, unit.position) ?? false;
      glass[dimmed ? "dimmed" : "normal"].push({ x, y, z: 0, item: unit });
      // The balcony band in the status color: readable from afar.
      bands[dimmed ? "dimmed" : unit.status].push({
        x,
        y: y - UNIT_H / 2 + 0.16,
        z: UNIT_D / 2 - 0.08,
        item: unit,
      });
      // Three panes per apartment (a faded unit has no frames).
      if (!dimmed)
        for (const offset of [-1, 1])
          mullions.push({
            x: x + (offset * UNIT_W) / 6,
            y,
            z: glassFront + 0.02,
            scaleY: UNIT_H - 0.1,
          });
    }
    return { glass, bands, mullions };
  }, [visibleUnits, isDimmed, glassFront]);

  const coreWidth = facadeWidth(unitsPerFloor);
  // With a cut, the tower ends at the cut floor (floors above disappear).
  const visibleFloors = cutFloor ?? floors;
  const towerHeight = visibleFloors * (UNIT_H + GAP);
  // Seen from above with a cut, the concrete core stops at the floor of the
  // cut floor, so the units of that floor are not covered.
  const coreHeight = cutFloor
    ? Math.max(0.05, (cutFloor - 1) * (UNIT_H + GAP) - GAP / 2)
    : towerHeight;
  const outerWidth = coreWidth + 2 * (END_FIN_W - 0.06);
  // Exposed slabs between floors, a bit out of the facade.
  const slabs = useMemo(
    () =>
      Array.from(
        { length: visibleFloors + (cutFloor ? 0 : 1) },
        (_, i): Placement => ({
          x: 0,
          y: i * (UNIT_H + GAP) - GAP / 2,
          z: 0.05,
          scaleX: outerWidth + 0.2,
        }),
      ),
    [visibleFloors, cutFloor, outerWidth],
  );
  // Concrete fins framing each apartment, the whole height of the tower.
  const fins = useMemo(
    () =>
      facadeFins(unitsPerFloor).map(({ x, w }): Placement => ({
        x,
        y: towerHeight / 2 - GAP / 2,
        z: 0,
        scaleX: w,
        scaleY: towerHeight + GAP,
      })),
    [unitsPerFloor, towerHeight],
  );
  // Lobby: a column under each fin, and frames on the shop-front glass.
  const lobbyGlassFront = (UNIT_D - 0.6) / 2;
  const columns = useMemo(
    () =>
      facadeFins(unitsPerFloor).map(({ x }): Placement => ({
        x,
        y: LOBBY_H / 2,
        z: UNIT_D / 2 - 0.2,
      })),
    [unitsPerFloor],
  );
  const lobbyMullions = useMemo(() => {
    const count = Math.max(2, Math.round(coreWidth / 0.9));
    return Array.from({ length: count - 1 }, (_, i): Placement => ({
      x: -coreWidth / 2 + ((i + 1) * coreWidth) / count,
      y: LOBBY_H / 2,
      z: lobbyGlassFront + 0.02,
      scaleY: LOBBY_H,
    }));
  }, [coreWidth, lobbyGlassFront]);
  const trees = useMemo(() => {
    const spots = treeSpots(unitsPerFloor);
    return {
      crowns: spots.map(({ x, z, size }): Placement => ({
        x,
        y: 0.8 * size + 0.55 * size,
        z,
        scaleX: size,
        scaleY: size * 1.15,
        scaleZ: size,
      })),
      trunks: spots.map(({ x, z, size }): Placement => ({
        x,
        y: 0.4 * size,
        z,
        scaleX: size,
        scaleY: size,
        scaleZ: size,
      })),
    };
  }, [unitsPerFloor]);

  return (
    <group>
      {/* Térreo: vidro com luz quente, colunas e marquise (cor da marca). */}
      <group raycast={() => null}>
        <mesh position={[0, LOBBY_H / 2, 0]} raycast={() => null}>
          <boxGeometry args={[coreWidth - 0.1, LOBBY_H, UNIT_D - 0.6]} />
          <meshStandardMaterial
            color="#566472"
            roughness={0.2}
            metalness={0.35}
            emissive="#f6dcb0" // lobby lights on
            emissiveIntensity={0.1}
          />
        </mesh>
        <Instances
          items={columns}
          geometry={columnGeometry}
          material={concreteMaterial}
          capacity={unitsPerFloor + 1}
        />
        {!lowDetail && (
          <Instances
            items={lobbyMullions}
            geometry={mullionGeometry}
            material={mullionMaterial}
            capacity={lobbyMullions.length}
          />
        )}
        <mesh
          position={[0, LOBBY_H - 0.25, UNIT_D / 2 + 0.35]}
          raycast={() => null}
        >
          <boxGeometry args={[Math.min(3, coreWidth * 0.6), 0.08, 1]} />
          <meshStandardMaterial color={accentColor} roughness={0.6} />
        </mesh>
      </group>

      {/* Jardim: árvores dos lados (nunca na frente das unidades). */}
      {!lowDetail && (
        <group>
          <Instances
            items={trees.crowns}
            geometry={crownGeometry}
            material={crownMaterial}
            capacity={trees.crowns.length}
          />
          <Instances
            items={trees.trunks}
            geometry={trunkGeometry}
            material={trunkMaterial}
            capacity={trees.trunks.length}
          />
        </group>
      )}

      <group position={[0, LOBBY_H, 0]}>
        {/* Núcleo de concreto: aparece nos vãos entre os apartamentos. */}
        <mesh position={[0, coreHeight / 2, -0.15]} raycast={() => null}>
          <boxGeometry args={[coreWidth - 0.1, coreHeight, UNIT_D - 0.5]} />
          <meshStandardMaterial color={CONCRETE} roughness={0.95} />
        </mesh>
        {/* Pilares da fachada: o vidro fica emoldurado, como no desenho. */}
        <Instances
          items={fins}
          geometry={finGeometry}
          material={concreteMaterial}
          capacity={unitsPerFloor + 1}
        />
        {/* Lajes aparentes entre os andares, um pouco para fora da fachada. */}
        <Instances
          items={slabs}
          geometry={slabGeometry}
          material={slabMaterial}
          capacity={floors + 1}
        />
        {/* Cobertura: platibanda e casa de máquinas (some com o corte). */}
        {!cutFloor && (
          <>
            <mesh position={[0, towerHeight + 0.2, 0]} raycast={() => null}>
              <boxGeometry args={[outerWidth + 0.2, 0.4, UNIT_D + 0.35]} />
              <meshStandardMaterial color={CONCRETE} roughness={0.9} />
            </mesh>
            <mesh position={[0, towerHeight + 0.7, -0.3]} raycast={() => null}>
              <boxGeometry args={[Math.min(2.4, coreWidth * 0.4), 0.6, 1.4]} />
              <meshStandardMaterial color="#c3bdb2" roughness={0.9} />
            </mesh>
          </>
        )}

        {/* Glass (the apartments) and status bands: a few instanced meshes,
            one draw call each, whatever the size of the building (#53). */}
        {(["normal", "dimmed"] as const).map((kind) => (
          <Instances
            key={kind}
            items={glass[kind]}
            geometry={glassGeometry}
            material={kind === "dimmed" ? dimmedGlassMaterial : glassMaterial}
            capacity={units.length}
            onPick={(unit, event) => handleClick(event, unit)}
            onHover={(unit) => setHovered(unit?.number ?? null)}
          />
        ))}
        {!lowDetail && (
          <Instances
            items={mullions}
            geometry={mullionGeometry}
            material={mullionMaterial}
            capacity={units.length * 2}
          />
        )}
        {(Object.keys(bands) as BandKind[]).map((kind) => (
          <Instances
            key={kind}
            items={bands[kind]}
            geometry={bandGeometry}
            material={
              kind === "dimmed" ? dimmedBandMaterial : bandMaterials[kind]
            }
            capacity={units.length}
            onPick={(unit, event) => handleClick(event, unit)}
            onHover={(unit) => setHovered(unit?.number ?? null)}
          />
        ))}
        {/* Outline of the selected and the hovered unit. */}
        {visibleUnits
          .filter(
            (unit) => unit.number === selected || unit.number === hoveredUnit,
          )
          .map((unit) => (
            <mesh
              key={unit.number}
              position={[unit.x, unit.y, 0]}
              geometry={outlineGeometry}
              raycast={() => null}
            >
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              <Edges
                // The chosen unit stands out in the broker's brand color.
                color={unit.number === selected ? accentColor : "#17202b"}
                lineWidth={unit.number === selected ? 4 : 1.5}
              />
            </mesh>
          ))}
      </group>
    </group>
  );
}
