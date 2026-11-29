import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Maximize2, Minimize2, RotateCcw, ArrowUpRight } from 'lucide-react';
import { buildGardenEnvironment } from './buildGardenEnvironment';
import { buildFarmerAndPhone } from './buildFarmerAndPhone';
import { cn } from '@/lib/utils';

export type SceneMode = 'auto' | 'walk' | 'scan';

const MODE_LABELS: Array<{ id: SceneMode; label: string }> = [
  { id: 'auto', label: 'Alur Otomatis' },
  { id: 'walk', label: 'Jalan di Kebun' },
  { id: 'scan', label: 'Fokus Scan HP' },
];

export function TomatoFarm3DScene({
  allowFullscreen = true,
}: {
  allowFullscreen?: boolean;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<SceneMode>('auto');
  const resetCameraFlagRef = useRef(false);

  const [mode, setMode] = useState<SceneMode>('auto');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [storyStep, setStoryStep] = useState<1 | 2 | 3>(1);
  const [phaseCaption, setPhaseCaption] = useState('1. Menyusuri kebun');
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  const handleModeChange = (nextMode: SceneMode) => {
    modeRef.current = nextMode;
    resetCameraFlagRef.current = true;
    setMode(nextMode);
  };

  const handleResetCamera = () => {
    resetCameraFlagRef.current = true;
  };

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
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
    renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight), false);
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
    scene.fog = new THREE.Fog(0xf1f3ee, 9.5, 21);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      55
    );
    camera.position.set(2.6, 2.25, 4.3);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.15;
    controls.maxDistance = 9.0;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.target.set(0, 0.9, 0.2);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xc8d2c3, 1.08);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff8ec, 1.48);
    sunLight.position.set(4.5, 7.5, 3.5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 22;
    sunLight.shadow.camera.left = -6;
    sunLight.shadow.camera.right = 6;
    sunLight.shadow.camera.top = 6;
    sunLight.shadow.camera.bottom = -6;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const garden = buildGardenEnvironment();
    scene.add(garden.group);

    const farmer = buildFarmerAndPhone();
    scene.add(farmer.root);
    scene.add(farmer.scanBeam);
    scene.add(farmer.scanBrackets);

    const leafPos = garden.heroLeafWorldAnchor;
    farmer.scanBeam.position.set(leafPos.x, leafPos.y + 0.04, leafPos.z);
    farmer.scanBrackets.position.set(leafPos.x, leafPos.y - 0.02, leafPos.z);

    let userInteracting = false;
    const onControlStart = () => {
      userInteracting = true;
    };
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
    let lastStep: 1 | 2 | 3 = 1;
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    const setCaptionSafe = (text: string, step: 1 | 2 | 3) => {
      if (text !== lastCaption) {
        lastCaption = text;
        setPhaseCaption(text);
      }
      if (step !== lastStep) {
        lastStep = step;
        setStoryStep(step);
      }
    };

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = prefersReducedMotion ? 6.4 : clock.getElapsedTime();
      const activeMode = modeRef.current;

      if (resetCameraFlagRef.current) {
        userInteracting = false;
        resetCameraFlagRef.current = false;
      }

      // Gentle breeze sway on tomato plants
      garden.swayingPlants.forEach((plant, idx) => {
        plant.rotation.z = Math.sin(elapsed * 1.3 + idx * 0.8) * 0.018;
      });

      // Slow ambient particle drift
      const posAttr = garden.dustParticles.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const y = posAttr.getY(i) + Math.sin(elapsed * 0.6 + i) * 0.0008;
        posAttr.setY(i, y > 2.9 ? 0.5 : y);
      }
      posAttr.needsUpdate = true;

      const cycle = elapsed % 12;
      let state: 'walking' | 'scanning' | 'done' = 'walking';

      if (activeMode === 'walk') {
        state = 'walking';
      } else if (activeMode === 'scan') {
        state = cycle % 6.2 < 4.4 ? 'scanning' : 'done';
      } else {
        if (cycle < 4.5) state = 'walking';
        else if (cycle < 9.5) state = 'scanning';
        else state = 'done';
      }

      if (state === 'walking') {
        setCaptionSafe('1. Menyusuri kebun', 1);
        const walkProgress =
          activeMode === 'walk' ? (elapsed * 0.22) % 1 : cycle / 4.5;
        const pathZ = 3.5 - walkProgress * 3.3;

        farmer.root.position.set(0, 0, pathZ);
        farmer.root.rotation.y = THREE.MathUtils.lerp(
          farmer.root.rotation.y,
          Math.PI,
          0.1
        );

        const stride = Math.sin(elapsed * 6.5);
        farmer.leftLeg.rotation.x = stride * 0.45;
        farmer.rightLeg.rotation.x = -stride * 0.45;
        farmer.leftArm.rotation.x = -stride * 0.35;
        farmer.rightArm.rotation.x = stride * 0.25;
        farmer.rightArm.rotation.z = -0.05;
        farmer.body.position.y = Math.abs(Math.cos(elapsed * 6.5)) * 0.035;
        farmer.head.rotation.y = Math.sin(elapsed * 1.4) * 0.22;

        farmer.scanCone.visible = false;
        farmer.scanBeam.visible = false;
        farmer.scanBrackets.visible = false;
        farmer.updatePhoneScreen('standby', 0);

        desiredCamPos.set(2.3, 2.05, pathZ + 2.65);
        desiredTarget.set(-0.2, 1.0, pathZ);
      } else {
        farmer.root.position.set(-0.18, 0, 0.2);
        farmer.root.rotation.y = THREE.MathUtils.lerp(
          farmer.root.rotation.y,
          -Math.PI / 2,
          0.1
        );

        farmer.leftLeg.rotation.x = THREE.MathUtils.lerp(
          farmer.leftLeg.rotation.x,
          0,
          0.15
        );
        farmer.rightLeg.rotation.x = THREE.MathUtils.lerp(
          farmer.rightLeg.rotation.x,
          0,
          0.15
        );
        farmer.leftArm.rotation.x = THREE.MathUtils.lerp(
          farmer.leftArm.rotation.x,
          0,
          0.15
        );
        farmer.body.position.y = THREE.MathUtils.lerp(
          farmer.body.position.y,
          0,
          0.15
        );
        farmer.head.rotation.y = THREE.MathUtils.lerp(
          farmer.head.rotation.y,
          0,
          0.15
        );

        farmer.rightArm.rotation.x = THREE.MathUtils.lerp(
          farmer.rightArm.rotation.x,
          -Math.PI / 2.25,
          0.12
        );
        farmer.rightArm.rotation.z = THREE.MathUtils.lerp(
          farmer.rightArm.rotation.z,
          0.18,
          0.12
        );

        if (state === 'scanning') {
          setCaptionSafe('2. Memindai daun', 2);
          const scanRatio =
            activeMode === 'scan'
              ? (cycle % 4.4) / 4.4
              : (cycle - 4.5) / 5.0;
          const sweepOscillation = Math.sin(scanRatio * Math.PI * 2);

          farmer.scanCone.visible = true;
          farmer.scanBeam.visible = true;
          farmer.scanBrackets.visible = true;
          farmer.scanBeam.position.y =
            leafPos.y + 0.04 + sweepOscillation * 0.11;
          farmer.scanBrackets.rotation.y = elapsed * 1.1;
          farmer.updatePhoneScreen(
            'scanning',
            Math.min(1, Math.max(0, scanRatio))
          );
        } else {
          setCaptionSafe('3. Skrining selesai', 3);
          farmer.scanCone.visible = false;
          farmer.scanBeam.visible = false;
          farmer.scanBrackets.visible = true;
          farmer.scanBrackets.rotation.y = elapsed * 0.4;
          farmer.updatePhoneScreen('complete', 1);
        }

        desiredCamPos.set(0.36, 1.52, 1.32);
        desiredTarget.set(-0.68, 1.14, 0.2);
      }

      if (!userInteracting) {
        camera.position.lerp(desiredCamPos, 0.045);
        controls.target.lerp(desiredTarget, 0.055);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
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
      <div className="relative h-[340px] sm:h-[420px] w-full overflow-hidden rounded-[18px] bg-[#F6F7F4]">
        <img
          src="/images/tomato-greenhouse.jpg"
          alt="Kebun tomat PANENPULSE"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-[#F1F3EE] transition-all duration-200',
        isFullscreen
          ? 'fixed inset-0 z-50 h-screen w-screen rounded-none'
          : 'h-[350px] sm:h-[430px] w-full rounded-[18px]'
      )}
    >
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Simulasi 3D petani berjalan di kebun tomat dan memindai daun dengan smartphone"
      />

      {/* Top HUD */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-center justify-between gap-2 sm:top-5 sm:left-5 sm:right-5">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-[#E6E8E3] bg-white/92 px-3 py-1.5 text-[11px] font-medium text-[#18231D] backdrop-blur-md shadow-xs truncate max-w-[65%]">
          <span className="truncate">{phaseCaption}</span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleResetCamera}
            title="Reset Kamera 3D"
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

      {/* Bottom Interactive Dock */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-col gap-2 sm:bottom-5 sm:left-5 sm:right-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-fit max-w-full rounded-full border border-[#E6E8E3] bg-white/92 p-1 backdrop-blur-md shadow-xs">
          {MODE_LABELS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleModeChange(item.id)}
              className={`whitespace-nowrap rounded-full px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                mode === item.id
                  ? 'bg-[#18231D] text-white'
                  : 'text-[#718078] hover:text-[#18231D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Story Progress + Direct Action in Fullscreen */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-[#E6E8E3] bg-white/92 px-3 py-1.5 text-[11px] text-[#718078] backdrop-blur-md">
            <span className={storyStep === 1 ? 'font-semibold text-[#174C38]' : ''}>
              1. Kebun
            </span>
            <span>→</span>
            <span className={storyStep === 2 ? 'font-semibold text-[#174C38]' : ''}>
              2. Scan HP
            </span>
            <span>→</span>
            <span className={storyStep === 3 ? 'font-semibold text-[#174C38]' : ''}>
              3. ONNX
            </span>
          </div>

          {isFullscreen && (
            <Link
              to="/diagnosis"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#174C38] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#103B2D]"
            >
              <span>Coba Diagnosis Asli</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
