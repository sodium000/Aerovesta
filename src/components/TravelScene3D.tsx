import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AGENCY_INFO, DESTINATION_HUBS } from '../data/travelData';

export type CameraPreset = 'scroll' | 'flight' | 'globe' | 'wing';

interface TravelScene3DProps {
  activeRouteCode: string | null;
  cameraPreset: CameraPreset;
  onSelectPreset: (preset: CameraPreset) => void;
  reducedMotion: boolean;
}

const EARTH_MAP_URL = '/src/assets/images/earth_satellite_map_1795865413261.jpg';

// Module-scope reusable math objects (zero GC inside animation loop)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 0.2, 0);

function latLonToVec3(lat: number, lon: number, radius: number, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return out;
}

/**
 * Generates a soft realistic wispy cloud-deck alpha texture for orbital clouds & horizon mist
 * without any hard polygonal edges.
 */
function createWispyCloudTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  for (let i = 0; i < 42; i++) {
    const cx = 120 + Math.random() * 272;
    const cy = 150 + Math.random() * 212;
    const r = 45 + Math.random() * 110;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    const alpha = 0.05 + Math.random() * 0.08;
    grad.addColorStop(0, `rgba(241, 245, 249, ${alpha})`);
    grad.addColorStop(0.5, `rgba(226, 232, 240, ${alpha * 0.55})`);
    grad.addColorStop(1, 'rgba(226, 232, 240, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a crisp circular glow texture for pinpoint high-altitude stars.
 */
function createStarGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.25, 'rgba(224, 242, 254, 0.75)');
  grad.addColorStop(0.6, 'rgba(147, 197, 253, 0.18)');
  grad.addColorStop(1, 'rgba(147, 197, 253, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a delicate swirling orbital cloud shell map for the Earth sphere.
 */
function createOrbitalCloudShellTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 512);

  for (let i = 0; i < 240; i++) {
    const cx = Math.random() * 1024;
    const cy = 40 + Math.random() * 432;
    const rx = 28 + Math.random() * 95;
    const ry = 8 + Math.random() * 24;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((Math.random() - 0.5) * 0.45);
    ctx.scale(1, ry / rx);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    const a = 0.06 + Math.random() * 0.14;
    grad.addColorStop(0, `rgba(255, 255, 255, ${a})`);
    grad.addColorStop(0.55, `rgba(226, 232, 240, ${a * 0.4})`);
    grad.addColorStop(1, 'rgba(226, 232, 240, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export default function TravelScene3D({
  activeRouteCode,
  cameraPreset,
  onSelectPreset,
  reducedMotion,
}: TravelScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeRouteRef = useRef<string | null>(activeRouteCode);
  const presetRef = useRef<CameraPreset>(cameraPreset);
  const scrollProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    activeRouteRef.current = activeRouteCode;
  }, [activeRouteCode]);

  useEffect(() => {
    presetRef.current = cameraPreset;
  }, [cameraPreset]);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;

    const mount = containerRef.current;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth || window.innerWidth, mount.clientHeight || window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    mount.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const bgDeepSky = new THREE.Color(0x050e1d);
    const bgMidSky = new THREE.Color(0x091933);
    const bgTwilight = new THREE.Color(0x071224);
    scene.background = bgDeepSky.clone();
    scene.fog = new THREE.FogExp2(0x050e1d, 0.015);

    const camera = new THREE.PerspectiveCamera(
      40,
      (mount.clientWidth || window.innerWidth) / (mount.clientHeight || window.innerHeight),
      0.1,
      180
    );
    camera.position.set(4.5, 2.2, 8.1);
    camera.lookAt(0, 0.2, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // Realistic Orbital Daylight + Warm Horizon Rim Lighting
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x060d1a, 0.65);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1db, 2.6);
    sunLight.position.set(12, 10, 9);
    scene.add(sunLight);

    const earthshineRim = new THREE.DirectionalLight(0x38bdf8, 1.15);
    earthshineRim.position.set(-10, 3, -7);
    scene.add(earthshineRim);

    // Photorealistic Satellite Earth Globe
    const globeRadius = 4.75;
    const globeGroup = new THREE.Group();
    globeGroup.position.set(0.85, -3.65, -0.9);
    globeGroup.rotation.set(0.32, -3.14, -0.1);
    scene.add(globeGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textureLoader = new THREE.TextureLoader();
    const earthTexture = textureLoader.load(EARTH_MAP_URL);
    earthTexture.colorSpace = THREE.SRGBColorSpace;
    earthTexture.anisotropy = maxAniso;

    const globeGeo = new THREE.SphereGeometry(globeRadius, 72, 54);
    const globeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: earthTexture,
      roughness: 0.64,
      metalness: 0.08,
    });
    const globeMesh = new THREE.Mesh(globeGeo, globeMat);
    globeGroup.add(globeMesh);

    // Subtle Drifting Orbital Cloud Layer around Earth
    const orbitalCloudTex = createOrbitalCloudShellTexture();
    const cloudShellGeo = new THREE.SphereGeometry(globeRadius + 0.045, 56, 40);
    const cloudShellMat = new THREE.MeshStandardMaterial({
      map: orbitalCloudTex,
      transparent: true,
      opacity: 0.72,
      roughness: 0.9,
      depthWrite: false,
    });
    const cloudShellMesh = new THREE.Mesh(cloudShellGeo, cloudShellMat);
    globeGroup.add(cloudShellMesh);

    // Custom GLSL Rayleigh Atmospheric Scattering Halo (soft realistic blue limb glow)
    const atmosGeo = new THREE.SphereGeometry(globeRadius + 0.34, 64, 48);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPosition.xyz);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float rim = 1.0 - max(0.0, dot(vNormal, -vViewDir));
          float glow = pow(clamp(rim, 0.0, 1.0), 3.4);
          vec3 skyColor = mix(vec3(0.18, 0.48, 0.96), vec3(0.56, 0.82, 1.0), glow);
          gl_FragColor = vec4(skyColor, glow * 0.58);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmosGeo, atmosMat));

    // Dhaka (DAC) Hub Beacon + Sleek Great-Circle Flight Trajectories
    const dhakaPos = latLonToVec3(AGENCY_INFO.originHub.lat, AGENCY_INFO.originHub.lon, globeRadius + 0.03);
    const dhakaBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    dhakaBeacon.position.copy(dhakaPos);
    globeGroup.add(dhakaBeacon);

    interface RouteArcRecord {
      code: string;
      curve: THREE.QuadraticBezierCurve3;
      tubeMat: THREE.MeshBasicMaterial;
      pulseMesh: THREE.Mesh;
      beaconMat: THREE.MeshBasicMaterial;
      speedOffset: number;
    }

    const routeArcs: RouteArcRecord[] = [];
    const pulseBeadGeo = new THREE.SphereGeometry(0.034, 12, 12);

    DESTINATION_HUBS.forEach((hub, index) => {
      const destPos = latLonToVec3(hub.lat, hub.lon, globeRadius + 0.03);
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd });
      const destBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 14), beaconMat);
      destBeacon.position.copy(destPos);
      globeGroup.add(destBeacon);

      const midPoint = dhakaPos.clone().add(destPos).multiplyScalar(0.5);
      const chordDist = dhakaPos.distanceTo(destPos);
      midPoint.normalize().multiplyScalar(globeRadius + 0.24 + chordDist * 0.21);

      const curve = new THREE.QuadraticBezierCurve3(dhakaPos.clone(), midPoint, destPos.clone());
      const tubeGeo = new THREE.TubeGeometry(curve, 44, 0.0085, 8, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.45,
      });
      globeGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      const pulseMesh = new THREE.Mesh(pulseBeadGeo, new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
      globeGroup.add(pulseMesh);

      routeArcs.push({
        code: hub.code,
        curve,
        tubeMat,
        pulseMesh,
        beaconMat,
        speedOffset: index * 0.14,
      });
    });

    // Soft Volumetric Mist / Cloud Wisps (Billboard Sprites instead of blocky low-poly shapes)
    const wispyCloudTex = createWispyCloudTexture();
    const cloudGroup = new THREE.Group();
    scene.add(cloudGroup);

    const cloudSprites: { sprite: THREE.Sprite; baseX: number; speed: number }[] = [];
    for (let i = 0; i < 22; i++) {
      const mat = new THREE.SpriteMaterial({
        map: wispyCloudTex,
        color: i % 2 === 0 ? 0xcbd5e1 : 0x94a3b8,
        transparent: true,
        opacity: 0.26 + Math.random() * 0.18,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const bx = (Math.random() - 0.5) * 24;
      const by = -0.85 + (Math.random() - 0.5) * 1.1;
      const bz = -8 + Math.random() * 11;
      const scaleW = 4.2 + Math.random() * 4.5;
      sprite.position.set(bx, by, bz);
      sprite.scale.set(scaleW, scaleW * 0.38, 1);
      cloudGroup.add(sprite);
      cloudSprites.push({ sprite, baseX: bx, speed: 0.12 + Math.random() * 0.16 });
    }

    // Crisp Pinpoint Starfield (using glowing point sprites)
    const starCount = 240;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.58;
      const r = 32 + Math.random() * 22;
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi) + 2;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 8;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starTex = createStarGlowTexture();
    const starMat = new THREE.PointsMaterial({
      map: starTex,
      size: 0.22,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressRef.current = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };
    updateScroll();

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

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
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const s = scrollProgressRef.current;
      const preset = presetRef.current;
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;

      if (preset === 'globe') {
        _camTargetPos.set(1.1 + px * 0.35, 3.5 - py * 0.25, 9.2);
        _camTargetLook.set(0.7, -0.75, -0.7);
      } else if (preset === 'wing') {
        _camTargetPos.set(-2.6 + px * 0.25, 2.0 - py * 0.2, 7.6);
        _camTargetLook.set(0.5, 0.15, 0.0);
      } else if (preset === 'flight') {
        _camTargetPos.set(4.5 + px * 0.35, 2.2 - py * 0.25, 8.1);
        _camTargetLook.set(0.0, 0.2, 0.0);
      } else {
        if (s < 0.22) {
          const t = s / 0.22;
          _camTargetPos.set(
            THREE.MathUtils.lerp(4.5, 2.4, t) + px * 0.35,
            THREE.MathUtils.lerp(2.2, 3.0, t) - py * 0.25,
            THREE.MathUtils.lerp(8.1, 9.3, t)
          );
          _camTargetLook.set(THREE.MathUtils.lerp(0.0, 0.5, t), THREE.MathUtils.lerp(0.2, -0.2, t), 0);
        } else if (s < 0.58) {
          const t = (s - 0.22) / 0.36;
          _camTargetPos.set(
            THREE.MathUtils.lerp(2.4, -1.6, t) + px * 0.3,
            THREE.MathUtils.lerp(3.0, 2.7, t) - py * 0.2,
            THREE.MathUtils.lerp(9.3, 8.4, t)
          );
          _camTargetLook.set(THREE.MathUtils.lerp(0.5, 0.8, t), THREE.MathUtils.lerp(-0.2, -0.95, t), -0.5);
        } else {
          const t = (s - 0.58) / 0.42;
          _camTargetPos.set(
            THREE.MathUtils.lerp(-1.6, 3.3, t) + px * 0.3,
            THREE.MathUtils.lerp(2.7, 1.9, t) - py * 0.2,
            THREE.MathUtils.lerp(8.4, 9.1, t)
          );
          _camTargetLook.set(THREE.MathUtils.lerp(0.8, 0.3, t), THREE.MathUtils.lerp(-0.95, -0.4, t), -0.4);
        }
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 4.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 4.0, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 4.0, delta);

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _camTargetLook.x, 4.0, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _camTargetLook.y, 4.0, delta);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _camTargetLook.z, 4.0, delta);
      camera.lookAt(_currentLook);

      const targetGlobeYaw = -3.14 + elapsed * 0.028 + s * 0.85;
      globeGroup.rotation.y = THREE.MathUtils.damp(globeGroup.rotation.y, targetGlobeYaw, 3.0, delta);
      cloudShellMesh.rotation.y = elapsed * 0.012;

      if (scene.background instanceof THREE.Color) {
        if (s < 0.5) {
          scene.background.copy(bgDeepSky).lerp(bgMidSky, s * 2);
        } else {
          scene.background.copy(bgMidSky).lerp(bgTwilight, (s - 0.5) * 2);
        }
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(scene.background);
        }
      }

      const activeCode = activeRouteRef.current;
      for (let i = 0; i < routeArcs.length; i++) {
        const rec = routeArcs[i];
        const isActive = activeCode ? rec.code === activeCode : false;
        const targetOpacity = activeCode ? (isActive ? 0.95 : 0.22) : 0.52;

        rec.tubeMat.opacity = THREE.MathUtils.damp(rec.tubeMat.opacity, targetOpacity, 6, delta);
        rec.tubeMat.color.setHex(isActive ? 0xfbbf24 : 0x93c5fd);
        rec.beaconMat.color.setHex(isActive ? 0xfbbf24 : 0x60a5fa);

        const u = (elapsed * 0.22 + rec.speedOffset) % 1;
        rec.curve.getPointAt(u, rec.pulseMesh.position);
        rec.pulseMesh.scale.setScalar(isActive ? 1.45 : 0.85);
      }

      for (let i = 0; i < cloudSprites.length; i++) {
        const c = cloudSprites[i];
        c.sprite.position.x = ((c.baseX + elapsed * c.speed + 12) % 24) - 12;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Sprite) {
          if (obj.geometry) obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      earthTexture.dispose();
      orbitalCloudTex.dispose();
      wispyCloudTex.dispose();
      starTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === mount) {
        mount.removeChild(canvas);
      }
    };
  }, [reducedMotion]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#050e1d]">
      {reducedMotion || contextLost ? (
        <div
          aria-hidden="true"
          className="w-full h-full bg-gradient-to-br from-[#050e1d] via-[#0c2142] to-[#071224]"
        />
      ) : (
        <div ref={containerRef} className="w-full h-full" />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#050e1d]/35 via-transparent to-[#050e1d]/70"
      />
      <span className="sr-only" data-preset={cameraPreset} onClick={() => onSelectPreset('scroll')} />
    </div>
  );
}
