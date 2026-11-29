import * as THREE from 'three';

export type PhoneScreenMode = 'standby' | 'scanning' | 'complete';

export interface FarmerRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  phoneMesh: THREE.Group;
  scanCone: THREE.Mesh;
  scanBeam: THREE.Mesh;
  scanBrackets: THREE.Group;
  updatePhoneScreen: (mode: PhoneScreenMode, progress: number) => void;
  dispose: () => void;
}

function drawPhoneCanvas(
  ctx: CanvasRenderingContext2D,
  mode: PhoneScreenMode,
  progress: number
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  ctx.fillStyle = mode === 'standby' ? '#174C38' : '#0E1913';
  ctx.fillRect(0, 0, w, h);

  // Dynamic Island style pill
  ctx.fillStyle = '#070C09';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 40, 14, 80, 18, 9);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PANENPULSE AI', w / 2, 52);

  if (mode === 'standby') {
    ctx.fillStyle = '#B8E986';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 12, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#174C38';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('AI', w / 2, h / 2 - 5);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 15px sans-serif';
    ctx.fillText('Mode Kebun Aktif', w / 2, h / 2 + 52);
    return;
  }

  // Camera Viewfinder Box
  const boxX = 22;
  const boxY = 68;
  const boxW = w - 44;
  const boxH = 195;

  ctx.fillStyle = '#15291E';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.fill();

  // Stylized leaf inside camera viewfinder
  ctx.fillStyle = '#269B68';
  ctx.beginPath();
  ctx.ellipse(w / 2, boxY + boxH / 2, 42, 66, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Leaf vein
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 14, boxY + boxH / 2 + 48);
  ctx.lineTo(w / 2 + 14, boxY + boxH / 2 - 48);
  ctx.stroke();

  // Target symptom spot
  ctx.fillStyle = '#D99A35';
  ctx.beginPath();
  ctx.arc(w / 2 + 12, boxY + boxH / 2 - 6, 8, 0, Math.PI * 2);
  ctx.fill();

  // Reticle brackets
  ctx.strokeStyle = mode === 'complete' ? '#B8E986' : '#68B984';
  ctx.lineWidth = 4;
  const len = 18;
  const corners: Array<[number, number, number, number]> = [
    [boxX + 12, boxY + 12, 1, 1],
    [boxX + boxW - 12, boxY + 12, -1, 1],
    [boxX + 12, boxY + boxH - 12, 1, -1],
    [boxX + boxW - 12, boxY + boxH - 12, -1, -1],
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * len);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * len, cy);
    ctx.stroke();
  });

  if (mode === 'scanning') {
    const lineY = boxY + 14 + progress * (boxH - 28);
    ctx.strokeStyle = '#B8E986';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(boxX + 12, lineY);
    ctx.lineTo(boxX + boxW - 12, lineY);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 13px sans-serif';
    ctx.fillText('Preprocessing 224×224...', w / 2, boxY + boxH + 34);

    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.roundRect(28, boxY + boxH + 48, w - 56, 10, 5);
    ctx.fill();

    ctx.fillStyle = '#68B984';
    ctx.beginPath();
    ctx.roundRect(
      28,
      boxY + boxH + 48,
      Math.max(12, (w - 56) * progress),
      10,
      5
    );
    ctx.fill();
  } else {
    ctx.fillStyle = '#B8E986';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('MobileNetV3Small ONNX', w / 2, boxY + boxH + 30);

    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '500 12px sans-serif';
    ctx.fillText('Ilustrasi Alur Skrining 3D', w / 2, boxY + boxH + 52);

    ctx.fillStyle = 'rgba(184,233,134,0.22)';
    ctx.beginPath();
    ctx.roundRect(38, boxY + boxH + 66, w - 76, 26, 13);
    ctx.fill();

    ctx.fillStyle = '#B8E986';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('Siap Uji di Halaman Diagnosis', w / 2, boxY + boxH + 83);
  }
}

