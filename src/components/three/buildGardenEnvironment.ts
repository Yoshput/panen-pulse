import * as THREE from 'three';

export interface GardenAssets {
  group: THREE.Group;
  swayingPlants: THREE.Group[];
  dustParticles: THREE.Points;
  heroLeafTarget: THREE.Group;
  heroLeafWorldAnchor: THREE.Vector3;
}

function createTomatoPlant(isHero = false): {
  plant: THREE.Group;
  heroLeaf: THREE.Group | null;
} {
  const plant = new THREE.Group();

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x2d6a4f,
    roughness: 0.75,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x269b68,
    roughness: 0.6,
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
  const blossomMat = new THREE.MeshStandardMaterial({
    color: 0xf4c542,
    roughness: 0.5,
  });

  // Wooden stake
  const stake = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.032, 1.52, 8),
    stakeMat
  );
  stake.position.set(-0.08, 0.76, -0.05);
  stake.castShadow = true;
  plant.add(stake);

  // Main stem
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.05, 1.34, 10),
    stemMat
  );
  stem.position.y = 0.67;
  stem.castShadow = true;
  plant.add(stem);

  // Leaf blade shape
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.16, 0.09, 0.3, 0.0);
  leafShape.quadraticCurveTo(0.16, -0.09, 0, 0);
  const leafGeo = new THREE.ShapeGeometry(leafShape, 8);

  let heroLeaf: THREE.Group | null = null;

  const branchLevels = [0.34, 0.56, 0.78, 1.0, 1.18];
  branchLevels.forEach((y, levelIdx) => {
    const branchCount = 3;
    for (let i = 0; i < branchCount; i++) {
      const angle = levelIdx * 1.18 + (i * Math.PI * 2) / branchCount;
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

  // Hero compound tomato leaf pointing toward walkway (+X)
  if (isHero) {
    const leafGroup = new THREE.Group();
    leafGroup.position.set(0, 0.94, 0);

    const heroPetiole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.017, 0.4, 8),
      stemMat
    );
    heroPetiole.rotation.z = -Math.PI / 2.18;
    heroPetiole.position.set(0.18, 0.02, 0);
    leafGroup.add(heroPetiole);

    const heroLeafMat = new THREE.MeshStandardMaterial({
      color: 0x269b68,
      roughness: 0.42,
      side: THREE.DoubleSide,
    });

    // Main terminal leaflet + 2 lateral leaflets for recognizable tomato leaf shape
    const mainBlade = new THREE.Mesh(leafGeo, heroLeafMat);
    mainBlade.position.set(0.3, 0.06, 0);
    mainBlade.rotation.x = -Math.PI / 2 + 0.42;
    mainBlade.scale.setScalar(1.55);
    mainBlade.castShadow = true;
    leafGroup.add(mainBlade);

    [-0.09, 0.09].forEach((zSide) => {
      const sideBlade = new THREE.Mesh(leafGeo, darkLeafMat);
      sideBlade.position.set(0.22, 0.04, zSide);
      sideBlade.rotation.x = -Math.PI / 2 + 0.36;
      sideBlade.rotation.y = zSide > 0 ? -0.55 : 0.55;
      sideBlade.scale.setScalar(0.95);
      sideBlade.castShadow = true;
      leafGroup.add(sideBlade);
    });

    // Subtle spot for realistic visual cue
    const spot = new THREE.Mesh(
      new THREE.CircleGeometry(0.028, 12),
      new THREE.MeshStandardMaterial({
        color: 0xd99a35,
        roughness: 0.78,
        side: THREE.DoubleSide,
      })
    );
    spot.position.set(0.51, 0.068, 0.015);
    spot.rotation.x = -Math.PI / 2 + 0.42;
    leafGroup.add(spot);

    plant.add(leafGroup);
    heroLeaf = leafGroup;
  }

  // Hanging tomato clusters
  const fruitPositions: Array<[number, number, number, boolean]> = [
    [0.14, 0.5, 0.11, true],
    [0.18, 0.43, 0.07, true],
    [-0.14, 0.68, 0.12, true],
    [-0.11, 0.62, 0.16, false],
    [0.1, 0.86, -0.12, false],
  ];
  fruitPositions.forEach(([fx, fy, fz, isRipe]) => {
    const fruit = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, 16, 16),
      isRipe ? tomatoRedMat : tomatoGreenMat
    );
    fruit.position.set(fx, fy, fz);
    fruit.castShadow = true;
    plant.add(fruit);
  });

  const flower = new THREE.Mesh(
    new THREE.ConeGeometry(0.032, 0.04, 5),
    blossomMat
  );
  flower.position.set(0.06, 1.28, 0.05);
  flower.rotation.x = Math.PI;
  plant.add(flower);

  return { plant, heroLeaf };
}

