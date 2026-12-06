import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AlertTriangle, Rotate3d } from 'lucide-react';
import {
  TRUSS_FRUIT_LOCAL_OFFSETS,
  createCurvedTomatoLeafGeometry,
  createSoilTexture,
  createTomatoCalyxGeometry,
  createTomatoFlowerGeometry,
  createTomatoFruitGeometry,
  createTomatoLeafletTexture,
  createTomatoTrussStemGeometry,
  createWoodGrainTexture,
} from './buildFarmPlotEnvironment';

export type EducationLessonId = 'photo' | 'humidity' | 'watering';

interface SharedAssets {
  leafGeo: THREE.BufferGeometry;
  trussStemGeo: THREE.BufferGeometry;
  fruitGeo: THREE.BufferGeometry;
  calyxGeo: THREE.BufferGeometry;
  flowerGeo: THREE.BufferGeometry;
  woodTex: THREE.CanvasTexture;
  soilTex: THREE.CanvasTexture;
  leafletTex: THREE.CanvasTexture;
  stemMat: THREE.MeshStandardMaterial;
  bambooMat: THREE.MeshStandardMaterial;
  twineMat: THREE.MeshStandardMaterial;
  pruneScarMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  soilMat: THREE.MeshStandardMaterial;
  leafMatBright: THREE.MeshStandardMaterial;
  leafMatDeep: THREE.MeshStandardMaterial;
  leafMatMid: THREE.MeshStandardMaterial;
  ripeFruitMat: THREE.MeshPhysicalMaterial;
  ripeningFruitMat: THREE.MeshPhysicalMaterial;
  flowerMat: THREE.MeshStandardMaterial;
}

interface PlantBuildOptions {
  x?: number;
  z?: number;
  yaw?: number;
  scale?: number;
  prunedLower?: boolean;
  withBambooStake?: boolean;
  fruitCount?: 1 | 2;
}

function buildSoilBed(
  width: number,
  depth: number,
  height: number,
  assets: SharedAssets
): THREE.Group {
  const bed = new THREE.Group();

  // Base meadow ground ring
  const groundMat = new THREE.MeshStandardMaterial({
    color: '#dce6d8',
    roughness: 0.96,
    metalness: 0,
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.004;
  ground.receiveShadow = true;
  bed.add(ground);

  // Dark volcanic soil mound inside frame
  const soilHeight = height * 0.88;
  const soil = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.08, soilHeight, depth - 0.08),
    assets.soilMat
  );
  soil.position.y = soilHeight / 2;
  soil.receiveShadow = true;
  soil.castShadow = true;
  bed.add(soil);

  // Timber border planks (front, back, left, right)
  const plankThickness = 0.055;
  const fbGeo = new THREE.BoxGeometry(width, height, plankThickness);
  const lrGeo = new THREE.BoxGeometry(
    plankThickness,
    height,
    depth - plankThickness * 2
  );

  const frontPlank = new THREE.Mesh(fbGeo, assets.woodMat);
  frontPlank.position.set(0, height / 2, depth / 2 - plankThickness / 2);
  frontPlank.castShadow = true;
  frontPlank.receiveShadow = true;
  bed.add(frontPlank);

  const backPlank = new THREE.Mesh(fbGeo, assets.woodMat);
  backPlank.position.set(0, height / 2, -depth / 2 + plankThickness / 2);
  backPlank.castShadow = true;
  backPlank.receiveShadow = true;
  bed.add(backPlank);

  const leftPlank = new THREE.Mesh(lrGeo, assets.woodMat);
  leftPlank.position.set(-width / 2 + plankThickness / 2, height / 2, 0);
  leftPlank.castShadow = true;
  leftPlank.receiveShadow = true;
  bed.add(leftPlank);

  const rightPlank = new THREE.Mesh(lrGeo, assets.woodMat);
  rightPlank.position.set(width / 2 - plankThickness / 2, height / 2, 0);
  rightPlank.castShadow = true;
  rightPlank.receiveShadow = true;
  bed.add(rightPlank);

  // Organic soil crumbs & mulch texture pebbles on top surface
  const crumbMat = new THREE.MeshStandardMaterial({
    color: '#4a3525',
    roughness: 0.95,
    metalness: 0,
  });
  const crumbGeo = new THREE.DodecahedronGeometry(0.018, 0);
  const crumbCount = Math.round(width * 22);
  for (let i = 0; i < crumbCount; i++) {
    const rx = (((i * 73) % 100) / 100 - 0.5) * (width - 0.24);
    const rz = (((i * 137) % 100) / 100 - 0.5) * (depth - 0.24);
    const crumb = new THREE.Mesh(crumbGeo, crumbMat);
    crumb.position.set(rx, soilHeight + 0.004, rz);
    crumb.scale.set(
      0.7 + (i % 4) * 0.22,
      0.45 + (i % 3) * 0.15,
      0.8 + (i % 3) * 0.2
    );
    crumb.rotation.set(i * 0.6, i * 1.1, 0);
    crumb.receiveShadow = true;
    bed.add(crumb);
  }

  return bed;
}

