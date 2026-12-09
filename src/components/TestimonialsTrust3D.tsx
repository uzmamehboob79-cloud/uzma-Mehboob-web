import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';
import { TESTIMONIALS_DATA } from '../data/portfolioData';

type TrustViewMode = 'overview' | 'focus';

interface TestimonialsTrust3DProps {
  activeTestimonialIdx: number;
  onSelectTestimonial: (idx: number) => void;
}

const OVERVIEW_CAM: { pos: [number, number, number]; lookAt: [number, number, number] } = {
  pos: [0, 1.55, 6.2],
  lookAt: [0, 0.2, 0],
};

// Camera angles that smoothly frame each client plaque (indices 0, 1, 2)
const PLAQUE_FOCUS_CAMS: Array<{ pos: [number, number, number]; lookAt: [number, number, number] }> = [
  { pos: [-2.2, 1.25, 4.3], lookAt: [-1.75, 0.35, 0.45] },
  { pos: [0, 1.35, 4.15], lookAt: [0, 0.35, 1.65] },
  { pos: [2.2, 1.25, 4.3], lookAt: [1.75, 0.35, 0.45] },
];

// Module-scope reusable math helpers (zero per-frame GC allocations)
const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 0.2, 0);
const _dummy = new THREE.Object3D();
const _instColor = new THREE.Color();

