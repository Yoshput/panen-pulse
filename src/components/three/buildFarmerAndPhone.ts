import * as THREE from 'three';
import type { TomatoDiseaseClass } from '@/types/domain';
import { DISEASE_GUIDES } from '@/data/diseases';

export type PhoneScreenMode = 'standby' | 'scanning' | 'complete';

export interface FarmerRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  phoneMesh: THREE.Group;
  phoneCameraLens: THREE.Object3D;
  scanCone: THREE.Mesh;
  scanBeam: THREE.Mesh;
  scanBrackets: THREE.Group;
  applyWalkGait: (speedRatio: number, walkCyclePhase: number) => void;
  applyScanRaisePose: (
    liftProgress: number,
    elapsed: number,
    aimTiltRad?: number
  ) => void;
  resetIdlePose: (lerpAlpha?: number) => void;
  updatePhoneScreen: (
    mode: PhoneScreenMode,
    progress: number,
    stationClass?: TomatoDiseaseClass
  ) => void;
  dispose: () => void;
}

function drawPhoneCanvas(
  ctx: CanvasRenderingContext2D,
  mode: PhoneScreenMode,
  progress: number,
  stationClass: TomatoDiseaseClass
): void {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const guide = DISEASE_GUIDES[stationClass];

  ctx.fillStyle = mode === 'standby' ? '#174C38' : '#0E1913';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#070C09';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 40, 14, 80, 18, 9);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PANENPULSE AI', w / 2, 52);

  if (mode === 'standby') {
    ctx.fillStyle = '#B8E986';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 14, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#174C38';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('3D', w / 2, h / 2 - 8);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 14px sans-serif';
    ctx.fillText('WASD / Analog', w / 2, h / 2 + 48);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '400 12px sans-serif';
    ctx.fillText('Klik Daun untuk Scan', w / 2, h / 2 + 68);
    return;
  }

  const boxX = 22;
  const boxY = 66;
  const boxW = w - 44;
  const boxH = 190;

  ctx.fillStyle = '#15291E';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.fill();

  ctx.fillStyle = '#269B68';
  ctx.beginPath();
  ctx.ellipse(w / 2, boxY + boxH / 2, 42, 66, 0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 14, boxY + boxH / 2 + 48);
  ctx.lineTo(w / 2 + 14, boxY + boxH / 2 - 48);
  ctx.stroke();

  if (stationClass !== 'Healthy') {
    ctx.fillStyle = stationClass === 'Late Blight' ? '#4C3642' : '#D99A35';
    ctx.beginPath();
    ctx.arc(w / 2 + 12, boxY + boxH / 2 - 6, 9, 0, Math.PI * 2);
    ctx.fill();
  }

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
    ctx.fillText('Memindai Sampel Daun...', w / 2, boxY + boxH + 34);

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
    ctx.fillText(stationClass, w / 2, boxY + boxH + 30);

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'italic 12px sans-serif';
    const sciShort = guide.scientificName.split('(')[0]?.trim() ?? '';
    ctx.fillText(sciShort, w / 2, boxY + boxH + 50);

    ctx.fillStyle = 'rgba(184,233,134,0.22)';
    ctx.beginPath();
    ctx.roundRect(28, boxY + boxH + 66, w - 56, 26, 13);
    ctx.fill();

    ctx.fillStyle = '#B8E986';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Referensi Botani 3D', w / 2, boxY + boxH + 83);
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
      new THREE.CapsuleGeometry(0.088, 0.42, 6, 12),
      pantsMat
    );
    leg.position.y = -0.28;
    leg.castShadow = true;
    pivot.add(leg);

    const boot = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.13, 0.24),
      bootMat
    );
    boot.position.set(0, -0.58, 0.045);
    boot.castShadow = true;
    pivot.add(boot);

    return pivot;
  }

  const leftLeg = makeLeg(-0.12);
  const rightLeg = makeLeg(0.12);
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

  const backpack = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.3, 0.12),
    vestMat
  );
  backpack.position.set(0, 0.98, -0.22);
  backpack.castShadow = true;
  body.add(backpack);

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

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.26, 1.14, 0);
  const leftUpperSleeve = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.062, 0.16, 6, 12),
    shirtMat
  );
  leftUpperSleeve.position.y = -0.11;
  leftUpperSleeve.castShadow = true;
  leftArm.add(leftUpperSleeve);

  const leftForearm = new THREE.Group();
  leftForearm.position.set(0, -0.21, 0);
  const leftLowerArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.05, 0.15, 6, 10),
    skinMat
  );
  leftLowerArm.position.y = -0.1;
  leftLowerArm.castShadow = true;
  leftForearm.add(leftLowerArm);
  const leftHand = new THREE.Mesh(
    new THREE.SphereGeometry(0.046, 10, 10),
    skinMat
  );
  leftHand.position.y = -0.21;
  leftForearm.add(leftHand);
  leftArm.add(leftForearm);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.26, 1.14, 0);
  const rightUpperSleeve = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.062, 0.16, 6, 12),
    shirtMat
  );
  rightUpperSleeve.position.y = -0.11;
  rightUpperSleeve.castShadow = true;
  rightArm.add(rightUpperSleeve);

  const rightForearm = new THREE.Group();
  rightForearm.position.set(0, -0.21, 0);
  rightForearm.rotation.x = -0.28;
  const rightLowerArm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.05, 0.15, 6, 10),
    skinMat
  );
  rightLowerArm.position.y = -0.1;
  rightLowerArm.castShadow = true;
  rightForearm.add(rightLowerArm);
  const rightHand = new THREE.Mesh(
    new THREE.BoxGeometry(0.064, 0.084, 0.044),
    skinMat
  );
  rightHand.position.set(0, -0.21, 0.02);
  rightForearm.add(rightHand);

  const phoneMesh = new THREE.Group();
  phoneMesh.position.set(0.01, -0.235, 0.058);
  phoneMesh.rotation.set(Math.PI / 2.6, -0.15, 0);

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

  const cameraModule = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.068, 0.009),
    new THREE.MeshStandardMaterial({ color: 0x2c3631, metalness: 0.85 })
  );
  cameraModule.position.set(-0.048, 0.12, 0.014);
  phoneMesh.add(cameraModule);

  const phoneCameraLens = new THREE.Object3D();
  phoneCameraLens.position.set(-0.02, 0.08, 0.035);
  phoneMesh.add(phoneCameraLens);

  const canvas = document.createElement('canvas');
  canvas.width = 280;
  canvas.height = 440;
  const ctx = canvas.getContext('2d');
  const screenTex = new THREE.CanvasTexture(canvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  if (ctx) drawPhoneCanvas(ctx, 'standby', 0, 'Healthy');
  screenTex.needsUpdate = true;

  const screenPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.178, 0.33),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screenPlane.position.z = -0.012;
  screenPlane.rotation.y = Math.PI;
  phoneMesh.add(screenPlane);

  const scanCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.26, 0.64, 24, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x68b984,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  // Flip cone so apex starts right at rear camera lens and flares onto target leaf
  scanCone.rotation.x = -Math.PI / 2;
  scanCone.position.set(-0.02, 0.08, 0.34);
  scanCone.visible = false;
  phoneMesh.add(scanCone);

  rightForearm.add(phoneMesh);
  rightArm.add(rightForearm);
  body.add(rightArm);

  const scanBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.52),
    new THREE.MeshBasicMaterial({
      color: 0x269b68,
      transparent: true,
      opacity: 0.34,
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

  // Expressive continuous procedural walking kinematics
  const applyWalkGait = (speedRatio: number, walkCyclePhase: number) => {
    const amp = Math.min(1, Math.max(0.2, speedRatio));
    const stride = Math.sin(walkCyclePhase);
    leftLeg.rotation.x = stride * 0.62 * amp;
    rightLeg.rotation.x = -stride * 0.62 * amp;
    leftArm.rotation.x = -stride * 0.48 * amp;
    leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.04, 0.2);
    leftForearm.rotation.x = THREE.MathUtils.lerp(
      leftForearm.rotation.x,
      -0.28 - Math.max(0, -stride) * 0.2 * amp,
      0.22
    );
    rightArm.rotation.x = THREE.MathUtils.lerp(
      rightArm.rotation.x,
      stride * 0.36 * amp,
      0.24
    );
    rightArm.rotation.y = THREE.MathUtils.lerp(rightArm.rotation.y, 0, 0.22);
    rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.05, 0.2);
    rightForearm.rotation.x = THREE.MathUtils.lerp(
      rightForearm.rotation.x,
      -0.3,
      0.22
    );
    phoneMesh.rotation.x = THREE.MathUtils.lerp(
      phoneMesh.rotation.x,
      Math.PI / 2.6,
      0.22
    );
    phoneMesh.rotation.y = THREE.MathUtils.lerp(phoneMesh.rotation.y, -0.15, 0.22);
    body.position.y = Math.abs(Math.sin(walkCyclePhase)) * 0.048 * amp;
    body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, 0.03 * amp, 0.16);
    body.rotation.z = Math.cos(walkCyclePhase) * 0.032 * amp;
    head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, 0, 0.18);
    head.rotation.y = Math.sin(walkCyclePhase * 0.5) * 0.14 * amp;
  };

  // Realistic shoulder + elbow phone-raise posture when scanning a plant
  const applyScanRaisePose = (
    liftProgress: number,
    elapsed: number,
    aimTiltRad = 0
  ) => {
    const t = THREE.MathUtils.clamp(liftProgress, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    const microSteady = Math.sin(elapsed * 2.1) * 0.01 * eased;

    leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, 0.2);
    rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, 0.2);
    body.position.y = THREE.MathUtils.lerp(body.position.y, 0, 0.2);
    body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, 0, 0.2);
    body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, 0.065 * eased, 0.14);

    head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, 0.11 * eased, 0.14);
    head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, -0.06 * eased, 0.14);

    // Raise right shoulder forward & angle inward so phone aligns toward plant leaf
    rightArm.rotation.x = THREE.MathUtils.lerp(
      rightArm.rotation.x,
      -1.08 * eased + microSteady,
      0.18
    );
    rightArm.rotation.y = THREE.MathUtils.lerp(
      rightArm.rotation.y,
      -0.22 * eased,
      0.18
    );
    rightArm.rotation.z = THREE.MathUtils.lerp(
      rightArm.rotation.z,
      -0.06,
      0.18
    );

    // Bend right elbow upward to raise phone to eye/leaf level
    rightForearm.rotation.x = THREE.MathUtils.lerp(
      rightForearm.rotation.x,
      THREE.MathUtils.lerp(-0.28, -1.24 + aimTiltRad * 0.35, eased),
      0.2
    );

    // Orient smartphone upright toward leaf with screen facing farmer
    phoneMesh.rotation.x = THREE.MathUtils.lerp(
      phoneMesh.rotation.x,
      THREE.MathUtils.lerp(Math.PI / 2.6, 2.18 + aimTiltRad * 0.55, eased),
      0.2
    );
    phoneMesh.rotation.y = THREE.MathUtils.lerp(
      phoneMesh.rotation.y,
      THREE.MathUtils.lerp(-0.15, 0.16, eased),
      0.2
    );

    // Subtle left balance arm lift while inspecting leaf
    leftArm.rotation.x = THREE.MathUtils.lerp(
      leftArm.rotation.x,
      -0.48 * eased,
      0.14
    );
    leftArm.rotation.z = THREE.MathUtils.lerp(
      leftArm.rotation.z,
      0.12 * eased,
      0.14
    );
    leftForearm.rotation.x = THREE.MathUtils.lerp(
      leftForearm.rotation.x,
      THREE.MathUtils.lerp(-0.24, -0.85, eased),
      0.14
    );
  };

  const resetIdlePose = (lerpAlpha = 0.18) => {
    leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, lerpAlpha);
    rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, lerpAlpha);
    leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, 0, lerpAlpha);
    leftArm.rotation.z = THREE.MathUtils.lerp(leftArm.rotation.z, 0.04, lerpAlpha);
    leftForearm.rotation.x = THREE.MathUtils.lerp(
      leftForearm.rotation.x,
      -0.24,
      lerpAlpha
    );
    rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, 0, lerpAlpha);
    rightArm.rotation.y = THREE.MathUtils.lerp(rightArm.rotation.y, 0, lerpAlpha);
    rightArm.rotation.z = THREE.MathUtils.lerp(rightArm.rotation.z, -0.05, lerpAlpha);
    rightForearm.rotation.x = THREE.MathUtils.lerp(
      rightForearm.rotation.x,
      -0.28,
      lerpAlpha
    );
    phoneMesh.rotation.x = THREE.MathUtils.lerp(
      phoneMesh.rotation.x,
      Math.PI / 2.6,
      lerpAlpha
    );
    phoneMesh.rotation.y = THREE.MathUtils.lerp(
      phoneMesh.rotation.y,
      -0.15,
      lerpAlpha
    );
    body.position.y = THREE.MathUtils.lerp(body.position.y, 0, lerpAlpha);
    body.rotation.x = THREE.MathUtils.lerp(body.rotation.x, 0, lerpAlpha);
    body.rotation.z = THREE.MathUtils.lerp(body.rotation.z, 0, lerpAlpha);
    head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, 0, lerpAlpha);
    head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, 0, lerpAlpha);
  };

  let lastMode: PhoneScreenMode | null = null;
  let lastProgressStep = -1;
  let lastClass: TomatoDiseaseClass | null = null;

  const updatePhoneScreen = (
    mode: PhoneScreenMode,
    progress: number,
    stationClass: TomatoDiseaseClass = 'Healthy'
  ) => {
    const quantized = Math.round(progress * 24);
    if (
      mode === lastMode &&
      quantized === lastProgressStep &&
      stationClass === lastClass
    ) {
      return;
    }
    lastMode = mode;
    lastProgressStep = quantized;
    lastClass = stationClass;
    if (ctx) {
      drawPhoneCanvas(ctx, mode, progress, stationClass);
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
    leftForearm,
    rightArm,
    rightForearm,
    phoneMesh,
    phoneCameraLens,
    scanCone,
    scanBeam,
    scanBrackets,
    applyWalkGait,
    applyScanRaisePose,
    resetIdlePose,
    updatePhoneScreen,
    dispose,
  };
}