function buildCompoundLeafBranch(
  length: number,
  assets: SharedAssets,
  leafMat: THREE.MeshStandardMaterial,
  scale = 1
): THREE.Group {
  const branch = new THREE.Group();

  // Petiole rachis stem arching outward along +X
  const rachisCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(length * 0.42, 0.018, 0),
    new THREE.Vector3(length * 0.85, -0.015, 0),
  ]);
  const rachis = new THREE.Mesh(
    new THREE.TubeGeometry(rachisCurve, 8, 0.0055 * scale, 5, false),
    assets.stemMat
  );
  rachis.castShadow = true;
  branch.add(rachis);

  // Paired lateral leaflets
  const pairs = [
    { x: length * 0.28, yaw: 0.85, pitch: 0.15, s: 0.72 * scale },
    { x: length * 0.28, yaw: -0.85, pitch: 0.15, s: 0.72 * scale },
    { x: length * 0.58, yaw: 0.75, pitch: 0.08, s: 0.86 * scale },
    { x: length * 0.58, yaw: -0.75, pitch: 0.08, s: 0.86 * scale },
  ];

  pairs.forEach((p) => {
    const leaflet = new THREE.Mesh(assets.leafGeo, leafMat);
    leaflet.position.set(p.x, 0.006, 0);
    leaflet.rotation.set(0.18, p.yaw, p.pitch);
    leaflet.scale.setScalar(p.s);
    leaflet.castShadow = true;
    leaflet.receiveShadow = true;
    branch.add(leaflet);
  });

  // Terminal leaflet at tip
  const terminal = new THREE.Mesh(assets.leafGeo, leafMat);
  terminal.position.set(length * 0.8, -0.012, 0);
  terminal.rotation.set(0, 0, -0.18);
  terminal.scale.setScalar(0.95 * scale);
  terminal.castShadow = true;
  terminal.receiveShadow = true;
  branch.add(terminal);

  return branch;
}

function buildFruitingTruss(
  assets: SharedAssets,
  ripeRatio = 0.8
): THREE.Group {
  const truss = new THREE.Group();
  const vine = new THREE.Mesh(assets.trussStemGeo, assets.stemMat);
  vine.castShadow = true;
  truss.add(vine);

  TRUSS_FRUIT_LOCAL_OFFSETS.forEach(([fx, fy, fz, relScale], idx) => {
    const fruitGroup = new THREE.Group();
    fruitGroup.position.set(fx, fy, fz);
    fruitGroup.scale.setScalar(relScale * 0.92);

    const isRipe = idx / TRUSS_FRUIT_LOCAL_OFFSETS.length < ripeRatio;
    const berry = new THREE.Mesh(
      assets.fruitGeo,
      isRipe ? assets.ripeFruitMat : assets.ripeningFruitMat
    );
    berry.castShadow = true;
    berry.receiveShadow = true;
    fruitGroup.add(berry);

    const calyx = new THREE.Mesh(assets.calyxGeo, assets.stemMat);
    calyx.position.y = 0.044;
    calyx.castShadow = true;
    fruitGroup.add(calyx);

    truss.add(fruitGroup);
  });

  return truss;
}

