import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  ArrowUpRight,
  Compass,
  X,
} from 'lucide-react';
import { buildGardenEnvironment, type PlantStation3D } from './buildGardenEnvironment';
import { buildFarmerAndPhone } from './buildFarmerAndPhone';
import { DISEASE_GUIDES } from '@/data/diseases';
import { TOMATO_DISEASE_CLASSES, type TomatoDiseaseClass } from '@/types/domain';
import { cn } from '@/lib/utils';

export type TourControlMode = 'explore' | 'auto' | 'inspect';

function shortestWrappedDelta(fromT: number, toT: number): number {
  let diff = ((toT - fromT) % 1 + 1) % 1;
  if (diff > 0.5) diff -= 1;
  return diff;
}

function wrapT(t: number): number {
  return ((t % 1) + 1) % 1;
}

function lerpAngle(current: number, target: number, alpha: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

export function TomatoFarm3DScene({
  allowFullscreen = true,
}: {
  allowFullscreen?: boolean;
}) {
  const mountRef = useRef<HTMLDivElement>(null);

  const modeRef = useRef<TourControlMode>('auto');
  const currentTRef = useRef<number>(0.02);
  const targetTRef = useRef<number>(0.05);
  const selectedStationIdxRef = useRef<number | null>(0);
  const scanTimerRef = useRef<number>(0);
  const userOrbitingRef = useRef<boolean>(false);
  const stationsRef = useRef<PlantStation3D[]>([]);

  const [mode, setMode] = useState<TourControlMode>('auto');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [tourProgressPct, setTourProgressPct] = useState(2);
  const [hoveredStation, setHoveredStation] = useState<number | null>(null);
  const [activeStationClass, setActiveStationClass] =
    useState<TomatoDiseaseClass | null>(null);
  const [infoCardOpen, setInfoCardOpen] = useState(false);
  const [phaseCaption, setPhaseCaption] = useState('Klik daun atau scroll horizontal');
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  const selectStation = (stationIdx: number) => {
    const station = stationsRef.current[stationIdx];
    if (!station) return;
    modeRef.current = 'inspect';
    setMode('inspect');
    selectedStationIdxRef.current = stationIdx;
    targetTRef.current = station.curveT;
    scanTimerRef.current = 0;
    userOrbitingRef.current = false;
    setActiveStationClass(station.diseaseClass);
    setInfoCardOpen(true);
  };

  const handleModeSwitch = (nextMode: TourControlMode) => {
    modeRef.current = nextMode;
    setMode(nextMode);
    userOrbitingRef.current = false;
    if (nextMode === 'explore') {
      selectedStationIdxRef.current = null;
      setInfoCardOpen(false);
    } else if (nextMode === 'auto') {
      const nextIdx = ((selectedStationIdxRef.current ?? -1) + 1) % 6;
      const station = stationsRef.current[nextIdx];
      if (station) {
        selectedStationIdxRef.current = nextIdx;
        targetTRef.current = station.curveT;
        scanTimerRef.current = 0;
        setActiveStationClass(station.diseaseClass);
      }
    }
  };

  const handleSliderWalk = (pct: number) => {
    modeRef.current = 'explore';
    setMode('explore');
    selectedStationIdxRef.current = null;
    setInfoCardOpen(false);
    userOrbitingRef.current = false;
    targetTRef.current = wrapT(pct / 100);
    setTourProgressPct(pct);
  };

  const handleResetCamera = () => {
    userOrbitingRef.current = false;
  };

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  // Keyboard arrow / WASD support when scene is fullscreen or active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isFullscreen) return;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        handleSliderWalk((Math.round(targetTRef.current * 100) + 3) % 100);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        handleSliderWalk((Math.round(targetTRef.current * 100) + 97) % 100);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(
      container.clientWidth,
      Math.max(1, container.clientHeight),
      false
    );
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f3ee);
    scene.fog = new THREE.Fog(0xf1f3ee, 10.5, 23);

    const camera = new THREE.PerspectiveCamera(
      44,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      60
    );
    camera.position.set(4.5, 2.5, 4.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.15;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc8d2c3, 1.08);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff8ec, 1.48);
    sunLight.position.set(5, 8, 4);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 24;
    sunLight.shadow.camera.left = -7;
    sunLight.shadow.camera.right = 7;
    sunLight.shadow.camera.top = 7;
    sunLight.shadow.camera.bottom = -7;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const garden = buildGardenEnvironment();
    scene.add(garden.group);
    stationsRef.current = garden.stations;

    const farmer = buildFarmerAndPhone();
    scene.add(farmer.root);
    scene.add(farmer.scanBeam);
    scene.add(farmer.scanBrackets);

    const allHitMeshes = garden.stations.flatMap((s) => s.hitMeshes);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let pointerDownPos: { x: number; y: number } | null = null;

    const getNormalizedCoords = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      getNormalizedCoords(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(allHitMeshes, false);
      const hitIdx = hits[0]?.object.userData?.stationIndex;
      setHoveredStation(typeof hitIdx === 'number' ? hitIdx : null);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownPos) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      pointerDownPos = null;
      if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drag

      getNormalizedCoords(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(allHitMeshes, false);
      const hitIdx = hits[0]?.object.userData?.stationIndex;
      if (typeof hitIdx === 'number') {
        selectStation(hitIdx);
      }
    };

    // Horizontal scrolling (trackpad deltaX or Shift+Wheel) walks the farmer around the garden!
    const onWheel = (e: WheelEvent) => {
      const isHorizontal =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!isHorizontal) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      modeRef.current = 'explore';
      setMode('explore');
      selectedStationIdxRef.current = null;
      setInfoCardOpen(false);
      userOrbitingRef.current = false;
      targetTRef.current = wrapT(targetTRef.current + delta * 0.00028);
      setTourProgressPct(Math.round(targetTRef.current * 100));
    };

    const onControlStart = () => {
      userOrbitingRef.current = true;
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    controls.addEventListener('start', onControlStart);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const clock = new THREE.Clock();
    let frameId = 0;
    let lastCaption = '';
    let lastPct = -1;
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    const setCaptionSafe = (text: string) => {
      if (text !== lastCaption) {
        lastCaption = text;
        setPhaseCaption(text);
      }
    };

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = prefersReducedMotion ? 2.5 : clock.elapsedTime;

      // Sway plants gently and pulse clickable beacons
      garden.swayingPlants.forEach((plant, idx) => {
        plant.rotation.z = Math.sin(elapsed * 1.2 + idx * 0.9) * 0.016;
      });
      garden.stations.forEach((st) => {
        const isTarget = selectedStationIdxRef.current === st.index;
        const scale = isTarget
          ? 1.15 + Math.sin(elapsed * 4) * 0.08
          : 1.0 + Math.sin(elapsed * 2 + st.index) * 0.05;
        st.beaconRing.scale.setScalar(scale);
        (st.beaconRing.material as THREE.MeshBasicMaterial).color.setHex(
          isTarget ? 0x269b68 : 0xb8e986
        );
      });

      // Ambient floating sunlight motes
      const posAttr = garden.dustParticles.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const y = posAttr.getY(i) + Math.sin(elapsed * 0.6 + i) * 0.0008;
        posAttr.setY(i, y > 3.1 ? 0.5 : y);
      }
      posAttr.needsUpdate = true;

      // Move farmer smoothly along closed loop trail
      const diffT = shortestWrappedDelta(currentTRef.current, targetTRef.current);
      const isMoving = Math.abs(diffT) > 0.0035;
      const moveSpeed = 0.14; // curve units per second

      if (isMoving) {
        const step = Math.sign(diffT) * Math.min(Math.abs(diffT), moveSpeed * dt);
        currentTRef.current = wrapT(currentTRef.current + step);
        scanTimerRef.current = 0;
      }

      const pct = Math.round(currentTRef.current * 100);
      if (pct !== lastPct && modeRef.current === 'explore') {
        lastPct = pct;
        setTourProgressPct(pct);
      }

      const posOnTrail = garden.trailCurve.getPointAt(currentTRef.current);
      const tangentOnTrail = garden.trailCurve.getTangentAt(currentTRef.current);
      farmer.root.position.copy(posOnTrail);

      const stationIdx = selectedStationIdxRef.current;
      const targetStation =
        stationIdx !== null ? garden.stations[stationIdx] ?? null : null;

      if (isMoving || !targetStation) {
        // Walking animation along loop path
        const walkDir = diffT >= 0 ? 1 : -1;
        const yaw = Math.atan2(
          tangentOnTrail.x * walkDir,
          tangentOnTrail.z * walkDir
        );
        farmer.root.rotation.y = lerpAngle(farmer.root.rotation.y, yaw, 0.14);

        const stride = isMoving ? Math.sin(elapsed * 7.5) : 0;
        farmer.leftLeg.rotation.x = stride * 0.45;
        farmer.rightLeg.rotation.x = -stride * 0.45;
        farmer.leftArm.rotation.x = -stride * 0.35;
        farmer.rightArm.rotation.x = THREE.MathUtils.lerp(
          farmer.rightArm.rotation.x,
          stride * 0.25,
          0.16
        );
        farmer.rightArm.rotation.z = -0.04;
        farmer.body.position.y = isMoving
          ? Math.abs(Math.cos(elapsed * 7.5)) * 0.032
          : 0;
        farmer.head.rotation.y = isMoving ? Math.sin(elapsed * 1.5) * 0.18 : 0;

        farmer.scanCone.visible = false;
        farmer.scanBeam.visible = false;
        farmer.scanBrackets.visible = false;
        farmer.updatePhoneScreen('standby', 0);

        if (isMoving && targetStation) {
          setCaptionSafe(`Menuju ${targetStation.diseaseClass}...`);
        } else {
          setCaptionSafe('Keliling kebun · Klik daun');
        }

        // 3rd-person game follow camera behind and slightly outside the path
        const outward = new THREE.Vector3(posOnTrail.x, 0, posOnTrail.z)
          .normalize()
          .multiplyScalar(2.6);
        desiredCamPos.set(
          posOnTrail.x + outward.x - tangentOnTrail.x * 1.8,
          2.25,
          posOnTrail.z + outward.z - tangentOnTrail.z * 1.8
        );
        desiredTarget.set(
          posOnTrail.x * 0.55,
          0.95,
          posOnTrail.z * 0.55
        );
      } else {
        // Arrived at clicked/auto station: face leaf & scan!
        scanTimerRef.current += dt;
        const toLeaf = targetStation.leafWorldPos
          .clone()
          .sub(posOnTrail)
          .setY(0)
          .normalize();
        const faceYaw = Math.atan2(toLeaf.x, toLeaf.z);
        farmer.root.rotation.y = lerpAngle(farmer.root.rotation.y, faceYaw, 0.12);

        farmer.leftLeg.rotation.x = THREE.MathUtils.lerp(
          farmer.leftLeg.rotation.x,
          0,
          0.18
        );
        farmer.rightLeg.rotation.x = THREE.MathUtils.lerp(
          farmer.rightLeg.rotation.x,
          0,
          0.18
        );
        farmer.leftArm.rotation.x = THREE.MathUtils.lerp(
          farmer.leftArm.rotation.x,
          0,
          0.18
        );
        farmer.body.position.y = THREE.MathUtils.lerp(
          farmer.body.position.y,
          0,
          0.18
        );
        farmer.rightArm.rotation.x = THREE.MathUtils.lerp(
          farmer.rightArm.rotation.x,
          -Math.PI / 2.25,
          0.14
        );
        farmer.rightArm.rotation.z = THREE.MathUtils.lerp(
          farmer.rightArm.rotation.z,
          0.18,
          0.14
        );

        const leafPos = targetStation.leafWorldPos;
        farmer.scanBeam.position.x = leafPos.x;
        farmer.scanBeam.position.z = leafPos.z;
        farmer.scanBrackets.position.set(leafPos.x, leafPos.y - 0.02, leafPos.z);

        const scanProgress = Math.min(1, scanTimerRef.current / 3.2);
        if (scanProgress < 1) {
          setCaptionSafe(`Memindai ${targetStation.diseaseClass}...`);
          farmer.scanCone.visible = true;
          farmer.scanBeam.visible = true;
          farmer.scanBrackets.visible = true;
          farmer.scanBeam.position.y =
            leafPos.y + 0.03 + Math.sin(scanProgress * Math.PI * 3) * 0.1;
          farmer.scanBrackets.rotation.y = elapsed * 1.2;
          farmer.updatePhoneScreen(
            'scanning',
            scanProgress,
            targetStation.diseaseClass
          );
        } else {
          setCaptionSafe(`${targetStation.diseaseClass} · Referensi Botani`);
          farmer.scanCone.visible = false;
          farmer.scanBeam.visible = false;
          farmer.scanBrackets.visible = true;
          farmer.scanBrackets.rotation.y = elapsed * 0.4;
          farmer.updatePhoneScreen('complete', 1, targetStation.diseaseClass);

          // In Auto mode, smoothly advance to the next plant around the loop after pausing
          if (modeRef.current === 'auto' && scanTimerRef.current > 5.8) {
            const nextIdx = (targetStation.index + 1) % garden.stations.length;
            const nextStation = garden.stations[nextIdx];
            if (nextStation) {
              selectedStationIdxRef.current = nextIdx;
              targetTRef.current = nextStation.curveT;
              scanTimerRef.current = 0;
              setActiveStationClass(nextStation.diseaseClass);
            }
          }
        }

        // Over-the-shoulder close-up camera on the phone-holding (+X) side
        const phoneSide = new THREE.Vector3(toLeaf.z, 0, -toLeaf.x);
        const camPos = posOnTrail
          .clone()
          .addScaledVector(toLeaf, -0.76)
          .addScaledVector(phoneSide, 0.86);
        camPos.y = 1.52;
        desiredCamPos.copy(camPos);
        desiredTarget.copy(leafPos).add(new THREE.Vector3(0, 0.04, 0));
      }

      if (!userOrbitingRef.current) {
        camera.position.lerp(desiredCamPos, 0.05);
        controls.target.lerp(desiredTarget, 0.06);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      farmer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnsupported) {
    return (
      <div className="relative h-[350px] sm:h-[430px] w-full overflow-hidden rounded-[18px] bg-[#F6F7F4]">
        <img
          src="/images/tomato-greenhouse.jpg"
          alt="Kebun tomat PANENPULSE"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const activeGuide = activeStationClass
    ? DISEASE_GUIDES[activeStationClass]
    : null;

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-[#F1F3EE] transition-all duration-200',
        isFullscreen
          ? 'fixed inset-0 z-50 h-screen w-screen rounded-none'
          : 'h-[370px] sm:h-[450px] w-full rounded-[18px]'
      )}
    >
      <div
        ref={mountRef}
        className={cn(
          'h-full w-full',
          hoveredStation !== null
            ? 'cursor-pointer'
            : 'cursor-grab active:cursor-grabbing'
        )}
        aria-label="Dunia 3D interaktif kebun tomat PANENPULSE"
      />

      {/* Top HUD */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2 sm:top-5 sm:left-5 sm:right-5">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#E6E8E3] bg-white/92 px-3 py-1.5 text-[11px] font-medium text-[#18231D] backdrop-blur-md shadow-xs max-w-[65%]">
          <span className="truncate">{phaseCaption}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleResetCamera}
            title="Ikuti Petani / Reset Kamera"
            aria-label="Reset Kamera 3D"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6E8E3] bg-white/92 text-[#18231D] backdrop-blur-md hover:bg-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          {allowFullscreen && (
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E6E8E3] bg-[#18231D] px-3 text-[11px] font-medium text-white hover:bg-[#174C38] transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Tutup</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Layar Penuh 3D</span>
                  <span className="sm:hidden">Full</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Real Botanical Info Card when clicking any tomato leaf */}
      <AnimatePresence>
        {infoCardOpen && activeGuide && (
          <motion.div
            initial={{ opacity: 0, x: 16, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute right-3 top-14 z-20 w-[calc(100%-24px)] sm:w-80 rounded-[20px] border border-[#E6E8E3] bg-white/95 p-4 backdrop-blur-md shadow-[0_12px_32px_rgba(24,35,29,0.12)] sm:right-5 sm:top-16"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#174C38]">
                  Referensi Botani 3D
                </p>
                <h4 className="mt-0.5 text-sm font-semibold text-[#18231D]">
                  {activeGuide.indonesianName}
                </h4>
                <p className="text-[11px] italic text-[#718078]">
                  {activeGuide.scientificName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInfoCardOpen(false)}
                aria-label="Tutup kartu info daun"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F6F7F4] text-[#718078] hover:text-[#18231D] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#718078]">
              {activeGuide.visualSymptoms[0]}
            </p>

            <p className="mt-2 text-[10px] text-[#9AA49D]">
              Sumber: {activeGuide.references[0]?.source}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E6E8E3] pt-2.5">
              <span className="text-[10px] text-[#718078]">
                Ilustrasi edukasi, bukan hasil scan foto Anda.
              </span>
              <Link
                to="/diagnosis"
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#174C38] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#103B2D]"
              >
                <span>Uji Foto</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Interactive Game Tour Dock */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-col gap-2 sm:bottom-5 sm:left-5 sm:right-5">
        {/* Clickable 6-Plant Station Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {TOMATO_DISEASE_CLASSES.map((cls, idx) => {
            const isSelected = activeStationClass === cls && mode === 'inspect';
            return (
              <button
                key={cls}
                type="button"
                onClick={() => selectStation(idx)}
                className={cn(
                  'whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-medium backdrop-blur-md transition-colors cursor-pointer',
                  isSelected
                    ? 'border-[#174C38] bg-[#174C38] text-white'
                    : 'border-[#E6E8E3] bg-white/90 text-[#18231D] hover:bg-white'
                )}
              >
                {cls}
              </button>
            );
          })}
        </div>

        {/* Mode Switcher + Horizontal Tour Scrubber */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-full border border-[#E6E8E3] bg-white/92 p-1 backdrop-blur-md shadow-xs">
            <button
              type="button"
              onClick={() => handleModeSwitch('auto')}
              className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                mode === 'auto'
                  ? 'bg-[#18231D] text-white'
                  : 'text-[#718078] hover:text-[#18231D]'
              }`}
            >
              Tur Otomatis
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('explore')}
              className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                mode === 'explore'
                  ? 'bg-[#18231D] text-white'
                  : 'text-[#718078] hover:text-[#18231D]'
              }`}
            >
              Keliling Kebun
            </button>
          </div>

          <div className="flex flex-1 min-w-[160px] max-w-xs items-center gap-2 rounded-full border border-[#E6E8E3] bg-white/92 px-3 py-1.5 backdrop-blur-md">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#174C38]" />
            <input
              type="range"
              min={0}
              max={100}
              value={tourProgressPct}
              aria-label="Geser untuk mengelilingi kebun 3D"
              onChange={(e) => handleSliderWalk(Number(e.target.value))}
              className="w-full accent-[#174C38] cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
