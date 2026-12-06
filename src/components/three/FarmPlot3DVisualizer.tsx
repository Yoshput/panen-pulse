import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Maximize2,
  Minimize2,
  Minus,
  MousePointerClick,
  Paintbrush,
  Plus,
  RotateCcw,
  ScanLine,
  Settings2,
  Sparkles,
  Sprout,
  Trash2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { DISEASE_GUIDES } from '@/data/diseases';
import {
  MAX_BEDS,
  MAX_ROWS_PER_BED,
  MIN_BEDS,
  MIN_ROWS_PER_BED,
  TOMATO_VARIETIES,
  TOMATO_VARIETY_LIST,
  clampBeds,
  clampRowsPerBed,
  formatShortIdDate,
  getPlantPlacement,
  getPlotGridMetrics,
  getTodayIsoDate,
  offsetIsoDate,
  predictPlantPhenology,
  summarizeFarmPlot,
  type FarmPlotLayout,
  type PlantSlotData,
  type TomatoVarietyId,
} from '@/services/farmPlotStorage';
import {
  TOMATO_DISEASE_CLASSES,
  type TomatoDiseaseClass,
} from '@/types/domain';
import { cn } from '@/lib/utils';

interface FarmPlot3DVisualizerProps {
  farmName: string;
  farmLocation?: string;
  layout: FarmPlotLayout;
  onChangeLayout: (next: FarmPlotLayout) => void;
}

type ToolMode = 'select' | 'plant' | 'disease';
type SidePanelTab = 'slot' | 'setup';

interface DiseaseVisualStyle {
  foliageHex: number;
  foliageTopHex: number;
  seedlingHex: number;
  ripeFruitHex: number;
  youngFruitHex: number;
  ringHex: number;
  pinHex: number;
  dotClass: string;
  badgeTone: BadgeTone;
}

const DISEASE_VISUALS: Record<TomatoDiseaseClass, DiseaseVisualStyle> = {
  Healthy: {
    foliageHex: 0x2d8643,
    foliageTopHex: 0x45ad5b,
    seedlingHex: 0x5cc968,
    ripeFruitHex: 0xd93829,
    youngFruitHex: 0x7bc244,
    ringHex: 0x269b68,
    pinHex: 0x269b68,
    dotClass: 'bg-[#269B68]',
    badgeTone: 'healthy',
  },
  'Early Blight': {
    foliageHex: 0x9b822d,
    foliageTopHex: 0xc4a438,
    seedlingHex: 0xb8a443,
    ripeFruitHex: 0xc2682b,
    youngFruitHex: 0x8ea346,
    ringHex: 0xd99a35,
    pinHex: 0xd99a35,
    dotClass: 'bg-[#D99A35]',
    badgeTone: 'warning',
  },
  'Late Blight': {
    foliageHex: 0x6b4735,
    foliageTopHex: 0x875a43,
    seedlingHex: 0x7d5d46,
    ripeFruitHex: 0x8a4236,
    youngFruitHex: 0x6c7345,
    ringHex: 0xd65b58,
    pinHex: 0xd65b58,
    dotClass: 'bg-[#D65B58]',
    badgeTone: 'danger',
  },
  'Bacterial Spot': {
    foliageHex: 0x8c682d,
    foliageTopHex: 0xb5873a,
    seedlingHex: 0xa8863e,
    ripeFruitHex: 0xb85828,
    youngFruitHex: 0x879c44,
    ringHex: 0xe07a35,
    pinHex: 0xe07a35,
    dotClass: 'bg-[#E07A35]',
    badgeTone: 'warning',
  },
  'Leaf Mold': {
    foliageHex: 0x999535,
    foliageTopHex: 0xbdb746,
    seedlingHex: 0xb5b34c,
    ripeFruitHex: 0xba752c,
    youngFruitHex: 0x95ad49,
    ringHex: 0xc8a22b,
    pinHex: 0xc8a22b,
    dotClass: 'bg-[#C8A22B]',
    badgeTone: 'warning',
  },
  'Target Spot': {
    foliageHex: 0x854639,
    foliageTopHex: 0xa65848,
    seedlingHex: 0x96594a,
    ripeFruitHex: 0x9e3e36,
    youngFruitHex: 0x7a8048,
    ringHex: 0xc94e4e,
    pinHex: 0xc94e4e,
    dotClass: 'bg-[#C94E4E]',
    badgeTone: 'danger',
  },
};

interface DynamicPlotLayers {
  bedCount: number;
  rowsPerBed: number;
  totalSlots: number;
  stakeInst: THREE.InstancedMesh;
  stemInst: THREE.InstancedMesh;
  foliageLowInst: THREE.InstancedMesh;
  foliageMidInst: THREE.InstancedMesh;
  foliageTopInst: THREE.InstancedMesh;
  flowerInst: THREE.InstancedMesh;
  tomatoInst: THREE.InstancedMesh;
  ringInst: THREE.InstancedMesh;
  alertPinInst: THREE.InstancedMesh;
  hitInst: THREE.InstancedMesh;
  placements: ReturnType<typeof getPlantPlacement>[];
}

function disposeGroupResources(target: THREE.Object3D) {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  target.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (!geos.has(obj.geometry)) {
        geos.add(obj.geometry);
        obj.geometry.dispose();
      }
      const mList = Array.isArray(obj.material) ? obj.material : [obj.material];
      mList.forEach((m) => {
        if (m && !mats.has(m)) {
          mats.add(m);
          m.dispose();
        }
      });
    }
  });
}

const FRUIT_OFFSETS: Array<[number, number, number]> = [
  [0.14, 0.56, 0.11],
  [-0.13, 0.64, 0.11],
  [0.12, 0.78, -0.12],
  [-0.12, 0.48, -0.11],
];

const FLOWER_OFFSETS: Array<[number, number, number]> = [
  [0.11, 0.96, 0.09],
  [-0.1, 1.04, -0.08],
  [0.06, 1.12, -0.07],
];

