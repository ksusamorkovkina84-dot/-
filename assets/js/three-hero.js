/* GANACHE — 3D-сцена: процедурный торт из примитивов Three.js, парение + parallax */
import * as THREE from "three";

function initHeroScene(containerId) {
  const container = document.getElementById(containerId);
  if (!container || !window.THREE_LOADED_GUARD) window.THREE_LOADED_GUARD = new Set();
  if (!container) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 1.6, 8.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  /* Lights */
  scene.add(new THREE.AmbientLight(0xffe8c9, 0.65));
  const key = new THREE.DirectionalLight(0xfff1d6, 1.1);
  key.position.set(4, 6, 5);
  scene.add(key);
  const gold = new THREE.PointLight(0xc9a24b, 1.4, 20);
  gold.position.set(-4, 2, 3);
  scene.add(gold);
  const rim = new THREE.PointLight(0xe3a3a0, 0.9, 20);
  rim.position.set(3, -2, -4);
  scene.add(rim);

  /* Group holding the whole cake so we can float/rotate/parallax it */
  const cakeGroup = new THREE.Group();
  scene.add(cakeGroup);

  const matCream = new THREE.MeshStandardMaterial({ color: 0xfdf3e2, roughness: 0.45, metalness: 0.05 });
  const matCacao = new THREE.MeshStandardMaterial({ color: 0x5a3423, roughness: 0.4, metalness: 0.1 });
  const matCaramel = new THREE.MeshStandardMaterial({ color: 0xc17f3f, roughness: 0.35, metalness: 0.15 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xd9b25c, roughness: 0.25, metalness: 0.55 });
  const matRose = new THREE.MeshStandardMaterial({ color: 0xe3a3a0, roughness: 0.4, metalness: 0.08 });
  const matCherry = new THREE.MeshStandardMaterial({ color: 0x9c2b3b, roughness: 0.25, metalness: 0.2 });

  /* Tiers */
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, 0.9, 48), matCacao);
  tier1.position.y = -1.55;
  cakeGroup.add(tier1);

  const tier1Cream = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.16, 16, 48), matCream);
  tier1Cream.rotation.x = Math.PI / 2;
  tier1Cream.position.y = -1.08;
  cakeGroup.add(tier1Cream);

  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 0.85, 48), matCaramel);
  tier2.position.y = -0.55;
  cakeGroup.add(tier2);

  const tier2Cream = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.14, 16, 48), matCream);
  tier2Cream.rotation.x = Math.PI / 2;
  tier2Cream.position.y = -0.11;
  cakeGroup.add(tier2Cream);

  const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.8, 48), matCream);
  tier3.position.y = 0.42;
  cakeGroup.add(tier3);

  const tier3Cream = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.12, 16, 48), matGold);
  tier3Cream.rotation.x = Math.PI / 2;
  tier3Cream.position.y = 0.83;
  cakeGroup.add(tier3Cream);

  /* Swirl top */
  const swirl = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.05, 32, 1, true), matCream);
  swirl.position.y = 1.55;
  cakeGroup.add(swirl);

  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), matCherry);
  cherry.position.y = 2.22;
  cakeGroup.add(cherry);

  /* Drip decor rings */
  [
    { r: 2.05, y: -1.05, mat: matGold },
    { r: 1.5, y: -0.14, mat: matRose },
  ].forEach(({ r, y, mat }) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 12, 64), mat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y - 0.28;
    cakeGroup.add(ring);
  });

  cakeGroup.scale.setScalar(0.85);
  cakeGroup.position.y = -0.4;

  /* Floating macarons orbiting the cake */
  const orbiters = [];
  const orbiterMats = [matRose, matGold, matCaramel, matCream];
  for (let i = 0; i < 6; i++) {
    const geo = new THREE.SphereGeometry(0.22, 20, 20);
    geo.scale(1, 0.62, 1);
    const mesh = new THREE.Mesh(geo, orbiterMats[i % orbiterMats.length]);
    const angle = (i / 6) * Math.PI * 2;
    const radius = 3.4 + (i % 2) * 0.4;
    mesh.userData = { angle, radius, speed: 0.15 + Math.random() * 0.1, yBase: Math.sin(angle) * 0.6, floatOffset: Math.random() * Math.PI * 2 };
    scene.add(mesh);
    orbiters.push(mesh);
  }

  /* Ground soft shadow substitute: subtle disc */
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 48),
    new THREE.MeshBasicMaterial({ color: 0x2b1710, transparent: true, opacity: 0.12 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -2.05;
  scene.add(shadow);

  /* Interaction: mouse parallax */
  let targetRotX = 0, targetRotY = 0;
  let pointerActive = false;
  const onPointerMove = (clientX, clientY) => {
    const rect = container.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width - 0.5;
    const y = (clientY - rect.top) / rect.height - 0.5;
    targetRotY = x * 0.6;
    targetRotX = y * 0.35;
  };
  container.addEventListener("pointermove", (e) => {
    pointerActive = true;
    onPointerMove(e.clientX, e.clientY);
  });
  container.addEventListener("pointerleave", () => {
    pointerActive = false;
  });

  /* Resize handling */
  const resize = () => {
    const w = container.clientWidth, h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener("resize", resize);

  /* Animation loop */
  const clock = new THREE.Clock();
  let rafId;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tick = () => {
    const t = clock.getElapsedTime();

    if (!prefersReducedMotion) {
      cakeGroup.rotation.y += 0.0032;
      cakeGroup.position.y = -0.4 + Math.sin(t * 0.8) * 0.12;
    }
    cakeGroup.rotation.x += (targetRotX - cakeGroup.rotation.x) * 0.04;
    cakeGroup.rotation.y += (targetRotY * 0.3);

    orbiters.forEach((m) => {
      const { angle, radius, speed, floatOffset } = m.userData;
      const a = angle + t * speed;
      m.position.x = Math.cos(a) * radius;
      m.position.z = Math.sin(a) * radius * 0.6 - 1;
      m.position.y = Math.sin(t * 1.4 + floatOffset) * 0.4 + 0.2;
      m.rotation.y += 0.01;
    });

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };
  tick();

  /* Cleanup on page hide (not strictly required for static pages, but tidy) */
  window.addEventListener("beforeunload", () => cancelAnimationFrame(rafId));
}

document.addEventListener("DOMContentLoaded", () => {
  const target = document.querySelector("[data-hero-scene]");
  if (target) {
    if (!target.id) target.id = "hero-canvas-container";
    initHeroScene(target.id);
  }
});
