import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PROJECT_PLANETS, ProjectPlanet } from '../data/projects';
import {
  generateNebulaCloudTexture,
  generatePlanetTextures,
  generateStarGlowSprite,
} from '../utils/planetTextures';

export type GalaxyCameraMode = 'ambient' | 'explore' | 'planet';

export interface HoveredPlanetScreenData {
  planet: ProjectPlanet;
  screenX: number;
  screenY: number;
  visible: boolean;
}

export interface GalaxyEngineCallbacks {
  onHoverPlanet?: (data: HoveredPlanetScreenData | null) => void;
  onSelectPlanet?: (planet: ProjectPlanet) => void;
  onWebGLUnavailable?: () => void;
  onReady?: () => void;
}

// Pre-allocated math helpers outside render loop (zero GC churn)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

interface PlanetRuntime {
  data: ProjectPlanet;
  rootGroup: THREE.Group;
  tiltGroup: THREE.Group;
  surfaceMesh: THREE.Mesh;
  cloudMesh?: THREE.Mesh;
  atmosphereMat: THREE.ShaderMaterial;
  orbitLine: THREE.LineLoop;
  orbitMat: THREE.LineBasicMaterial;
  hitMesh: THREE.Mesh;
  moons: Array<{ mesh: THREE.Mesh; radius: number; speed: number; phase: number; tilt: number }>;
  satelliteGroup?: THREE.Group;
  angle: number;
  hoverAmount: number;
}

export class GalaxyEngine {
  private container: HTMLElement;
  private callbacks: GalaxyEngineCallbacks;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2(-99, -99);
  private rawMouse = { x: 0, y: 0 };
  private scrollRatio = 0;

  private isSoftwareGl = false;
  private isDisposed = false;
  private frameId = 0;
  private clock = new THREE.Clock();
  private reducedMotion = false;

  private mode: GalaxyCameraMode = 'ambient';
  private selectedPlanetId: string | null = null;
  private hoveredPlanetId: string | null = null;
  private isTransitioningToPlanet = false;
  private userControlling = false;

  private planets: PlanetRuntime[] = [];
  private starMaterial?: THREE.ShaderMaterial;
  private coreMaterial?: THREE.ShaderMaterial;
  private coreGroup?: THREE.Group;
  private nebulaSprites: THREE.Sprite[] = [];
  private dustPoints?: THREE.Points;

  private activeKeys = new Set<string>();
  private virtualMove = { forward: 0, strafe: 0 };
  private lastRaycastTime = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private disposables: Array<{ dispose: () => void }> = [];

  constructor(container: HTMLElement, callbacks: GalaxyEngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.init();
  }

  private detectSoftwareGl(): boolean {
    try {
      const probeCanvas = document.createElement('canvas');
      const gl =
        probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  }

  private init(): void {
    const testCanvas = document.createElement('canvas');
    const hasWebGL = !!(
      testCanvas.getContext('webgl2') || testCanvas.getContext('webgl')
    );
    if (!hasWebGL) {
      this.callbacks.onWebGLUnavailable?.();
      return;
    }

    this.isSoftwareGl = this.detectSoftwareGl();

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      this.callbacks.onWebGLUnavailable?.();
      return;
    }

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = false;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';

    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x040711);
    this.scene.fog = new THREE.FogExp2(0x040711, 0.0032);

    this.camera = new THREE.PerspectiveCamera(52, width / height, 0.2, 600);
    this.camera.position.set(0, 26, 68);

    // Studio environment reflection for metallic satellites & atmospheric sheen
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    this.scene.environment = envTarget.texture;
    this.disposables.push(envTarget);
    roomEnv.dispose();
    pmremGenerator.dispose();

    // OrbitControls for interactive Explore & Planet inspection modes
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.055;
    this.controls.enablePan = true;
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 140;
    this.controls.maxPolarAngle = Math.PI * 0.85;
    this.controls.minPolarAngle = Math.PI * 0.12;
    this.controls.enabled = false; // Enabled in 'explore' or 'planet' modes