export function FarmPlot3DVisualizer({
  farmName,
  layout,
  onChangeLayout,
}: FarmPlot3DVisualizerProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [toolMode, setToolMode] = useState<ToolMode>('select');
  const [panelTab, setPanelTab] = useState<SidePanelTab>('slot');
  const [plantVariety, setPlantVariety] = useState<TomatoVarietyId>('servo');
  const [plantDate, setPlantDate] = useState<string>(() => getTodayIsoDate());
  const [brushDisease, setBrushDisease] =
    useState<TomatoDiseaseClass>('Early Blight');
  const [previewDays, setPreviewDays] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  const gridMetrics = useMemo(
    () => getPlotGridMetrics(layout.bedCount, layout.rowsPerBed),
    [layout.bedCount, layout.rowsPerBed]
  );

  const safeSelectedIndex = Math.min(
    selectedIndex,
    Math.max(0, gridMetrics.totalSlots - 1)
  );

  const summary = useMemo(
    () => summarizeFarmPlot(layout, previewDays),
    [layout, previewDays]
  );

  // Refs synced with React state for zero-rebuild 60fps interaction inside Three.js
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const selectedIdxRef = useRef(safeSelectedIndex);
  selectedIdxRef.current = safeSelectedIndex;
  const toolModeRef = useRef(toolMode);
  toolModeRef.current = toolMode;
  const plantVarietyRef = useRef(plantVariety);
  plantVarietyRef.current = plantVariety;
  const plantDateRef = useRef(plantDate);
  plantDateRef.current = plantDate;
  const brushRef = useRef(brushDisease);
  brushRef.current = brushDisease;
  const previewDaysRef = useRef(previewDays);
  previewDaysRef.current = previewDays;
  const onChangeRef = useRef(onChangeLayout);
  onChangeRef.current = onChangeLayout;

  const rebuildPlotRef = useRef<
    ((beds: number, rows: number) => void) | null
  >(null);
  const syncVisualsRef = useRef<(() => void) | null>(null);
  const resetCameraRef = useRef<(() => void) | null>(null);
  const focusPlantRef = useRef<((idx: number) => void) | null>(null);

  const selectedPlacement = useMemo(
    () =>
      getPlantPlacement(
        safeSelectedIndex,
        layout.bedCount,
        layout.rowsPerBed
      ),
    [safeSelectedIndex, layout.bedCount, layout.rowsPerBed]
  );

  const selectedSlot: PlantSlotData | undefined =
    layout.slots[safeSelectedIndex];
  const selectedPhenology = useMemo(
    () =>
      selectedSlot ? predictPlantPhenology(selectedSlot, previewDays) : null,
    [selectedSlot, previewDays]
  );
  const selectedDisease: TomatoDiseaseClass =
    selectedSlot?.disease ?? 'Healthy';
  const selectedGuide = DISEASE_GUIDES[selectedDisease];

  const hoveredPlacement =
    hoveredIndex !== null && hoveredIndex < gridMetrics.totalSlots
      ? getPlantPlacement(hoveredIndex, layout.bedCount, layout.rowsPerBed)
      : null;
  const hoveredSlot =
    hoveredIndex !== null ? layout.slots[hoveredIndex] : undefined;
  const hoveredPhenology = hoveredSlot
    ? predictPlantPhenology(hoveredSlot, previewDays)
    : null;

  const updateGridDimensions = useCallback(
    (nextBeds: number, nextRows: number) => {
      const b = clampBeds(nextBeds);
      const r = clampRowsPerBed(nextRows);
      if (
        b === layoutRef.current.bedCount &&
        r === layoutRef.current.rowsPerBed
      ) {
        return;
      }
      const { totalSlots } = getPlotGridMetrics(b, r);
      const nextSlots: Record<number, PlantSlotData> = {};
      for (const [k, slot] of Object.entries(layoutRef.current.slots)) {
        const idx = Number(k);
        if (Number.isInteger(idx) && idx >= 0 && idx < totalSlots) {
          nextSlots[idx] = slot;
        }
      }
      onChangeRef.current({
        ...layoutRef.current,
        bedCount: b,
        rowsPerBed: r,
        slots: nextSlots,
        updatedAt: new Date().toISOString(),
      });
    },
    []
  );

  const plantAtSlot = useCallback(
    (
      index: number,
      variety: TomatoVarietyId = plantVarietyRef.current,
      plantedAt: string = plantDateRef.current
    ) => {
      const current = layoutRef.current;
      const existing = current.slots[index];
      const nextSlots: Record<number, PlantSlotData> = {
        ...current.slots,
        [index]: {
          plantedAt: plantedAt || getTodayIsoDate(),
          variety,
          disease: existing?.disease ?? 'Healthy',
          note: existing?.note,
          updatedAt: new Date().toISOString(),
        },
      };
      onChangeRef.current({
        ...current,
        slots: nextSlots,
        updatedAt: new Date().toISOString(),
      });
    },
    []
  );

  const updateSlotPatch = useCallback(
    (index: number, patch: Partial<PlantSlotData>) => {
      const current = layoutRef.current;
      const existing = current.slots[index];
      if (!existing) return;
      const nextSlots: Record<number, PlantSlotData> = {
        ...current.slots,
        [index]: {
          ...existing,
          ...patch,
          updatedAt: new Date().toISOString(),
        },
      };
      onChangeRef.current({
        ...current,
        slots: nextSlots,
        updatedAt: new Date().toISOString(),
      });
    },
    []
  );

  const clearSlot = useCallback((index: number) => {
    const current = layoutRef.current;
    if (!current.slots[index]) return;
    const nextSlots = { ...current.slots };
    delete nextSlots[index];
    onChangeRef.current({
      ...current,
      slots: nextSlots,
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const plantAllEmptySlots = useCallback(() => {
    const current = layoutRef.current;
    const { totalSlots } = getPlotGridMetrics(
      current.bedCount,
      current.rowsPerBed
    );
    const nextSlots = { ...current.slots };
    const nowIso = new Date().toISOString();
    let changed = false;
    for (let i = 0; i < totalSlots; i++) {
      if (!nextSlots[i]) {
        nextSlots[i] = {
          plantedAt: plantDateRef.current || getTodayIsoDate(),
          variety: plantVarietyRef.current,
          disease: 'Healthy',
          updatedAt: nowIso,
        };
        changed = true;
      }
    }
    if (!changed) return;
    onChangeRef.current({
      ...current,
      slots: nextSlots,
      updatedAt: nowIso,
    });
  }, []);

  const clearEntirePlot = useCallback(() => {
    onChangeRef.current({
      ...layoutRef.current,
      slots: {},
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const cureAllDiseased = useCallback(() => {
    const current = layoutRef.current;
    const nextSlots: Record<number, PlantSlotData> = {};
    const nowIso = new Date().toISOString();
    for (const [k, s] of Object.entries(current.slots)) {
      nextSlots[Number(k)] = {
        ...s,
        disease: 'Healthy',
        updatedAt: nowIso,
      };
    }
    onChangeRef.current({
      ...current,
      slots: nextSlots,
      updatedAt: nowIso,
    });
  }, []);

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isMobile =
      typeof window !== 'undefined' && window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.1 : 1.4)
    );
    renderer.setSize(
      container.clientWidth,
      Math.max(1, container.clientHeight),
      false
    );
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe4efe6);
    scene.fog = new THREE.Fog(0xe4efe6, 20, 48);

    const camera = new THREE.PerspectiveCamera(
      44,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      85
    );

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.2;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;

    const hemiLight = new THREE.HemisphereLight(0xf3faf5, 0x4f6d44, 1.15);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4de, 1.45);
    sunLight.position.set(7, 12, 6);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(512, 512);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 36;
    sunLight.shadow.camera.left = -12;
    sunLight.shadow.camera.right = 12;
    sunLight.shadow.camera.top = 12;
    sunLight.shadow.camera.bottom = -12;
    sunLight.shadow.bias = -0.0006;
    scene.add(sunLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(56, 56),
      new THREE.MeshStandardMaterial({
        color: 0xd9dbd3,
        roughness: 0.92,
      })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const plotGroup = new THREE.Group();
    scene.add(plotGroup);

    let activeLayers: DynamicPlotLayers | null = null;
    const dummy = new THREE.Object3D();
    const colorTmp = new THREE.Color();

    const flyTargetRef: { active: boolean; pos: THREE.Vector3 } = {
      active: false,
      pos: new THREE.Vector3(),
    };

    const resetCameraForGrid = (beds: number, rows: number) => {
      const span = Math.max(beds * 2.4, rows * 0.92, 4.2);
      const dist = span * 1.08 + 2.6;
      camera.position.set(dist * 0.68, dist * 0.64, dist * 0.78);
      controls.target.set(0, 0.4, 0);
      flyTargetRef.active = false;
      controls.update();
    };

    const syncSlotVisuals = () => {
      if (!activeLayers) return;
      const {
        totalSlots,
        stakeInst,
        stemInst,
        foliageLowInst,
        foliageMidInst,
        foliageTopInst,
        flowerInst,
        tomatoInst,
        ringInst,
        alertPinInst,
        placements,
      } = activeLayers;

      const slotsMap = layoutRef.current.slots;
      const selIdx = selectedIdxRef.current;
      const offsetDays = previewDaysRef.current;

      for (let i = 0; i < totalSlots; i++) {
        const p = placements[i]!;
        const slot = slotsMap[i];
        const isSelected = i === selIdx;

        if (!slot) {
          // EMPTY PLANTING HOLE: hide plant parts, show earthy/selected ground ring
          dummy.position.set(p.x, 0, p.z);
          dummy.scale.setScalar(0.0001);
          dummy.updateMatrix();
          stakeInst.setMatrixAt(i, dummy.matrix);
          stemInst.setMatrixAt(i, dummy.matrix);
          foliageLowInst.setMatrixAt(i, dummy.matrix);
          foliageMidInst.setMatrixAt(i, dummy.matrix);
          foliageTopInst.setMatrixAt(i, dummy.matrix);
          alertPinInst.setMatrixAt(i, dummy.matrix);

          for (let f = 0; f < 3; f++) {
            flowerInst.setMatrixAt(i * 3 + f, dummy.matrix);
          }
          for (let t = 0; t < 4; t++) {
            tomatoInst.setMatrixAt(i * 4 + t, dummy.matrix);
          }

          colorTmp.setHex(isSelected ? 0xb8e986 : 0xa38f78);
          ringInst.setColorAt(i, colorTmp);
          dummy.position.set(p.x, 0.308, p.z);
          dummy.rotation.set(-Math.PI / 2, 0, 0);
          dummy.scale.setScalar(isSelected ? 1.24 : 0.92);
          dummy.updateMatrix();
          ringInst.setMatrixAt(i, dummy.matrix);
          continue;
        }

        const pred = predictPlantPhenology(slot, offsetDays);
        const vis = DISEASE_VISUALS[slot.disease];
        const isDiseased = slot.disease !== 'Healthy';

        // Stage-dependent height & canopy fullness
        const stakeScaleY = pred.stage === 'seedling' ? 0.55 : 1.0;
        const stemScaleY =
          pred.stage === 'seedling'
            ? 0.28
            : pred.stage === 'vegetative'
              ? 0.64
              : pred.stage === 'flowering'
                ? 0.88
                : 1.0;

        dummy.position.set(p.x - 0.06, 0.3 + 0.66 * stakeScaleY, p.z - 0.05);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, stakeScaleY, 1);
        dummy.updateMatrix();
        stakeInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(p.x, 0.3 + 0.56 * stemScaleY, p.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, stemScaleY, 1);
        dummy.updateMatrix();
        stemInst.setMatrixAt(i, dummy.matrix);

        // Foliage tiers based on growth stage
        colorTmp.setHex(
          pred.stage === 'seedling' ? vis.seedlingHex : vis.foliageHex
        );
        foliageLowInst.setColorAt(i, colorTmp);
        dummy.position.set(
          p.x,
          pred.stage === 'seedling' ? 0.46 : 0.58,
          p.z
        );
        dummy.rotation.set(0, (i * 1.3) % Math.PI, 0);
        const lowSc =
          pred.stage === 'seedling'
            ? 0.46
            : pred.stage === 'vegetative'
              ? 0.86
              : 1.0;
        dummy.scale.set(lowSc, lowSc * 0.76, lowSc);
        dummy.updateMatrix();
        foliageLowInst.setMatrixAt(i, dummy.matrix);

        colorTmp.setHex(vis.foliageHex);
        foliageMidInst.setColorAt(i, colorTmp);
        if (pred.stage === 'seedling') {
          dummy.scale.setScalar(0.0001);
        } else {
          const midSc = pred.stage === 'vegetative' ? 0.72 : 0.86;
          dummy.position.set(
            p.x,
            pred.stage === 'vegetative' ? 0.8 : 0.88,
            p.z
          );
          dummy.rotation.set(0, (i * 2.1) % Math.PI, 0);
          dummy.scale.set(midSc, midSc * 0.75, midSc);
        }
        dummy.updateMatrix();
        foliageMidInst.setMatrixAt(i, dummy.matrix);

        colorTmp.setHex(vis.foliageTopHex);
        foliageTopInst.setColorAt(i, colorTmp);
        if (pred.stage === 'seedling' || pred.stage === 'vegetative') {
          dummy.scale.setScalar(0.0001);
        } else {
          const topSc = pred.stage === 'flowering' ? 0.58 : 0.68;
          dummy.position.set(p.x, 1.15, p.z);
          dummy.rotation.set(0, (i * 0.8) % Math.PI, 0);
          dummy.scale.set(topSc, topSc * 0.72, topSc);
        }
        dummy.updateMatrix();
        foliageTopInst.setMatrixAt(i, dummy.matrix);

        // Yellow blossoms appear in 'flowering' & 'fruiting' stages
        const showFlowers =
          pred.stage === 'flowering' || pred.stage === 'fruiting';
        FLOWER_OFFSETS.forEach(([fx, fy, fz], fIdx) => {
          dummy.position.set(p.x + fx, fy, p.z + fz);
          dummy.rotation.set(0.3, fIdx * 1.4, 0.2);
          dummy.scale.setScalar(showFlowers ? 1.0 : 0.0001);
          dummy.updateMatrix();
          flowerInst.setMatrixAt(i * 3 + fIdx, dummy.matrix);
        });

        // Fruits appear in 'fruiting' (green young tomatoes) & 'harvest' (ripe red tomatoes)
        const showFruits =
          pred.stage === 'fruiting' || pred.stage === 'harvest';
        colorTmp.setHex(
          pred.stage === 'harvest' ? vis.ripeFruitHex : vis.youngFruitHex
        );
        const fruitSc = pred.stage === 'fruiting' ? 0.78 : 1.05;
        FRUIT_OFFSETS.forEach(([tx, ty, tz], tIdx) => {
          const instIdx = i * 4 + tIdx;
          tomatoInst.setColorAt(instIdx, colorTmp);
          dummy.position.set(p.x + tx, ty, p.z + tz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(showFruits ? fruitSc : 0.0001);
          dummy.updateMatrix();
          tomatoInst.setMatrixAt(instIdx, dummy.matrix);
        });

        // Ground beacon ring
        colorTmp.setHex(isSelected ? 0xb8e986 : vis.ringHex);
        ringInst.setColorAt(i, colorTmp);
        dummy.position.set(p.x, 0.308, p.z);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.setScalar(isSelected ? 1.24 : 1.0);
        dummy.updateMatrix();
        ringInst.setMatrixAt(i, dummy.matrix);

        // Floating disease alert pin
        colorTmp.setHex(vis.pinHex);
        alertPinInst.setColorAt(i, colorTmp);
        dummy.position.set(p.x, isDiseased ? 1.52 : 0.1, p.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(isDiseased ? 1.0 : 0.0001);
        dummy.updateMatrix();
        alertPinInst.setMatrixAt(i, dummy.matrix);
      }

      stakeInst.instanceMatrix.needsUpdate = true;
      stemInst.instanceMatrix.needsUpdate = true;
      foliageLowInst.instanceMatrix.needsUpdate = true;
      foliageMidInst.instanceMatrix.needsUpdate = true;
      foliageTopInst.instanceMatrix.needsUpdate = true;
      flowerInst.instanceMatrix.needsUpdate = true;
      tomatoInst.instanceMatrix.needsUpdate = true;
      ringInst.instanceMatrix.needsUpdate = true;
      alertPinInst.instanceMatrix.needsUpdate = true;

      if (foliageLowInst.instanceColor)
        foliageLowInst.instanceColor.needsUpdate = true;
      if (foliageMidInst.instanceColor)
        foliageMidInst.instanceColor.needsUpdate = true;
      if (foliageTopInst.instanceColor)
        foliageTopInst.instanceColor.needsUpdate = true;
      if (tomatoInst.instanceColor)
        tomatoInst.instanceColor.needsUpdate = true;
      if (ringInst.instanceColor) ringInst.instanceColor.needsUpdate = true;
      if (alertPinInst.instanceColor)
        alertPinInst.instanceColor.needsUpdate = true;
    };

    const rebuildPlot = (bedsInput: number, rowsInput: number) => {
      disposeGroupResources(plotGroup);
      plotGroup.clear();

      const metrics = getPlotGridMetrics(bedsInput, rowsInput);
      const { bedCount, rowsPerBed, totalSlots } = metrics;
      const bedLength = Math.max(1.8, rowsPerBed * 0.92 + 0.55);
      const bedWidth = 1.48;
      const bedPitch = 2.4;

      const woodMat = new THREE.MeshStandardMaterial({
        color: 0x8f6b47,
        roughness: 0.82,
      });
      const soilMat = new THREE.MeshStandardMaterial({
        color: 0x3b281c,
        roughness: 0.95,
      });
      const holeSoilMat = new THREE.MeshStandardMaterial({
        color: 0x22160f,
        roughness: 0.98,
      });
      const pipeMat = new THREE.MeshStandardMaterial({
        color: 0x222a26,
        roughness: 0.4,
        metalness: 0.25,
      });

      for (let b = 0; b < bedCount; b++) {
        const bx = (b - (bedCount - 1) / 2) * bedPitch;

        const frame = new THREE.Mesh(
          new THREE.BoxGeometry(bedWidth, 0.28, bedLength),
          woodMat
        );
        frame.position.set(bx, 0.14, 0);
        frame.castShadow = true;
        frame.receiveShadow = true;
        plotGroup.add(frame);

        const soil = new THREE.Mesh(
          new THREE.BoxGeometry(bedWidth - 0.14, 0.04, bedLength - 0.14),
          soilMat
        );
        soil.position.set(bx, 0.285, 0);
        soil.receiveShadow = true;
        plotGroup.add(soil);

        [-0.42, 0.42].forEach((colX) => {
          const drip = new THREE.Mesh(
            new THREE.CylinderGeometry(0.014, 0.014, bedLength - 0.2, 6),
            pipeMat
          );
          drip.rotation.x = Math.PI / 2;
          drip.position.set(bx + colX, 0.312, 0);
          plotGroup.add(drip);
        });
      }

      const placements = Array.from({ length: totalSlots }, (_, idx) =>
        getPlantPlacement(idx, bedCount, rowsPerBed)
      );

      // Mulched planting holes (always visible even when empty!)
      const holeInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.14, 0.15, 0.024, 14),
        holeSoilMat,
        totalSlots
      );

      const stakeInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.018, 0.022, 1.32, 6),
        new THREE.MeshStandardMaterial({ color: 0xb59663, roughness: 0.8 }),
        totalSlots
      );
      const stemInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.022, 0.03, 1.12, 7),
        new THREE.MeshStandardMaterial({ color: 0x2f7d40, roughness: 0.65 }),
        totalSlots
      );
      stemInst.castShadow = true;

      const foliageMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.68,
      });
      const tuftGeo = new THREE.IcosahedronGeometry(0.32, 1);

      const foliageLowInst = new THREE.InstancedMesh(
        tuftGeo,
        foliageMat,
        totalSlots
      );
      const foliageMidInst = new THREE.InstancedMesh(
        tuftGeo,
        foliageMat,
        totalSlots
      );
      const foliageTopInst = new THREE.InstancedMesh(
        tuftGeo,
        foliageMat,
        totalSlots
      );
      foliageLowInst.castShadow = true;
      foliageMidInst.castShadow = true;

      const flowerInst = new THREE.InstancedMesh(
        new THREE.OctahedronGeometry(0.038, 0),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0x5c4800,
          roughness: 0.4,
        }),
        totalSlots * 3
      );

      const tomatoInst = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.052, 10, 8),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.24,
          metalness: 0.05,
        }),
        totalSlots * 4
      );

      const ringInst = new THREE.InstancedMesh(
        new THREE.RingGeometry(0.24, 0.31, 24),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          side: THREE.DoubleSide,
        }),
        totalSlots
      );

      const alertPinInst = new THREE.InstancedMesh(
        new THREE.OctahedronGeometry(0.11, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.3,
          metalness: 0.1,
        }),
        totalSlots
      );

      // Invisible raycast cylinders covering both empty holes & full plants
      const hitInst = new THREE.InstancedMesh(
        new THREE.CylinderGeometry(0.38, 0.38, 1.5, 10),
        new THREE.MeshBasicMaterial({ visible: false }),
        totalSlots
      );

      placements.forEach((p, i) => {
        dummy.position.set(p.x, 0.302, p.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        holeInst.setMatrixAt(i, dummy.matrix);

        dummy.position.set(p.x, 0.9, p.z);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        hitInst.setMatrixAt(i, dummy.matrix);

        // Initialize instance colors so WebGL allocates color buffers up front
        colorTmp.setHex(0xffffff);
        foliageLowInst.setColorAt(i, colorTmp);
        foliageMidInst.setColorAt(i, colorTmp);
        foliageTopInst.setColorAt(i, colorTmp);
        ringInst.setColorAt(i, colorTmp);
        alertPinInst.setColorAt(i, colorTmp);
        for (let t = 0; t < 4; t++) {
          tomatoInst.setColorAt(i * 4 + t, colorTmp);
        }
      });

      holeInst.instanceMatrix.needsUpdate = true;
      hitInst.instanceMatrix.needsUpdate = true;

      plotGroup.add(
        holeInst,
        stakeInst,
        stemInst,
        foliageLowInst,
        foliageMidInst,
        foliageTopInst,
        flowerInst,
        tomatoInst,
        ringInst,
        alertPinInst,
        hitInst
      );

      activeLayers = {
        bedCount,
        rowsPerBed,
        totalSlots,
        stakeInst,
        stemInst,
        foliageLowInst,
        foliageMidInst,
        foliageTopInst,
        flowerInst,
        tomatoInst,
        ringInst,
        alertPinInst,
        hitInst,
        placements,
      };

      syncSlotVisuals();
      resetCameraForGrid(bedCount, rowsPerBed);
    };

    rebuildPlotRef.current = rebuildPlot;
    syncVisualsRef.current = syncSlotVisuals;
    resetCameraRef.current = () =>
      resetCameraForGrid(
        layoutRef.current.bedCount,
        layoutRef.current.rowsPerBed
      );
    focusPlantRef.current = (idx: number) => {
      const p = activeLayers?.placements[idx];
      if (!p) return;
      flyTargetRef.pos.set(p.x, 0.55, p.z);
      flyTargetRef.active = true;
    };

    rebuildPlot(layoutRef.current.bedCount, layoutRef.current.rowsPerBed);

    // Raycasting for hover & click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDown: { x: number; y: number } | null = null;
    let lastHoverTs = 0;

    const getHitIndex = (clientX: number, clientY: number): number | null => {
      if (!activeLayers) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(activeLayers.hitInst, false);
      const id = hits[0]?.instanceId;
      return typeof id === 'number' ? id : null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerDown) return;
      const now = performance.now();
      if (now - lastHoverTs < 45) return;
      lastHoverTs = now;
      const idx = getHitIndex(e.clientX, e.clientY);
      setHoveredIndex((prev) => (prev === idx ? prev : idx));
    };

    const onPointerLeave = () => {
      setHoveredIndex(null);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDown = { x: e.clientX, y: e.clientY };
      flyTargetRef.active = false;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown) return;
      const dist = Math.hypot(
        e.clientX - pointerDown.x,
        e.clientY - pointerDown.y
      );
      pointerDown = null;
      if (dist > 6) return;

      const idx = getHitIndex(e.clientX, e.clientY);
      if (idx === null) return;

      setSelectedIndex(idx);
      setPanelTab('slot');
      const mode = toolModeRef.current;
      if (mode === 'plant') {
        plantAtSlot(idx, plantVarietyRef.current, plantDateRef.current);
      } else if (mode === 'disease') {
        if (layoutRef.current.slots[idx]) {
          updateSlotPatch(idx, { disease: brushRef.current });
        } else {
          plantAtSlot(idx, plantVarietyRef.current, plantDateRef.current);
          updateSlotPatch(idx, { disease: brushRef.current });
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;
    let isRunning = false;
    let inViewport = true;

    const renderLoop = () => {
      if (!isRunning) return;
      rafId = requestAnimationFrame(renderLoop);

      const elapsed = clock.elapsedTime;
      clock.getDelta();

      if (activeLayers) {
        const { totalSlots, alertPinInst, ringInst, placements } =
          activeLayers;
        const slotsMap = layoutRef.current.slots;
        const selIdx = selectedIdxRef.current;
        let pinsMoved = false;

        for (let i = 0; i < totalSlots; i++) {
          const slot = slotsMap[i];
          const isDiseased = Boolean(slot && slot.disease !== 'Healthy');
          const p = placements[i]!;

          if (isDiseased) {
            pinsMoved = true;
            dummy.position.set(
              p.x,
              1.5 + Math.sin(elapsed * 3.2 + i) * 0.055,
              p.z
            );
            dummy.rotation.set(0, elapsed * 1.4 + i, 0);
            dummy.scale.setScalar(1.0);
            dummy.updateMatrix();
            alertPinInst.setMatrixAt(i, dummy.matrix);
          }

          if (i === selIdx) {
            dummy.position.set(p.x, 0.308, p.z);
            dummy.rotation.set(-Math.PI / 2, 0, 0);
            dummy.scale.setScalar(1.22 + Math.sin(elapsed * 4.2) * 0.07);
            dummy.updateMatrix();
            ringInst.setMatrixAt(i, dummy.matrix);
            ringInst.instanceMatrix.needsUpdate = true;
          }
        }
        if (pinsMoved) {
          alertPinInst.instanceMatrix.needsUpdate = true;
        }
      }

      if (flyTargetRef.active) {
        controls.target.lerp(flyTargetRef.pos, 0.14);
        if (controls.target.distanceTo(flyTargetRef.pos) < 0.02) {
          flyTargetRef.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    const syncLoop = () => {
      const shouldRun = inViewport && !document.hidden;
      if (shouldRun && !isRunning) {
        isRunning = true;
        clock.getDelta();
        rafId = requestAnimationFrame(renderLoop);
      } else if (!shouldRun && isRunning) {
        isRunning = false;
        cancelAnimationFrame(rafId);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const onVisibility = () => syncLoop();
    document.addEventListener('visibilitychange', onVisibility);
    syncLoop();

    return () => {
      isRunning = false;
      cancelAnimationFrame(rafId);
      rebuildPlotRef.current = null;
      syncVisualsRef.current = null;
      resetCameraRef.current = null;
      focusPlantRef.current = null;
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      disposeGroupResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [plantAtSlot, updateSlotPatch]);

  // Rebuild bed & hole geometry only when bedCount or rowsPerBed changes
  useEffect(() => {
    rebuildPlotRef.current?.(layout.bedCount, layout.rowsPerBed);
  }, [layout.bedCount, layout.rowsPerBed]);

  // Sync growth stages, fruits, flowers, and disease markers instantaneously
  useEffect(() => {
    syncVisualsRef.current?.();
  }, [layout.slots, safeSelectedIndex, previewDays]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const todayIso = getTodayIsoDate();

  return (
    <Card
      className={cn(
        'p-4 sm:p-5',
        isFullscreen &&
          'fixed inset-3 z-50 flex flex-col overflow-y-auto shadow-2xl'
      )}
    >
      {/* 1. Compact 4-Metric Summary Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E6E8E3] bg-[#F7F9F6] px-3.5 py-2.5">
          <p className="text-[11px] font-medium text-[#718078]">
            Petak Ditanami
          </p>
          <p className="mt-0.5 font-display text-xl font-semibold text-[#18231D] tabular-nums">
            {summary.planted}
            <span className="text-xs font-normal text-[#718078]">
              /{summary.total}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-[#BFE4CE] bg-[#ECFDF5] px-3.5 py-2.5">
          <p className="text-[11px] font-medium text-[#15803D]">
            Muncul Buah / Panen
          </p>
          <p className="mt-0.5 font-display text-xl font-semibold text-[#14532D] tabular-nums">
            {summary.fruitingOrReady > 0
              ? `${summary.fruitingOrReady} pohon`
              : summary.nextFruitDays !== null
                ? `~${summary.nextFruitDays} hr lagi`
                : 'Belum tanam'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6E8E3] bg-[#F7F9F6] px-3.5 py-2.5">
          <p className="text-[11px] font-medium text-[#718078]">
            Kesehatan Kebun
          </p>
          <p className="mt-0.5 font-display text-xl font-semibold text-[#174C38] tabular-nums">
            {summary.planted > 0 ? `${summary.healthyPct}%` : '—'}
          </p>
        </div>

        <div
          className={cn(
            'rounded-2xl border px-3.5 py-2.5',
            summary.diseased > 0
              ? 'border-[#F3C5C4] bg-[#FEF2F2]'
              : 'border-[#E6E8E3] bg-[#F7F9F6]'
          )}
        >
          <p
            className={cn(
              'text-[11px] font-medium',
              summary.diseased > 0 ? 'text-[#B91C1C]' : 'text-[#718078]'
            )}
          >
            Perlu Perhatian
          </p>
          <p
            className={cn(
              'mt-0.5 font-display text-xl font-semibold tabular-nums',
              summary.diseased > 0 ? 'text-[#7F1D1D]' : 'text-[#18231D]'
            )}
          >
            {summary.diseased}
            <span className="ml-1 text-xs font-normal opacity-75">pohon</span>
          </p>
        </div>
      </div>

      {/* 2. Main 12-Col Workspace: 3D Garden Left (8 Cols) + Guided Panel Right (4 Cols) */}
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-12">
        {/* LEFT: 3D Viewport + Floating Controls + Time Slider */}
        <div className="lg:col-span-8 space-y-2.5">
          <div className="relative h-[400px] sm:h-[490px] w-full overflow-hidden rounded-2xl border border-[#DCE3D9] bg-[#E4EFE6]">
            {webglUnsupported ? (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <AlertTriangle className="h-8 w-8 text-[#D99A35]" />
                <p className="mt-2 text-sm font-semibold text-[#18231D]">
                  Browser tidak mendukung WebGL 3D
                </p>
                <p className="mt-1 max-w-sm text-xs text-[#66766D]">
                  Anda tetap dapat menanam bibit dan memantau prediksi muncul
                  buah melalui panel di kanan.
                </p>
              </div>
            ) : (
              <div
                ref={mountRef}
                aria-label={`Visualisasi 3D ${farmName}`}
                className={cn(
                  'h-full w-full',
                  hoveredIndex !== null
                    ? 'cursor-pointer'
                    : 'cursor-grab active:cursor-grabbing'
                )}
              />
            )}

            {/* Top Floating Bar inside 3D: Hover Status (Left) + Camera Buttons (Right) */}
            <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
              <div className="inline-flex max-w-[75%] items-center gap-2 rounded-full border border-white/80 bg-white/92 px-3 py-1.5 text-xs font-medium text-[#18231D] shadow-sm backdrop-blur-sm">
                {hoveredPlacement ? (
                  hoveredSlot && hoveredPhenology ? (
                    <>
                      <span
                        className={cn(
                          'h-2 w-2 shrink-0 rounded-full',
                          DISEASE_VISUALS[hoveredSlot.disease].dotClass
                        )}
                      />
                      <span className="truncate">
                        <strong>{hoveredPlacement.label}</strong> ·{' '}
                        {TOMATO_VARIETIES[hoveredSlot.variety].name} (
                        {hoveredPhenology.hst} HST ·{' '}
                        {hoveredPhenology.stageLabel})
                      </span>
                    </>
                  ) : (
                    <span className="truncate">
                      <strong>{hoveredPlacement.label}</strong> · Lubang Kosong
                      {toolMode === 'plant'
                        ? ' (Klik untuk langsung tanam)'
                        : ' (Klik untuk pilih)'}
                    </span>
                  )
                ) : (
                  <span className="truncate">
                    {toolMode === 'plant'
                      ? `Mode Tanam Cepat (${TOMATO_VARIETIES[plantVariety].name}) · Klik lubang di 3D`
                      : toolMode === 'disease'
                        ? `Mode Tandai Cepat (${DISEASE_GUIDES[brushDisease].indonesianName.split(' (')[0]}) · Klik pohon di 3D`
                        : 'Klik petak di 3D untuk pilih · Seret untuk putar'}
                  </span>
                )}
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  title="Reset sudut pandang kamera"
                  onClick={() => resetCameraRef.current?.()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/80 bg-white/92 px-3 text-xs font-medium text-[#18231D] shadow-sm backdrop-blur-sm hover:bg-white cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
                <button
                  type="button"
                  title={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
                  onClick={() => setIsFullscreen((prev) => !prev)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/80 bg-white/92 px-3 text-xs font-medium text-[#18231D] shadow-sm backdrop-blur-sm hover:bg-white cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">
                    {isFullscreen ? 'Tutup' : 'Penuh'}
                  </span>
                </button>
              </div>
            </div>

            {/* Bottom Floating Bar inside 3D: Stage Legend (Left) + 3-Mode Switcher (Right) */}
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2">
              <div className="hidden sm:inline-flex items-center gap-2.5 rounded-full border border-white/80 bg-white/92 px-3 py-1.5 text-[11px] font-medium text-[#5E6D64] shadow-sm backdrop-blur-sm">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#A38F78]" />
                  Kosong
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#5CC968]" />
                  Bibit
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#FACC15]" />
                  Bunga
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#7BC244]" />
                  Buah
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#D93829]" />
                  Panen
                </span>
              </div>

              <div className="pointer-events-auto inline-flex rounded-full border border-white/80 bg-white/95 p-1 shadow-md backdrop-blur-sm">
                {(
                  [
                    {
                      id: 'select',
                      label: 'Pilih Petak',
                      icon: MousePointerClick,
                    },
                    {
                      id: 'plant',
                      label: 'Tanam Cepat',
                      icon: Sprout,
                    },
                    {
                      id: 'disease',
                      label: 'Tandai Cepat',
                      icon: Paintbrush,
                    },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  const active = toolMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setToolMode(m.id)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer',
                        active
                          ? 'bg-[#174C38] text-white'
                          : 'text-[#5E6D64] hover:text-[#18231D]'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Slim Quick-Brush Strip ONLY when Tanam Cepat or Tandai Cepat is active */}
          {toolMode === 'plant' && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#BFE4CE] bg-[#ECFDF5]/75 px-3.5 py-2">
              <span className="text-xs font-semibold text-[#174C38]">
                Kuas Tanam Cepat:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Pilih varietas tanam cepat"
                  value={plantVariety}
                  onChange={(e) =>
                    setPlantVariety(e.target.value as TomatoVarietyId)
                  }
                  className="h-8 rounded-full border border-[#BFE4CE] bg-white px-3 text-xs font-semibold text-[#18231D] focus:outline-none cursor-pointer"
                >
                  {TOMATO_VARIETY_LIST.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} (Buah ~{v.fruitSetDays} HST)
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  aria-label="Tanggal tanam cepat"
                  value={plantDate}
                  max={todayIso}
                  onChange={(e) => setPlantDate(e.target.value || todayIso)}
                  className="h-8 rounded-full border border-[#BFE4CE] bg-white px-3 text-xs font-medium text-[#18231D] focus:outline-none cursor-pointer"
                />
              </div>
            </div>
          )}

          {toolMode === 'disease' && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#DCE5DA] bg-[#F7F9F6] px-3 py-2">
              <span className="mr-1 text-xs font-semibold text-[#18231D]">
                Kuas Penyakit:
              </span>
              {TOMATO_DISEASE_CLASSES.map((cls) => {
                const vis = DISEASE_VISUALS[cls];
                const active = brushDisease === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setBrushDisease(cls)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer',
                      active
                        ? 'border-[#174C38] bg-[#174C38] text-white'
                        : 'border-[#DCE3D9] bg-white text-[#18231D] hover:bg-[#EFF2EC]'
                    )}
                  >
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full',
                        active ? 'bg-[#B8E986]' : vis.dotClass
                      )}
                    />
                    {DISEASE_GUIDES[cls].indonesianName.split(' (')[0]}
                  </button>
                );
              })}
            </div>
          )}

          {/* Clean Compact Time-Simulation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6E8E3] bg-[#F8FAF7] px-3.5 py-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#174C38]" />
              <span className="text-xs font-medium text-[#5E6D64]">
                Simulasi Waktu Tumbuh:
              </span>
              <span className="text-xs font-semibold text-[#174C38] tabular-nums">
                {previewDays === 0
                  ? 'Hari Ini'
                  : `+${previewDays} hari (${formatShortIdDate(offsetIsoDate(todayIso, previewDays))})`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="range"
                aria-label="Geser hari ke depan untuk melihat pertumbuhan"
                min={0}
                max={75}
                value={previewDays}
                onChange={(e) => setPreviewDays(Number(e.target.value))}
                className="w-36 sm:w-48 accent-[#174C38] cursor-pointer"
              />
              {previewDays > 0 && (
                <button
                  type="button"
                  onClick={() => setPreviewDays(0)}
                  className="rounded-full border border-[#DCE3D9] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#18231D] hover:bg-[#EFF2EC] cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: Clean 2-Tab Control Panel (Detail Petak vs Atur Lahan) */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {/* 2-Tab Switcher */}
          <div className="grid grid-cols-2 rounded-2xl border border-[#DCE3D9] bg-[#F3F5F1] p-1">
            <button
              type="button"
              onClick={() => setPanelTab('slot')}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer',
                panelTab === 'slot'
                  ? 'bg-white text-[#18231D] shadow-xs'
                  : 'text-[#5E6D64] hover:text-[#18231D]'
              )}
            >
              <Sprout className="h-3.5 w-3.5 text-[#174C38]" />
              Detail Petak ({selectedPlacement.label})
            </button>
            <button
              type="button"
              onClick={() => setPanelTab('setup')}
              className={cn(
                'inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all cursor-pointer',
                panelTab === 'setup'
                  ? 'bg-white text-[#18231D] shadow-xs'
                  : 'text-[#5E6D64] hover:text-[#18231D]'
              )}
            >
              <Settings2 className="h-3.5 w-3.5 text-[#174C38]" />
              Atur Lahan ({layout.bedCount} Bed)
            </button>
          </div>

          {panelTab === 'slot' ? (
            /* TAB 1: SELECTED PLANT / HOLE INSPECTOR */
            <div className="rounded-2xl border border-[#E2E8DF] bg-[#F7F9F6] p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium text-[#718078]">
                    Bedengan {selectedPlacement.bedIndex + 1} · Petak{' '}
                    {safeSelectedIndex + 1}/{gridMetrics.totalSlots}
                  </p>
                  <h3 className="text-base font-semibold text-[#18231D]">
                    Petak {selectedPlacement.label}
                  </h3>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Petak sebelumnya"
                    onClick={() => {
                      const prev =
                        (safeSelectedIndex - 1 + gridMetrics.totalSlots) %
                        gridMetrics.totalSlots;
                      setSelectedIndex(prev);
                      focusPlantRef.current?.(prev);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DCE3D9] bg-white text-[#18231D] hover:bg-[#EFF2EC] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Petak berikutnya"
                    onClick={() => {
                      const next =
                        (safeSelectedIndex + 1) % gridMetrics.totalSlots;
                      setSelectedIndex(next);
                      focusPlantRef.current?.(next);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DCE3D9] bg-white text-[#18231D] hover:bg-[#EFF2EC] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {!selectedSlot || !selectedPhenology ? (
                /* EMPTY HOLE STATE */
                <div className="mt-3.5 rounded-2xl border border-[#DCE5DA] bg-white p-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#ECFDF5] text-[#174C38]">
                      <Sprout className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#18231D]">
                        Lubang Belum Ditanami
                      </p>
                      <p className="text-xs text-[#66766D]">
                        Pilih bibit & tanggal tanam untuk petak ini.
                      </p>
                    </div>
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#5E6D64]">
                        Varietas Bibit Tomat
                      </label>
                      <select
                        value={plantVariety}
                        onChange={(e) =>
                          setPlantVariety(e.target.value as TomatoVarietyId)
                        }
                        className="h-9 w-full rounded-xl border border-[#DCE3D9] bg-[#F7F9F6] px-3 text-xs font-semibold text-[#18231D] focus:border-[#174C38] focus:outline-none"
                      >
                        {TOMATO_VARIETY_LIST.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name} (Buah ~{v.fruitSetDays} HST)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#5E6D64]">
                        Tanggal Tanam Pindah
                      </label>
                      <input
                        type="date"
                        value={plantDate}
                        max={todayIso}
                        onChange={(e) =>
                          setPlantDate(e.target.value || todayIso)
                        }
                        className="h-9 w-full rounded-xl border border-[#DCE3D9] bg-[#F7F9F6] px-3 text-xs font-medium text-[#18231D] focus:border-[#174C38] focus:outline-none"
                      />
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    className="mt-4 w-full rounded-full"
                    onClick={() =>
                      plantAtSlot(safeSelectedIndex, plantVariety, plantDate)
                    }
                    leftIcon={<Sprout className="h-4 w-4" />}
                  >
                    Tanam Bibit di {selectedPlacement.label}
                  </Button>
                </div>
              ) : (
                /* PLANTED STATE */
                <div className="mt-3 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <Badge tone={DISEASE_VISUALS[selectedDisease].badgeTone}>
                      {selectedGuide.indonesianName.split(' (')[0]}
                    </Badge>
                    <span className="rounded-full bg-[#174C38]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#174C38] tabular-nums">
                      {selectedPhenology.hst} HST ·{' '}
                      {selectedPhenology.stageLabel}
                    </span>
                  </div>

                  {/* Fruiting & Harvest Prediction Box */}
                  <div className="rounded-2xl border border-[#CBE4D2] bg-white p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174C38]">
                        <Sparkles className="h-3.5 w-3.5 text-[#269B68]" />
                        Estimasi Muncul Buah & Panen
                      </span>
                      <span className="text-[11px] font-semibold text-[#174C38] tabular-nums">
                        {selectedPhenology.progressPct}%
                      </span>
                    </div>

                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E8EFE9]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#4ADE80] via-[#269B68] to-[#174C38] transition-all duration-300"
                        style={{ width: `${selectedPhenology.progressPct}%` }}
                      />
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#5E6D64]">Muncul Bunga</span>
                        <span className="font-semibold text-[#18231D] tabular-nums">
                          {selectedPhenology.daysToFlower === 0
                            ? 'Sudah berbunga'
                            : `${selectedPhenology.daysToFlower} hr lagi (${formatShortIdDate(selectedPhenology.flowerDate)})`}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-lg bg-[#ECFDF5] px-2 py-1">
                        <span className="font-semibold text-[#14532D]">
                          Muncul Buah
                        </span>
                        <span className="font-semibold text-[#15803D] tabular-nums">
                          {selectedPhenology.daysToFruitSet === 0
                            ? 'Sudah muncul buah!'
                            : `${selectedPhenology.daysToFruitSet} hr lagi (${formatShortIdDate(selectedPhenology.fruitSetDate)})`}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[#5E6D64]">Siap Panen</span>
                        <span className="font-semibold text-[#18231D] tabular-nums">
                          {selectedPhenology.daysToHarvest === 0
                            ? 'Siap dipanen!'
                            : `${selectedPhenology.daysToHarvest} hr lagi (${formatShortIdDate(selectedPhenology.harvestDate)})`}
                        </span>
                      </div>
                    </div>

                    {selectedPhenology.stressDelayDays > 0 && (
                      <p className="mt-2 border-t border-[#E6E8E3] pt-1.5 text-[11px] text-[#B45309]">
                        Gejala penyakit dapat menunda muncul buah sekitar +
                        {selectedPhenology.stressDelayDays} hari.
                      </p>
                    )}
                  </div>

                  {/* Variety & Planting Date */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#5E6D64]">
                        Varietas
                      </label>
                      <select
                        value={selectedSlot.variety}
                        onChange={(e) =>
                          updateSlotPatch(safeSelectedIndex, {
                            variety: e.target.value as TomatoVarietyId,
                          })
                        }
                        className="h-8.5 w-full rounded-xl border border-[#DCE3D9] bg-white px-2.5 text-xs font-semibold text-[#18231D] focus:border-[#174C38] focus:outline-none"
                      >
                        {TOMATO_VARIETY_LIST.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[#5E6D64]">
                        Tgl Tanam
                      </label>
                      <input
                        type="date"
                        value={selectedSlot.plantedAt}
                        max={todayIso}
                        onChange={(e) =>
                          updateSlotPatch(safeSelectedIndex, {
                            plantedAt: e.target.value || todayIso,
                          })
                        }
                        className="h-8.5 w-full rounded-xl border border-[#DCE3D9] bg-white px-2.5 text-xs font-medium text-[#18231D] focus:border-[#174C38] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Disease Status Selector */}
                  <div>
                    <p className="mb-1.5 text-xs font-semibold text-[#18231D]">
                      Kondisi Daun Tanaman Ini
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {TOMATO_DISEASE_CLASSES.map((cls) => {
                        const vis = DISEASE_VISUALS[cls];
                        const active = selectedDisease === cls;
                        return (
                          <button
                            key={cls}
                            type="button"
                            onClick={() =>
                              updateSlotPatch(safeSelectedIndex, {
                                disease: cls,
                              })
                            }
                            className={cn(
                              'flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-left text-xs font-medium transition-all cursor-pointer',
                              active
                                ? 'border-[#174C38] bg-[#174C38] text-white shadow-xs'
                                : 'border-[#DCE3D9] bg-white text-[#18231D] hover:border-[#B8CABA]'
                            )}
                          >
                            <span
                              className={cn(
                                'h-2 w-2 shrink-0 rounded-full',
                                active ? 'bg-[#B8E986]' : vis.dotClass
                              )}
                            />
                            <span className="truncate">
                              {DISEASE_GUIDES[cls].indonesianName.split(' (')[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder="Catatan singkat tanaman ini..."
                    value={selectedSlot.note ?? ''}
                    onChange={(e) =>
                      updateSlotPatch(safeSelectedIndex, {
                        note: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#DCE3D9] bg-white px-3 py-2 text-xs text-[#18231D] placeholder:text-[#9AA49D] focus:border-[#174C38] focus:outline-none"
                  />

                  <div className="flex items-center justify-between gap-2 border-t border-[#E6E8E3] pt-2.5">
                    <Link
                      to="/diagnosis"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#174C38] hover:underline"
                    >
                      <ScanLine className="h-3.5 w-3.5" />
                      Scan Daun AI
                    </Link>
                    <button
                      type="button"
                      onClick={() => clearSlot(safeSelectedIndex)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#F3C5C4] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Cabut Tanaman
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* TAB 2: GARDEN SETUP & BULK ACTIONS */
            <div className="space-y-3">
              {/* Step 1: Customize Bed & Slot Count */}
              <div className="rounded-2xl border border-[#E2E8DF] bg-[#F7F9F6] p-4 space-y-3">
                <div>
                  <p className="text-xs font-semibold text-[#18231D]">
                    1. Atur Ukuran Bedengan
                  </p>
                  <p className="text-[11px] text-[#66766D]">
                    Sesuaikan jumlah bedengan dan lubang tanam kebun Anda.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between rounded-xl border border-[#DCE3D9] bg-white px-3 py-2">
                    <span className="text-xs font-medium text-[#18231D]">
                      Jumlah Bedengan
                    </span>
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={layout.bedCount <= MIN_BEDS}
                        onClick={() =>
                          updateGridDimensions(
                            layout.bedCount - 1,
                            layout.rowsPerBed
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DCE3D9] text-[#18231D] hover:bg-[#EFF2EC] disabled:opacity-35 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {layout.bedCount}
                      </span>
                      <button
                        type="button"
                        disabled={layout.bedCount >= MAX_BEDS}
                        onClick={() =>
                          updateGridDimensions(
                            layout.bedCount + 1,
                            layout.rowsPerBed
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DCE3D9] text-[#18231D] hover:bg-[#EFF2EC] disabled:opacity-35 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#DCE3D9] bg-white px-3 py-2">
                    <span className="text-xs font-medium text-[#18231D]">
                      Lubang per Bedengan
                    </span>
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={layout.rowsPerBed <= MIN_ROWS_PER_BED}
                        onClick={() =>
                          updateGridDimensions(
                            layout.bedCount,
                            layout.rowsPerBed - 1
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DCE3D9] text-[#18231D] hover:bg-[#EFF2EC] disabled:opacity-35 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {layout.rowsPerBed * 2}
                      </span>
                      <button
                        type="button"
                        disabled={layout.rowsPerBed >= MAX_ROWS_PER_BED}
                        onClick={() =>
                          updateGridDimensions(
                            layout.bedCount,
                            layout.rowsPerBed + 1
                          )
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DCE3D9] text-[#18231D] hover:bg-[#EFF2EC] disabled:opacity-35 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2: Bulk Plant / Reset */}
              <div className="rounded-2xl border border-[#E2E8DF] bg-[#F7F9F6] p-4 space-y-3">
                <div>
                  <p className="text-xs font-semibold text-[#18231D]">
                    2. Tanam Serentak / Reset Lahan
                  </p>
                  <p className="text-[11px] text-[#66766D]">
                    Isi seluruh petak kosong sekaligus dengan varietas pilihan.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={plantVariety}
                    onChange={(e) =>
                      setPlantVariety(e.target.value as TomatoVarietyId)
                    }
                    className="h-9 rounded-xl border border-[#DCE3D9] bg-white px-2.5 text-xs font-semibold text-[#18231D]"
                  >
                    {TOMATO_VARIETY_LIST.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={plantDate}
                    max={todayIso}
                    onChange={(e) => setPlantDate(e.target.value || todayIso)}
                    className="h-9 rounded-xl border border-[#DCE3D9] bg-white px-2.5 text-xs font-medium text-[#18231D]"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={summary.empty === 0}
                    className="w-full rounded-full"
                    onClick={plantAllEmptySlots}
                    leftIcon={<Sprout className="h-3.5 w-3.5" />}
                  >
                    {summary.empty > 0
                      ? `Tanam Semua Petak Kosong (${summary.empty})`
                      : 'Semua Petak Sudah Terisi'}
                  </Button>

                  {summary.planted > 0 && (
                    <button
                      type="button"
                      onClick={clearEntirePlot}
                      className="inline-flex h-8.5 w-full items-center justify-center gap-1.5 rounded-full border border-[#F3C5C4] bg-white text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Kosongkan Seluruh Lahan
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Compact Diseased Quick-Jump Card (only shown when diseased > 0, or subtle status) */}
          {summary.diseased > 0 && (
            <div className="rounded-2xl border border-[#F3C5C4] bg-[#FEF2F2]/60 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold text-[#991B1B]">
                  Tanaman Bergejala ({summary.diseased})
                </h4>
                <button
                  type="button"
                  onClick={cureAllDiseased}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#174C38] hover:underline cursor-pointer"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  Pulihkan Semua
                </button>
              </div>

              <div className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                {summary.diseasedIndices.map((idx) => {
                  const p = getPlantPlacement(
                    idx,
                    layout.bedCount,
                    layout.rowsPerBed
                  );
                  const d = layout.slots[idx]?.disease ?? 'Healthy';
                  const vis = DISEASE_VISUALS[d];
                  const active = idx === safeSelectedIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedIndex(idx);
                        setPanelTab('slot');
                        focusPlantRef.current?.(idx);
                      }}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer',
                        active
                          ? 'border-[#174C38] bg-[#174C38] text-white'
                          : 'border-[#E2E8DF] bg-white text-[#18231D] hover:bg-[#EFF2EC]'
                      )}
                    >
                      <span
                        className={cn(
                          'h-2 w-2 rounded-full',
                          active ? 'bg-[#B8E986]' : vis.dotClass
                        )}
                      />
                      <span>{p.label}</span>
                      <span className="opacity-75">
                        · {DISEASE_GUIDES[d].indonesianName.split(' (')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