function buildDetailedTomatoPlant(
  assets: SharedAssets,
  opts: PlantBuildOptions = {}
): { group: THREE.Group; canopyPivot: THREE.Group; heroLeaf?: THREE.Group } {
  const {
    x = 0,
    z = 0,
    yaw = 0,
    scale = 1,
    prunedLower = false,
    withBambooStake = true,
    fruitCount = 2,
  } = opts;

  const root = new THREE.Group();
  root.position.set(x, 0, z);
  root.rotation.y = yaw;
  root.scale.setScalar(scale);

  // Subtle dark soil collar mound at stem base
  const mound = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.045, 16),
    assets.soilMat
  );
  mound.position.y = 0.02;
  mound.receiveShadow = true;
  root.add(mound);

  // Bamboo stake + natural rings + twine ties
  if (withBambooStake) {
    const stakeGroup = new THREE.Group();
    stakeGroup.position.set(-0.045, 0, -0.045);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.014, 1.18, 10),
      assets.bambooMat
    );
    pole.position.y = 0.59;
    pole.castShadow = true;
    pole.receiveShadow = true;
    stakeGroup.add(pole);

    // Bamboo internode ridges
    [0.24, 0.52, 0.8, 1.04].forEach((ny) => {
      const node = new THREE.Mesh(
        new THREE.TorusGeometry(0.0135, 0.0028, 6, 12),
        assets.bambooMat
      );
      node.rotation.x = Math.PI / 2;
      node.position.y = ny;
      stakeGroup.add(node);
    });

    root.add(stakeGroup);

    // Garden twine loops binding stem to bamboo stake
    [0.36, 0.68].forEach((ty) => {
      const tie = new THREE.Mesh(
        new THREE.TorusGeometry(0.036, 0.0032, 6, 16),
        assets.twineMat
      );
      tie.rotation.x = Math.PI / 2;
      tie.position.set(-0.022, ty, -0.022);
      tie.rotation.z = 0.78;
      root.add(tie);
    });
  }

  // Organic curved main stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.01, 0.28, 0.006),
    new THREE.Vector3(-0.008, 0.62, -0.008),
    new THREE.Vector3(0.008, 0.94, 0.005),
    new THREE.Vector3(0, 1.08, 0),
  ]);
  const mainStem = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 18, 0.015, 8, false),
    assets.stemMat
  );
  mainStem.castShadow = true;
  mainStem.receiveShadow = true;
  root.add(mainStem);

  const canopyPivot = new THREE.Group();
  root.add(canopyPivot);

  if (prunedLower) {
    // Neat small pruning stubs on lower 25 cm clean stem
    [
      { y: 0.13, yaw: 0.4 },
      { y: 0.22, yaw: -2.2 },
    ].forEach((stub) => {
      const scar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.007, 0.028, 6),
        assets.pruneScarMat
      );
      scar.position.set(
        Math.cos(stub.yaw) * 0.018,
        stub.y,
        Math.sin(stub.yaw) * 0.018
      );
      scar.rotation.z = -Math.PI / 3;
      scar.rotation.y = stub.yaw;
      canopyPivot.add(scar);
    });
  } else {
    // Lower foliage whorl (present when NOT pruned)
    const lowerBranches = [
      { y: 0.17, yaw: 0.3, len: 0.26, mat: assets.leafMatDeep, s: 0.85 },
      { y: 0.23, yaw: 2.3, len: 0.27, mat: assets.leafMatMid, s: 0.88 },
      { y: 0.28, yaw: 4.3, len: 0.25, mat: assets.leafMatDeep, s: 0.82 },
    ];
    lowerBranches.forEach((b) => {
      const branch = buildCompoundLeafBranch(b.len, assets, b.mat, b.s);
      branch.position.set(0, b.y, 0);
      branch.rotation.y = b.yaw;
      canopyPivot.add(branch);
    });
  }

  // Mid & upper lush compound leaf canopy
  const upperBranches = [
    { y: 0.42, yaw: 0.9, len: 0.31, mat: assets.leafMatMid, s: 0.96 },
    { y: 0.48, yaw: 3.1, len: 0.32, mat: assets.leafMatDeep, s: 0.98 },
    { y: 0.56, yaw: 5.1, len: 0.3, mat: assets.leafMatBright, s: 0.94 },
    { y: 0.65, yaw: 1.9, len: 0.29, mat: assets.leafMatMid, s: 0.9 },
    { y: 0.74, yaw: 4.0, len: 0.27, mat: assets.leafMatBright, s: 0.84 },
    { y: 0.84, yaw: 0.4, len: 0.24, mat: assets.leafMatBright, s: 0.76 },
    { y: 0.93, yaw: 2.6, len: 0.2, mat: assets.leafMatBright, s: 0.68 },
  ];

  let heroLeaf: THREE.Group | undefined;
  upperBranches.forEach((b, idx) => {
    const branch = buildCompoundLeafBranch(b.len, assets, b.mat, b.s);
    branch.position.set(0, b.y, 0);
    branch.rotation.y = b.yaw;
    canopyPivot.add(branch);
    if (idx === 0) {
      heroLeaf = branch;
    }
  });

  // Fruiting trusses with ripe glossy tomatoes
  const truss1 = buildFruitingTruss(assets, 1.0);
  truss1.position.set(0, 0.6, 0);
  truss1.rotation.y = -0.35;
  canopyPivot.add(truss1);

  if (fruitCount > 1) {
    const truss2 = buildFruitingTruss(assets, 0.7);
    truss2.position.set(0, 0.78, 0);
    truss2.rotation.y = 2.45;
    truss2.scale.setScalar(0.9);
    canopyPivot.add(truss2);
  }

  // Crown blossoms
  [
    [0.08, 0.98, 0.07],
    [-0.07, 1.02, -0.05],
    [0.03, 1.06, -0.06],
  ].forEach(([fx, fy, fz], i) => {
    const flower = new THREE.Mesh(assets.flowerGeo, assets.flowerMat);
    flower.position.set(fx!, fy!, fz!);
    flower.rotation.set(0.35, i * 1.4, 0.2);
    flower.scale.setScalar(1.3);
    canopyPivot.add(flower);
  });

  return { group: root, canopyPivot, heroLeaf };
}

