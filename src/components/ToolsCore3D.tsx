import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';

type ToolsPreset = 'overview' | 'claude' | 'codex';

const TOOLS_PRESETS: Record<
  ToolsPreset,
  { pos: [number, number, number]; lookAt: [number, number, number]; label: string }
> = {
  overview: { pos: [0.15, 1.85, 6.1], lookAt: [0, 0.25, 0], label: '3D Core' },
  claude: { pos: [-2.15, 1.35, 4.35], lookAt: [-1.15, 0.4, 0.25], label: 'Claude AI' },
  codex: { pos: [2.15, 1.35, 4.35], lookAt: [1.15, 0.4, -0.2], label: 'Codex Engine' },
};

// Module-scope reusable math helpers (zero per-frame allocations)
const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 0.25, 0);
const _dummy = new THREE.Object3D();
const _instColor = new THREE.Color();

function createHexShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createContactShadowTex(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(12, 2, 4, 0.42)');
  grad.addColorStop(0.55, 'rgba(12, 2, 4, 0.16)');
  grad.addColorStop(1, 'rgba(12, 2, 4, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPodLabelTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#24070A';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle top bar
  ctx.fillStyle = '#450A0A';
  ctx.fillRect(0, 0, 512, 46);

  ctx.fillStyle = accentHex;
  ctx.fillRect(24, 16, 14, 14);

  ctx.fillStyle = '#FEE2E2';
  ctx.font = '600 16px monospace';
  ctx.fillText(subtitle, 50, 29);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(title, 26, 126);

  // Clean architectural telemetry bars (static)
  const bars = [0.85, 0.62, 0.94, 0.72];
  bars.forEach((ratio, idx) => {
    const bx = 26 + idx * 116;
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(bx, 174, 100, 14);
    ctx.fillStyle = accentHex;
    ctx.fillRect(bx, 174, Math.round(100 * ratio), 14);
  });

  ctx.fillStyle = '#E6C4C7';
  ctx.font = '500 15px monospace';
  ctx.fillText('VERIFIED WORKFLOW · PHP / JS / WP', 26, 224);

  ctx.strokeStyle = 'rgba(248, 113, 113, 0.4)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 252);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const ToolsCore3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<ToolsPreset>('overview');
  const [autoSpin, setAutoSpin] = useState(true);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  const presetRef = useRef<ToolsPreset>(preset);
  const autoSpinRef = useRef(autoSpin);
  const pointerRef = useRef({ x: 0, y: 0 });
  const isVisibleRef = useRef(true);

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 560, container.clientHeight || 480);
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2d090e);
    scene.fog = new THREE.FogExp2(0x2d090e, 0.042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 560) / (container.clientHeight || 480),
      0.1,
      50
    );
    camera.position.set(...TOOLS_PRESETS.overview.pos);
    camera.lookAt(...TOOLS_PRESETS.overview.lookAt);

    // Balanced 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xfecaca, 0x1a0407, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e9, 2.2);
    keyLight.position.set(4.5, 6.2, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xef4444, 1.95);
    rimLight.position.set(-4.8, 3.0, -4.5);
    scene.add(rimLight);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Grounded Pedestal + Contact Shadow
    const shadowTex = track(createContactShadowTex());
    const shadowPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(6.8, 6.8)),
      track(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.65,
        })
      )
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.62;
    scene.add(shadowPlane);

    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.y = -1.64;

    const pedestalDisc = new THREE.Mesh(
      track(new THREE.CylinderGeometry(2.35, 2.55, 0.14, 48)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x3b0d13,
          metalness: 0.2,
          roughness: 0.6,
        })
      )
    );
    pedestalDisc.receiveShadow = true;
    pedestalGroup.add(pedestalDisc);

    const pedestalRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.36, 0.025, 16, 64)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0xdc2626,
          emissive: 0x991b1b,
          emissiveIntensity: 0.3,
          metalness: 0.82,
          roughness: 0.2,
        })
      )
    );
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = 0.075;
    pedestalGroup.add(pedestalRing);
    scene.add(pedestalGroup);

    // ---------------------------------------------------------
    // 1. CENTRAL COMPOSITE AI & WORDPRESS ENGINE CORE (8 parts)
    // ---------------------------------------------------------
    const engineGroup = new THREE.Group();
    engineGroup.position.set(0, 0.28, 0);

    const crystalGeo = track(
      new THREE.ExtrudeGeometry(createHexShape(0.62), {
        depth: 0.95,
        bevelEnabled: true,
        bevelThickness: 0.12,
        bevelSize: 0.1,
        bevelSegments: 4,
      })
    );
    crystalGeo.center();

    const crystalMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xb91c1c,
        metalness: 0.12,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transmission: isSoftwareGl ? 0 : 0.72,
        transparent: true,
        opacity: isSoftwareGl ? 0.52 : 1,
        ior: 1.58,
        thickness: 1.2,
        attenuationColor: new THREE.Color(0x7f1d1d),
        attenuationDistance: 1.8,
      })
    );
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
    crystalMesh.castShadow = true;
    engineGroup.add(crystalMesh);

    const metalDarkMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e0508,
        metalness: 0.9,
        roughness: 0.22,
      })
    );
    const metalCrimsonMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0x991b1b,
        emissiveIntensity: 0.45,
        metalness: 0.82,
        roughness: 0.18,
      })
    );

    const innerSpindle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.18, 0.18, 1.48, 24)),
      metalDarkMat
    );
    engineGroup.add(innerSpindle);

    const capTop = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.32, 0.42, 0.16, 8)),
      metalDarkMat
    );
    capTop.position.y = 0.68;
    engineGroup.add(capTop);

    const capBottom = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.42, 0.32, 0.16, 8)),
      metalDarkMat
    );
    capBottom.position.y = -0.68;
    engineGroup.add(capBottom);

    const collarRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.46, 0.03, 14, 48)),
      metalCrimsonMat
    );
    collarRing.rotation.x = Math.PI / 2;
    engineGroup.add(collarRing);

    // 3 Counter-Rotating Precision Gyroscope Rings
    const gyroRing1 = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.18, 0.032, 16, 72)),
      metalCrimsonMat
    );
    gyroRing1.rotation.set(0.55, 0.25, 0);
    engineGroup.add(gyroRing1);

    const gyroRing2 = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.42, 0.026, 16, 72)),
      metalDarkMat
    );
    gyroRing2.rotation.set(-0.62, 0.4, 0.2);
    engineGroup.add(gyroRing2);

    const gyroRing3 = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.66, 0.022, 16, 80)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0xfca5a5,
          emissive: 0xb91c1c,
          emissiveIntensity: 0.35,
          metalness: 0.85,
          roughness: 0.24,
        })
      )
    );
    gyroRing3.rotation.set(1.15, -0.35, 0.45);
    engineGroup.add(gyroRing3);

    scene.add(engineGroup);

    // ---------------------------------------------------------
    // 2. COMPOSITE SATELLITE PODS: CLAUDE AI & OPENAI CODEX
    // ---------------------------------------------------------
    function buildCompositePod(
      title: string,
      subtitle: string,
      accentHex: string,
      glowHex: number
    ): THREE.Group {
      const pod = new THREE.Group();

      const chassisGeo = track(
        new THREE.ExtrudeGeometry(createHexShape(0.44), {
          depth: 0.22,
          bevelEnabled: true,
          bevelThickness: 0.04,
          bevelSize: 0.04,
          bevelSegments: 3,
        })
      );
      chassisGeo.center();
      const chassis = new THREE.Mesh(chassisGeo, metalDarkMat);
      chassis.castShadow = true;
      pod.add(chassis);

      const trimRing = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.5, 0.022, 12, 40)),
        track(
          new THREE.MeshStandardMaterial({
            color: glowHex,
            emissive: glowHex,
            emissiveIntensity: 0.5,
            metalness: 0.8,
            roughness: 0.22,
          })
        )
      );
      pod.add(trimRing);

      const screenTex = track(createPodLabelTexture(title, subtitle, accentHex, maxAnisotropy));
      const screenPanel = new THREE.Mesh(
        track(new THREE.PlaneGeometry(1.42, 0.72)),
        track(
          new THREE.MeshBasicMaterial({
            map: screenTex,
          })
        )
      );
      screenPanel.position.set(0, 0.62, 0.06);
      pod.add(screenPanel);

      const screenBack = new THREE.Mesh(
        track(new THREE.BoxGeometry(1.48, 0.78, 0.04)),
        metalDarkMat
      );
      screenBack.position.set(0, 0.62, 0.03);
      pod.add(screenBack);

      return pod;
    }

    const claudePod = buildCompositePod('Claude AI', 'ARCHITECTURE · PHP', '#EF4444', 0xef4444);
    claudePod.position.set(-1.85, 0.15, 0.55);
    claudePod.rotation.y = 0.28;
    scene.add(claudePod);

    const codexPod = buildCompositePod('OpenAI Codex', 'HOOKS · QA SCRIPTS', '#F87171', 0xb91c1c);
    codexPod.position.set(1.85, 0.25, -0.35);
    codexPod.rotation.y = -0.32;
    scene.add(codexPod);

    // Connecting Energy Spline Arcs
    const createArc = (start: THREE.Vector3, mid: THREE.Vector3, end: THREE.Vector3) => {
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const geo = track(new THREE.TubeGeometry(curve, 36, 0.018, 8, false));
      const mat = track(
        new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0xb91c1c,
          emissiveIntensity: 0.75,
          metalness: 0.5,
          roughness: 0.3,
        })
      );
      return new THREE.Mesh(geo, mat);
    };

    scene.add(
      createArc(
        new THREE.Vector3(0, 0.28, 0),
        new THREE.Vector3(-0.95, 0.85, 0.45),
        new THREE.Vector3(-1.85, 0.15, 0.55)
      )
    );
    scene.add(
      createArc(
        new THREE.Vector3(0, 0.28, 0),
        new THREE.Vector3(0.95, 0.92, -0.15),
        new THREE.Vector3(1.85, 0.25, -0.35)
      )
    );

    // ---------------------------------------------------------
    // 3. INSTANCED TOOLING CONSTELLATION (32 Nodes)
    // ---------------------------------------------------------
    const nodeCount = 32;
    const nodeMesh = new THREE.InstancedMesh(
      track(new THREE.OctahedronGeometry(0.065, 0)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          metalness: 0.6,
          roughness: 0.28,
        })
      ),
      nodeCount
    );
    nodeMesh.frustumCulled = false;

    const nodeMeta: Array<{ radius: number; angle: number; y: number; speed: number }> = [];
    for (let i = 0; i < nodeCount; i++) {
      nodeMeta.push({
        radius: 1.9 + (i % 5) * 0.28,
        angle: (i / nodeCount) * Math.PI * 2,
        y: -0.75 + ((i * 7) % 10) * 0.19,
        speed: 0.16 + (i % 4) * 0.06,
      });
      _instColor.setHex(i % 2 === 0 ? 0xdc2626 : 0xf87171);
      nodeMesh.setColorAt(i, _instColor);
    }
    if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true;
    nodeMesh.computeBoundingSphere();
    scene.add(nodeMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer Interaction
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Pause rendering loop when scrolled offscreen so hero & section 9 never compete
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '240px' }
    );
    intersectionObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let elapsedAccum = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);

      if (isVisibleRef.current) {
        const shouldAnimate = !prefersReducedMotion && autoSpinRef.current;
        if (shouldAnimate) {
          elapsedAccum += delta;
        }

        // Smooth multi-axis engine & gyro rotation
        crystalMesh.rotation.y = elapsedAccum * 0.45;
        crystalMesh.rotation.x = Math.sin(elapsedAccum * 0.5) * 0.12;
        engineGroup.position.y = 0.28 + (shouldAnimate ? Math.sin(elapsedAccum * 1.1) * 0.08 : 0);

        gyroRing1.rotation.z = elapsedAccum * 0.52;
        gyroRing2.rotation.x = -0.62 + elapsedAccum * 0.38;
        gyroRing3.rotation.y = -0.35 - elapsedAccum * 0.44;

        // Floating AI & Codex pods
        claudePod.position.y = 0.15 + (shouldAnimate ? Math.sin(elapsedAccum * 1.2) * 0.1 : 0);
        claudePod.rotation.y = 0.28 + pointerRef.current.x * 0.12;
        codexPod.position.y = 0.25 + (shouldAnimate ? Math.cos(elapsedAccum * 1.15) * 0.1 : 0);
        codexPod.rotation.y = -0.32 + pointerRef.current.x * 0.12;

        // Orbiting Tooling Constellation
        for (let i = 0; i < nodeCount; i++) {
          const n = nodeMeta[i];
          const theta = n.angle + elapsedAccum * n.speed;
          _dummy.position.set(
            Math.cos(theta) * n.radius,
            n.y + Math.sin(elapsedAccum * 1.4 + i) * 0.09,
            Math.sin(theta) * n.radius
          );
          _dummy.rotation.set(elapsedAccum * 0.7 + i, elapsedAccum * 0.5, 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          nodeMesh.setMatrixAt(i, _dummy.matrix);
        }
        nodeMesh.instanceMatrix.needsUpdate = true;

        // Damped Camera Transitions
        const activePreset = TOOLS_PRESETS[presetRef.current];
        _targetCamPos.set(
          activePreset.pos[0] + pointerRef.current.x * 0.4,
          activePreset.pos[1] - pointerRef.current.y * 0.22,
          activePreset.pos[2]
        );
        _targetLook.set(...activePreset.lookAt);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 4.5, delta);
        _currentLook.lerp(_targetLook, 1 - Math.exp(-4.5 * delta));
        camera.lookAt(_currentLook);

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      disposables.forEach((item) => item.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full min-h-[420px] lg:min-h-[500px] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#2D090E] shadow-xl shadow-black/40">
      <div
        ref={mountRef}
        aria-label="Interactive 3D AI Engineering Engine featuring Claude AI, OpenAI Codex, and orbiting development tools"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-[#E6C4C7]">
          3D AI Engineering Core · Move cursor to inspect
        </span>
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-4 left-1/2 z-10 flex w-max max-w-[92%] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setControlsCollapsed((c) => !c)}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#24060A]/95 px-3 py-1 text-[11px] font-medium text-[#E6C4C7] hover:text-[#FFF5F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {controlsCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Show 3D Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!controlsCollapsed && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#24060A]/95 p-1.5 shadow-sm">
            {(Object.keys(TOOLS_PRESETS) as ToolsPreset[]).map((key) => {
              const active = preset === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreset(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#991B1B] text-white'
                      : 'text-[#E6C4C7] hover:bg-[#380D13] hover:text-[#FFF5F5]'
                  }`}
                >
                  {TOOLS_PRESETS[key].label}
                </button>
              );
            })}

            <div className="mx-1 h-4 w-px bg-white/15" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setAutoSpin((prev) => !prev)}
              aria-label={autoSpin ? 'Pause 3D spin' : 'Play 3D spin'}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#E6C4C7] hover:bg-[#380D13] hover:text-[#FFF5F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {autoSpin ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setPreset('overview');
                setAutoSpin(true);
              }}
              aria-label="Reset 3D camera"
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#E6C4C7] hover:bg-[#380D13] hover:text-[#FFF5F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