export function buildGardenEnvironment(): GardenAssets {
  const group = new THREE.Group();
  const swayingPlants: THREE.Group[] = [];

  // Ground base
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 28),
    new THREE.MeshStandardMaterial({ color: 0xe9ece5, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Central stone walkway
  const walkway = new THREE.Mesh(
    new THREE.BoxGeometry(1.78, 0.03, 13.0),
    new THREE.MeshStandardMaterial({ color: 0xf7f8f5, roughness: 0.82 })
  );
  walkway.position.set(0, 0.015, 0);
  walkway.receiveShadow = true;
  group.add(walkway);

  // Stepping pavers
  const paverMat = new THREE.MeshStandardMaterial({
    color: 0xdce1d7,
    roughness: 0.9,
  });
  for (let z = -5.2; z <= 5.2; z += 1.04) {
    const paver = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.02, 0.62),
      paverMat
    );
    paver.position.set(0, 0.032, z);
    paver.receiveShadow = true;
    group.add(paver);
  }

  // Raised Tomato Beds + Drip Irrigation Pipes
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

  [-1.75, 1.75].forEach((xPos) => {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.24, 11.4),
      bedFrameMat
    );
    frame.position.set(xPos, 0.12, 0);
    frame.castShadow = true;
    frame.receiveShadow = true;
    group.add(frame);

    const soil = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.05, 11.2),
      soilMat
    );
    soil.position.set(xPos, 0.24, 0);
    soil.receiveShadow = true;
    group.add(soil);

    // Drip irrigation pipe along inner edge
    const dripPipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 11.0, 8),
      pipeMat
    );
    dripPipe.rotation.x = Math.PI / 2;
    dripPipe.position.set(xPos > 0 ? xPos - 0.35 : xPos + 0.35, 0.275, 0);
    group.add(dripPipe);
  });

  // Wooden Harvest Crate with Tomatoes at Row Entrance
  const crate = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.28, 0.42),
    bedFrameMat
  );
  crate.position.set(1.22, 0.14, 4.95);
  crate.castShadow = true;
  group.add(crate);

  const crateTomatoMat = new THREE.MeshStandardMaterial({
    color: 0xd94336,
    roughness: 0.25,
  });
  const crateTomatoPositions: Array<[number, number, number]> = [
    [1.1, 0.31, 4.9],
    [1.24, 0.31, 4.98],
    [1.34, 0.31, 4.88],
    [1.18, 0.35, 4.95],
  ];
  crateTomatoPositions.forEach(([tx, ty, tz]) => {
    const t = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 12, 12),
      crateTomatoMat
    );
    t.position.set(tx, ty, tz);
    t.castShadow = true;
    group.add(t);
  });

  // Modern Glasshouse Frame & Translucent Glass Roof Canopy
  const archMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
    metalness: 0.2,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xeaf4ee,
    transparent: true,
    opacity: 0.16,
    roughness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  [-4.6, -1.6, 1.4, 4.4].forEach((zPos) => {
    const leftPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 3.2, 8),
      archMat
    );
    leftPost.position.set(-2.75, 1.6, zPos);
    group.add(leftPost);

    const rightPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 3.2, 8),
      archMat
    );
    rightPost.position.set(2.75, 1.6, zPos);
    group.add(rightPost);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 5.55, 8),
      archMat
    );
    beam.rotation.z = Math.PI / 2;
    beam.position.set(0, 3.2, zPos);
    group.add(beam);
  });

  const roofGlass = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 9.2), glassMat);
  roofGlass.rotation.x = Math.PI / 2;
  roofGlass.position.set(0, 3.22, -0.1);
  group.add(roofGlass);

  // Tomato Plants on Both Raised Beds
  const zCoords = [-4.2, -2.1, 0.2, 2.5, 4.4];
  let heroLeafTarget = new THREE.Group();
  const heroPlantWorldPos = new THREE.Vector3(-1.35, 0.26, 0.2);

  zCoords.forEach((zPos, idx) => {
    const isHero = idx === 2;
    const { plant: leftPlant, heroLeaf } = createTomatoPlant(isHero);
    leftPlant.position.set(-1.35, 0.26, zPos);
    if (!isHero) leftPlant.rotation.y = (idx * 0.7) % (Math.PI * 2);
    group.add(leftPlant);
    swayingPlants.push(leftPlant);

    if (isHero && heroLeaf) {
      heroLeafTarget = heroLeaf;
    }

    const { plant: rightPlant } = createTomatoPlant(false);
    rightPlant.position.set(1.35, 0.26, zPos);
    rightPlant.rotation.y = Math.PI + ((idx * 0.9) % 2);
    group.add(rightPlant);
    swayingPlants.push(rightPlant);
  });

  // Subtle Sunlight Motes / Atmospheric Pollen Particles
  const particleCount = 65;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 4.8;
    positions[i * 3 + 1] = 0.4 + Math.random() * 2.4;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10.0;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.04,
    transparent: true,
    opacity: 0.65,
  });
  const dustParticles = new THREE.Points(particleGeo, particleMat);
  group.add(dustParticles);

  const heroLeafWorldAnchor = new THREE.Vector3(
    heroPlantWorldPos.x + 0.44,
    heroPlantWorldPos.y + 0.98,
    heroPlantWorldPos.z
  );

  return {
    group,
    swayingPlants,
    dustParticles,
    heroLeafTarget,
    heroLeafWorldAnchor,
  };
}