function buildSmartphoneScannerProp(): {
  group: THREE.Group;
  scanBar: THREE.Mesh;
  scanBeam: THREE.Mesh;
} {
  const prop = new THREE.Group();

  // Sleek dark titanium body
  const bodyMat = new THREE.MeshStandardMaterial({
    color: '#1b221e',
    roughness: 0.28,
    metalness: 0.78,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.21, 0.014), bodyMat);
  body.castShadow = true;
  prop.add(body);

  // Camera bump & lenses facing the leaf (-Z local)
  const bumpMat = new THREE.MeshStandardMaterial({
    color: '#111613',
    roughness: 0.2,
    metalness: 0.85,
  });
  const bump = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.008), bumpMat);
  bump.position.set(0.025, 0.065, -0.009);
  prop.add(bump);

  const lensMat = new THREE.MeshPhysicalMaterial({
    color: '#0d2638',
    roughness: 0.08,
    metalness: 0.5,
    clearcoat: 1,
  });
  [0.075, 0.055].forEach((ly) => {
    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.009, 0.005, 14),
      lensMat
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0.025, ly, -0.013);
    prop.add(lens);
  });

  // Glowing live viewfinder display (+Z local facing viewer)
  const screenMat = new THREE.MeshBasicMaterial({
    color: '#1c5c41',
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.096, 0.192), screenMat);
  screen.position.z = 0.0076;
  prop.add(screen);

  // Inner bright reticle box on phone display
  const frameMat = new THREE.MeshBasicMaterial({
    color: '#b8e986',
    wireframe: true,
  });
  const reticle = new THREE.Mesh(new THREE.PlaneGeometry(0.064, 0.064), frameMat);
  reticle.position.z = 0.0082;
  prop.add(reticle);

  // Soft translucent scan cone projecting onto the tomato leaf
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#4ade80',
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const scanBeam = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.34, 24, 1, true),
    beamMat
  );
  scanBeam.rotation.x = Math.PI / 2;
  scanBeam.position.set(0.015, 0.03, -0.18);
  prop.add(scanBeam);

  // Animated bright scan plane sweeping through the target leaf zone
  const barMat = new THREE.MeshBasicMaterial({
    color: '#86efac',
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const scanBar = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.008), barMat);
  scanBar.position.set(0.01, 0, -0.24);
  prop.add(scanBar);

  return { group: prop, scanBar, scanBeam };
}

function buildAirflowAndSporeVisuals(): {
  group: THREE.Group;
  particles: Array<{
    mesh: THREE.Mesh;
    curve: THREE.CatmullRomCurve3;
    phase: number;
    speed: number;
  }>;
} {
  const group = new THREE.Group();
  const particles: Array<{
    mesh: THREE.Mesh;
    curve: THREE.CatmullRomCurve3;
    phase: number;
    speed: number;
  }> = [];

  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: '#38bdf8',
    emissive: '#0ea5e9',
    emissiveIntensity: 0.18,
    transparent: true,
    opacity: 0.36,
    roughness: 0.25,
    depthWrite: false,
  });

  const paths = [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.78, 0.56, 0.28),
      new THREE.Vector3(-0.28, 0.62, 0.08),
      new THREE.Vector3(0.04, 0.58, -0.02),
      new THREE.Vector3(0.35, 0.66, -0.12),
      new THREE.Vector3(0.82, 0.6, -0.25),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, 0.82, -0.18),
      new THREE.Vector3(-0.24, 0.78, 0.02),
      new THREE.Vector3(0.02, 0.84, 0.08),
      new THREE.Vector3(0.32, 0.79, 0.02),
      new THREE.Vector3(0.78, 0.86, -0.14),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.72, 0.42, -0.22),
      new THREE.Vector3(-0.18, 0.48, -0.08),
      new THREE.Vector3(0.12, 0.44, 0.12),
      new THREE.Vector3(0.72, 0.5, 0.22),
    ]),
  ];

  const beadGeo = new THREE.SphereGeometry(0.015, 10, 10);
  const mistMat = new THREE.MeshBasicMaterial({
    color: '#7dd3fc',
    transparent: true,
    opacity: 0.85,
  });

  paths.forEach((curve, idx) => {
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, 0.0085, 8, false),
      ribbonMat
    );
    group.add(tube);

    // 4 moving airflow beads along each stream
    for (let k = 0; k < 4; k++) {
      const bead = new THREE.Mesh(beadGeo, mistMat);
      group.add(bead);
      particles.push({
        mesh: bead,
        curve,
        phase: (idx * 0.23 + k * 0.25) % 1,
        speed: 0.26 + idx * 0.04,
      });
    }
  });

  return { group, particles };
}

