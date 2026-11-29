import * as THREE from 'three';
import { TOMATO_DISEASE_CLASSES, type TomatoDiseaseClass } from '@/types/domain';

export interface PlantStation3D {
  index: number;
  diseaseClass: TomatoDiseaseClass;
  curveT: number;
  plantPos: THREE.Vector3;
  walkStopPos: THREE.Vector3;
  leafWorldPos: THREE.Vector3;
  hitMeshes: THREE.Object3D[];
  beaconRing: THREE.Mesh;
}

export interface GardenAssets {
  group: THREE.Group;
  trailCurve: THREE.CatmullRomCurve3;
  stations: PlantStation3D[];
  swayingPlants: THREE.Group[];
  dustParticles: THREE.Points;
  rainDrops: THREE.Points;
  updateWeatherPost: (
    tempC: number | null,
    humidity: number | null,
    conditionLabel: string,
    source: string
  ) => void;
  clampFarmerPosition: (pos: THREE.Vector3) => void;
  dispose: () => void;
}

function addDiseaseSymptomGeometry(
  leafGroup: THREE.Group,
  diseaseClass: TomatoDiseaseClass
): void {
  if (diseaseClass === 'Healthy') return;

  if (diseaseClass === 'Early Blight') {
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(0.052, 16),
      new THREE.MeshStandardMaterial({
        color: 0xe6c229,
        roughness: 0.75,
        side: THREE.DoubleSide,
      })
    );
    halo.position.set(0.5, 0.068, 0.01);
    halo.rotation.x = -Math.PI / 2 + 0.42;
    leafGroup.add(halo);

    const core = new THREE.Mesh(
      new THREE.CircleGeometry(0.032, 16),
      new THREE.MeshStandardMaterial({
        color: 0x5c3820,
        roughness: 0.85,
        side: THREE.DoubleSide,
      })
    );
    core.position.set(0.5, 0.07, 0.01);
    core.rotation.x = -Math.PI / 2 + 0.42;
    leafGroup.add(core);
  } else if (diseaseClass === 'Late Blight') {
    const lesion = new THREE.Mesh(
      new THREE.CircleGeometry(0.068, 14),
      new THREE.MeshStandardMaterial({
        color: 0x3b2c35,
        roughness: 0.45,
        side: THREE.DoubleSide,
      })
    );
    lesion.position.set(0.46, 0.068, -0.02);
    lesion.rotation.x = -Math.PI / 2 + 0.42;
    leafGroup.add(lesion);
  } else if (diseaseClass === 'Bacterial Spot') {
    const speckMat = new THREE.MeshStandardMaterial({
      color: 0x3d2b1f,
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    const offsets: Array<[number, number]> = [
      [0.44, 0.02],
      [0.52, -0.02],
      [0.56, 0.025],
      [0.48, -0.035],
    ];
    offsets.forEach(([ox, oz]) => {
      const speck = new THREE.Mesh(new THREE.CircleGeometry(0.015, 10), speckMat);
      speck.position.set(ox, 0.069, oz);
      speck.rotation.x = -Math.PI / 2 + 0.42;
      leafGroup.add(speck);
    });
  } else if (diseaseClass === 'Leaf Mold') {
    const patch = new THREE.Mesh(
      new THREE.CircleGeometry(0.056, 14),
      new THREE.MeshStandardMaterial({
        color: 0xd4cc5a,
        roughness: 0.8,
        side: THREE.DoubleSide,
      })
    );
    patch.position.set(0.49, 0.068, 0.015);
    patch.rotation.x = -Math.PI / 2 + 0.42;
    leafGroup.add(patch);
  } else if (diseaseClass === 'Target Spot') {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.024, 0.042, 16),
      new THREE.MeshStandardMaterial({
        color: 0x52311c,
        roughness: 0.8,
        side: THREE.DoubleSide,
      })
    );
    ring.position.set(0.5, 0.069, 0.01);
    ring.rotation.x = -Math.PI / 2 + 0.42;
    leafGroup.add(ring);
  }
}

