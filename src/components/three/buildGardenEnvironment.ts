import * as THREE from 'three';
import {
  TOMATO_DISEASE_CLASSES,
  type TomatoDiseaseClass,
} from '@/types/domain';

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
  updateSky: (rainMix: number, elapsed: number) => void;
  clampFarmerPosition: (pos: THREE.Vector3) => void;
  dispose: () => void;
}

/**
 * Generates a tileable procedural grass & highland meadow texture.
 */
function createMeadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#3f6e3a';
    ctx.fillRect(0, 0, 256, 256);

    const tones = ['#355f31', '#487b41', '#538749', '#2e542b', '#619451'];
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = tones[i % tones.length]!;
      const x = (i * 73) % 256;
      const y = (i * 137 + Math.sin(i) * 40 + 256) % 256;
      const w = 2 + (i % 4);
      const h = 4 + (i % 6);
      ctx.fillRect(x, y, w, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  return tex;
}

/**
 * Generates a realistic volcanic humus soil texture (Andosol Lembang).
 */
function createSoilTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#38261b';
    ctx.fillRect(0, 0, 256, 256);

    const tones = ['#2b1c13', '#463022', '#523929', '#23160f', '#6b5341'];
    for (let i = 0; i < 2800; i++) {
      ctx.fillStyle = tones[i % tones.length]!;
      const x = (i * 97) % 256;
      const y = (i * 53) % 256;
      const r = 1 + (i % 3);
      ctx.fillRect(x, y, r, r);
    }
    // Subtle organic compost / perlite specks
    ctx.fillStyle = 'rgba(215, 204, 184, 0.35)';
    for (let i = 0; i < 90; i++) {
      ctx.fillRect((i * 149) % 256, (i * 83) % 256, 1.5, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 9);
  return tex;
}

/**
 * Generates a fine gravel/stone floor texture for inside the greenhouse.
 */
function createGravelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#dcdad2';
    ctx.fillRect(0, 0, 256, 256);
    const pebbles = ['#cfcdc4', '#e5e4dc', '#c2bfb5', '#b7b4aa'];
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = pebbles[i % pebbles.length]!;
      ctx.fillRect((i * 67) % 256, (i * 113) % 256, 2 + (i % 3), 2 + (i % 3));
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 9);
  return tex;
}

/**
 * Generates an alpha-cutout serrated tomato leaflet texture with realistic midrib,
 * lateral veins, and authentic botanical symptoms per disease class.
 */
