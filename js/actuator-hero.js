import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const stageEl = document.getElementById('actuator-stage');
const canvasWrap = document.getElementById('hero-canvas-wrap');
const fallbackEl = document.getElementById('stage-fallback');
const phaseReadout = document.getElementById('stage-phase-readout');
const explodeSlider = document.getElementById('explode-slider');
const toggleExplodeBtn = document.getElementById('btn-toggle-explode');
const replayBtn = document.getElementById('btn-replay');
const partTabs = [...document.querySelectorAll('.stage-tab')];

if (stageEl && canvasWrap) {
  initActuatorHero().catch((err) => {
    console.warn('3D Actuator Hero fallback triggered:', err);
    if (fallbackEl) fallbackEl.style.display = 'flex';
    if (phaseReadout) phaseReadout.textContent = 'STATIC REFERENCE VIEW';
  });
}

async function initActuatorHero() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(canvasWrap.clientWidth, canvasWrap.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvasWrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(
    33,
    canvasWrap.clientWidth / Math.max(canvasWrap.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(3.2, 2.25, 10.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.enableZoom = false; // Keeps page vertical scroll uninterrupted
  controls.minDistance = 5.2;
  controls.maxDistance = 17;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.target.set(0, 0, 0);

  // Studio Lighting harmonized with Sparrow warm alabaster, sage & terracotta
  const hemiLight = new THREE.HemisphereLight(0xfffdf8, 0xd8dfd6, 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
  keyLight.position.set(6, 9, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 28;
  const d = 8.5;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xcde0d6, 1.15);
  rimLight.position.set(-8, 4, -6);
  scene.add(rimLight);

  const warmSweep = new THREE.PointLight(0xf7b287, 1.35, 18);
  warmSweep.position.set(-5, 2.6, 4.5);
  scene.add(warmSweep);

  // Ground contact shadow plane
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 18),
    new THREE.ShadowMaterial({ opacity: 0.14 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -2.05;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // Physically based industrial materials
  const matAluminium = new THREE.MeshStandardMaterial({
    color: 0xdedbd4,
    metalness: 0.86,
    roughness: 0.24
  });
  const matBrushedAl = new THREE.MeshStandardMaterial({
    color: 0xc9c6be,
    metalness: 0.88,
    roughness: 0.32
  });
  const matSageAnodized = new THREE.MeshStandardMaterial({
    color: 0x2c423b,
    metalness: 0.68,
    roughness: 0.34
  });
  const matChampagne = new THREE.MeshStandardMaterial({
    color: 0xc9a87c,
    metalness: 0.85,
    roughness: 0.24
  });
  const matTerracottaCopper = new THREE.MeshStandardMaterial({
    color: 0xc95e2f,
    metalness: 0.84,
    roughness: 0.27
  });
  const matSteel = new THREE.MeshStandardMaterial({
    color: 0xbac0c4,
    metalness: 0.94,
    roughness: 0.14
  });
  const matDarkSteel = new THREE.MeshStandardMaterial({
    color: 0x3b4240,
    metalness: 0.82,
    roughness: 0.35
  });
  const matViton = new THREE.MeshStandardMaterial({
    color: 0x222524,
    metalness: 0.06,
    roughness: 0.68
  });
  const matPCB = new THREE.MeshStandardMaterial({
    color: 0x244035,
    metalness: 0.22,
    roughness: 0.48
  });
  const matGold = new THREE.MeshStandardMaterial({
    color: 0xd9b452,
    metalness: 0.95,
    roughness: 0.16
  });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7f5,
    metalness: 0.05,
    roughness: 0.08,
    transmission: 0.72,
    thickness: 0.2,
    transparent: true,
    opacity: 0.85
  });

  // Helper to align cylinders along X-axis
  function makeCyl(rTop, rBot, len, segs, mat) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, segs), mat);
    mesh.rotation.z = Math.PI / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function makeGear(pitchR, width, teeth, boreR, mat) {
    const group = new THREE.Group();
    const core = makeCyl(pitchR - 0.06, pitchR - 0.06, width, 36, mat);
    group.add(core);

    const toothGeo = new THREE.BoxGeometry(width * 0.94, 0.12, 0.085);
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      const tooth = new THREE.Mesh(toothGeo, mat);
      tooth.position.set(0, Math.cos(a) * (pitchR - 0.01), Math.sin(a) * (pitchR - 0.01));
      tooth.rotation.x = a;
      tooth.castShadow = true;
      group.add(tooth);
    }

    if (boreR > 0) {
      const bore = makeCyl(boreR, boreR, width + 0.02, 24, matDarkSteel);
      group.add(bore);
    }
    return group;
  }

  // Root actuator assembly
  const root = new THREE.Group();
  scene.add(root);

  const stages = [];
  function registerStage(id, group, assembledX, explodedX, category, spinSpeed = 0) {
    group.position.x = assembledX;
    root.add(group);
    stages.push({ id, group, assembledX, explodedX, category, spinSpeed });
    return group;
  }

  // --- STAGE 01: Rear Champagne End-Cap & Knurled M12 Connector ---
  const st01 = new THREE.Group();
  st01.add(makeCyl(1.16, 1.24, 0.28, 48, matChampagne));
  const rearBevel = makeCyl(0.92, 1.12, 0.14, 48, matSageAnodized);
  rearBevel.position.x = -0.18;
  st01.add(rearBevel);
  // M12 connector boss + gold pins
  const m12Boss = makeCyl(0.22, 0.24, 0.34, 24, matSteel);
  m12Boss.position.set(-0.32, 0.56, 0.0);
  st01.add(m12Boss);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pin = makeCyl(0.024, 0.024, 0.12, 12, matGold);
    pin.position.set(-0.48, 0.56 + Math.cos(a) * 0.08, Math.sin(a) * 0.08);
    st01.add(pin);
  }
  // 6 Hex Socket Fasteners
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bolt = makeCyl(0.075, 0.075, 0.12, 6, matDarkSteel);
    bolt.position.set(-0.16, Math.cos(a) * 1.0, Math.sin(a) * 1.0);
    st01.add(bolt);
  }
  registerStage('endcap', st01, -2.28, -6.35, 'motor');

  // --- STAGE 02: Dual-Track Optical Encoder PCB & Glass Code-Wheel ---
  const st02 = new THREE.Group();
  st02.add(makeCyl(1.06, 1.06, 0.08, 40, matPCB));
  const icChip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.32), matViton);
  icChip.position.set(-0.06, 0.45, 0.22);
  st02.add(icChip);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pad = makeCyl(0.045, 0.045, 0.09, 12, matGold);
    pad.position.set(0, Math.cos(a) * 0.88, Math.sin(a) * 0.88);
    st02.add(pad);
  }
  const codeWheel = makeCyl(0.68, 0.68, 0.04, 48, matGlass);
  codeWheel.position.x = 0.14;
  st02.add(codeWheel);
  const codeHub = makeCyl(0.24, 0.24, 0.12, 24, matChampagne);
  codeHub.position.x = 0.14;
  st02.add(codeHub);
  registerStage('encoder', st02, -1.92, -5.25, 'motor', 1.2);

  // --- STAGE 03: Rear Angular-Contact Ball Bearing with Brass Cage ---
  const st03 = new THREE.Group();
  const outerRace1 = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.11, 16, 48), matSteel);
  outerRace1.rotation.y = Math.PI / 2;
  outerRace1.castShadow = true;
  st03.add(outerRace1);
  const innerRace1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.1, 16, 40), matSteel);
  innerRace1.rotation.y = Math.PI / 2;
  st03.add(innerRace1);
  const cage1 = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.045, 12, 40), matChampagne);
  cage1.rotation.y = Math.PI / 2;
  st03.add(cage1);
  const ballGeo = new THREE.SphereGeometry(0.105, 16, 16);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const ball = new THREE.Mesh(ballGeo, matSteel);
    ball.position.set(0, Math.cos(a) * 0.74, Math.sin(a) * 0.74);
    st03.add(ball);
  }
  registerStage('rearBearing', st03, -1.56, -4.15, 'motor', 0.65);

  // --- STAGE 04: Electromagnetic Brake Assembly ---
  const st04 = new THREE.Group();
  st04.add(makeCyl(1.08, 1.08, 0.18, 44, matDarkSteel));
  const frictionRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.12, 14, 44), matTerracottaCopper);
  frictionRing.rotation.y = Math.PI / 2;
  frictionRing.position.x = 0.1;
  st04.add(frictionRing);
  const brakeHub = makeCyl(0.32, 0.32, 0.28, 24, matSteel);
  st04.add(brakeHub);
  registerStage('brake', st04, -1.2, -3.05, 'motor');

  // --- STAGE 05: Finned CNC-Machined Aluminium Stator Housing ---
  const st05 = new THREE.Group();
  // Hollow-looking CNC barrel constructed from outer cylinder rings + cooling fins
  const housingRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.36, 1.36, 1.65, 56, 1, true),
    matAluminium
  );
  housingRing.rotation.z = Math.PI / 2;
  housingRing.material.side = THREE.DoubleSide;
  housingRing.castShadow = true;
  housingRing.receiveShadow = true;
  st05.add(housingRing);

  const housingFrontLip = new THREE.Mesh(new THREE.TorusGeometry(1.31, 0.08, 14, 56), matSageAnodized);
  housingFrontLip.rotation.y = Math.PI / 2;
  housingFrontLip.position.x = 0.8;
  st05.add(housingFrontLip);

  const housingRearLip = new THREE.Mesh(new THREE.TorusGeometry(1.31, 0.08, 14, 56), matSageAnodized);
  housingRearLip.rotation.y = Math.PI / 2;
  housingRearLip.position.x = -0.8;
  st05.add(housingRearLip);

  // Radial heat-dissipation ribs
  for (let i = 0; i < 10; i++) {
    const fin = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.032, 10, 56), matBrushedAl);
    fin.rotation.y = Math.PI / 2;
    fin.position.x = -0.64 + i * 0.142;
    fin.castShadow = true;
    st05.add(fin);
  }
  registerStage('housing', st05, -0.32, -1.78, 'motor');

  // --- STAGE 06: 12-Coil Laminated Silicon-Steel Stator with Copper Windings ---
  const st06 = new THREE.Group();
  const statorBackIron = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.14, 16, 48), matDarkSteel);
  statorBackIron.rotation.y = Math.PI / 2;
  st06.add(statorBackIron);
  const statorCoreRing = makeCyl(1.18, 1.18, 0.92, 48, matDarkSteel);
  // Make stator visually hollow by placing 12 distinct copper-wound teeth around perimeter
  st06.remove(statorCoreRing);
  const outerStatorBand = new THREE.Mesh(
    new THREE.CylinderGeometry(1.19, 1.19, 0.98, 48, 1, true),
    matDarkSteel
  );
  outerStatorBand.rotation.z = Math.PI / 2;
  outerStatorBand.material.side = THREE.DoubleSide;
  st06.add(outerStatorBand);

  const coilGeo = new THREE.BoxGeometry(0.86, 0.26, 0.24);
  const laminationGeo = new THREE.BoxGeometry(0.94, 0.34, 0.12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const pole = new THREE.Group();
    const coil = new THREE.Mesh(coilGeo, matTerracottaCopper);
    coil.castShadow = true;
    const lam = new THREE.Mesh(laminationGeo, matBrushedAl);
    pole.add(coil, lam);
    pole.position.set(0, Math.cos(a) * 0.92, Math.sin(a) * 0.92);
    pole.rotation.x = a;
    st06.add(pole);
  }
  registerStage('stator', st06, -0.32, -0.45, 'motor');

  // --- STAGE 07: Segmented Permanent-Magnet Rotor Hub ---
  const st07 = new THREE.Group();
  st07.add(makeCyl(0.64, 0.64, 0.96, 36, matSteel));
  const rotorShaft = makeCyl(0.24, 0.24, 1.48, 24, matSteel);
  st07.add(rotorShaft);
  const magnetGeo = new THREE.BoxGeometry(0.88, 0.09, 0.22);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const mag = new THREE.Mesh(magnetGeo, i % 2 === 0 ? matDarkSteel : matBrushedAl);
    mag.position.set(0, Math.cos(a) * 0.67, Math.sin(a) * 0.67);
    mag.rotation.x = a;
    mag.castShadow = true;
    st07.add(mag);
  }
  registerStage('rotor', st07, -0.32, 0.85, 'motor', 2.4);

  // --- STAGE 08: Hardened-Steel Internal Ring Gear & Viton O-Ring Seal ---
  const st08 = new THREE.Group();
  const ringBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.26, 1.26, 0.68, 48, 1, true),
    matSageAnodized
  );
  ringBody.rotation.z = Math.PI / 2;
  ringBody.material.side = THREE.DoubleSide;
  ringBody.castShadow = true;
  st08.add(ringBody);
  const ringFront = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.1, 14, 48), matSteel);
  ringFront.rotation.y = Math.PI / 2;
  ringFront.position.x = 0.26;
  st08.add(ringFront);
  const ringRear = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.1, 14, 48), matSteel);
  ringRear.rotation.y = Math.PI / 2;
  ringRear.position.x = -0.26;
  st08.add(ringRear);
  // Internal teeth hints
  const intToothGeo = new THREE.BoxGeometry(0.54, 0.08, 0.06);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const t = new THREE.Mesh(intToothGeo, matSteel);
    t.position.set(0, Math.cos(a) * 1.11, Math.sin(a) * 1.11);
    t.rotation.x = a;
    st08.add(t);
  }
  const vitonSeal = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.036, 12, 48), matViton);
  vitonSeal.rotation.y = Math.PI / 2;
  vitonSeal.position.x = -0.34;
  st08.add(vitonSeal);
  registerStage('ringGear', st08, 0.82, 2.15, 'gearbox');

  // --- STAGE 09: 4-Planet Planetary Gearset & Billet Carrier ---
  const st09 = new THREE.Group();
  const sunGear = makeGear(0.32, 0.44, 14, 0.12, matChampagne);
  st09.add(sunGear);

  const planetCarrier = new THREE.Group();
  const carrierPlate = makeCyl(0.92, 0.92, 0.14, 36, matAluminium);
  carrierPlate.position.x = 0.28;
  planetCarrier.add(carrierPlate);

  const planets = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const pGear = makeGear(0.34, 0.42, 14, 0.11, matSteel);
    pGear.position.set(0, Math.cos(a) * 0.66, Math.sin(a) * 0.66);
    planetCarrier.add(pGear);
    planets.push(pGear);

    const pin = makeCyl(0.085, 0.085, 0.54, 16, matDarkSteel);
    pin.position.set(0.08, Math.cos(a) * 0.66, Math.sin(a) * 0.66);
    planetCarrier.add(pin);
  }
  st09.add(planetCarrier);
  registerStage('planetary', st09, 0.94, 3.4, 'gearbox', 0.55);

  // --- STAGE 10: Cross-Roller Output Bearing ---
  const st10 = new THREE.Group();
  const crOuter = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.13, 16, 48), matSteel);
  crOuter.rotation.y = Math.PI / 2;
  crOuter.castShadow = true;
  st10.add(crOuter);
  const crInner = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.12, 16, 44), matDarkSteel);
  crInner.rotation.y = Math.PI / 2;
  st10.add(crInner);
  const rollerGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.15, 12);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const r = new THREE.Mesh(rollerGeo, matSteel);
    r.position.set(0, Math.cos(a) * 0.89, Math.sin(a) * 0.89);
    r.rotation.x = a + (i % 2 === 0 ? 0.6 : -0.6);
    st10.add(r);
  }
  registerStage('crossRoller', st10, 1.46, 4.55, 'gearbox', 0.35);

  // --- STAGE 11: Laser-Etched Champagne Output Flange ---
  const st11 = new THREE.Group();
  st11.add(makeCyl(1.14, 1.18, 0.24, 48, matChampagne));
  const flangeCollar = makeCyl(0.74, 0.82, 0.18, 40, matSageAnodized);
  flangeCollar.position.x = 0.18;
  st11.add(flangeCollar);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const hole = makeCyl(0.068, 0.068, 0.27, 16, matDarkSteel);
    hole.position.set(0.02, Math.cos(a) * 0.94, Math.sin(a) * 0.94);
    st11.add(hole);
  }
  registerStage('flange', st11, 1.82, 5.6, 'output', 0.35);

  // --- STAGE 12: Mirror-Polished Hardened Output Shaft with Keyway ---
  const st12 = new THREE.Group();
  const mainShaft = makeCyl(0.32, 0.34, 1.15, 36, matSteel);
  mainShaft.position.x = 0.18;
  st12.add(mainShaft);
  const shaftShoulder = makeCyl(0.48, 0.48, 0.22, 36, matBrushedAl);
  shaftShoulder.position.x = -0.35;
  st12.add(shaftShoulder);
  const keyway = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.1), matTerracottaCopper);
  keyway.position.set(0.28, 0.31, 0);
  st12.add(keyway);
  registerStage('shaft', st12, 2.34, 6.65, 'output', 0.35);

  // Animation & Interaction State
  const SEQ_DURATION = 9.0; // 9-second silent cinematic sequence
  let seqTime = prefersReduced ? SEQ_DURATION : 0;
  let playingSeq = !prefersReduced;
  let currentExplode = 0;
  let targetExplode = 0;
  let activeMode = 'assembly'; // assembly | motor | gearbox | output
  let isVisible = true;
  let userDragging = false;

  const camTargetPos = new THREE.Vector3(3.1, 2.15, 10.6);
  const camTargetLook = new THREE.Vector3(0, 0, 0);
  let lerpCam = false;

  controls.addEventListener('start', () => {
    userDragging = true;
    lerpCam = false;
    playingSeq = false;
  });
  controls.addEventListener('end', () => {
    userDragging = false;
  });

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function setMode(mode, focusCamera = true) {
    activeMode = mode;
    playingSeq = false;
    partTabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.part === mode));

    if (mode === 'assembly') {
      targetExplode = 0;
      camTargetPos.set(3.1, 2.1, 10.4);
      camTargetLook.set(0, 0, 0);
      if (phaseReadout) phaseReadout.textContent = '01 / INTEGRATED ASSEMBLY';
    } else if (mode === 'motor') {
      targetExplode = 0.82;
      camTargetPos.set(-2.3, 1.9, 9.6);
      camTargetLook.set(-1.8, 0, 0);
      if (phaseReadout) phaseReadout.textContent = '02 / 12-COIL STATOR & ROTOR';
    } else if (mode === 'gearbox') {
      targetExplode = 0.86;
      camTargetPos.set(3.0, 1.9, 9.2);
      camTargetLook.set(2.5, 0, 0);
      if (phaseReadout) phaseReadout.textContent = '03 / PLANETARY REDUCTION STAGE';
    } else if (mode === 'output') {
      targetExplode = 0.78;
      camTargetPos.set(6.2, 1.7, 8.4);
      camTargetLook.set(4.5, 0, 0);
      if (phaseReadout) phaseReadout.textContent = '04 / OUTPUT FLANGE & KEYED SHAFT';
    }

    if (explodeSlider) explodeSlider.value = String(Math.round(targetExplode * 100));
    if (toggleExplodeBtn) {
      toggleExplodeBtn.classList.toggle('active', targetExplode > 0.35);
      toggleExplodeBtn.textContent = targetExplode > 0.35 ? 'ASSEMBLE' : 'EXPLODE';
    }
    if (focusCamera) lerpCam = true;
  }

  // Expose API so Engineering Anatomy section can jump directly to a subsystem in 3D
  window.sparrowHero3D = {
    focusPart(part) {
      setMode(part, true);
    },
    replay() {
      startReplay();
    }
  };

  function startReplay() {
    seqTime = 0;
    playingSeq = true;
    lerpCam = false;
    activeMode = 'assembly';
    partTabs.forEach((btn) => btn.classList.toggle('active', btn.dataset.part === 'assembly'));
  }

  partTabs.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.part, true));
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', startReplay);
  }

  if (toggleExplodeBtn) {
    toggleExplodeBtn.addEventListener('click', () => {
      playingSeq = false;
      const next = targetExplode < 0.5 ? 1 : 0;
      targetExplode = next;
      if (explodeSlider) explodeSlider.value = String(Math.round(next * 100));
      toggleExplodeBtn.classList.toggle('active', next > 0.5);
      toggleExplodeBtn.textContent = next > 0.5 ? 'ASSEMBLE' : 'EXPLODE';
      camTargetPos.set(next > 0.5 ? 0.6 : 3.1, next > 0.5 ? 2.4 : 2.1, next > 0.5 ? 14.8 : 10.4);
      camTargetLook.set(0, 0, 0);
      lerpCam = true;
      if (phaseReadout) {
        phaseReadout.textContent = next > 0.5 ? 'EXPLODED — 12 SUB-ASSEMBLIES' : 'ASSEMBLED — READY FOR MOTION';
      }
    });
  }

  if (explodeSlider) {
    explodeSlider.addEventListener('input', (e) => {
      playingSeq = false;
      targetExplode = Number(e.target.value) / 100;
      if (toggleExplodeBtn) {
        toggleExplodeBtn.classList.toggle('active', targetExplode > 0.35);
        toggleExplodeBtn.textContent = targetExplode > 0.35 ? 'ASSEMBLE' : 'EXPLODE';
      }
      if (phaseReadout) {
        phaseReadout.textContent = `MANUAL EXPLODE — ${e.target.value}%`;
      }
    });
  }

  // Pause WebGL render loop automatically when scrolled out of viewport
  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.05 }
  );
  io.observe(stageEl);

  // Responsive Resize Observer
  const ro = new ResizeObserver(() => {
    const w = canvasWrap.clientWidth;
    const h = Math.max(canvasWrap.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  ro.observe(canvasWrap);

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!isVisible) return;

    const elapsed = clock.elapsedTime;

    if (playingSeq) {
      seqTime += dt;
      if (seqTime <= 1.8) {
        // Phase 1: Vertical descent + light sweep
        const t = easeInOutCubic(seqTime / 1.8);
        root.position.y = THREE.MathUtils.lerp(2.4, 0, t);
        targetExplode = 0;
        camera.position.set(
          THREE.MathUtils.lerp(1.4, 2.2, t),
          THREE.MathUtils.lerp(3.2, 2.2, t),
          THREE.MathUtils.lerp(12.2, 10.6, t)
        );
        warmSweep.position.x = THREE.MathUtils.lerp(-7, 5, t);
        if (phaseReadout) phaseReadout.textContent = '01 / REVEAL — DESCENT';
      } else if (seqTime <= 4.8) {
        // Phase 2: Wide horizontal explosion along X-axis + orbital inspection glide
        const t = easeInOutCubic((seqTime - 1.8) / 3.0);
        root.position.y = 0;
        targetExplode = Math.min(1, t * 1.12);
        const angle = THREE.MathUtils.lerp(0.18, -0.24, t);
        const dist = THREE.MathUtils.lerp(10.6, 15.2, Math.min(1, t * 1.25));
        camera.position.set(Math.sin(angle) * dist, THREE.MathUtils.lerp(2.2, 2.55, t), Math.cos(angle) * dist);
        controls.target.set(0, 0, 0);
        if (phaseReadout) phaseReadout.textContent = '02 / EXPLODED — 12 SUB-ASSEMBLIES';
      } else if (seqTime <= 7.2) {
        // Phase 3: Precision sequential lock-in assembly
        const t = easeInOutCubic((seqTime - 4.8) / 2.4);
        targetExplode = 1 - t;
        const angle = THREE.MathUtils.lerp(-0.24, 0.28, t);
        const dist = THREE.MathUtils.lerp(15.2, 10.4, t);
        camera.position.set(Math.sin(angle) * dist, THREE.MathUtils.lerp(2.55, 2.1, t), Math.cos(angle) * dist);
        controls.target.set(0, 0, 0);
        if (phaseReadout) phaseReadout.textContent = '03 / PRECISION ASSEMBLY';
      } else if (seqTime <= SEQ_DURATION) {
        // Phase 4: Hero three-quarter lock & live mechanical shaft rotation
        const t = easeInOutCubic((seqTime - 7.2) / (SEQ_DURATION - 7.2));
        targetExplode = 0;
        camera.position.lerp(new THREE.Vector3(3.1, 2.1, 10.4), t * 0.14);
        controls.target.lerp(new THREE.Vector3(0, 0, 0), 0.1);
        if (phaseReadout) phaseReadout.textContent = '04 / LIVE MOTION — READY';
      } else {
        playingSeq = false;
        targetExplode = 0;
        if (phaseReadout) phaseReadout.textContent = '01 / INTEGRATED ASSEMBLY';
      }
      if (explodeSlider) explodeSlider.value = String(Math.round(targetExplode * 100));
    }

    // Smooth explode interpolation
    currentExplode = THREE.MathUtils.lerp(currentExplode, targetExplode, 0.09);

    for (const st of stages) {
      st.group.position.x = THREE.MathUtils.lerp(st.assembledX, st.explodedX, currentExplode);
      if (st.spinSpeed) {
        st.group.rotation.x += dt * st.spinSpeed * (playingSeq && seqTime < 4.8 ? 0.35 : 1);
      }
    }

    // Planetary mesh kinematics
    sunGear.rotation.x += dt * 1.9;
    planetCarrier.rotation.x += dt * 0.42;
    for (const p of planets) {
      p.rotation.x -= dt * 1.45;
    }

    // Subtle floating idle motion once settled
    if (!playingSeq && !prefersReduced) {
      root.position.y = Math.sin(elapsed * 1.1) * 0.045;
    }

    // Smooth camera focus transition when switching tabs
    if (lerpCam && !userDragging) {
      camera.position.lerp(camTargetPos, 0.075);
      controls.target.lerp(camTargetLook, 0.075);
      if (camera.position.distanceTo(camTargetPos) < 0.05) {
        lerpCam = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}