function createStarShape(outerRadius: number, innerRadius: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i / total) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createPolygonShape(radius: number, sides = 8): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2 + Math.PI / sides;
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
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(12, 2, 4, 0.42)');
  grad.addColorStop(0.55, 'rgba(12, 2, 4, 0.16)');
  grad.addColorStop(1, 'rgba(12, 2, 4, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClientPlaqueTexture(
  organization: string,
  name: string,
  outcome: string,
  projectType: string,
  isHighlighted: boolean,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;

  // Card surface
  ctx.fillStyle = isHighlighted ? '#2A080C' : '#3A0E14';
  ctx.fillRect(0, 0, 512, 300);

  // Header strip
  ctx.fillStyle = isHighlighted ? '#991B1B' : '#4D1219';
  ctx.fillRect(0, 0, 512, 56);

  ctx.fillStyle = isHighlighted ? '#FFFFFF' : '#FCA5A5';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('5.0 ★ VERIFIED CLIENT', 24, 34);

  ctx.fillStyle = isHighlighted ? '#FEE2E2' : '#E6C4C7';
  ctx.font = '600 15px monospace';
  ctx.fillText(organization.toUpperCase(), 310, 34);

  // Client Name
  ctx.fillStyle = '#FFF5F5';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(name, 24, 114);

  // Project type badge text
  ctx.fillStyle = '#FCA5A5';
  ctx.font = '600 16px sans-serif';
  ctx.fillText(projectType, 24, 148);

  // Divider
  ctx.fillStyle = isHighlighted ? 'rgba(252, 165, 165, 0.28)' : 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(24, 174, 464, 2);

  // Outcome line (wrapped cleanly across 2 lines if needed)
  ctx.fillStyle = isHighlighted ? '#FEE2E2' : '#E6C4C7';
  ctx.font = '500 18px sans-serif';
  const words = outcome.split(' ');
  let line1 = '';
  let line2 = '';
  for (const word of words) {
    if ((line1 + ' ' + word).trim().length <= 40) {
      line1 = (line1 + ' ' + word).trim();
    } else {
      line2 = (line2 + ' ' + word).trim();
    }
  }
  ctx.fillText(line1, 24, 214);
  if (line2) ctx.fillText(line2, 24, 242);

  // Outer border
  ctx.strokeStyle = isHighlighted ? '#EF4444' : 'rgba(248, 113, 113, 0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 294);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const TestimonialsTrust3D: React.FC<TestimonialsTrust3DProps> = ({
  activeTestimonialIdx,
  onSelectTestimonial,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<TrustViewMode>('overview');
  const [autoSpin, setAutoSpin] = useState(true);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  const viewModeRef = useRef<TrustViewMode>(viewMode);
  const activeIdxRef = useRef<number>(activeTestimonialIdx);
  const autoSpinRef = useRef<boolean>(autoSpin);
  const pointerRef = useRef({ x: 0, y: 0 });
  const isVisibleRef = useRef(true);
  const updateHighlightRef = useRef<((idx: number) => void) | null>(null);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  useEffect(() => {
    activeIdxRef.current = activeTestimonialIdx;
    updateHighlightRef.current?.(activeTestimonialIdx);
  }, [activeTestimonialIdx]);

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
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 920, container.clientHeight || 360);
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x25070b);
    scene.fog = new THREE.FogExp2(0x25070b, 0.036);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || 920) / (container.clientHeight || 360),
      0.1,
      50
    );
    camera.position.set(...OVERVIEW_CAM.pos);
    camera.lookAt(...OVERVIEW_CAM.lookAt);

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xfecaca, 0x1a0407, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.25);
    keyLight.position.set(4.5, 6.2, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 4.2;
    keyLight.shadow.camera.bottom = -4.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xef4444, 1.9);
    rimLight.position.set(-4.8, 3.2, -4.4);
    scene.add(rimLight);

    const disposables: Array<{ dispose: () => void }> = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Grounded Contact Shadow & Dark-Red Pedestal
    const shadowTex = track(createContactShadowTex());
    const shadowPlane = new THREE.Mesh(
      track(new THREE.PlaneGeometry(7.2, 7.2)),
      track(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.6,
        })
      )
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.28;
    scene.add(shadowPlane);

    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.y = -1.3;

    const pedestalDisc = new THREE.Mesh(
      track(new THREE.CylinderGeometry(2.65, 2.85, 0.14, 56)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0x3b0d13,
          metalness: 0.18,
          roughness: 0.6,
        })
      )
    );
    pedestalDisc.receiveShadow = true;
    pedestalGroup.add(pedestalDisc);

    const pedestalTrim = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.66, 0.026, 16, 72)),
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
    pedestalTrim.rotation.x = Math.PI / 2;
    pedestalTrim.position.y = 0.075;
    pedestalGroup.add(pedestalTrim);
    scene.add(pedestalGroup);

    // -------------------------------------------------------------
    // 1. CENTRAL COMPOSITE CLIENT TRUST CROWN & PRISM CORE (7 parts)
    // -------------------------------------------------------------
    const trophyGroup = new THREE.Group();
    trophyGroup.position.set(0, 0.22, 0);

    const metalPlumMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1e0508,
        metalness: 0.88,
        roughness: 0.22,
      })
    );
    const roseGoldMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0x991b1b,
        emissiveIntensity: 0.38,
        metalness: 0.85,
        roughness: 0.18,
      })
    );
    const crystalGeo = track(
      new THREE.ExtrudeGeometry(createPolygonShape(0.48, 8), {
        depth: 0.72,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.08,
        bevelSegments: 4,
      })
    );
    crystalGeo.center();

    const crystalMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xb91c1c,
        metalness: 0.1,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transmission: isSoftwareGl ? 0 : 0.72,
        transparent: true,
        opacity: isSoftwareGl ? 0.56 : 1,
        ior: 1.62,
        thickness: 1.1,
        attenuationColor: new THREE.Color(0x7f1d1d),
        attenuationDistance: 1.6,
      })
    );
    const crystalCore = new THREE.Mesh(crystalGeo, crystalMat);
    crystalCore.castShadow = true;
    trophyGroup.add(crystalCore);

    const spindle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.14, 0.14, 1.24, 24)),
      metalPlumMat
    );
    trophyGroup.add(spindle);

    const crownTop = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.24, 0.34, 0.14, 8)),
      metalPlumMat
    );
    crownTop.position.y = 0.56;
    trophyGroup.add(crownTop);

    const crownBottom = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.34, 0.24, 0.14, 8)),
      metalPlumMat
    );
    crownBottom.position.y = -0.56;
    trophyGroup.add(crownBottom);

    const orbitRingA = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.95, 0.026, 16, 72)),
      roseGoldMat
    );
    orbitRingA.rotation.set(0.55, 0.2, 0);
    trophyGroup.add(orbitRingA);

    const orbitRingB = new THREE.Mesh(
      track(new THREE.TorusGeometry(1.18, 0.02, 16, 72)),
      metalPlumMat
    );
    orbitRingB.rotation.set(-0.6, 0.35, 0.15);
    trophyGroup.add(orbitRingB);

    // 5 Orbiting 5-Star Rating Medallions
    const starGeo = track(
      new THREE.ExtrudeGeometry(createStarShape(0.16, 0.072, 5), {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.015,
        bevelSegments: 2,
      })
    );
    starGeo.center();

    const starOrbitGroup = new THREE.Group();
    const starMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const star = new THREE.Mesh(starGeo, roseGoldMat);
      star.position.set(Math.cos(angle) * 1.08, Math.sin(angle * 2) * 0.18, Math.sin(angle) * 1.08);
      star.castShadow = true;
      starOrbitGroup.add(star);
      starMeshes.push(star);
    }
    trophyGroup.add(starOrbitGroup);
    scene.add(trophyGroup);

    // -------------------------------------------------------------
    // 2. THREE COMPOSITE CLIENT OUTCOME PLAQUES
    // -------------------------------------------------------------
    const plaqueAnchors: Array<{ pos: [number, number, number]; rotY: number }> = [
      { pos: [-2.05, 0.18, 0.42], rotY: 0.34 },
      { pos: [0, 0.12, 1.55], rotY: 0 },
      { pos: [2.05, 0.18, 0.42], rotY: -0.34 },
    ];

    const plaqueEntries: Array<{
      group: THREE.Group;
      faceMat: THREE.MeshBasicMaterial;
      trimMat: THREE.MeshStandardMaterial;
      basePos: THREE.Vector3;
      baseRotY: number;
    }> = [];

    TESTIMONIALS_DATA.slice(0, 3).forEach((item, idx) => {
      const anchor = plaqueAnchors[idx];
      const plaqueGroup = new THREE.Group();
      plaqueGroup.position.set(...anchor.pos);
      plaqueGroup.rotation.y = anchor.rotY;

      const frame = new THREE.Mesh(
        track(new THREE.BoxGeometry(1.52, 0.92, 0.06)),
        metalPlumMat
      );
      frame.castShadow = true;
      plaqueGroup.add(frame);

      const trimMat = track(
        new THREE.MeshStandardMaterial({
          color: idx === activeIdxRef.current ? 0xdc2626 : 0x991b1b,
          emissive: idx === activeIdxRef.current ? 0xef4444 : 0x7f1d1d,
          emissiveIntensity: idx === activeIdxRef.current ? 0.55 : 0.25,
          metalness: 0.82,
          roughness: 0.22,
        })
      );
      const bezelTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.56, 0.04, 0.08)), trimMat);
      bezelTop.position.y = 0.47;
      plaqueGroup.add(bezelTop);

      const tex = track(
        createClientPlaqueTexture(
          item.organization,
          item.name,
          item.outcome,
          item.projectType,
          idx === activeIdxRef.current,
          maxAnisotropy
        )
      );
      const faceMat = track(new THREE.MeshBasicMaterial({ map: tex }));
      const face = new THREE.Mesh(track(new THREE.PlaneGeometry(1.44, 0.84)), faceMat);
      face.position.z = 0.036;
      plaqueGroup.add(face);

      scene.add(plaqueGroup);
      plaqueEntries.push({
        group: plaqueGroup,
        faceMat,
        trimMat,
        basePos: new THREE.Vector3(...anchor.pos),
        baseRotY: anchor.rotY,
      });
    });

    updateHighlightRef.current = (selectedIdx: number) => {
      plaqueEntries.forEach((entry, idx) => {
        const item = TESTIMONIALS_DATA[idx];
        if (!item) return;
        const isHighlighted = idx === selectedIdx;
        const nextTex = track(
          createClientPlaqueTexture(
            item.organization,
            item.name,
            item.outcome,
            item.projectType,
            isHighlighted,
            maxAnisotropy
          )
        );
        const oldTex = entry.faceMat.map;
        entry.faceMat.map = nextTex;
        entry.faceMat.needsUpdate = true;
        oldTex?.dispose();
        entry.trimMat.color.setHex(isHighlighted ? 0xdc2626 : 0x991b1b);
        entry.trimMat.emissive.setHex(isHighlighted ? 0xef4444 : 0x7f1d1d);
        entry.trimMat.emissiveIntensity = isHighlighted ? 0.55 : 0.25;
      });
    };

    // -------------------------------------------------------------
    // 3. INSTANCED FLOATING TRUST CRYSTAL PARTICLES (28 Nodes)
    // -------------------------------------------------------------
    const particleCount = 28;
    const particleMesh = new THREE.InstancedMesh(
      track(new THREE.OctahedronGeometry(0.055, 0)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          metalness: 0.55,
          roughness: 0.25,
        })
      ),
      particleCount
    );
    particleMesh.frustumCulled = false;

    const particleMeta: Array<{ radius: number; angle: number; y: number; speed: number }> = [];
    for (let i = 0; i < particleCount; i++) {
      particleMeta.push({
        radius: 1.75 + (i % 5) * 0.34,
        angle: (i / particleCount) * Math.PI * 2,
        y: -0.65 + ((i * 5) % 9) * 0.19,
        speed: 0.18 + (i % 4) * 0.05,
      });
      _instColor.setHex(i % 2 === 0 ? 0xdc2626 : 0xf87171);
      particleMesh.setColorAt(i, _instColor);
    }
    if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;
    particleMesh.computeBoundingSphere();
    scene.add(particleMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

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

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '220px' }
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

        // Trophy core + gyroscope rings + 5-star halo
        crystalCore.rotation.y = elapsedAccum * 0.48;
        crystalCore.rotation.x = Math.sin(elapsedAccum * 0.55) * 0.1;
        trophyGroup.position.y = 0.22 + (shouldAnimate ? Math.sin(elapsedAccum * 1.15) * 0.07 : 0);

        orbitRingA.rotation.z = elapsedAccum * 0.5;
        orbitRingB.rotation.x = -0.6 + elapsedAccum * 0.36;
        starOrbitGroup.rotation.y = -elapsedAccum * 0.42;
        starMeshes.forEach((star, i) => {
          star.rotation.y = elapsedAccum * 1.2 + i * 0.6;
        });

        // Client plaques float smoothly & emphasize selected testimonial
        plaqueEntries.forEach((entry, idx) => {
          const isSelected = idx === activeIdxRef.current;
          const targetY =
            entry.basePos.y +
            (isSelected ? 0.16 : 0) +
            (shouldAnimate ? Math.sin(elapsedAccum * 1.25 + idx * 1.4) * 0.06 : 0);
          const targetScale = isSelected ? 1.09 : 0.96;

          entry.group.position.y = THREE.MathUtils.damp(entry.group.position.y, targetY, 5, delta);
          const nextScale = THREE.MathUtils.damp(entry.group.scale.x, targetScale, 5, delta);
          entry.group.scale.setScalar(nextScale);
          entry.group.rotation.y = entry.baseRotY + pointerRef.current.x * 0.08;
        });

        // Orbiting instanced crystal particles
        for (let i = 0; i < particleCount; i++) {
          const p = particleMeta[i];
          const theta = p.angle + elapsedAccum * p.speed;
          _dummy.position.set(
            Math.cos(theta) * p.radius,
            p.y + Math.sin(elapsedAccum * 1.3 + i) * 0.08,
            Math.sin(theta) * p.radius
          );
          _dummy.rotation.set(elapsedAccum * 0.8 + i, elapsedAccum * 0.55, 0);
          _dummy.scale.setScalar(1);
          _dummy.updateMatrix();
          particleMesh.setMatrixAt(i, _dummy.matrix);
        }
        particleMesh.instanceMatrix.needsUpdate = true;

        // Smooth camera damping
        const camPreset =
          viewModeRef.current === 'focus'
            ? PLAQUE_FOCUS_CAMS[activeIdxRef.current % PLAQUE_FOCUS_CAMS.length]
            : OVERVIEW_CAM;

        _targetCamPos.set(
          camPreset.pos[0] + pointerRef.current.x * 0.38,
          camPreset.pos[1] - pointerRef.current.y * 0.2,
          camPreset.pos[2]
        );
        _targetLook.set(...camPreset.lookAt);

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
    <div className="relative mt-8 h-[340px] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#25070B] shadow-lg shadow-black/40 sm:h-[380px]">
      <div
        ref={mountRef}
        aria-label="Interactive 3D Client Trust Showcase featuring 5-star rating crown and verified client outcome plaques"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      <div className="pointer-events-none absolute top-4 left-5 right-5 flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-[#E6C4C7]">
          3D Client Trust Showcase · Move cursor to inspect
        </span>
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-3.5 left-1/2 z-10 flex w-max max-w-[92%] -translate-x-1/2 flex-col items-center">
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
            <button
              type="button"
              onClick={() => setViewMode('overview')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'overview'
                  ? 'bg-[#991B1B] text-white'
                  : 'text-[#E6C4C7] hover:bg-[#380D13] hover:text-[#FFF5F5]'
              }`}
            >
              3D Overview
            </button>

            <button
              type="button"
              onClick={() => setViewMode('focus')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'focus'
                  ? 'bg-[#991B1B] text-white'
                  : 'text-[#E6C4C7] hover:bg-[#380D13] hover:text-[#FFF5F5]'
              }`}
            >
              Focus Selected Client
            </button>

            <div className="mx-1 h-4 w-px bg-white/15" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setAutoSpin((prev) => !prev)}
              aria-label={autoSpin ? 'Pause 3D animation' : 'Play 3D animation'}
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
                setViewMode('overview');
                setAutoSpin(true);
                onSelectTestimonial(0);
              }}
              aria-label="Reset 3D showcase"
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