function createTomatoLeafTexture(
  diseaseClass: TomatoDiseaseClass | 'FoliageDark'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 256, 160);

    // Serrated tomato leaflet silhouette from base (x=10,y=80) to tip (x=246,y=80)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(10, 80);
    const lobesTop: Array<[number, number, number, number]> = [
      [38, 44, 58, 34],
      [74, 24, 98, 22],
      [118, 16, 144, 20],
      [168, 22, 194, 34],
      [216, 48, 246, 80],
    ];
    lobesTop.forEach(([cx, cy, ex, ey]) => {
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      if (ex < 240) {
        ctx.lineTo(ex - 4, ey + 7);
      }
    });
    const lobesBottom: Array<[number, number, number, number]> = [
      [216, 112, 194, 126],
      [168, 138, 144, 140],
      [118, 144, 98, 138],
      [74, 136, 58, 126],
      [38, 116, 10, 80],
    ];
    lobesBottom.forEach(([cx, cy, ex, ey]) => {
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      if (ex > 20) {
        ctx.lineTo(ex + 4, ey - 7);
      }
    });
    ctx.closePath();
    ctx.clip();

    // Base chlorophyll gradient
    const grad = ctx.createLinearGradient(10, 20, 246, 140);
    if (diseaseClass === 'FoliageDark') {
      grad.addColorStop(0, '#1e5b3a');
      grad.addColorStop(0.55, '#276f46');
      grad.addColorStop(1, '#1a4f32');
    } else if (diseaseClass === 'Leaf Mold') {
      grad.addColorStop(0, '#2e7d47');
      grad.addColorStop(0.6, '#4c9450');
      grad.addColorStop(1, '#3a8044');
    } else {
      grad.addColorStop(0, '#246b3f');
      grad.addColorStop(0.5, '#318a52');
      grad.addColorStop(1, '#23683d');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 160);

    // Subtle mesophyll shading along center
    const midShade = ctx.createRadialGradient(125, 80, 8, 125, 80, 95);
    midShade.addColorStop(0, 'rgba(184, 233, 134, 0.16)');
    midShade.addColorStop(1, 'rgba(12, 38, 22, 0.18)');
    ctx.fillStyle = midShade;
    ctx.fillRect(0, 0, 256, 160);

    // Botanical disease symptoms painted directly onto the leaf lamina
    if (diseaseClass === 'Early Blight') {
      const spots: Array<[number, number, number]> = [
        [148, 62, 22],
        [102, 102, 16],
        [182, 94, 13],
      ];
      spots.forEach(([sx, sy, sr]) => {
        ctx.fillStyle = 'rgba(232, 198, 56, 0.88)';
        ctx.beginPath();
        ctx.arc(sx, sy, sr * 1.35, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#5a361e';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();

        // Concentric target-like rings (Alternaria solani signature)
        ctx.strokeStyle = '#2f1a0d';
        ctx.lineWidth = 1.6;
        for (let r = 4; r < sr; r += 4.5) {
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
    } else if (diseaseClass === 'Late Blight') {
      // Large water-soaked dark brown/olive irregular marginal blight (Phytophthora infestans)
      ctx.fillStyle = 'rgba(158, 178, 82, 0.75)';
      ctx.beginPath();
      ctx.ellipse(176, 52, 56, 36, 0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#382b27';
      ctx.beginPath();
      ctx.ellipse(184, 48, 46, 28, 0.22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4a3c33';
      ctx.beginPath();
      ctx.ellipse(118, 116, 34, 20, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (diseaseClass === 'Bacterial Spot') {
      // Numerous small dark water-soaked specks with yellow halos
      const specks: Array<[number, number, number]> = [
        [86, 58, 4.5],
        [116, 48, 5],
        [142, 68, 4],
        [168, 56, 5.5],
        [132, 98, 5],
        [162, 104, 4.2],
        [98, 106, 4.8],
        [192, 78, 4.5],
        [152, 84, 3.8],
      ];
      specks.forEach(([bx, by, br]) => {
        ctx.fillStyle = 'rgba(230, 204, 68, 0.85)';
        ctx.beginPath();
        ctx.arc(bx, by, br * 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#2b1d14';
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (diseaseClass === 'Leaf Mold') {
      // Diffuse pale greenish-yellow upper leaf patches (Passalora fulva)
      const patches: Array<[number, number, number]> = [
        [136, 56, 24],
        [168, 96, 22],
        [98, 94, 20],
        [184, 64, 16],
      ];
      patches.forEach(([px, py, pr]) => {
        const pGrad = ctx.createRadialGradient(px, py, 2, px, py, pr);
        pGrad.addColorStop(0, 'rgba(226, 218, 84, 0.95)');
        pGrad.addColorStop(0.65, 'rgba(196, 198, 78, 0.75)');
        pGrad.addColorStop(1, 'rgba(196, 198, 78, 0)');
        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (diseaseClass === 'Target Spot') {
      // Zoned brown lesions with lighter tan centers (Corynespora cassiicola)
      const targets: Array<[number, number, number]> = [
        [146, 66, 18],
        [112, 102, 15],
        [184, 88, 12],
      ];
      targets.forEach(([tx, ty, tr]) => {
        ctx.fillStyle = 'rgba(222, 194, 72, 0.72)';
        ctx.beginPath();
        ctx.arc(tx, ty, tr * 1.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#5c3922';
        ctx.beginPath();
        ctx.arc(tx, ty, tr, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#8c6243';
        ctx.beginPath();
        ctx.arc(tx, ty, tr * 0.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#382010';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(tx, ty, tr * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    // Prominent central midrib + lateral leaf veins
    ctx.strokeStyle = 'rgba(168, 218, 138, 0.62)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(12, 80);
    ctx.quadraticCurveTo(130, 78, 238, 80);
    ctx.stroke();

    ctx.lineWidth = 1.3;
    ctx.strokeStyle = 'rgba(168, 218, 138, 0.42)';
    const veinPairs = [46, 78, 112, 146, 178, 206];
    veinPairs.forEach((vx, idx) => {
      const span = 36 - idx * 3.2;
      ctx.beginPath();
      ctx.moveTo(vx, 80);
      ctx.quadraticCurveTo(vx + 16, 80 - span * 0.65, vx + 30, 80 - span);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(vx, 80);
      ctx.quadraticCurveTo(vx + 16, 80 + span * 0.65, vx + 30, 80 + span);
      ctx.stroke();
    });

    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a naturally curved 3D leaflet geometry (arched along length and cupped across width)
 * anchored at x = 0 (petiole base) extending to x = +length.
 */
function createCurvedLeafGeometry(length = 0.32, width = 0.19): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(length, width, 6, 4);
  geo.translate(length / 2, 0, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = x / length;
    // Natural botanical arch + tip droop + subtle V-cupping across the midrib
    const archZ = Math.sin(t * Math.PI) * 0.028 - t * t * 0.036;
    const cupZ = Math.abs(y / (width * 0.5)) * 0.012;
    pos.setZ(i, archZ + cupZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a realistic sky dome with atmospheric gradient, warm solar glow, and drifting clouds.
 */
function createRealisticSkyDome(): {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
} {
  const geo = new THREE.SphereGeometry(54, 32, 20);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uRainMix: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.48, 0.44, 0.36).normalize() },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uRainMix;
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.03;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);

        // Sunny Lembang highland sky palette
        vec3 sunnyZenith = vec3(0.21, 0.49, 0.78);
        vec3 sunnyMid = vec3(0.52, 0.76, 0.93);
        vec3 sunnyHorizon = vec3(0.85, 0.92, 0.84);

        // Rainy / overcast highland mist palette
        vec3 rainyZenith = vec3(0.41, 0.49, 0.53);
        vec3 rainyMid = vec3(0.60, 0.68, 0.70);
        vec3 rainyHorizon = vec3(0.77, 0.82, 0.80);

        vec3 zenith = mix(sunnyZenith, rainyZenith, uRainMix);
        vec3 midSky = mix(sunnyMid, rainyMid, uRainMix);
        vec3 horizon = mix(sunnyHorizon, rainyHorizon, uRainMix);

        vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.28, h));
        col = mix(col, zenith, smoothstep(0.24, 0.88, h));

        // Solar Mie scattering & warm disc
        float sunAmt = max(dot(dir, uSunDir), 0.0);
        float sunGlow = pow(sunAmt, 12.0) * 0.35 + pow(sunAmt, 180.0) * 0.75;
        col += vec3(1.0, 0.93, 0.76) * sunGlow * (1.0 - uRainMix * 0.85);

        // Soft drifting highland cumulus clouds above horizon
        if (dir.y > 0.03) {
          vec2 uv = dir.xz / (dir.y + 0.18) * 1.45;
          uv += vec2(uTime * 0.012, uTime * 0.006);
          float n = fbm(uv);
          float cloudThreshold = mix(0.53, 0.36, uRainMix);
          float cloudMask = smoothstep(cloudThreshold, cloudThreshold + 0.24, n) * smoothstep(0.03, 0.22, dir.y);
          vec3 cloudBright = mix(vec3(0.99, 0.99, 0.98), vec3(0.76, 0.80, 0.82), uRainMix);
          vec3 cloudShadow = mix(vec3(0.79, 0.86, 0.92), vec3(0.54, 0.60, 0.63), uRainMix);
          vec3 cloudCol = mix(cloudShadow, cloudBright, smoothstep(0.45, 0.8, n));
          col = mix(col, cloudCol, cloudMask * 0.78);
        }

        // Ground bounce below horizon
        if (dir.y < 0.0) {
          col = mix(horizon, vec3(0.25, 0.42, 0.24), smoothstep(0.0, -0.15, dir.y));
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, material);
  return { mesh, material };
}

/**
 * Builds the 360-degree Lembang highland mountain silhouette ring surrounding the farm.
 */
function createHighlandMountainRing(): THREE.Mesh {
  const radialSegs = 96;
  const innerR = 37;
  const outerR = 48;
  const geo = new THREE.RingGeometry(innerR, outerR, radialSegs, 4);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const lowColor = new THREE.Color(0x36643a);
  const midColor = new THREE.Color(0x2f5e49);
  const peakColor = new THREE.Color(0x587f84);
  const tempCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    const theta = Math.atan2(z, x);
    const t = THREE.MathUtils.clamp((r - innerR) / (outerR - innerR), 0, 1);

    // Multi-ridge mountain profile inspired by Tangkuban Perahu & Burangrang
    const ridge =
      Math.sin(theta * 3.0 + 0.6) * 2.4 +
      Math.cos(theta * 5.0 - 1.1) * 1.45 +
      Math.sin(theta * 9.0 + 2.0) * 0.55 +
      4.2;
    const arch = Math.sin(t * Math.PI);
    const height = Math.max(0, ridge * arch) - 0.15;
    pos.setY(i, height);

    const hNorm = THREE.MathUtils.clamp(height / 7.2, 0, 1);
    if (hNorm < 0.45) {
      tempCol.lerpColors(lowColor, midColor, hNorm / 0.45);
    } else {
      tempCol.lerpColors(midColor, peakColor, (hNorm - 0.45) / 0.55);
    }
    colors[i * 3] = tempCol.r;
    colors[i * 3 + 1] = tempCol.g;
    colors[i * 3 + 2] = tempCol.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  return new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      flatShading: true,
    })
  );
}

/**
 * Builds surrounding outdoor mulched farm beds, instanced tomato crops, rustic fence,
 * highland pine/cypress trees, and greenhouse props with ultra-low draw calls.
 */
function buildSurroundingFarmWorld(
  parent: THREE.Group,
  soilTex: THREE.Texture
): THREE.Object3D[] {
  const disposables: THREE.Object3D[] = [];
  const dummy = new THREE.Object3D();

  // 1. Outdoor Raised Mulch Beds (Bedengan Mulsa Perak Pertanian Lembang)
  const mulchMat = new THREE.MeshStandardMaterial({
    color: 0xb8bec2,
    roughness: 0.34,
    metalness: 0.38,
  });
  const bedSoilMat = new THREE.MeshStandardMaterial({
    map: soilTex,
    roughness: 0.95,
  });

  const fieldRowCoords: Array<[number, number, number, number]> = [
    // [centerX, centerZ, lengthX, lengthZ]
    [-7.2, 0, 1.35, 11.5],
    [-9.6, 0, 1.35, 11.5],
    [-12.0, 0, 1.35, 11.5],
    [7.2, 0, 1.35, 11.5],
    [9.6, 0, 1.35, 11.5],
    [12.0, 0, 1.35, 11.5],
    [0, -8.2, 9.6, 1.35],
    [0, -10.6, 9.6, 1.35],
  ];

  const outdoorPlantSpots: Array<[number, number]> = [];

  fieldRowCoords.forEach(([cx, cz, lx, lz]) => {
    const soilBase = new THREE.Mesh(
      new THREE.BoxGeometry(lx, 0.22, lz),
      bedSoilMat
    );
    soilBase.position.set(cx, 0.11, cz);
    soilBase.receiveShadow = true;
    parent.add(soilBase);

    const mulchTop = new THREE.Mesh(
      new THREE.BoxGeometry(lx * 0.92, 0.04, lz * 0.96),
      mulchMat
    );
    mulchTop.position.set(cx, 0.23, cz);
    mulchTop.receiveShadow = true;
    parent.add(mulchTop);

    if (lz > lx) {
      for (let z = -lz * 0.42; z <= lz * 0.42; z += 1.35) {
        outdoorPlantSpots.push([cx, cz + z]);
      }
    } else {
      for (let x = -lx * 0.42; x <= lx * 0.42; x += 1.35) {
        outdoorPlantSpots.push([cx + x, cz]);
      }
    }
  });

  // Instanced outdoor tomato bushes, stakes, and ripe fruits (3 draw calls for ~68 plants!)
  const bushCount = outdoorPlantSpots.length;
  const bushGeo = new THREE.DodecahedronGeometry(0.38, 1);
  const bushMat = new THREE.MeshStandardMaterial({
    color: 0x2a7242,
    roughness: 0.72,
  });
  const bushInst = new THREE.InstancedMesh(bushGeo, bushMat, bushCount);

  const stakeGeo = new THREE.CylinderGeometry(0.02, 0.025, 1.15, 6);
  const stakeMat = new THREE.MeshStandardMaterial({
    color: 0xa68960,
    roughness: 0.88,
  });
  const stakeInst = new THREE.InstancedMesh(stakeGeo, stakeMat, bushCount);

  const berryGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const berryMat = new THREE.MeshStandardMaterial({
    color: 0xd63829,
    roughness: 0.25,
  });
  const berryInst = new THREE.InstancedMesh(berryGeo, berryMat, bushCount);

  const tint = new THREE.Color();
  outdoorPlantSpots.forEach(([px, pz], idx) => {
    const scale = 0.85 + ((idx * 17) % 5) * 0.08;
    dummy.position.set(px, 0.56 * scale, pz);
    dummy.rotation.set(0, idx * 1.1, 0);
    dummy.scale.set(scale, scale * 1.25, scale);
    dummy.updateMatrix();
    bushInst.setMatrixAt(idx, dummy.matrix);
    tint.setHSL(0.36 + ((idx % 4) - 1.5) * 0.015, 0.48, 0.28 + (idx % 3) * 0.03);
    bushInst.setColorAt(idx, tint);

    dummy.position.set(px + 0.06, 0.76, pz - 0.04);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    stakeInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(px - 0.18, 0.52, pz + 0.15);
    dummy.scale.setScalar(0.9 + (idx % 3) * 0.15);
    dummy.updateMatrix();
    berryInst.setMatrixAt(idx, dummy.matrix);
  });
  bushInst.instanceMatrix.needsUpdate = true;
  if (bushInst.instanceColor) bushInst.instanceColor.needsUpdate = true;
  stakeInst.instanceMatrix.needsUpdate = true;
  berryInst.instanceMatrix.needsUpdate = true;
  parent.add(bushInst, stakeInst, berryInst);

  // 2. Rustic Wooden Perimeter Ranch Fence
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x7c5c3e,
    roughness: 0.88,
  });
  const fencePosts: Array<[number, number]> = [];
  for (let x = -14; x <= 14; x += 2.8) {
    fencePosts.push([x, -13.5]);
    if (Math.abs(x) > 2.9) fencePosts.push([x, 13.5]);
  }
  for (let z = -10.8; z <= 10.8; z += 2.7) {
    fencePosts.push([-14, z], [14, z]);
  }
  const postInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.055, 0.065, 1.1, 7),
    woodMat,
    fencePosts.length
  );
  fencePosts.forEach(([fx, fz], idx) => {
    dummy.position.set(fx, 0.55, fz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    postInst.setMatrixAt(idx, dummy.matrix);
  });
  postInst.instanceMatrix.needsUpdate = true;
  parent.add(postInst);

  const addFenceRail = (x: number, z: number, len: number, rotY: number) => {
    [0.42, 0.82].forEach((ry) => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(len, 0.06, 0.04),
        woodMat
      );
      rail.position.set(x, ry, z);
      rail.rotation.y = rotY;
      parent.add(rail);
    });
  };
  addFenceRail(0, -13.5, 28, 0);
  addFenceRail(-9.8, 13.5, 8.4, 0);
  addFenceRail(9.8, 13.5, 8.4, 0);
  addFenceRail(-14, 0, 27, Math.PI / 2);
  addFenceRail(14, 0, 27, Math.PI / 2);

  // Dirt/gravel farm entry path leading from front gate to greenhouse
  const entryPath = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 8.6),
    new THREE.MeshStandardMaterial({ color: 0xc9c3b4, roughness: 0.94 })
  );
  entryPath.rotation.x = -Math.PI / 2;
  entryPath.position.set(0, 0.012, 9.5);
  entryPath.receiveShadow = true;
  parent.add(entryPath);

  // 3. Irrigation Water Tower (Tandon Air Kebun) at back-left
  const towerGroup = new THREE.Group();
  towerGroup.position.set(-7.6, 0, -6.2);
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x435049,
    metalness: 0.5,
    roughness: 0.45,
  });
  const towerLegs: Array<[number, number]> = [
    [-0.55, -0.55],
    [0.55, -0.55],
    [-0.55, 0.55],
    [0.55, 0.55],
  ];
  towerLegs.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 2.2, 8),
      legMat
    );
    leg.position.set(lx, 1.1, lz);
    towerGroup.add(leg);
  });
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.78, 1.55, 18),
    new THREE.MeshStandardMaterial({
      color: 0x1b563d,
      roughness: 0.32,
      metalness: 0.15,
    })
  );
  tank.position.y = 2.95;
  towerGroup.add(tank);
  const tankCap = new THREE.Mesh(
    new THREE.ConeGeometry(0.82, 0.32, 18),
    new THREE.MeshStandardMaterial({ color: 0x133f2c, roughness: 0.4 })
  );
  tankCap.position.y = 3.88;
  towerGroup.add(tankCap);
  parent.add(towerGroup);

  // 4. Instanced Highland Pine & Shade Trees around the farm (r = 16..33m)
  const treeCount = 52;
  const trunkInst = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.12, 0.2, 1.8, 7),
    new THREE.MeshStandardMaterial({ color: 0x5b402a, roughness: 0.92 }),
    treeCount
  );
  const crownLowInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1.35, 2.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x265838, roughness: 0.82 }),
    treeCount
  );
  const crownTopInst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.98, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x316d43, roughness: 0.8 }),
    treeCount
  );

  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 2 + (i % 3) * 0.06;
    // Leave subtle vista opening right behind the front farm lane
    const radius = 16.8 + ((i * 29) % 15);
    const tx = Math.cos(angle) * radius;
    const tz = Math.sin(angle) * radius;
    const s = 0.82 + ((i * 13) % 7) * 0.14;

    dummy.position.set(tx, 0.9 * s, tz);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 2.4 * s, tz);
    dummy.updateMatrix();
    crownLowInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 3.65 * s, tz);
    dummy.updateMatrix();
    crownTopInst.setMatrixAt(i, dummy.matrix);

    tint.setHSL(0.36 + ((i % 5) - 2) * 0.016, 0.42, 0.22 + (i % 4) * 0.025);
    crownLowInst.setColorAt(i, tint);
    crownTopInst.setColorAt(i, tint.clone().offsetHSL(0.01, 0.03, 0.04));
  }
  trunkInst.instanceMatrix.needsUpdate = true;
  crownLowInst.instanceMatrix.needsUpdate = true;
  crownTopInst.instanceMatrix.needsUpdate = true;
  if (crownLowInst.instanceColor) crownLowInst.instanceColor.needsUpdate = true;
  if (crownTopInst.instanceColor) crownTopInst.instanceColor.needsUpdate = true;
  parent.add(trunkInst, crownLowInst, crownTopInst);

  // 5. Greenhouse Interior Corner Props (wooden harvest crates with tomatoes, safely outside walking loop)
  const crateMat = new THREE.MeshStandardMaterial({
    color: 0xb99362,
    roughness: 0.82,
  });
  const crateSpots: Array<[number, number, number]> = [
    [-3.65, -4.15, 0.25],
    [3.65, -4.1, -0.3],
    [3.7, 3.95, 0.18],
  ];
  crateSpots.forEach(([cx, cz, rot]) => {
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.34, 0.44),
      crateMat
    );
    crate.position.set(cx, 0.18, cz);
    crate.rotation.y = rot;
    crate.castShadow = true;
    crate.receiveShadow = true;
    parent.add(crate);

    // Harvested red tomatoes inside crate
    for (let k = 0; k < 5; k++) {
      const tom = new THREE.Mesh(berryGeo, berryMat);
      tom.position.set(
        cx + ((k % 3) - 1) * 0.14,
        0.36,
        cz + (Math.floor(k / 3) - 0.5) * 0.12
      );
      parent.add(tom);
    }
  });

  disposables.push(
    bushInst,
    stakeInst,
    berryInst,
    postInst,
    trunkInst,
    crownLowInst,
    crownTopInst
  );
  return disposables;
}