export function buildFarmerAndPhone(): FarmerRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe3b18a,
    roughness: 0.65,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xf7f8f5,
    roughness: 0.8,
  });
  const vestMat = new THREE.MeshStandardMaterial({
    color: 0x174c38,
    roughness: 0.7,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x2c3631,
    roughness: 0.85,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x4b382a,
    roughness: 0.8,
  });
  const hatMat = new THREE.MeshStandardMaterial({
    color: 0xd9b382,
    roughness: 0.85,
  });

  function makeLeg(xOffset: number): THREE.Group {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.68, 0);

    const leg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.085, 0.42, 6, 12),
      pantsMat
    );
    leg.position.y = -0.28;
    leg.castShadow = true;
    pivot.add(leg);

    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.12, 0.22),
      bootMat
    );
    boot.position.set(0, -0.58, 0.04);
    boot.castShadow = true;
    pivot.add(boot);

    return pivot;
  }

  const leftLeg = makeLeg(-0.11);
  const rightLeg = makeLeg(0.11);
  body.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.2, 0.42, 8, 16),
    shirtMat
  );
  torso.position.y = 0.96;
  torso.castShadow = true;
  body.add(torso);

  const vest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.215, 0.22, 0.44, 16),
    vestMat
  );
  vest.position.y = 0.95;
  vest.castShadow = true;
  body.add(vest);

  // Field backpack
  const backpack = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.3, 0.12),
    vestMat
  );
  backpack.position.set(0, 0.98, -0.22);
  backpack.castShadow = true;
  body.add(backpack);

  // Head + Hat
  const head = new THREE.Group();
  head.position.set(0, 1.38, 0);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), skinMat);
  skull.castShadow = true;
  head.add(skull);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x18231d });
  [-0.055, 0.055].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat);
    eye.position.set(ex, 0.02, 0.145);
    head.add(eye);
  });

  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.025, 24),
    hatMat
  );
  brim.position.y = 0.1;
  brim.castShadow = true;
  head.add(brim);

  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.18, 0.13, 20),
    hatMat
  );
  crown.position.y = 0.17;
  crown.castShadow = true;
  head.add(crown);

  const ribbon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.182, 0.184, 0.03, 20),
    vestMat
  );
  ribbon.position.y = 0.12;
  head.add(ribbon);

  body.add(head);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.27, 1.14, 0);
  const leftSleeve = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.065, 0.36, 6, 12),
    shirtMat
  );
  leftSleeve.position.y = -0.22;
  leftSleeve.castShadow = true;
  leftArm.add(leftSleeve);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.27, 1.14, 0);
  const rightSleeve = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.065, 0.36, 6, 12),
    shirtMat
  );
  rightSleeve.position.y = -0.22;
  rightSleeve.castShadow = true;
  rightArm.add(rightSleeve);

  // 3D Smartphone Assembly (oriented upright when arm raises forward)
  const phoneMesh = new THREE.Group();
  phoneMesh.position.set(0.02, -0.46, 0.08);
  phoneMesh.rotation.set(Math.PI / 2.4, -0.32, 0);

  const phoneBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.36, 0.022),
    new THREE.MeshStandardMaterial({
      color: 0x18231d,
      roughness: 0.22,
      metalness: 0.72,
    })
  );
  phoneBody.castShadow = true;
  phoneMesh.add(phoneBody);

  // Rear camera bump facing +Z (toward tomato leaf)
  const cameraModule = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.068, 0.009),
    new THREE.MeshStandardMaterial({ color: 0x2c3631, metalness: 0.85 })
  );
  cameraModule.position.set(-0.048, 0.12, 0.014);
  phoneMesh.add(cameraModule);

  const canvas = document.createElement('canvas');
  canvas.width = 280;
  canvas.height = 440;
  const ctx = canvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(canvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  if (ctx) drawPhoneCanvas(ctx, 'standby', 0);
  screenTex.needsUpdate = true;

  // Screen faces -Z (toward farmer & over-the-shoulder camera)
  const screenPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.178, 0.33),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screenPlane.position.z = -0.012;
  screenPlane.rotation.y = Math.PI;
  phoneMesh.add(screenPlane);

  // Subtle camera scan projection cone pointing +Z toward tomato leaf
  const scanCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.56, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x68b984,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  scanCone.rotation.x = Math.PI / 2;
  scanCone.position.set(0, 0.05, 0.3);
  scanCone.visible = false;
  phoneMesh.add(scanCone);

  rightArm.add(phoneMesh);
  body.add(rightArm);

  // World-space scan beam plane + segmented AR reticle around hero leaf
  const scanBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.52),
    new THREE.MeshBasicMaterial({
      color: 0x269b68,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  scanBeam.rotation.x = -Math.PI / 2;
  scanBeam.visible = false;

  const scanBrackets = new THREE.Group();
  const bracketMat = new THREE.MeshBasicMaterial({
    color: 0xb8e986,
    side: THREE.DoubleSide,
  });
  const scanRing = new THREE.Mesh(
    new THREE.RingGeometry(0.26, 0.285, 36, 1, 0, Math.PI * 1.65),
    bracketMat
  );
  scanRing.rotation.x = -Math.PI / 2;
  scanBrackets.add(scanRing);
  scanBrackets.visible = false;

  let lastMode: PhoneScreenMode | null = null;
  let lastProgressStep = -1;

  const updatePhoneScreen = (mode: PhoneScreenMode, progress: number) => {
    const quantized = Math.round(progress * 24);
    if (mode === lastMode && quantized === lastProgressStep) return;
    lastMode = mode;
    lastProgressStep = quantized;
    if (ctx) {
      drawPhoneCanvas(ctx, mode, progress);
      screenTex.needsUpdate = true;
    }
  };

  const dispose = () => {
    screenTex.dispose();
  };

  return {
    root,
    body,
    head,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    phoneMesh,
    scanCone,
    scanBeam,
    scanBrackets,
    updatePhoneScreen,
    dispose,
  };
}