function createTomatoPlantStation(
  stationIndex: number,
  diseaseClass: TomatoDiseaseClass,
  facingAngleY: number
): {
  plant: THREE.Group;
  hitMeshes: THREE.Object3D[];
  beaconRing: THREE.Mesh;
  localLeafOffset: THREE.Vector3;
} {
  const plant = new THREE.Group();
  plant.rotation.y = facingAngleY;

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x2d6a4f,
    roughness: 0.75,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x269b68,
    roughness: 0.58,
    side: THREE.DoubleSide,
  });
  const darkLeafMat = new THREE.MeshStandardMaterial({
    color: 0x174c38,
    roughness: 0.68,
    side: THREE.DoubleSide,
  });
  const stakeMat = new THREE.MeshStandardMaterial({
    color: 0xb99a72,
    roughness: 0.85,
  });
  const tomatoRedMat = new THREE.MeshStandardMaterial({
    color: 0xd94336,
    roughness: 0.22,
    metalness: 0.08,
  });
  const tomatoGreenMat = new THREE.MeshStandardMaterial({
    color: 0x7cb342,
    roughness: 0.35,
  });

  const stake = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.032, 1.52, 8),
    stakeMat
  );
  stake.position.set(-0.08, 0.76, -0.05);
  stake.castShadow = true;
  plant.add(stake);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.05, 1.34, 10),
    stemMat
  );
  stem.position.y = 0.67;
  stem.castShadow = true;
  plant.add(stem);

  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.16, 0.09, 0.3, 0.0);
  leafShape.quadraticCurveTo(0.16, -0.09, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 8);

  const branchLevels = [0.36, 0.58, 0.8, 1.04, 1.2];
  branchLevels.forEach((y, levelIdx) => {
    for (let i = 0; i < 3; i++) {
      const angle = levelIdx * 1.18 + (i * Math.PI * 2) / 3;
      const branch = new THREE.Group();
      branch.position.set(0, y, 0);
      branch.rotation.y = angle;

      const petiole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.014, 0.27, 6),
        stemMat
      );
      petiole.rotation.z = -Math.PI / 2.6;
      petiole.position.set(0.12, 0.04, 0);
      branch.add(petiole);

      const leafletOffsets: Array<[number, number, number, number]> = [
        [0.14, 0.06, 0.075, 0.42],
        [0.14, 0.06, -0.075, -0.42],
        [0.25, 0.09, 0, 0],
      ];
      leafletOffsets.forEach(([lx, ly, lz, rotY], idx) => {
        const leaf = new THREE.Mesh(
          leafGeo,
          idx === 2 ? leafMat : darkLeafMat
        );
        leaf.position.set(lx, ly, lz);
        leaf.rotation.x = -Math.PI / 2 + 0.28;
        leaf.rotation.y = rotY;
        leaf.scale.setScalar(idx === 2 ? 1.12 : 0.85);
        leaf.castShadow = true;
        branch.add(leaf);
      });

      plant.add(branch);
    }
  });

  const targetLeafGroup = new THREE.Group();
  targetLeafGroup.position.set(0, 0.94, 0);

  const heroPetiole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.018, 0.42, 8),
    stemMat
  );
  heroPetiole.rotation.z = -Math.PI / 2.18;
  heroPetiole.position.set(0.18, 0.02, 0);
  targetLeafGroup.add(heroPetiole);

  const mainBlade = new THREE.Mesh(
    leafGeo,
    new THREE.MeshStandardMaterial({
      color: diseaseClass === 'Leaf Mold' ? 0x5aa469 : 0x269b68,
      roughness: 0.42,
      side: THREE.DoubleSide,
    })
  );
  mainBlade.position.set(0.3, 0.06, 0);
  mainBlade.rotation.x = -Math.PI / 2 + 0.42;
  mainBlade.scale.setScalar(1.62);
  mainBlade.castShadow = true;
  mainBlade.userData = { stationIndex };
  targetLeafGroup.add(mainBlade);

  [-0.095, 0.095].forEach((zSide) => {
    const sideBlade = new THREE.Mesh(leafGeo, darkLeafMat);
    sideBlade.position.set(0.22, 0.04, zSide);
    sideBlade.rotation.x = -Math.PI / 2 + 0.36;
    sideBlade.rotation.y = zSide > 0 ? -0.55 : 0.55;
    sideBlade.scale.setScalar(0.95);
    sideBlade.userData = { stationIndex };
    targetLeafGroup.add(sideBlade);
  });

  addDiseaseSymptomGeometry(targetLeafGroup, diseaseClass);

  const hitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitSphere.position.set(0.44, 0.06, 0);
  hitSphere.userData = { stationIndex };
  targetLeafGroup.add(hitSphere);

  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(0.21, 0.235, 28),
    new THREE.MeshBasicMaterial({
      color: 0xb8e986,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    })
  );
  beaconRing.position.set(0.45, 0.14, 0);
  beaconRing.rotation.x = -Math.PI / 2 + 0.35;
  beaconRing.userData = { stationIndex };
  targetLeafGroup.add(beaconRing);

  plant.add(targetLeafGroup);

  const fruits: Array<[number, number, number, boolean]> = [
    [0.14, 0.5, 0.11, true],
    [0.18, 0.43, 0.07, true],
    [-0.14, 0.68, 0.12, true],
    [-0.11, 0.62, 0.16, false],
  ];
  fruits.forEach(([fx, fy, fz, ripe]) => {
    const fruit = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, 14, 14),
      ripe ? tomatoRedMat : tomatoGreenMat
    );
    fruit.position.set(fx, fy, fz);
    fruit.castShadow = true;
    plant.add(fruit);
  });

  const localLeafOffset = new THREE.Vector3(0.45, 0.98, 0);
  return {
    plant,
    hitMeshes: [mainBlade, hitSphere, beaconRing],
    beaconRing,
    localLeafOffset,
  };
}