function createTomatoPlantStation(
  stationIndex: number,
  facingAngleY: number,
  foliageLeafGeo: THREE.BufferGeometry,
  heroLeafGeo: THREE.BufferGeometry,
  healthyLeafMat: THREE.MeshStandardMaterial,
  darkLeafMat: THREE.MeshStandardMaterial,
  stationHeroLeafMat: THREE.MeshStandardMaterial
): {
  plant: THREE.Group;
  hitMeshes: THREE.Object3D[];
  beaconRing: THREE.Mesh;
  localLeafOffset: THREE.Vector3;
} {
  const plant = new THREE.Group();
  plant.rotation.y = facingAngleY;

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x2c6b43,
    roughness: 0.72,
  });
  const stakeMat = new THREE.MeshStandardMaterial({
    color: 0xb59465,
    roughness: 0.82,
  });
  const tieMat = new THREE.MeshStandardMaterial({
    color: 0xd9c29c,
    roughness: 0.9,
  });
  const tomatoRedMat = new THREE.MeshStandardMaterial({
    color: 0xcf2d20,
    roughness: 0.18,
    metalness: 0.05,
  });
  const tomatoOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xe3642b,
    roughness: 0.22,
    metalness: 0.04,
  });
  const tomatoGreenMat = new THREE.MeshStandardMaterial({
    color: 0x6ca338,
    roughness: 0.28,
  });
  const flowerMat = new THREE.MeshStandardMaterial({
    color: 0xf6d33c,
    roughness: 0.55,
  });

  // Bamboo support stake + raffia ties
  const stake = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.03, 1.62, 8),
    stakeMat
  );
  stake.position.set(-0.075, 0.81, -0.045);
  stake.castShadow = true;
  plant.add(stake);

  [0.45, 0.85, 1.22].forEach((ty) => {
    const tie = new THREE.Mesh(
      new THREE.TorusGeometry(0.052, 0.008, 6, 12),
      tieMat
    );
    tie.position.set(-0.035, ty, -0.02);
    tie.rotation.x = Math.PI / 2;
    plant.add(tie);
  });

  // Slightly organic main vine stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.02, 0.38, 0.015),
    new THREE.Vector3(-0.015, 0.78, -0.01),
    new THREE.Vector3(0.018, 1.15, 0.012),
    new THREE.Vector3(0, 1.44, 0),
  ]);
  const stem = new THREE.Mesh(
    new THREE.TubeGeometry(stemCurve, 12, 0.028, 8, false),
    stemMat
  );
  stem.castShadow = true;
  plant.add(stem);

  // Compound pinnate tomato branches (5 tiers, rich canopy)
  const branchLevels = [0.32, 0.54, 0.76, 1.02, 1.24];
  branchLevels.forEach((y, levelIdx) => {
    const branchCount = levelIdx === 2 ? 4 : 3;
    for (let i = 0; i < branchCount; i++) {
      const angle = levelIdx * 1.24 + (i * Math.PI * 2) / branchCount + 0.35;
      const branch = new THREE.Group();
      branch.position.set(0, y, 0);
      branch.rotation.y = angle;

      const rachis = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.013, 0.32, 6),
        stemMat
      );
      rachis.rotation.z = -Math.PI / 2.45;
      rachis.position.set(0.14, 0.04, 0);
      branch.add(rachis);

      // 5 compound leaflets per branch (2 pairs + 1 terminal leaflet)
      const leaflets: Array<[number, number, number, number, number]> = [
        [0.09, 0.03, 0.045, 1.05, 0.68],
        [0.09, 0.03, -0.045, -1.05, 0.68],
        [0.18, 0.055, 0.05, 0.78, 0.82],
        [0.18, 0.055, -0.05, -0.78, 0.82],
        [0.25, 0.072, 0, 0, 1.0],
      ];
      leaflets.forEach(([lx, ly, lz, rotY, sc], idx) => {
        const leaf = new THREE.Mesh(
          foliageLeafGeo,
          idx === 4 ? healthyLeafMat : darkLeafMat
        );
        leaf.position.set(lx, ly, lz);
        leaf.rotation.x = -Math.PI / 2 + 0.22;
        leaf.rotation.y = rotY;
        leaf.scale.setScalar(sc * (1 - levelIdx * 0.04));
        leaf.castShadow = true;
        branch.add(leaf);
      });

      plant.add(branch);
    }
  });

  // Prominent Scannable Target Leaf Group facing outward toward the walkway
  const targetLeafGroup = new THREE.Group();
  targetLeafGroup.position.set(0, 0.94, 0);

  const heroPetiole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.017, 0.34, 8),
    stemMat
  );
  heroPetiole.rotation.z = -Math.PI / 2.15;
  heroPetiole.position.set(0.15, 0.02, 0);
  targetLeafGroup.add(heroPetiole);

  const mainBlade = new THREE.Mesh(heroLeafGeo, stationHeroLeafMat);
  mainBlade.position.set(0.24, 0.055, 0);
  mainBlade.rotation.x = -Math.PI / 2 + 0.36;
  mainBlade.scale.setScalar(1.18);
  mainBlade.castShadow = true;
  mainBlade.userData = { stationIndex };
  targetLeafGroup.add(mainBlade);

  [-0.075, 0.075].forEach((zSide) => {
    const sideBlade = new THREE.Mesh(foliageLeafGeo, stationHeroLeafMat);
    sideBlade.position.set(0.16, 0.038, zSide);
    sideBlade.rotation.x = -Math.PI / 2 + 0.3;
    sideBlade.rotation.y = zSide > 0 ? -0.75 : 0.75;
    sideBlade.scale.setScalar(0.78);
    sideBlade.userData = { stationIndex };
    targetLeafGroup.add(sideBlade);
  });

  const hitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitSphere.position.set(0.44, 0.06, 0);
  hitSphere.userData = { stationIndex };
  targetLeafGroup.add(hitSphere);

  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(0.2, 0.228, 28),
    new THREE.MeshBasicMaterial({
      color: 0xb8e986,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    })
  );
  beaconRing.position.set(0.45, 0.13, 0);
  beaconRing.rotation.x = -Math.PI / 2 + 0.35;
  beaconRing.userData = { stationIndex };
  targetLeafGroup.add(beaconRing);

  plant.add(targetLeafGroup);

  // Realistic Tomato Fruit Trusses (Ripe Red, Turning Orange, & Unripe Green + Calyx Sepal Crown)
  const fruits: Array<[number, number, number, 'red' | 'orange' | 'green', number]> = [
    [0.13, 0.48, 0.11, 'red', 1.05],
    [0.18, 0.42, 0.06, 'red', 0.95],
    [0.11, 0.40, 0.14, 'orange', 0.88],
    [-0.13, 0.68, 0.11, 'red', 1.0],
    [-0.16, 0.62, 0.05, 'orange', 0.9],
    [-0.10, 0.60, 0.15, 'green', 0.82],
    [0.09, 0.86, -0.12, 'green', 0.78],
  ];
  const fruitGeo = new THREE.SphereGeometry(0.054, 14, 12);
  fruitGeo.scale(1.06, 0.92, 1.06); // Natural slightly oblate heirloom/plum tomato shape
  const calyxGeo = new THREE.ConeGeometry(0.026, 0.018, 5);

  fruits.forEach(([fx, fy, fz, ripeness, sc]) => {
    const mat =
      ripeness === 'red'
        ? tomatoRedMat
        : ripeness === 'orange'
          ? tomatoOrangeMat
          : tomatoGreenMat;
    const fruit = new THREE.Mesh(fruitGeo, mat);
    fruit.position.set(fx, fy, fz);
    fruit.scale.setScalar(sc);
    fruit.castShadow = true;
    plant.add(fruit);

    const calyx = new THREE.Mesh(calyxGeo, stemMat);
    calyx.position.set(fx, fy + 0.048 * sc, fz);
    plant.add(calyx);
  });

  // Tiny yellow tomato blossoms near top canopy
  const blossomSpots: Array<[number, number, number]> = [
    [0.12, 1.18, 0.09],
    [-0.1, 1.26, -0.08],
    [0.08, 1.32, -0.06],
  ];
  blossomSpots.forEach(([bx, by, bz]) => {
    const blossom = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.022, 0),
      flowerMat
    );
    blossom.position.set(bx, by, bz);
    plant.add(blossom);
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
  const generatedTextures: THREE.Texture[] = [];

  // 1. Sky Dome & Lembang Mountain Horizon
  const sky = createRealisticSkyDome();
  group.add(sky.mesh);

  const mountains = createHighlandMountainRing();
  group.add(mountains);

  // 2. Textured Highland Meadow Terrain + Greenhouse Gravel Pad
  const meadowTex = createMeadowTexture();
  const soilTex = createSoilTexture();
  const gravelTex = createGravelTexture();
  generatedTextures.push(meadowTex, soilTex, gravelTex);

  const meadowGround = new THREE.Mesh(
    new THREE.CircleGeometry(50, 64),
    new THREE.MeshStandardMaterial({
      map: meadowTex,
      roughness: 0.94,
    })
  );
  meadowGround.rotation.x = -Math.PI / 2;
  meadowGround.receiveShadow = true;
  group.add(meadowGround);

  // Compacted gravel floor inside greenhouse
  const greenhouseFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(9.0, 11.2),
    new THREE.MeshStandardMaterial({
      map: gravelTex,
      roughness: 0.9,
    })
  );
  greenhouseFloor.rotation.x = -Math.PI / 2;
  greenhouseFloor.position.y = 0.008;
  greenhouseFloor.receiveShadow = true;
  group.add(greenhouseFloor);

  // Surrounding outdoor farm rows, pine trees, wooden fence, water tower & harvest crates
  buildSurroundingFarmWorld(group, soilTex);

  // 3. Central Timber & Stone Raised Tomato Bed with Drip Irrigation
  const bedFrameMat = new THREE.MeshStandardMaterial({
    color: 0x9c7b56,
    roughness: 0.82,
  });
  const bedCapMat = new THREE.MeshStandardMaterial({
    color: 0xb89872,
    roughness: 0.76,
  });
  const soilMat = new THREE.MeshStandardMaterial({
    map: soilTex,
    bumpMap: soilTex,
    bumpScale: 0.018,
    roughness: 0.95,
  });
  const pipeMat = new THREE.MeshStandardMaterial({
    color: 0x1e2622,
    roughness: 0.38,
    metalness: 0.25,
  });

  const centerFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.14, 0.28, 6.24),
    bedFrameMat
  );
  centerFrame.position.set(0, 0.14, 0);
  centerFrame.castShadow = true;
  centerFrame.receiveShadow = true;
  group.add(centerFrame);

  // Timber rim lip around raised bed
  const rimLip = new THREE.Mesh(
    new THREE.BoxGeometry(2.22, 0.035, 6.32),
    bedCapMat
  );
  rimLip.position.set(0, 0.285, 0);
  rimLip.receiveShadow = true;
  group.add(rimLip);

  const centerSoil = new THREE.Mesh(
    new THREE.BoxGeometry(1.94, 0.045, 6.04),
    soilMat
  );
  centerSoil.position.set(0, 0.282, 0);
  centerSoil.receiveShadow = true;
  group.add(centerSoil);

  // Dual lateral drip irrigation lines running past both rows of tomato plants
  [-0.58, 0.58].forEach((px) => {
    const dripLine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 5.85, 8),
      pipeMat
    );
    dripLine.rotation.x = Math.PI / 2;
    dripLine.position.set(px, 0.31, 0);
    group.add(dripLine);
  });

  // 4. Walking Loop & Natural Stone Pavers
  const trackOuter = new THREE.Mesh(
    new THREE.RingGeometry(2.15, 3.25, 56),
    new THREE.MeshStandardMaterial({
      color: 0xe6e4dc,
      roughness: 0.88,
      side: THREE.DoubleSide,
    })
  );
  trackOuter.rotation.x = -Math.PI / 2;
  trackOuter.position.y = 0.014;
  trackOuter.scale.set(1.0, 1.4, 1);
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
    color: 0xc8c5ba,
    roughness: 0.85,
  });
  const paverCount = 28;
  for (let i = 0; i < paverCount; i++) {
    const t = i / paverCount;
    const pt = trailCurve.getPointAt(t);
    const tangent = trailCurve.getTangentAt(t);
    const paver = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.026, 0.54),
      paverMat
    );
    paver.position.set(pt.x, 0.022, pt.z);
    paver.rotation.y = Math.atan2(tangent.x, tangent.z);
    paver.receiveShadow = true;
    group.add(paver);
  }

  // 5. Realistic Curved Barrel-Vault Galvanized Steel Greenhouse
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd8dfe2,
    roughness: 0.28,
    metalness: 0.68,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    color: 0xc7c6be,
    roughness: 0.88,
  });
  const roofCanopyMat = new THREE.MeshStandardMaterial({
    color: 0xf4faf6,
    transparent: true,
    opacity: 0.18,
    roughness: 0.12,
    metalness: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Low concrete foundation walls along left & right sides of greenhouse
  [-4.45, 4.45].forEach((wx) => {
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.32, 11.1),
      curbMat
    );
    curb.position.set(wx, 0.16, 0);
    curb.receiveShadow = true;
    group.add(curb);
  });

  // 5 Curved Arch Trusses + Side Columns
  const archZPositions = [-5.2, -2.6, 0, 2.6, 5.2];
  const vaultCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.45, 2.45, 0),
    new THREE.Vector3(-3.1, 3.55, 0),
    new THREE.Vector3(0, 4.05, 0),
    new THREE.Vector3(3.1, 3.55, 0),
    new THREE.Vector3(4.45, 2.45, 0),
  ]);
  const archRibGeo = new THREE.TubeGeometry(vaultCurve, 24, 0.042, 8, false);

  archZPositions.forEach((zPos) => {
    [-4.45, 4.45].forEach((xPos) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.046, 0.05, 2.45, 8),
        steelMat
      );
      col.position.set(xPos, 1.225, zPos);
      group.add(col);
    });

    const archRib = new THREE.Mesh(archRibGeo, steelMat);
    archRib.position.z = zPos;
    group.add(archRib);

    // Horizontal tie-chord truss beam for structural realism
    const chord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 8.85, 6),
      steelMat
    );
    chord.rotation.z = Math.PI / 2;
    chord.position.set(0, 2.52, zPos);
    group.add(chord);
  });

  // Longitudinal purlins running the length of the greenhouse roof
  const purlinOffsets: Array<[number, number]> = [
    [-4.45, 2.45],
    [-2.5, 3.68],
    [0, 4.05],
    [2.5, 3.68],
    [4.45, 2.45],
  ];
  purlinOffsets.forEach(([px, py]) => {
    const purlin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 10.5, 8),
      steelMat
    );
    purlin.rotation.x = Math.PI / 2;
    purlin.position.set(px, py, 0);
    group.add(purlin);
  });

  // Extruded curved UV polycarbonate roof canopy
  const canopyPts = vaultCurve.getPoints(20);
  const canopyGeo = new THREE.BufferGeometry();
  const canopyVerts: number[] = [];
  for (let i = 0; i < canopyPts.length - 1; i++) {
    const a = canopyPts[i]!;
    const b = canopyPts[i + 1]!;
    canopyVerts.push(
      a.x, a.y + 0.03, -5.25,
      b.x, b.y + 0.03, -5.25,
      a.x, a.y + 0.03, 5.25,
      b.x, b.y + 0.03, -5.25,
      b.x, b.y + 0.03, 5.25,
      a.x, a.y + 0.03, 5.25
    );
  }
  canopyGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(canopyVerts, 3)
  );
  canopyGeo.computeVertexNormals();
  const roofCanopy = new THREE.Mesh(canopyGeo, roofCanopyMat);
  group.add(roofCanopy);

  // 6. Live 3D Environmental Weather Post at front-center of raised bed
  const weatherPostGroup = new THREE.Group();
  weatherPostGroup.position.set(0, 0.28, 2.85);
  const poleMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.03, 1.05, 10),
    steelMat
  );
  poleMesh.position.y = 0.52;
  poleMesh.castShadow = true;
  weatherPostGroup.add(poleMesh);

  const boardFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.84, 0.48, 0.04),
    new THREE.MeshStandardMaterial({
      color: 0x13241b,
      roughness: 0.32,
      metalness: 0.2,
    })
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
  generatedTextures.push(wTex);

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

    wCtx.fillStyle = '#B8E986';
    wCtx.font = 'bold 15px sans-serif';
    wCtx.textAlign = 'center';
    wCtx.fillText(`CUACA NYATA · ${source.toUpperCase()}`, wCanvas.width / 2, 26);

    wCtx.fillStyle = '#18231D';
    wCtx.font = 'bold 42px sans-serif';
    const tempText = tempC !== null ? `${tempC}°C` : '--°C';
    const rhText = humidity !== null ? `${humidity}%` : '--%';
    wCtx.fillText(`${tempText} · ${rhText}`, wCanvas.width / 2, 102);

    wCtx.fillStyle = '#5E6D64';
    wCtx.font = '600 18px sans-serif';
    wCtx.fillText(conditionLabel, wCanvas.width / 2, 146);

    wTex.needsUpdate = true;
  };
  updateWeatherPost(null, null, 'Menghubungkan Open-Meteo...', 'Open-Meteo');

  // 7. Six Realistic Botanical Tomato Plant Stations with Textured Serrated Leaves
  const foliageLeafGeo = createCurvedLeafGeometry(0.28, 0.17);
  const heroLeafGeo = createCurvedLeafGeometry(0.36, 0.22);

  const healthyLeafTex = createTomatoLeafTexture('Healthy');
  const darkLeafTex = createTomatoLeafTexture('FoliageDark');
  generatedTextures.push(healthyLeafTex, darkLeafTex);

  const healthyLeafMat = new THREE.MeshStandardMaterial({
    map: healthyLeafTex,
    alphaTest: 0.42,
    roughness: 0.44,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const darkLeafMat = new THREE.MeshStandardMaterial({
    map: darkLeafTex,
    alphaTest: 0.42,
    roughness: 0.52,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });

  const stationConfigs: Array<{
    curveT: number;
    plantPos: THREE.Vector3;
    facingY: number;
  }> = [
    { curveT: 0.05, plantPos: new THREE.Vector3(0.6, 0.29, 2.05), facingY: 0 },
    { curveT: 0.17, plantPos: new THREE.Vector3(0.6, 0.29, 0.0), facingY: 0 },
    { curveT: 0.29, plantPos: new THREE.Vector3(0.6, 0.29, -2.05), facingY: 0 },
    {
      curveT: 0.55,
      plantPos: new THREE.Vector3(-0.6, 0.29, -2.05),
      facingY: Math.PI,
    },
    {
      curveT: 0.67,
      plantPos: new THREE.Vector3(-0.6, 0.29, 0.0),
      facingY: Math.PI,
    },
    {
      curveT: 0.79,
      plantPos: new THREE.Vector3(-0.6, 0.29, 2.05),
      facingY: Math.PI,
    },
  ];

  stationConfigs.forEach((cfg, idx) => {
    const diseaseClass = TOMATO_DISEASE_CLASSES[idx] ?? 'Healthy';
    const diseaseTex =
      diseaseClass === 'Healthy'
        ? healthyLeafTex
        : createTomatoLeafTexture(diseaseClass);
    if (diseaseClass !== 'Healthy') {
      generatedTextures.push(diseaseTex);
    }

    const stationHeroLeafMat = new THREE.MeshStandardMaterial({
      map: diseaseTex,
      alphaTest: 0.42,
      roughness: 0.4,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });

    const { plant, hitMeshes, beaconRing, localLeafOffset } =
      createTomatoPlantStation(
        idx,
        cfg.facingY,
        foliageLeafGeo,
        heroLeafGeo,
        healthyLeafMat,
        darkLeafMat,
        stationHeroLeafMat
      );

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

  // 8. Golden Pollen / Sunlight Motes & Rain Particles
  const particleCount = 65;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 8.2;
    positions[i * 3 + 1] = 0.4 + Math.random() * 3.0;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10.2;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xfff6d6,
    size: 0.042,
    transparent: true,
    opacity: 0.65,
  });
  const dustParticles = new THREE.Points(particleGeo, particleMat);
  group.add(dustParticles);

  const rainCount = 140;
  const rainPositions = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 14.0;
    rainPositions[i * 3 + 1] = 0.3 + Math.random() * 5.0;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 14.0;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainMat = new THREE.PointsMaterial({
    color: 0x9ec5e8,
    size: 0.055,
    transparent: true,
    opacity: 0.6,
  });
  const rainDrops = new THREE.Points(rainGeo, rainMat);
  rainDrops.visible = false;
  group.add(rainDrops);

  const updateSky = (rainMix: number, elapsed: number) => {
    sky.material.uniforms.uRainMix!.value = rainMix;
    sky.material.uniforms.uTime!.value = elapsed;
  };

  const clampFarmerPosition = (pos: THREE.Vector3) => {
    pos.x = THREE.MathUtils.clamp(pos.x, -3.55, 3.55);
    pos.z = THREE.MathUtils.clamp(pos.z, -4.55, 4.55);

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
    generatedTextures.forEach((t) => t.dispose());
    foliageLeafGeo.dispose();
    heroLeafGeo.dispose();
    sky.mesh.geometry.dispose();
    sky.material.dispose();
    mountains.geometry.dispose();
  };

  return {
    group,
    trailCurve,
    stations,
    swayingPlants,
    dustParticles,
    rainDrops,
    updateWeatherPost,
    updateSky,
    clampFarmerPosition,
    dispose,
  };
}
