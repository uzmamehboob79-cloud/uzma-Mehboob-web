import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';

type CameraPreset = 'workspace' | 'laptop' | 'screens';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; lookAt: [number, number, number]; label: string }
> = {
  workspace: { pos: [0.2, 2.25, 6.2], lookAt: [0, 0.45, 0], label: 'Workspace' },
  laptop: { pos: [-1.15, 1.55, 3.65], lookAt: [0, 0.35, 0.15], label: 'Laptop' },
  screens: { pos: [1.65, 2.05, 5.1], lookAt: [0.1, 0.7, 0], label: 'Screens' },
};

// Pre-allocated math helpers at module scope (zero GC inside tick loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 0.45, 0);
const _dummy = new THREE.Object3D();
const _keyColor = new THREE.Color();

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function createContactShadowTexture(): THREE.CanvasTexture {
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

function createScreenTexture(
  variant: 'laptop' | 'woo' | 'elementor' | 'acf' | 'seo',
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  const drawBrowserChrome = (title: string, darkMode = false) => {
    ctx.fillStyle = darkMode ? '#1A0508' : '#FFF5F5';
    ctx.fillRect(0, 0, 1024, 640);

    // Top bar
    ctx.fillStyle = darkMode ? '#28080C' : '#FEE2E2';
    ctx.fillRect(0, 0, 1024, 52);

    const dots = ['#DC2626', '#7F1D1D', '#B9787E'];
    dots.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(28 + i * 20, 26, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = darkMode ? '#140305' : '#FFFFFF';
    ctx.fillRect(180, 13, 660, 26);
    ctx.fillStyle = darkMode ? '#FEE2E2' : '#4A181E';
    ctx.font = '500 13px monospace';
    ctx.fillText(title, 200, 31);
  };

  if (variant === 'laptop') {
    drawBrowserChrome('uzmamehboob.dev — Elementor Pro + ACF Studio', true);
    ctx.fillStyle = '#28080C';
    ctx.fillRect(0, 52, 240, 588);
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(20, 76, 200, 36);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('ELEMENTOR PRO KIT', 36, 99);

    const blocks = ['Hero Split Grid', 'WooCommerce Loop', 'ACF Spec Repeater', 'Schema JSON-LD', 'Global Tokens'];
    blocks.forEach((label, idx) => {
      const y = 132 + idx * 54;
      ctx.fillStyle = idx === 0 ? '#450A0A' : '#360C12';
      ctx.fillRect(20, y, 200, 42);
      ctx.strokeStyle = idx === 0 ? '#EF4444' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(20, y, 200, 42);
      ctx.fillStyle = '#FEE2E2';
      ctx.font = '500 13px sans-serif';
      ctx.fillText(label, 34, y + 26);
    });

    ctx.fillStyle = '#FFF5F5';
    ctx.fillRect(268, 76, 480, 540);
    ctx.fillStyle = '#1E0508';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('Crafting High-Speed', 298, 152);
    ctx.fillText('WordPress Systems.', 298, 194);
    ctx.fillStyle = '#5B232A';
    ctx.font = '15px sans-serif';
    ctx.fillText('Custom Elementor Pro containers · WooCommerce · ACF', 298, 232);

    ctx.fillStyle = '#991B1B';
    ctx.fillRect(298, 258, 168, 42);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('View Case Studies', 318, 284);

    for (let i = 0; i < 2; i++) {
      const cx = 298 + i * 218;
      ctx.fillStyle = '#FEE2E2';
      ctx.fillRect(cx, 330, 198, 240);
      ctx.fillStyle = i === 0 ? '#B91C1C' : '#28080C';
      ctx.fillRect(cx + 16, 348, 166, 110);
      ctx.fillStyle = '#1E0508';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText(i === 0 ? 'Clay & Canvas' : 'Nexus SaaS', cx + 16, 486);
      ctx.fillStyle = '#5B232A';
      ctx.font = '12px monospace';
      ctx.fillText(i === 0 ? 'LCP 1.1s · +38% Conv' : '99 Perf · Custom Kit', cx + 16, 514);
    }

    ctx.fillStyle = '#28080C';
    ctx.fillRect(768, 76, 236, 540);
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '600 13px monospace';
    ctx.fillText('theme-tokens.css', 786, 106);
    const codeLines = [
      ':root {',
      '  --accent: #B91C1C;',
      '  --canvas: #28080C;',
      '  --grid-gap: 24px;',
      '}',
      '.wp-loop-card {',
      '  display: grid;',
      '  transition: 180ms;',
      '}',
      '// ACF Query Active',
      'WP_Query::posts(6);',
      'Perf: 99 / 100',
    ];
    codeLines.forEach((line, idx) => {
      ctx.fillStyle = line.startsWith('//') ? '#FCA5A5' : '#FEE2E2';
      ctx.font = '13px monospace';
      ctx.fillText(line, 786, 146 + idx * 30);
    });
  } else if (variant === 'woo') {
    drawBrowserChrome('clayandcanvas.store — WooCommerce Flagship', false);
    ctx.fillStyle = '#1E0508';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('HANDCRAFTED STONEWARE', 56, 128);
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(56, 152, 180, 42);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('SHOP COLLECTION', 80, 178);

    const products = [
      { title: 'Terra Vase', price: '$240', color: '#7F1D1D' },
      { title: 'Mesa Bowl', price: '$165', color: '#B91C1C' },
      { title: 'Slate Plate', price: '$98', color: '#360C12' },
    ];
    products.forEach((p, idx) => {
      const x = 56 + idx * 314;
      ctx.fillStyle = '#FEE2E2';
      ctx.fillRect(x, 226, 286, 360);
      ctx.fillStyle = p.color;
      ctx.fillRect(x + 20, 248, 246, 200);
      ctx.fillStyle = '#1E0508';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(p.title, x + 20, 488);
      ctx.fillStyle = '#5B232A';
      ctx.font = '600 18px monospace';
      ctx.fillText(p.price, x + 20, 522);
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(x + 20, 540, 140, 32);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('ADD TO CART', x + 46, 560);
    });
  } else if (variant === 'elementor') {
    drawBrowserChrome('elementor-pro-system — Design Tokens', false);
    ctx.fillStyle = '#28080C';
    ctx.fillRect(48, 84, 928, 210);
    ctx.fillStyle = '#FFF5F5';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('MODULAR FLEXBOX CONTAINERS', 86, 164);
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '18px monospace';
    ctx.fillText('Global Style Kit · Zero Bloat · 1440px → 375px', 86, 206);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(86, 228, 190, 40);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('PUBLISH SYSTEM', 118, 253);

    for (let c = 0; c < 3; c++) {
      const x = 48 + c * 318;
      ctx.fillStyle = '#FEE2E2';
      ctx.fillRect(x, 324, 292, 260);
      ctx.strokeStyle = '#B91C1C';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 16, 342, 260, 96);
      ctx.fillStyle = '#1E0508';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(`Component 0${c + 1}`, x + 20, 480);
      ctx.fillStyle = '#5B232A';
      ctx.font = '14px sans-serif';
      ctx.fillText('Responsive CSS Grid Token', x + 20, 510);
    }
  } else if (variant === 'acf') {
    drawBrowserChrome('acf-field-groups — Custom Post Types', true);
    ctx.fillStyle = '#FCA5A5';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('ACF PRO · DYNAMIC DATA ARCHITECTURE', 56, 118);

    const rows = [
      ['Field Label', 'Field Name', 'Type', 'Template Binding'],
      ['Property Price', 'listing_price', 'Number', 'Loop Header Badge'],
      ['Floor Plan PDF', 'floor_plan_doc', 'File', 'Single Listing CTA'],
      ['Gallery Set', 'property_gallery', 'Gallery', 'Lightbox Slider'],
      ['Amenities', 'feature_repeater', 'Repeater', 'Spec Matrix Grid'],
      ['Location Map', 'geo_coordinates', 'Text', 'JSON-LD Schema'],
    ];
    rows.forEach((row, rIdx) => {
      const y = 160 + rIdx * 72;
      ctx.fillStyle = rIdx === 0 ? '#450A0A' : '#28080C';
      ctx.fillRect(56, y, 912, 58);
      ctx.fillStyle = rIdx === 0 ? '#FCA5A5' : '#FFF5F5';
      ctx.font = rIdx === 0 ? 'bold 14px monospace' : '15px sans-serif';
      ctx.fillText(row[0], 80, y + 35);
      ctx.fillText(row[1], 310, y + 35);
      ctx.fillText(row[2], 560, y + 35);
      ctx.fillText(row[3], 730, y + 35);
    });
  } else {
    drawBrowserChrome('lighthouse-audit — Core Web Vitals 99/100', false);
    const metrics = [
      { label: 'Performance', score: '99', sub: 'LCP 0.9s · CLS 0.00' },
      { label: 'Accessibility', score: '100', sub: 'WCAG AA Contrast' },
      { label: 'Technical SEO', score: '100', sub: 'JSON-LD + Canonical' },
    ];
    metrics.forEach((m, idx) => {
      const x = 56 + idx * 314;
      ctx.fillStyle = '#FEE2E2';
      ctx.fillRect(x, 108, 286, 300);
      ctx.strokeStyle = '#B91C1C';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(x + 143, 215, 58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#1E0508';
      ctx.font = 'bold 40px monospace';
      ctx.fillText(m.score, x + (m.score.length === 3 ? 105 : 118), 229);
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(m.label, x + 76, 326);
      ctx.fillStyle = '#5B232A';
      ctx.font = '14px monospace';
      ctx.fillText(m.sub, x + 64, 360);
    });

    ctx.fillStyle = '#28080C';
    ctx.fillRect(56, 444, 912, 138);
    ctx.fillStyle = '#FFF5F5';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('ZERO RENDER-BLOCKING SCRIPTS · WEBP PIPELINE ACTIVE', 92, 504);
    ctx.fillStyle = '#FCA5A5';
    ctx.font = '16px monospace';
    ctx.fillText('WordPress + Elementor Pro + Git CI Verified', 92, 540);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export const HeroWorkspace3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [preset, setPreset] = useState<CameraPreset>('workspace');
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  const presetRef = useRef<CameraPreset>('workspace');
  const autoOrbitRef = useRef<boolean>(true);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    autoOrbitRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Software WebGL probe
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x28080c);
    scene.fog = new THREE.FogExp2(0x28080c, 0.042);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.workspace.pos);
    camera.lookAt(0, 0.45, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // 2. Mandatory studio environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // 3. Three-point studio lighting rig
    const keyLight = new THREE.DirectionalLight(0xf8fafc, 2.25);
    keyLight.position.set(4.5, 6.5, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xfecaca, 0x1a0407, 0.95);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xef4444, 2.0);
    rimLight.position.set(-4.5, 3.2, -3.8);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // 4. Studio Plinth + Contact Shadow Grounding
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const shadowTex = track(createContactShadowTexture());
    const contactShadowGeo = track(new THREE.PlaneGeometry(7.2, 7.2));
    const contactShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
      })
    );
    const contactShadow = new THREE.Mesh(contactShadowGeo, contactShadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.86;
    stageGroup.add(contactShadow);

    // Dark-red architectural pedestal + crimson trim ring
    const plinthGeo = track(new THREE.CylinderGeometry(2.35, 2.48, 0.24, 64));
    const plinthMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x3b0d13,
        roughness: 0.62,
        metalness: 0.2,
      })
    );
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.72;
    plinth.receiveShadow = true;
    stageGroup.add(plinth);

    const trimRingGeo = track(new THREE.TorusGeometry(2.41, 0.022, 16, 72));
    const trimRingMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xdc2626,
        roughness: 0.22,
        metalness: 0.82,
      })
    );
    const trimRing = new THREE.Mesh(trimRingGeo, trimRingMat);
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = -0.6;
    stageGroup.add(trimRing);

    // Glazed crimson ceramic espresso cup (LatheGeometry) on the plinth corner
    const cupPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.16, 0),
      new THREE.Vector2(0.19, 0.05),
      new THREE.Vector2(0.21, 0.28),
      new THREE.Vector2(0.18, 0.28),
      new THREE.Vector2(0.16, 0.06),
      new THREE.Vector2(0, 0.06),
    ];
    const cupGeo = track(new THREE.LatheGeometry(cupPoints, 28));
    const cupMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x991b1b,
        roughness: 0.22,
        metalness: 0.1,
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
      })
    );
    const cupMesh = new THREE.Mesh(cupGeo, cupMat);
    cupMesh.position.set(1.52, -0.58, 0.85);
    cupMesh.castShadow = true;
    stageGroup.add(cupMesh);

    // 5. Composite 9-Part Procedural Rotating 3D Laptop
    const laptopPivot = new THREE.Group();
    laptopPivot.position.set(0, -0.57, 0);
    stageGroup.add(laptopPivot);

    const aluminumMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd8dee9,
        metalness: 0.9,
        roughness: 0.2,
        anisotropy: 0.65,
      })
    );
    const darkMetalMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1c0508,
        metalness: 0.6,
        roughness: 0.42,
      })
    );
    const bezelMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x140305,
        metalness: 0.15,
        roughness: 0.1,
        clearcoat: 0.9,
      })
    );

    const baseShape = createRoundedRectShape(2.4, 1.62, 0.09);
    const baseGeo = track(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.075,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 3,
      })
    );
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, aluminumMat);
    baseMesh.position.y = 0.02;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    laptopPivot.add(baseMesh);

    const trackpadGeo = track(new THREE.BoxGeometry(0.76, 0.012, 0.48));
    const trackpadMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xbac4d4,
        metalness: 0.48,
        roughness: 0.16,
        clearcoat: 0.5,
      })
    );
    const trackpad = new THREE.Mesh(trackpadGeo, trackpadMat);
    trackpad.position.set(0, 0.106, 0.44);
    laptopPivot.add(trackpad);

    const deckGeo = track(new THREE.BoxGeometry(2.04, 0.012, 0.78));
    const deckMesh = new THREE.Mesh(deckGeo, darkMetalMat);
    deckMesh.position.set(0, 0.105, -0.24);
    laptopPivot.add(deckMesh);

    const cols = 12;
    const rows = 5;
    const keyCount = cols * rows;
    const keyGeo = track(new THREE.BoxGeometry(0.135, 0.024, 0.115));
    const keyMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.46,
        metalness: 0.15,
      })
    );
    const keyInstanced = new THREE.InstancedMesh(keyGeo, keyMat, keyCount);
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        _dummy.position.set(-0.9 + c * 0.163, 0.12, -0.54 + r * 0.145);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        keyInstanced.setMatrixAt(idx, _dummy.matrix);
        if ((r === 0 && c === 0) || (r === 2 && c === cols - 1)) {
          _keyColor.setHex(0xdc2626);
        } else {
          _keyColor.setHex(0x2b090d);
        }
        keyInstanced.setColorAt(idx, _keyColor);
        idx++;
      }
    }
    keyInstanced.instanceMatrix.needsUpdate = true;
    if (keyInstanced.instanceColor) keyInstanced.instanceColor.needsUpdate = true;
    keyInstanced.computeBoundingSphere();
    laptopPivot.add(keyInstanced);

    const hingeGeo = track(new THREE.CylinderGeometry(0.036, 0.036, 1.82, 24));
    hingeGeo.rotateZ(Math.PI / 2);
    const hingeMesh = new THREE.Mesh(hingeGeo, darkMetalMat);
    hingeMesh.position.set(0, 0.115, -0.78);
    laptopPivot.add(hingeMesh);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.12, -0.78);
    lidPivot.rotation.x = -0.26;
    laptopPivot.add(lidPivot);

    const lidShape = createRoundedRectShape(2.4, 1.54, 0.08);
    const lidGeo = track(
      new THREE.ExtrudeGeometry(lidShape, {
        depth: 0.042,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 3,
      })
    );
    const lidMesh = new THREE.Mesh(lidGeo, aluminumMat);
    lidMesh.position.set(0, 0.77, -0.025);
    lidMesh.castShadow = true;
    lidPivot.add(lidMesh);

    const bezelGeo = track(new THREE.BoxGeometry(2.28, 1.42, 0.012));
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    bezelMesh.position.set(0, 0.77, 0.022);
    lidPivot.add(bezelMesh);

    const laptopScreenTex = track(createScreenTexture('laptop', maxAniso));
    const screenGeo = track(new THREE.PlaneGeometry(2.14, 1.29));
    const screenMat = track(
      new THREE.MeshBasicMaterial({
        map: laptopScreenTex,
      })
    );
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 0.77, 0.03);
    lidPivot.add(screenMesh);

    const emblemGeo = track(new THREE.OctahedronGeometry(0.085, 0));
    const emblemMesh = new THREE.Mesh(emblemGeo, trimRingMat);
    emblemMesh.scale.set(1, 1, 0.25);
    emblemMesh.position.set(0, 0.82, -0.038);
    lidPivot.add(emblemMesh);

    // 6. Four Floating 3D Website Preview Screens
    const floatingScreensGroup = new THREE.Group();
    stageGroup.add(floatingScreensGroup);

    const screenConfigs: {
      variant: 'woo' | 'elementor' | 'acf' | 'seo';
      pos: [number, number, number];
      rot: [number, number, number];
      scale: number;
      phase: number;
    }[] = [
      {
        variant: 'woo',
        pos: [-2.15, 1.35, 0.45],
        rot: [0.06, 0.44, -0.04],
        scale: 0.88,
        phase: 0.0,
      },
      {
        variant: 'elementor',
        pos: [2.15, 1.48, 0.25],
        rot: [0.04, -0.46, 0.03],
        scale: 0.9,
        phase: 1.5,
      },
      {
        variant: 'acf',
        pos: [-1.72, 2.35, -0.95],
        rot: [0.12, 0.28, 0.02],
        scale: 0.74,
        phase: 2.9,
      },
      {
        variant: 'seo',
        pos: [1.75, 2.42, -0.85],
        rot: [0.11, -0.32, -0.02],
        scale: 0.74,
        phase: 4.3,
      },
    ];

    const floatingCards: {
      group: THREE.Group;
      basePos: THREE.Vector3;
      baseRot: THREE.Euler;
      phase: number;
    }[] = [];

    const frameMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x360c11,
        metalness: 0.68,
        roughness: 0.24,
        clearcoat: 0.45,
      })
    );

    screenConfigs.forEach((cfg) => {
      const cardGroup = new THREE.Group();
      cardGroup.position.set(...cfg.pos);
      cardGroup.rotation.set(...cfg.rot);
      cardGroup.scale.setScalar(cfg.scale);

      const cardFrameShape = createRoundedRectShape(1.56, 0.98, 0.05);
      const cardFrameGeo = track(
        new THREE.ExtrudeGeometry(cardFrameShape, {
          depth: 0.035,
          bevelEnabled: true,
          bevelThickness: 0.008,
          bevelSize: 0.008,
          bevelSegments: 2,
        })
      );
      const cardFrame = new THREE.Mesh(cardFrameGeo, frameMat);
      cardFrame.castShadow = true;
      cardGroup.add(cardFrame);

      const tex = track(createScreenTexture(cfg.variant, maxAniso));
      const previewGeo = track(new THREE.PlaneGeometry(1.44, 0.88));
      const previewMat = track(new THREE.MeshBasicMaterial({ map: tex }));
      const previewMesh = new THREE.Mesh(previewGeo, previewMat);
      previewMesh.position.z = 0.046;
      cardGroup.add(previewMesh);

      const tabGeo = track(new THREE.BoxGeometry(0.32, 0.028, 0.048));
      const tabMesh = new THREE.Mesh(tabGeo, trimRingMat);
      tabMesh.position.set(-0.46, 0.505, 0.02);
      cardGroup.add(tabMesh);

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cfg.pos[0], cfg.pos[1] - 0.35, cfg.pos[2]),
        new THREE.Vector3(cfg.pos[0] * 0.48, 0.45, cfg.pos[2] * 0.4),
        new THREE.Vector3(0, -0.32, -0.1),
      ]);
      const tubeGeo = track(new THREE.TubeGeometry(curve, 24, 0.007, 6, false));
      const tubeMat = track(
        new THREE.MeshBasicMaterial({
          color: 0xef4444,
          transparent: true,
          opacity: 0.5,
        })
      );
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      floatingScreensGroup.add(tubeMesh);

      floatingScreensGroup.add(cardGroup);
      floatingCards.push({
        group: cardGroup,
        basePos: new THREE.Vector3(...cfg.pos),
        baseRot: new THREE.Euler(...cfg.rot),
        phase: cfg.phase,
      });
    });

    // 7. Orbiting geometric architectural nodes (InstancedMesh)
    const nodeCount = 24;
    const nodeGeo = track(new THREE.OctahedronGeometry(0.042, 0));
    const nodeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.28,
        metalness: 0.72,
      })
    );
    const nodeMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const nodeMeta: { radius: number; angle: number; y: number; speed: number }[] = [];
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = 2.6 + (i % 3) * 0.45;
      const y = -0.2 + ((i * 7) % 10) * 0.28;
      const speed = (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 4) * 0.03);
      nodeMeta.push({ radius, angle, y, speed });
      _keyColor.setHex(i % 3 === 0 ? 0xdc2626 : 0xfecaca);
      nodeMesh.setColorAt(i, _keyColor);
    }
    if (nodeMesh.instanceColor) nodeMesh.instanceColor.needsUpdate = true;
    nodeMesh.frustumCulled = false;
    stageGroup.add(nodeMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    const onPointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 280);
      const h = Math.max(entry.contentRect.height, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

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

    let elapsedAccum = 0;

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const shouldAnimate = !prefersReducedMotion && autoOrbitRef.current;

      if (shouldAnimate) {
        elapsedAccum += delta;
      }

      const laptopTargetRotY =
        (shouldAnimate ? Math.sin(elapsedAccum * 0.45) * 0.42 + elapsedAccum * 0.16 : 0.2) +
        pointerRef.current.x * 0.14;
      laptopPivot.rotation.y = THREE.MathUtils.damp(
        laptopPivot.rotation.y,
        laptopTargetRotY,
        4.2,
        delta
      );

      for (let i = 0; i < floatingCards.length; i++) {
        const card = floatingCards[i];
        const bob = shouldAnimate ? Math.sin(elapsedAccum * 1.15 + card.phase) * 0.085 : 0;
        const sway = shouldAnimate ? Math.cos(elapsedAccum * 0.75 + card.phase) * 0.04 : 0;
        card.group.position.y = card.basePos.y + bob;
        card.group.rotation.y = card.baseRot.y + sway + pointerRef.current.x * 0.07;
        card.group.rotation.x = card.baseRot.x - pointerRef.current.y * 0.05;
      }

      for (let i = 0; i < nodeMeta.length; i++) {
        const n = nodeMeta[i];
        const theta = n.angle + elapsedAccum * n.speed;
        _dummy.position.set(
          Math.cos(theta) * n.radius,
          n.y + Math.sin(elapsedAccum * 1.4 + i) * 0.08,
          Math.sin(theta) * n.radius
        );
        _dummy.rotation.set(elapsedAccum * 0.6 + i, elapsedAccum * 0.4, 0);
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        nodeMesh.setMatrixAt(i, _dummy.matrix);
      }
      nodeMesh.instanceMatrix.needsUpdate = true;

      const activePreset = CAMERA_PRESETS[presetRef.current];
      _targetPos.set(
        activePreset.pos[0] + pointerRef.current.x * 0.35,
        activePreset.pos[1] - pointerRef.current.y * 0.2,
        activePreset.pos[2]
      );
      _targetLook.set(...activePreset.lookAt);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 4.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 4.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 4.5, delta);

      _currentLook.lerp(_targetLook, 1 - Math.exp(-4.5 * delta));
      camera.lookAt(_currentLook);

      renderer.render(scene, camera);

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
    <div className="relative h-full min-h-[460px] lg:min-h-[580px] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#28080C] shadow-xl shadow-black/40">
      <div
        ref={mountRef}
        aria-label="Interactive 3D developer workspace featuring rotating laptop and floating WordPress website previews"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-[#E6C4C7]">
          Interactive 3D Studio · Move cursor to inspect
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
            {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((key) => {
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
                  {CAMERA_PRESETS[key].label}
                </button>
              );
            })}

            <div className="mx-1 h-4 w-px bg-white/15" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setAutoOrbit((prev) => !prev)}
              aria-label={autoOrbit ? 'Pause 3D motion' : 'Play 3D motion'}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#E6C4C7] hover:bg-[#380D13] hover:text-[#FFF5F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {autoOrbit ? (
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
                setPreset('workspace');
                setAutoOrbit(true);
              }}
              aria-label="Reset 3D camera view"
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