export function buildGardenEnvironment(): GardenAssets {
  const group = new THREE.Group();
  const swayingPlants: THREE.Group[] = [];
  const stations: PlantStation3D[] = [];

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ color: 0xe9ece5, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  const bedFrameMat = new THREE.MeshStandardMaterial({
    color: 0xd5c4a9,
    roughness: 0.85,
  });
  const soilMat = new THREE.MeshStandardMaterial({
    color: 0x5c4433,
    roughness: 0.95,
  });
  const pipeMat = new THREE.MeshStandardMaterial({
    color: 0x2c3631,
    roughness: 0.5,
  });

  // Central island raised bed
  const centerFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.26, 6.2),
    bedFrameMat
  );
  centerFrame.position.set(0, 0.13, 0);
  centerFrame.castShadow = true;
  centerFrame.receiveShadow = true;
  group.add(centerFrame);

  const centerSoil = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.05, 6.0),
    soilMat
  );
  centerSoil.position.set(0, 0.26, 0);
  centerSoil.receiveShadow = true;
  group.add(centerSoil);

  const centerPipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 5.8, 8),
    pipeMat
  );
  centerPipe.rotation.x = Math.PI / 2;
  centerPipe.position.set(0, 0.29, 0);
  group.add(centerPipe);

  // Outer perimeter walking loop surface
  const trackOuter = new THREE.Mesh(
    new THREE.RingGeometry(2.2, 4.9, 48),
    new THREE.MeshStandardMaterial({
      color: 0xf7f8f5,
      roughness: 0.88,
      side: THREE.DoubleSide,
    })
  );
  trackOuter.rotation.x = -Math.PI / 2;
  trackOuter.position.y = 0.015;
  trackOuter.scale.set(1.0, 1.38, 1);
  trackOuter.receiveShadow = true;
  group.add(trackOuter);

  const trailCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(2.2, 0, 2.8),
      new THREE.Vector3(2.35, 0, 0),
      new THREE.Vector3(2.2, 0, -2.8),
      new THREE.Vector3(0, 0, -4.35),
      new THREE.Vector3(-2.2, 0, -2.8),
      new THREE.Vector3(-2.35, 0, 0),
      new THREE.Vector3(-2.2, 0, 2.8),
      new THREE.Vector3(0, 0, 4.35),
    ],
    true,
    'catmullrom',
    0.5
  );

  const paverMat = new THREE.MeshStandardMaterial({
    color: 0xdce1d7,
    roughness: 0.9,
  });
  const paverCount = 26;
  for (let i = 0; i < paverCount; i++) {
    const t = i / paverCount;
    const pt = trailCurve.getPointAt(t);
    const tangent = trailCurve.getTangentAt(t);
    const paver = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.022, 0.56),
      paverMat
    );
    paver.position.set(pt.x, 0.025, pt.z);
    paver.rotation.y = Math.atan2(tangent.x, tangent.z);
    paver.receiveShadow = true;
    group.add(paver);
  }

  // Greenhouse Frame & Glass Canopy
  const archMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
    metalness: 0.2,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xeaf4ee,
    transparent: true,
    opacity: 0.14,
    roughness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  [-4.8, -1.6, 1.6, 4.8].forEach((zPos) => {
    [-4.3, 4.3].forEach((xPos) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 3.6, 8),
        archMat
      );
      post.position.set(xPos, 1.8, zPos);
      group.add(post);
    });
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 8.65, 8),
      archMat
    );
    beam.rotation.z = Math.PI / 2;
    beam.position.set(0, 3.6, zPos);
    group.add(beam);
  });

  const roofGlass = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 10.2), glassMat);
  roofGlass.rotation.x = Math.PI / 2;
  roofGlass.position.set(0, 3.62, 0);
  group.add(roofGlass);

  // Live 3D Environmental Weather Post at front-center of raised bed
  const weatherPostGroup = new THREE.Group();
  weatherPostGroup.position.set(0, 0.28, 2.85);
  const poleMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.03, 1.05, 10),
    archMat
  );
  poleMesh.position.y = 0.52;
  poleMesh.castShadow = true;
  weatherPostGroup.add(poleMesh);

  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.48, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x18231d, roughness: 0.35 })
  );
  boardFrame.position.set(0, 1.05, 0);
  boardFrame.castShadow = true;
  weatherPostGroup.add(boardFrame);

  const wCanvas = document.createElement('canvas');
  wCanvas.width = 320;
  wCanvas.height = 180;
  const wCtx = wCanvas.getContext('2d');
  const wTex = new THREE.CanvasTexture(wCanvas);
  wTex.colorSpace = THREE.SRGBColorSpace;

  const wScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.42),
    new THREE.MeshBasicMaterial({ map: wTex })
  );
  wScreen.position.set(0, 1.05, 0.022);
  weatherPostGroup.add(wScreen);

  const wScreenBack = wScreen.clone();
  wScreenBack.position.z = -0.022;
  wScreenBack.rotation.y = Math.PI;
  weatherPostGroup.add(wScreenBack);
  group.add(weatherPostGroup);

  let lastWeatherKey = '';
  const updateWeatherPost = (
    tempC: number | null,
    humidity: number | null,
    conditionLabel: string,
    source: string
  ) => {
    const key = `${tempC}_${humidity}_${conditionLabel}_${source}`;
    if (key === lastWeatherKey || !wCtx) return;
    lastWeatherKey = key;

    wCtx.fillStyle = '#FFFFFF';
    wCtx.fillRect(0, 0, wCanvas.width, wCanvas.height);

    wCtx.fillStyle = '#174C38';
    wCtx.fillRect(0, 0, wCanvas.width, 40);

    wCtx.fillStyle = '#FFFFFF';
    wCtx.font = 'bold 16px sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText(`CUACA NYATA · ${source.toUpperCase()}`, wCanvas.width / 2, 26);

    wCtx.fillStyle = '#18231D';
    wCtx.font = 'bold 42px sans-serif';
    const tempText = tempC !== null ? `${tempC}°C` : '--°C';
    const rhText = humidity !== null ? `${humidity}%` : '--%';
    wCtx.fillText(`${tempText} · ${rhText}`, wCanvas.width / 2, 102);

    wCtx.fillStyle = '#718078';
    wCtx.font = '600 18px sans-serif';
    wCtx.fillText(conditionLabel, wCanvas.width / 2, 146);

    wTex.needsUpdate = true;
  };
  updateWeatherPost(null, null, 'Menghubungkan Open-Meteo...', 'Open-Meteo');

  // 6 Real Clickable Tomato Plant Stations
  const stationConfigs: Array<{
    curveT: number;
    plantPos: THREE.Vector3;
    facingY: number;
  }> = [
    { curveT: 0.05, plantPos: new THREE.Vector3(0.6, 0.28, 2.05), facingY: 0 },
    { curveT: 0.17, plantPos: new THREE.Vector3(0.6, 0.28, 0.0), facingY: 0 },
    { curveT: 0.29, plantPos: new THREE.Vector3(0.6, 0.28, -2.05), facingY: 0 },
    {
      curveT: 0.55,
      plantPos: new THREE.Vector3(-0.6, 0.28, -2.05),
      facingY: Math.PI,
    },
    {
      curveT: 0.67,
      plantPos: new THREE.Vector3(-0.6, 0.28, 0.0),
      facingY: Math.PI,
    },
    {
      curveT: 0.79,
      plantPos: new THREE.Vector3(-0.6, 0.28, 2.05),
      facingY: Math.PI,
    },
  ];

  stationConfigs.forEach((cfg, idx) => {
    const diseaseClass = TOMATO_DISEASE_CLASSES[idx] ?? 'Healthy';
    const { plant, hitMeshes, beaconRing, localLeafOffset } =
      createTomatoPlantStation(idx, diseaseClass, cfg.facingY);

    plant.position.copy(cfg.plantPos);
    group.add(plant);
    swayingPlants.push(plant);

    const rotatedOffset = localLeafOffset
      .clone()
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), cfg.facingY);
    const leafWorldPos = cfg.plantPos.clone().add(rotatedOffset);
    const walkStopPos = trailCurve.getPointAt(cfg.curveT);

    stations.push({
      index: idx,
      diseaseClass,
      curveT: cfg.curveT,
      plantPos: cfg.plantPos.clone(),
      walkStopPos,
      leafWorldPos,
      hitMeshes,
      beaconRing,
    });
  });

  // Sunlight Motes
  const particleCount = 75;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 7.6;
    positions[i * 3 + 1] = 0.4 + Math.random() * 2.8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 9.8;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.045,
    transparent: true,
    opacity: 0.65,
  });
  const dustParticles = new THREE.Points(particleGeo, particleMat);
  group.add(dustParticles);

  // 3D Atmospheric Rain Particles (shown when Open-Meteo detects rain/precipitation)
  const rainCount = 140;
  const rainPositions = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 11.0;
    rainPositions[i * 3 + 1] = 0.3 + Math.random() * 4.5;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 12.0;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.PointsMaterial({
    color: 0x5588c8,
    size: 0.055,
    transparent: true,
    opacity: 0.55,
  });
  const rainDrops = new THREE.Points(rainGeo, rainMat);
  rainDrops.visible = false;
  group.add(rainDrops);

  // Keep free-roaming farmer inside greenhouse and outside central raised bed
  const clampFarmerPosition = (pos: THREE.Vector3) => {
    pos.x = THREE.MathUtils.clamp(pos.x, -3.7, 3.7);
    pos.z = THREE.MathUtils.clamp(pos.z, -4.6, 4.6);

    const bedHalfW = 1.38;
    const bedHalfD = 3.45;
    if (Math.abs(pos.x) < bedHalfW && Math.abs(pos.z) < bedHalfD) {
      const pushX = bedHalfW - Math.abs(pos.x);
      const pushZ = bedHalfD - Math.abs(pos.z);
      if (pushX < pushZ) {
        pos.x = pos.x >= 0 ? bedHalfW : -bedHalfW;
      } else {
        pos.z = pos.z >= 0 ? bedHalfD : -bedHalfD;
      }
    }
  };

  const dispose = () => {
    wTex.dispose();
  };

  return {
    group,
    trailCurve,
    stations,
    swayingPlants,
    dustParticles,
    rainDrops,
    updateWeatherPost,
    clampFarmerPosition,
    dispose,
  };
}