function buildDripIrrigationAndMeasure(): {
  group: THREE.Group;
  droplets: Array<{ mesh: THREE.Mesh; phase: number; offsetX: number; offsetZ: number }>;
  wetPatch: THREE.Mesh;
} {
  const group = new THREE.Group();

  // Dark HDPE irrigation main line lying along the bed
  const pipeMat = new THREE.MeshStandardMaterial({
    color: '#134e4a',
    roughness: 0.42,
    metalness: 0.25,
  });
  const pipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.56, 0.26, 0.12),
    new THREE.Vector3(-0.34, 0.24, 0.08),
    new THREE.Vector3(-0.18, 0.26, 0.04),
  ]);
  const pipe = new THREE.Mesh(
    new THREE.TubeGeometry(pipeCurve, 16, 0.014, 10, false),
    pipeMat
  );
  pipe.castShadow = true;
  group.add(pipe);

  // Precision drip emitter nozzle pointing toward root base
  const nozzleMat = new THREE.MeshStandardMaterial({
    color: '#0f766e',
    roughness: 0.32,
    metalness: 0.45,
  });
  const nozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.016, 0.045, 10),
    nozzleMat
  );
  nozzle.rotation.z = -Math.PI / 3;
  nozzle.position.set(-0.165, 0.255, 0.036);
  nozzle.castShadow = true;
  group.add(nozzle);

  // Glossy translucent water droplets falling directly to root collar
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: '#38bdf8',
    emissive: '#0284c7',
    emissiveIntensity: 0.22,
    roughness: 0.05,
    metalness: 0.05,
    clearcoat: 1,
    transparent: true,
    opacity: 0.9,
  });
  const dropGeo = new THREE.SphereGeometry(0.014, 12, 10);
  dropGeo.scale(0.85, 1.35, 0.85);

  const droplets = [0, 0.33, 0.66].map((phase, idx) => {
    const mesh = new THREE.Mesh(dropGeo, dropMat);
    mesh.castShadow = true;
    group.add(mesh);
    return {
      mesh,
      phase,
      offsetX: (idx - 1) * 0.015,
      offsetZ: idx === 1 ? 0.014 : -0.01,
    };
  });

  // Dark hydrated soil ring right around stem base
  const wetMat = new THREE.MeshStandardMaterial({
    color: '#1b110b',
    roughness: 0.28,
    metalness: 0.08,
    transparent: true,
    opacity: 0.82,
  });
  const wetPatch = new THREE.Mesh(new THREE.CircleGeometry(0.145, 24), wetMat);
  wetPatch.rotation.x = -Math.PI / 2;
  wetPatch.position.set(-0.04, 0.201, 0.01);
  wetPatch.receiveShadow = true;
  group.add(wetPatch);

  // Dashed 3D vertical measurement guide showing +25 cm clean lower stem zone (from y=0.20 to y=0.58)
  const guideMat = new THREE.MeshStandardMaterial({
    color: '#174C38',
    roughness: 0.4,
    metalness: 0.1,
  });
  const gx = 0.24;
  const gz = 0.04;
  for (let i = 0; i < 6; i++) {
    const dash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0045, 0.0045, 0.036, 8),
      guideMat
    );
    dash.position.set(gx, 0.23 + i * 0.062, gz);
    group.add(dash);
  }
  // Top and bottom bracket ticks
  [0.2, 0.57].forEach((capY) => {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0045, 0.0045, 0.05, 8),
      guideMat
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.set(gx - 0.018, capY, gz);
    group.add(cap);
  });

  return { group, droplets, wetPatch };
}

const LESSON_OVERLAY: Record<
  EducationLessonId,
  { badgeTop: string; badgeBottom?: string }