    this.controls.addEventListener('start', () => {
      this.userControlling = true;
      this.isTransitioningToPlanet = false;
    });
    this.controls.addEventListener('end', () => {
      this.userControlling = false;
    });

    // Raycaster restricts hits strictly to proxy spheres on layer 1
    this.raycaster.layers.set(1);

    this.setupLighting();
    this.buildCentralStar();
    this.buildStarfield();
    this.buildNebulas();
    this.buildPlanets();

    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.callbacks.onReady?.();
    this.startLoop();
  }

  private setupLighting(): void {
    // Cool cosmic sky/ground fill
    const hemi = new THREE.HemisphereLight(0x7dd3fc, 0x090d1f, 0.65);
    this.scene.add(hemi);

    // Central star primary point illumination
    const starLight = new THREE.PointLight(0xdbeafe, 4.5, 220, 0.55);
    starLight.position.set(0, 0, 0);
    this.scene.add(starLight);

    // Subtle cyan rim backlight for planetary silhouettes
    const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.15);
    rimLight.position.set(-45, 32, -55);
    this.scene.add(rimLight);
  }

  private buildCentralStar(): void {
    this.coreGroup = new THREE.Group();

    const coreGeo = new THREE.SphereGeometry(4.4, 48, 48);
    this.coreMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(0x0284c7) },
        uColorB: { value: new THREE.Color(0x67e8f9) },
        uColorCore: { value: new THREE.Color(0xf0f9ff) },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorCore;
        varying vec3 vNormal;
        varying vec3 vPos;

        float hash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float noise(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
        }

        void main() {
          float n = noise(vPos * 0.85 + vec3(uTime * 0.28, -uTime * 0.2, uTime * 0.15));
          float n2 = noise(vPos * 1.9 - vec3(uTime * 0.4));
          float plasma = n * 0.65 + n2 * 0.35;
          vec3 col = mix(uColorA, uColorB, smoothstep(0.25, 0.75, plasma));
          col = mix(col, uColorCore, smoothstep(0.68, 0.95, plasma));
          float rim = pow(1.0 - abs(vNormal.z), 2.0);
          col += uColorB * rim * 0.65;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    const coreMesh = new THREE.Mesh(coreGeo, this.coreMaterial);
    this.coreGroup.add(coreMesh);
    this.disposables.push(coreGeo, this.coreMaterial);

    // Outer corona glow sprite
    const glowTex = generateStarGlowSprite();
    const spriteMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const corona = new THREE.Sprite(spriteMat);
    corona.scale.set(28, 28, 1);
    this.coreGroup.add(corona);
    this.disposables.push(glowTex, spriteMat);

    // Subtle relativistic accretion ring around central star
    const ringGeo = new THREE.TorusGeometry(6.8, 0.06, 12, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.44;
    ringMesh.rotation.y = 0.25;
    this.coreGroup.add(ringMesh);
    this.disposables.push(ringGeo, ringMat);

    this.scene.add(this.coreGroup);
  }

  private buildStarfield(): void {
    const isLowPower =
      typeof navigator !== 'undefined' &&
      (navigator.hardwareConcurrency || 8) <= 4;
    const starCount = this.isSoftwareGl ? 1400 : isLowPower ? 2200 : 4200;

    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const phases = new Float32Array(starCount);

    const palette = [
      new THREE.Color(0xe0f2fe), // ice white-blue
      new THREE.Color(0x67e8f9), // electric cyan
      new THREE.Color(0x93c5fd), // sapphire blue
      new THREE.Color(0xfef3c7), // warm distant star
    ];

    for (let i = 0; i < starCount; i++) {
      // Distribute stars in a wide spherical shell & galactic disk
      const isDisk = i % 3 === 0;
      const radius = isDisk
        ? 45 + Math.random() * 170
        : 90 + Math.random() * 210;
      const theta = Math.random() * Math.PI * 2;
      const phi = isDisk
        ? Math.PI / 2 + (Math.random() - 0.5) * 0.35
        : Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi);
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = 0.7 + Math.random() * 2.1;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.starMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = aColor;
          float twinkle = 0.65 + 0.35 * sin(uTime * 1.4 + aPhase);
          vAlpha = twinkle;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (190.0 / max(10.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float strength = pow(1.0 - dist * 2.0, 1.8);
          gl_FragColor = vec4(vColor, strength * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const stars = new THREE.Points(geo, this.starMaterial);
    stars.frustumCulled = false;
    this.scene.add(stars);
    this.disposables.push(geo, this.starMaterial);

    // Floating cosmic dust particles inside the planetary system
    const dustCount = this.isSoftwareGl ? 320 : 700;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = 10 + Math.random() * 68;
      const a = Math.random() * Math.PI * 2;
      dustPos[i * 3] = Math.cos(a) * r;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      dustPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.22,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(dustGeo, dustMat);
    this.scene.add(this.dustPoints);
    this.disposables.push(dustGeo, dustMat);
  }

  private buildNebulas(): void {
    const nebulaConfigs = [
      { pos: [-75, 22, -95], scale: 110, c1: '#0c4a6e', c2: '#00e5ff', seed: 3 },
      { pos: [85, -18, -110], scale: 130, c1: '#1e1b4b', c2: '#38bdf8', seed: 19 },
      { pos: [10, 35, -135], scale: 140, c1: '#082f49', c2: '#14b8a6', seed: 41 },
      { pos: [-95, -24, 65], scale: 120, c1: '#0f172a', c2: '#0284c7', seed: 67 },
    ];

    nebulaConfigs.forEach((cfg) => {
      const tex = generateNebulaCloudTexture(cfg.c1, cfg.c2, cfg.seed);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      sprite.scale.set(cfg.scale, cfg.scale * 0.72, 1);
      this.scene.add(sprite);
      this.nebulaSprites.push(sprite);
      this.disposables.push(tex, mat);
    });
  }

  private buildPlanets(): void {
    const maxAnisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

    PROJECT_PLANETS.forEach((planet, index) => {
      // 1. Orbital path ring
      const orbitSegments = 128;
      const orbitPts: THREE.Vector3[] = [];
      for (let i = 0; i < orbitSegments; i++) {
        const theta = (i / orbitSegments) * Math.PI * 2;
        const x = Math.cos(theta) * planet.orbitRadius;
        const z = Math.sin(theta) * planet.orbitRadius;
        const y = Math.sin(theta) * planet.orbitRadius * Math.sin(planet.orbitInclination);
        orbitPts.push(new THREE.Vector3(x, y, z));
      }
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts);
      const orbitMat = new THREE.LineBasicMaterial({
        color: planet.accentHex,
        transparent: true,
        opacity: 0.16,
      });
      const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
      this.scene.add(orbitLine);
      this.disposables.push(orbitGeo, orbitMat);

      // 2. Root Group positioned on orbit
      const rootGroup = new THREE.Group();
      const tiltGroup = new THREE.Group();
      tiltGroup.rotation.z = planet.axialTilt;
      rootGroup.add(tiltGroup);

      // 3. Procedural high-res planetary textures
      const texSet = generatePlanetTextures(
        planet.textureStyle,
        planet.primaryColor,
        planet.secondaryColor,
        maxAnisotropy,
        index + 1,
      );
      this.disposables.push(
        texSet.map,
        texSet.bumpMap,
        texSet.roughnessMap,
        texSet.emissiveMap,
      );
      if (texSet.cloudMap) this.disposables.push(texSet.cloudMap);
      if (texSet.ringMap) this.disposables.push(texSet.ringMap);

      // 4. Primary Planet Surface Sphere
      const sphereGeo = new THREE.SphereGeometry(planet.planetRadius, 48, 48);
      const sphereMat = new THREE.MeshStandardMaterial({
        map: texSet.map,
        bumpMap: texSet.bumpMap,
        bumpScale: 0.045,
        roughnessMap: texSet.roughnessMap,
        roughness: 0.85,
        metalness: 0.12,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: texSet.emissiveMap,
        emissiveIntensity: 0.85,
      });
      const surfaceMesh = new THREE.Mesh(sphereGeo, sphereMat);
      tiltGroup.add(surfaceMesh);
      this.disposables.push(sphereGeo, sphereMat);

      // 5. Optional Cloud Sphere
      let cloudMesh: THREE.Mesh | undefined;
      if (texSet.cloudMap) {
        const cloudGeo = new THREE.SphereGeometry(planet.planetRadius * 1.022, 40, 40);
        const cloudMat = new THREE.MeshStandardMaterial({
          map: texSet.cloudMap,
          transparent: true,
          opacity: 0.82,
          roughness: 0.9,
          depthWrite: false,
        });
        cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
        tiltGroup.add(cloudMesh);
        this.disposables.push(cloudGeo, cloudMat);
      }

      // 6. Fresnel Atmospheric Halo Shell
      const atmoGeo = new THREE.SphereGeometry(planet.planetRadius * 1.16, 40, 40);
      const atmosphereMat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(planet.atmosphereColor) },
          uIntensity: { value: 0.72 },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mvPos.xyz;
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uIntensity;
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            vec3 viewDir = normalize(vViewPos);
            float fresnel = pow(max(0.0, 0.78 - dot(vNormal, viewDir)), 3.2);
            gl_FragColor = vec4(uColor, fresnel * uIntensity);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      });
      const atmoMesh = new THREE.Mesh(atmoGeo, atmosphereMat);
      tiltGroup.add(atmoMesh);
      this.disposables.push(atmoGeo, atmosphereMat);

      // 7. Optional Planetary Rings with radial UV mapping
      if (planet.hasRings && texSet.ringMap) {
        const innerR = planet.planetRadius * 1.38;
        const outerR = planet.planetRadius * 2.25;
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 96, 1);
        // Remap UVs radially so U goes 0..1 from innerR to outerR
        const posAttr = ringGeo.attributes.position;
        const uvAttr = ringGeo.attributes.uv;
        for (let i = 0; i < posAttr.count; i++) {
          const vx = posAttr.getX(i);
          const vy = posAttr.getY(i);
          const r = Math.sqrt(vx * vx + vy * vy);
          const u = (r - innerR) / (outerR - innerR);
          uvAttr.setXY(i, u, 0.5);
        }
        const ringMat = new THREE.MeshStandardMaterial({
          map: texSet.ringMap,
          transparent: true,
          side: THREE.DoubleSide,
          roughness: 0.65,
          metalness: 0.15,
          depthWrite: false,
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2 + (planet.ringTilt ?? 0.25);
        tiltGroup.add(ringMesh);
        this.disposables.push(ringGeo, ringMat);
      }

      // 8. Orbiting Moons
      const moons: PlanetRuntime['moons'] = [];
      for (let m = 0; m < planet.moonCount; m++) {
        const moonRadius = planet.planetRadius * (0.12 + m * 0.03);
        const moonGeo = new THREE.IcosahedronGeometry(moonRadius, 2);
        const moonMat = new THREE.MeshStandardMaterial({
          color: m % 2 === 0 ? 0x94a3b8 : planet.accentHex,
          roughness: 0.85,
          metalness: 0.15,
        });
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);
        rootGroup.add(moonMesh);
        this.disposables.push(moonGeo, moonMat);

        moons.push({
          mesh: moonMesh,
          radius: planet.planetRadius * (1.85 + m * 0.65),
          speed: 0.65 - m * 0.15,
          phase: m * 2.1 + index,
          tilt: (m % 2 === 0 ? 1 : -1) * 0.22,
        });
      }

      // 9. Optional Composite Orbital Relay Satellite (4-part Group)
      let satelliteGroup: THREE.Group | undefined;
      if (planet.hasSatellite) {
        satelliteGroup = new THREE.Group();
        const busGeo = new THREE.BoxGeometry(0.18, 0.18, 0.26);
        const busMat = new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          metalness: 0.88,
          roughness: 0.22,
        });
        const bus = new THREE.Mesh(busGeo, busMat);
        satelliteGroup.add(bus);

        const panelGeo = new THREE.BoxGeometry(0.75, 0.02, 0.18);
        const panelMat = new THREE.MeshStandardMaterial({
          color: 0x0284c7,
          metalness: 0.6,
          roughness: 0.2,
          emissive: 0x0369a1,
          emissiveIntensity: 0.35,
        });
        const panels = new THREE.Mesh(panelGeo, panelMat);
        satelliteGroup.add(panels);

        const dishGeo = new THREE.ConeGeometry(0.11, 0.08, 12);
        const dish = new THREE.Mesh(dishGeo, busMat);
        dish.position.z = 0.17;
        dish.rotation.x = Math.PI / 2;
        satelliteGroup.add(dish);

        const beaconGeo = new THREE.SphereGeometry(0.045, 8, 8);
        const beaconMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
        const beacon = new THREE.Mesh(beaconGeo, beaconMat);
        beacon.position.y = 0.13;
        satelliteGroup.add(beacon);

        rootGroup.add(satelliteGroup);
        this.disposables.push(busGeo, busMat, panelGeo, panelMat, dishGeo, beaconGeo, beaconMat);
      }

      // 10. Invisible Hit Sphere on Layer 1 for fast raycasting
      const hitGeo = new THREE.SphereGeometry(planet.planetRadius * 1.45, 16, 16);
      const hitMat = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.layers.set(1);
      hitMesh.userData.planetId = planet.id;
      rootGroup.add(hitMesh);
      this.disposables.push(hitGeo, hitMat);

      this.scene.add(rootGroup);

      this.planets.push({
        data: planet,
        rootGroup,
        tiltGroup,
        surfaceMesh,
        cloudMesh,
        atmosphereMat,
        orbitLine,
        orbitMat,
        hitMesh,
        moons,
        satelliteGroup,
        angle: planet.initialAngle,
        hoverAmount: 0,
      });
    });

    this.updatePlanetPositions(0);
  }

  private updatePlanetPositions(delta: number): void {
    const timeScale = this.reducedMotion ? 0.18 : 1;

    this.planets.forEach((p, idx) => {
      // Pause orbital revolution slightly on the currently hovered or selected planet so inspection feels steady
      const isFocused = p.data.id === this.selectedPlanetId;
      const isHovered = p.data.id === this.hoveredPlanetId;
      const orbitFactor = isFocused ? 0.06 : isHovered ? 0.25 : 1;

      p.angle += delta * p.data.orbitSpeed * timeScale * orbitFactor;

      const x = Math.cos(p.angle) * p.data.orbitRadius;
      const z = Math.sin(p.angle) * p.data.orbitRadius;
      const y =
        Math.sin(p.angle) *
        p.data.orbitRadius *
        Math.sin(p.data.orbitInclination);
      p.rootGroup.position.set(x, y, z);

      // Axial spin
      p.surfaceMesh.rotation.y += delta * 0.18 * timeScale;
      if (p.cloudMesh) {
        p.cloudMesh.rotation.y += delta * 0.23 * timeScale;
      }

      // Smooth hover/focus highlight glow
      const targetHover = isFocused || isHovered ? 1 : 0;
      p.hoverAmount = THREE.MathUtils.damp(p.hoverAmount, targetHover, 6, delta);
      p.atmosphereMat.uniforms.uIntensity.value = 0.72 + p.hoverAmount * 0.85;
      p.orbitMat.opacity = 0.14 + p.hoverAmount * 0.55;
      const scaleBoost = 1 + p.hoverAmount * 0.06;
      p.tiltGroup.scale.setScalar(scaleBoost);

      // Orbiting moons
      const elapsed = this.clock.elapsedTime;
      p.moons.forEach((m) => {
        const ma = elapsed * m.speed * timeScale + m.phase;
        m.mesh.position.set(
          Math.cos(ma) * m.radius,
          Math.sin(ma) * m.radius * Math.sin(m.tilt),
          Math.sin(ma) * m.radius,
        );
        m.mesh.rotation.y += delta * 0.6;
      });

      // Satellite orbit
      if (p.satelliteGroup) {
        const sa = elapsed * 0.9 * timeScale + idx;
        const sr = p.data.planetRadius * 1.55;
        p.satelliteGroup.position.set(
          Math.cos(sa) * sr,
          Math.sin(sa * 1.3) * 0.45,
          Math.sin(sa) * sr,
        );
        p.satelliteGroup.lookAt(p.rootGroup.position);
      }
    });
  }

  public setMode(mode: GalaxyCameraMode): void {
    this.mode = mode;
    if (mode === 'ambient') {
      this.selectedPlanetId = null;
      this.controls.enabled = false;
      this.isTransitioningToPlanet = false;
    } else if (mode === 'explore') {
      this.selectedPlanetId = null;
      this.controls.enabled = true;
      this.isTransitioningToPlanet = false;
    } else if (mode === 'planet') {
      this.controls.enabled = true;
      this.isTransitioningToPlanet = true;
    }
  }

  public focusPlanet(planetId: string): void {
    const found = this.planets.find((p) => p.data.id === planetId);
    if (!found) return;
    this.selectedPlanetId = planetId;
    this.mode = 'planet';
    this.controls.enabled = true;
    this.isTransitioningToPlanet = true;
  }

  public resetToGalaxyOverview(): void {
    this.selectedPlanetId = null;
    this.mode = 'explore';
    this.controls.enabled = true;
    this.isTransitioningToPlanet = true;
  }

  public setScrollRatio(ratio: number): void {
    this.scrollRatio = Math.max(0, Math.min(1, ratio));
  }

  public setVirtualFlight(forward: number, strafe: number): void {
    this.virtualMove.forward = forward;
    this.virtualMove.strafe = strafe;
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointermove', this.onWindowPointerMove, { passive: true });

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.onCanvasPointerMove);
    dom.addEventListener('pointerdown', this.onCanvasPointerDown);
    dom.addEventListener('pointerup', this.onCanvasPointerUp);
    dom.addEventListener('webglcontextlost', this.onContextLost);
  }

  private unbindEvents(): void {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointermove', this.onWindowPointerMove);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.onCanvasPointerMove);
    dom.removeEventListener('pointerdown', this.onCanvasPointerDown);
    dom.removeEventListener('pointerup', this.onCanvasPointerUp);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
  }

  private onContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onWebGLUnavailable?.();
  };

  private onResize = (): void => {
    if (this.isDisposed || !this.renderer) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    if (this.starMaterial) {
      this.starMaterial.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    }
  };

  private onWindowPointerMove = (e: PointerEvent): void => {
    this.rawMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.rawMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  private onCanvasPointerMove = (e: PointerEvent): void => {
    if (this.mode === 'ambient') return;
    const now = performance.now();
    if (now - this.lastRaycastTime < 45) return;
    this.lastRaycastTime = now;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hitMeshes = this.planets.map((p) => p.hitMesh);
    const intersects = this.raycaster.intersectObjects(hitMeshes, false);

    if (intersects.length > 0) {
      const planetId = intersects[0].object.userData.planetId as string;
      this.hoveredPlanetId = planetId;
      this.renderer.domElement.style.cursor = 'pointer';
    } else {
      if (this.hoveredPlanetId !== null) {
        this.hoveredPlanetId = null;
        this.callbacks.onHoverPlanet?.(null);
      }
      this.renderer.domElement.style.cursor =
        this.mode === 'explore' ? 'grab' : 'default';
    }
  };

  private onCanvasPointerDown = (e: PointerEvent): void => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private onCanvasPointerUp = (e: PointerEvent): void => {
    if (this.mode === 'ambient') return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return; // Ignore drag-orbit releases

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hitMeshes = this.planets.map((p) => p.hitMesh);
    const intersects = this.raycaster.intersectObjects(hitMeshes, false);
    if (intersects.length > 0) {
      const planetId = intersects[0].object.userData.planetId as string;
      const runtime = this.planets.find((p) => p.data.id === planetId);
      if (runtime) {
        this.focusPlanet(planetId);
        this.callbacks.onSelectPlanet?.(runtime.data);
      }
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.mode === 'ambient') return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    this.activeKeys.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.activeKeys.delete(e.code);
  };

  private updateCamera(delta: number): void {
    const dampSpeed = this.reducedMotion ? 10 : 4.2;

    if (this.mode === 'ambient') {
      // Smoothly respond to cursor parallax and scroll depth
      const mouseScale = this.reducedMotion ? 1.2 : 5.5;
      const baseAngle = this.scrollRatio * 0.85;
      const camRadius = 64 - this.scrollRatio * 18;
      _desiredCamPos.set(
        Math.sin(baseAngle) * camRadius + this.rawMouse.x * mouseScale,
        24 - this.scrollRatio * 9 + this.rawMouse.y * 3.5,
        Math.cos(baseAngle) * camRadius,
      );
      _desiredTarget.set(
        this.rawMouse.x * 2.2,
        -this.scrollRatio * 3,
        0,
      );

      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        _desiredCamPos.x,
        dampSpeed,
        delta,
      );
      this.camera.position.y = THREE.MathUtils.damp(
        this.camera.position.y,
        _desiredCamPos.y,
        dampSpeed,
        delta,
      );
      this.camera.position.z = THREE.MathUtils.damp(
        this.camera.position.z,
        _desiredCamPos.z,
        dampSpeed,
        delta,
      );
      this.camera.lookAt(_desiredTarget);
      return;
    }

    // Exploration or Planet Inspection mode
    if (this.mode === 'planet' && this.selectedPlanetId) {
      const selected = this.planets.find(
        (p) => p.data.id === this.selectedPlanetId,
      );
      if (selected) {
        const pPos = selected.rootGroup.position;
        this.controls.target.x = THREE.MathUtils.damp(
          this.controls.target.x,
          pPos.x,
          5.5,
          delta,
        );
        this.controls.target.y = THREE.MathUtils.damp(
          this.controls.target.y,
          pPos.y,
          5.5,
          delta,
        );
        this.controls.target.z = THREE.MathUtils.damp(
          this.controls.target.z,
          pPos.z,
          5.5,
          delta,
        );

        if (this.isTransitioningToPlanet && !this.userControlling) {
          // Place camera at an inviting close-up angle outside the planet's orbit
          _v1.copy(pPos).normalize();
          if (_v1.lengthSq() < 0.001) _v1.set(0, 0, 1);
          _v2.crossVectors(_v1, _up).normalize();
          const dist = selected.data.planetRadius * 3.6 + 2.2;
          _desiredCamPos
            .copy(pPos)
            .addScaledVector(_v1, dist * 0.78)
            .addScaledVector(_v2, dist * 0.58);
          _desiredCamPos.y += selected.data.planetRadius * 0.85;

          this.camera.position.x = THREE.MathUtils.damp(
            this.camera.position.x,
            _desiredCamPos.x,
            4.5,
            delta,
          );
          this.camera.position.y = THREE.MathUtils.damp(
            this.camera.position.y,
            _desiredCamPos.y,
            4.5,
            delta,
          );
          this.camera.position.z = THREE.MathUtils.damp(
            this.camera.position.z,
            _desiredCamPos.z,
            4.5,
            delta,
          );

          if (this.camera.position.distanceTo(_desiredCamPos) < 0.18) {
            this.isTransitioningToPlanet = false;
          }
        }
      }
    } else if (this.mode === 'explore') {
      if (this.isTransitioningToPlanet && !this.userControlling) {
        _desiredTarget.set(0, 0, 0);
        _desiredCamPos.set(0, 29, 70);
        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, 0, 4, delta);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, 0, 4, delta);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, 0, 4, delta);
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _desiredCamPos.x, 3.6, delta);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _desiredCamPos.y, 3.6, delta);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _desiredCamPos.z, 3.6, delta);
        if (this.camera.position.distanceTo(_desiredCamPos) < 0.4) {
          this.isTransitioningToPlanet = false;
        }
      }

      // Keyboard WASD / Arrow flight & mobile touch virtual controls
      let moveFwd = this.virtualMove.forward;
      let moveRight = this.virtualMove.strafe;
      if (this.activeKeys.has('KeyW') || this.activeKeys.has('ArrowUp')) moveFwd += 1;
      if (this.activeKeys.has('KeyS') || this.activeKeys.has('ArrowDown')) moveFwd -= 1;
      if (this.activeKeys.has('KeyD') || this.activeKeys.has('ArrowRight')) moveRight += 1;
      if (this.activeKeys.has('KeyA') || this.activeKeys.has('ArrowLeft')) moveRight -= 1;

      if (Math.abs(moveFwd) > 0.01 || Math.abs(moveRight) > 0.01) {
        this.isTransitioningToPlanet = false;
        const speed = 26 * delta;
        this.camera.getWorldDirection(_forward);
        _forward.normalize();
        _right.crossVectors(_forward, _up).normalize();

        _v3.set(0, 0, 0);
        _v3.addScaledVector(_forward, moveFwd * speed);
        _v3.addScaledVector(_right, moveRight * speed);

        this.camera.position.add(_v3);
        this.controls.target.add(_v3);
      }
    }

    this.controls.update();
  }

  private emitHoveredProjection(): void {
    if (this.mode === 'ambient' || !this.hoveredPlanetId) return;
    const hovered = this.planets.find((p) => p.data.id === this.hoveredPlanetId);
    if (!hovered) return;

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    _projVec.copy(hovered.rootGroup.position);
    _projVec.y += hovered.data.planetRadius + 0.65;
    _projVec.project(this.camera);

    const visible = _projVec.z < 1 && _projVec.z > -1;
    const screenX = ((_projVec.x + 1) / 2) * width;
    const screenY = (-(_projVec.y - 1) / 2) * height;

    this.callbacks.onHoverPlanet?.({
      planet: hovered.data,
      screenX,
      screenY,
      visible,
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private startLoop(): void {
    const tick = () => {
      if (this.isDisposed) return;

      const rawDelta = this.clock.getDelta();
      const delta = Math.min(rawDelta, 0.08);
      const elapsed = this.clock.elapsedTime;

      if (this.starMaterial) {
        this.starMaterial.uniforms.uTime.value = elapsed;
      }
      if (this.coreMaterial) {
        this.coreMaterial.uniforms.uTime.value = elapsed;
      }
      if (this.coreGroup) {
        this.coreGroup.rotation.y += delta * 0.08;
      }
      if (this.dustPoints && !this.reducedMotion) {
        this.dustPoints.rotation.y += delta * 0.012;
      }

      this.updatePlanetPositions(delta);
      this.updateCamera(delta);
      this.emitHoveredProjection();

      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(tick, 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose(): void {
    this.isDisposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.unbindEvents();

    this.controls?.dispose();
    this.disposables.forEach((d) => {
      try {
        d.dispose();
      } catch {
        // ignore
      }
    });
    this.disposables = [];

    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentNode === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
    }
  }
}