> = {
  photo: {
    badgeTop: 'Jarak Ideal 15–25 cm',
    badgeBottom: 'Cahaya Samping Merata',
  },
  humidity: {
    badgeTop: 'Jarak Tanam Lega',
    badgeBottom: 'Sirkulasi Udara Lancar',
  },
  watering: {
    badgeTop: 'Siram Pangkal Akar',
    badgeBottom: '+25 cm bersih dari tanah',
  },
};

const LESSON_CAMERA: Record<
  EducationLessonId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  photo: {
    pos: [0.58, 0.94, 1.38],
    target: [0.1, 0.72, 0.08],
  },
  humidity: {
    pos: [0.05, 0.96, 1.82],
    target: [0, 0.68, 0],
  },
  watering: {
    pos: [0.12, 0.74, 1.48],
    target: [0.02, 0.56, 0],
  },
};

export function EducationShowcase3DScene({
  lessonId,
}: {
  lessonId: EducationLessonId;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  const activeLessonRef = useRef<EducationLessonId>(lessonId);
  const switchLessonRef = useRef<((id: EducationLessonId) => void) | null>(null);

  useEffect(() => {
    activeLessonRef.current = lessonId;
    switchLessonRef.current?.(lessonId);
  }, [lessonId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(240, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eef4ee');
    scene.fog = new THREE.Fog('#eef4ee', 5.2, 13.5);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;

    const initialCam = LESSON_CAMERA[activeLessonRef.current];
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    camera.position.set(...initialCam.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 0.95;
    controls.maxDistance = 3.1;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.target.set(...initialCam.target);
    controls.update();

    // Realistic sunlit garden lighting
    const hemiLight = new THREE.HemisphereLight('#f0f9ff', '#5b6f50', 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#fff8eb', 2.25);
    sunLight.position.set(2.4, 3.8, 2.2);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 10;
    sunLight.shadow.camera.left = -1.8;
    sunLight.shadow.camera.right = 1.8;
    sunLight.shadow.camera.top = 1.8;
    sunLight.shadow.camera.bottom = -1.8;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight('#d9f9e6', 0.55);
    fillLight.position.set(-2.2, 1.5, -1.5);
    scene.add(fillLight);

    // Shared botanical textures & PBR materials
    const woodTex = createWoodGrainTexture();
    const soilTex = createSoilTexture();
    const leafletTex = createTomatoLeafletTexture();

    const assets: SharedAssets = {
      leafGeo: createCurvedTomatoLeafGeometry(0.28, 0.175),
      trussStemGeo: createTomatoTrussStemGeometry(),
      fruitGeo: createTomatoFruitGeometry(),
      calyxGeo: createTomatoCalyxGeometry(),
      flowerGeo: createTomatoFlowerGeometry(),
      woodTex,
      soilTex,
      leafletTex,
      stemMat: new THREE.MeshStandardMaterial({
        color: '#2c6b3a',
        roughness: 0.72,
        metalness: 0.02,
      }),
      bambooMat: new THREE.MeshStandardMaterial({
        color: '#b89f68',
        roughness: 0.65,
        metalness: 0.04,
      }),
      twineMat: new THREE.MeshStandardMaterial({
        color: '#8c724d',
        roughness: 0.9,
        metalness: 0,
      }),
      pruneScarMat: new THREE.MeshStandardMaterial({
        color: '#6b7d4c',
        roughness: 0.85,
        metalness: 0,
      }),
      woodMat: new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.86,
        metalness: 0.02,
      }),
      soilMat: new THREE.MeshStandardMaterial({
        map: soilTex,
        roughness: 0.96,
        metalness: 0.01,
      }),
      leafMatBright: new THREE.MeshStandardMaterial({
        map: leafletTex,
        color: '#4ea854',
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.54,
        metalness: 0.02,
      }),
      leafMatMid: new THREE.MeshStandardMaterial({
        map: leafletTex,
        color: '#3c8e45',
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.58,
        metalness: 0.02,
      }),
      leafMatDeep: new THREE.MeshStandardMaterial({
        map: leafletTex,
        color: '#2d7538',
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.62,
        metalness: 0.02,
      }),
      ripeFruitMat: new THREE.MeshPhysicalMaterial({
        color: '#dc2626',
        roughness: 0.18,
        metalness: 0.02,
        clearcoat: 0.88,
        clearcoatRoughness: 0.15,
      }),
      ripeningFruitMat: new THREE.MeshPhysicalMaterial({
        color: '#f97316',
        roughness: 0.24,
        metalness: 0.02,
        clearcoat: 0.72,
        clearcoatRoughness: 0.2,
      }),
      flowerMat: new THREE.MeshStandardMaterial({
        color: '#facc15',
        roughness: 0.45,
        metalness: 0.02,
      }),
    };

    // ---------------- LESSON 1: PHOTO ----------------
    const photoGroup = new THREE.Group();
    const photoBed = buildSoilBed(1.15, 0.95, 0.2, assets);
    photoGroup.add(photoBed);

    const photoPlant = buildDetailedTomatoPlant(assets, {
      x: -0.05,
      z: 0,
      yaw: 0.22,
      scale: 0.96,
      prunedLower: false,
      withBambooStake: true,
      fruitCount: 2,
    });
    photoPlant.group.position.y = 0.18;
    if (photoPlant.heroLeaf) {
      photoPlant.heroLeaf.position.y = 0.54;
      photoPlant.heroLeaf.rotation.y = -0.92;
      photoPlant.heroLeaf.rotation.z = 0.08;
    }
    photoGroup.add(photoPlant.group);

    // Side golden sun sphere cue for even lighting
    const sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 18, 18),
      new THREE.MeshBasicMaterial({ color: '#fbbf24' })
    );
    sunOrb.position.set(-0.62, 1.32, 0.28);
    photoGroup.add(sunOrb);

    const phoneProp = buildSmartphoneScannerProp();
    phoneProp.group.position.set(0.32, 0.72, 0.46);
    phoneProp.group.rotation.set(-0.18, 0.42, 0.04);
    photoGroup.add(phoneProp.group);
    scene.add(photoGroup);

    // ---------------- LESSON 2: HUMIDITY ----------------
    const humidityGroup = new THREE.Group();
    const humidityBed = buildSoilBed(1.75, 0.95, 0.2, assets);
    humidityGroup.add(humidityBed);

    const leftPlant = buildDetailedTomatoPlant(assets, {
      x: -0.46,
      z: 0,
      yaw: 0.4,
      scale: 0.92,
      prunedLower: false,
      withBambooStake: true,
      fruitCount: 2,
    });
    leftPlant.group.position.y = 0.18;
    humidityGroup.add(leftPlant.group);

    const rightPlant = buildDetailedTomatoPlant(assets, {
      x: 0.46,
      z: 0.02,
      yaw: -0.65,
      scale: 0.94,
      prunedLower: false,
      withBambooStake: true,
      fruitCount: 2,
    });
    rightPlant.group.position.y = 0.18;
    humidityGroup.add(rightPlant.group);

    const airflow = buildAirflowAndSporeVisuals();
    humidityGroup.add(airflow.group);
    scene.add(humidityGroup);

    // ---------------- LESSON 3: WATERING & PRUNING ----------------
    const wateringGroup = new THREE.Group();
    const wateringBed = buildSoilBed(1.25, 0.95, 0.2, assets);
    wateringGroup.add(wateringBed);

    const prunedPlant = buildDetailedTomatoPlant(assets, {
      x: 0,
      z: 0,
      yaw: -0.25,
      scale: 1.0,
      prunedLower: true,
      withBambooStake: true,
      fruitCount: 2,
    });
    prunedPlant.group.position.y = 0.18;
    wateringGroup.add(prunedPlant.group);

    const drip = buildDripIrrigationAndMeasure();
    wateringGroup.add(drip.group);
    scene.add(wateringGroup);

    // Camera transition state when switching topic tabs
    const cameraGoal = {
      active: false,
      pos: new THREE.Vector3(...initialCam.pos),
      target: new THREE.Vector3(...initialCam.target),
    };

    const applyLessonVisibility = (id: EducationLessonId, snapCamera: boolean) => {
      photoGroup.visible = id === 'photo';
      humidityGroup.visible = id === 'humidity';
      wateringGroup.visible = id === 'watering';

      const goal = LESSON_CAMERA[id];
      cameraGoal.pos.set(...goal.pos);
      cameraGoal.target.set(...goal.target);
      if (snapCamera) {
        camera.position.copy(cameraGoal.pos);
        controls.target.copy(cameraGoal.target);
        cameraGoal.active = false;
        controls.update();
      } else {
        cameraGoal.active = true;
      }
    };

    switchLessonRef.current = (id: EducationLessonId) => {
      applyLessonVisibility(id, false);
    };
    applyLessonVisibility(activeLessonRef.current, true);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(260, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;
    let isRunning = false;
    let inViewport = true;

    const tick = () => {
      if (!isRunning) return;
      rafId = requestAnimationFrame(tick);

      const elapsed = clock.getElapsedTime();

      if (cameraGoal.active) {
        camera.position.lerp(cameraGoal.pos, 0.1);
        controls.target.lerp(cameraGoal.target, 0.1);
        if (
          camera.position.distanceTo(cameraGoal.pos) < 0.01 &&
          controls.target.distanceTo(cameraGoal.target) < 0.01
        ) {
          cameraGoal.active = false;
        }
      }

      // Gentle breeze sway across plants
      photoPlant.canopyPivot.rotation.z = Math.sin(elapsed * 1.4) * 0.018;
      leftPlant.canopyPivot.rotation.z = Math.sin(elapsed * 1.5) * 0.022;
      rightPlant.canopyPivot.rotation.z = Math.sin(elapsed * 1.5 + 0.8) * 0.022;
      prunedPlant.canopyPivot.rotation.z = Math.sin(elapsed * 1.3) * 0.018;

      if (photoGroup.visible) {
        // Subtle floating phone inspection & scan beam sweep
        phoneProp.group.position.y = 0.72 + Math.sin(elapsed * 1.8) * 0.016;
        phoneProp.scanBar.position.y = Math.sin(elapsed * 2.4) * 0.068;
        const beamMat = phoneProp.scanBeam.material as THREE.MeshBasicMaterial;
        beamMat.opacity = 0.1 + (Math.sin(elapsed * 3.0) + 1) * 0.04;
      }

      if (humidityGroup.visible) {
        airflow.particles.forEach((p) => {
          const t = (elapsed * p.speed + p.phase) % 1;
          p.curve.getPointAt(t, p.mesh.position);
          const s = 0.65 + Math.sin(t * Math.PI) * 0.55;
          p.mesh.scale.setScalar(s);
        });
      }

      if (wateringGroup.visible) {
        drip.droplets.forEach((d) => {
          const t = (elapsed * 0.95 + d.phase) % 1;
          const ease = t * t;
          d.mesh.position.set(
            -0.145 + t * 0.11 + d.offsetX,
            0.24 - ease * 0.045,
            0.032 + d.offsetZ
          );
          const s = t > 0.88 ? 1 - (t - 0.88) * 6 : 1;
          d.mesh.scale.set(0.85 * s, 1.35 * s, 0.85 * s);
        });
        const pulse = 0.96 + Math.sin(elapsed * 2.6) * 0.05;
        drip.wetPatch.scale.set(pulse, pulse, 1);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (isRunning) return;
      isRunning = true;
      clock.start();
      tick();
    };

    const stopLoop = () => {
      if (!isRunning) return;
      isRunning = false;
      cancelAnimationFrame(rafId);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inViewport = Boolean(entries[0]?.isIntersecting);
        if (inViewport && !document.hidden) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (inViewport) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      controls.dispose();
      switchLessonRef.current = null;

      const geos = new Set<THREE.BufferGeometry>();
      const mats = new Set<THREE.Material>();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          geos.add(obj.geometry);
          const mList = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          mList.forEach((m) => mats.add(m));
        }
      });
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());

      woodTex.dispose();
      soilTex.dispose();
      leafletTex.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnsupported) {
    return (
      <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-[22px] bg-[#EEF4EE] p-6 text-center">
        <AlertTriangle className="h-8 w-8 text-[#D99A35]" />
        <p className="mt-2 text-sm font-semibold text-[#18231D]">
          Browser belum mendukung tampilan 3D WebGL
        </p>
      </div>
    );
  }

  const overlay = LESSON_OVERLAY[lessonId];

  return (
    <div className="relative h-72 sm:h-80 lg:h-[340px] w-full overflow-hidden rounded-[22px] bg-[#EEF4EE]">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Minimal HUD Labels */}
      <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
        <span className="inline-flex items-center rounded-full border border-white/80 bg-white/85 px-3 py-1 text-[11px] font-semibold text-[#174C38] backdrop-blur-md shadow-xs">
          {overlay.badgeTop}
        </span>
      </div>

      {overlay.badgeBottom && (
        <div className="pointer-events-none absolute bottom-3 right-3">
          <span className="inline-flex items-center rounded-full border border-[#174C38]/20 bg-[#174C38]/90 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md shadow-xs">
            {overlay.badgeBottom}
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 left-3">
        <span className="inline-flex items-center gap-1 rounded-full border border-white/75 bg-white/80 px-2.5 py-1 text-[10px] font-medium text-[#5E6D64] backdrop-blur-md">
          <Rotate3d className="h-3 w-3 text-[#174C38]" />
          Seret untuk putar 3D
        </span>
      </div>
    </div>
  );
}
