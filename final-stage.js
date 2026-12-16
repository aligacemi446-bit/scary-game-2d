
/* =========================================================
   THE WHISPERING HALL - CHAPTER 6 (3D FIRST PERSON)
   Requires THREE.js r128 global.
   ========================================================= */
(function () {
  const chapter = document.getElementById('final3DStage');
  if (!chapter || !window.THREE) {
    console.error('Chapter 6 could not start: Three.js or #final3DStage is missing.');
    return;
  }

  let renderer, scene, camera, clock, animationId;
  let player = { x: 0, z: 5, yaw: Math.PI, pitch: 0, speed: 4.2 };
  let keys = Object.create(null);
  let locked = false;
  let phase = 'explore';
  let placed = new Set();
  let paperCount = 0;
  let monster, exitDoor, desk, portrait, overlay, prompt, hint, crosshair;
  let monsterParts = {};
  let mazeWalls = [];
  let mazeBuilt = false;
  let collapseTime = 0;
  let lastTime = 0;
  let touchLook = null;
  let finished = false;

  const CHAPTERS = [
    'THE ABANDONED MANSION', 'THE CURSED LIBRARY', 'THE SILENT HOSPITAL',
    'THE FORGOTTEN STATION', 'THE HEART OF DARKNESS'
  ];

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function buildUI() {
    chapter.innerHTML = '';
    chapter.classList.add('final3d-active');
    const top = el('div', 'final3d-top');
    top.innerHTML = '<div class="final3d-brand">THE WHISPERING HALL</div><div class="final3d-chapter">CHAPTER 06 · THE FINAL TRUTH</div>';
    chapter.appendChild(top);
    const bottom = el('div', 'final3d-bottom');
    hint = el('div', 'final3d-hint', 'WASD MOVE · MOUSE LOOK · E INTERACT · ESC RELEASE MOUSE');
    prompt = el('div', 'final3d-prompt', '');
    crosshair = el('div', 'final3d-crosshair', '+');
    bottom.append(hint, prompt);
    chapter.append(top, bottom, crosshair);
    overlay = el('div', 'final3d-panel');
    overlay.hidden = true;
    chapter.appendChild(overlay);
  }

  function showPanel(title, message, buttons) {
    overlay.innerHTML = '';
    const box = el('div', 'final3d-panel-box');
    box.append(el('div', 'final3d-eyebrow', 'THE FINAL TRUTH'));
    box.append(el('h2', '', title));
    const p = el('p', '', message);
    box.append(p);
    (buttons || []).forEach(item => {
      const b = el('button', 'final3d-button', item.label);
      b.addEventListener('click', item.action);
      box.appendChild(b);
    });
    overlay.appendChild(box);
    overlay.hidden = false;
    if (document.pointerLockElement) document.exitPointerLock();
  }

  function hidePanel() { overlay.hidden = true; }

  function material(color, roughness = 0.86, metalness = 0.04) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }

  function box(w, h, d, x, y, z, mat, parent = scene) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function makeTextTexture(text) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#d9c6a5'; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#382a28'; g.fillRect(18, 18, 476, 476);
    g.fillStyle = '#d9c6a5'; g.fillRect(28, 28, 456, 456);
    g.fillStyle = '#2a2021'; g.textAlign = 'center';
    g.font = 'bold 30px Georgia'; g.fillText('THE WHISPERING HALL', 256, 90);
    g.font = '22px Georgia';
    ['A name was taken from the light.', 'A promise was buried below.', 'The pages remember what the house forgot.', 'The final seal was never meant to break.'].forEach((line, i) => g.fillText(line, 256, 175 + i * 55));
    g.strokeStyle = '#6d3033'; g.lineWidth = 5; g.strokeRect(42, 42, 428, 428);
    const tex = new THREE.CanvasTexture(c); tex.needsUpdate = true; return tex;
  }

  function makePortraitTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 640;
    const g = c.getContext('2d');
    g.fillStyle = '#17131a'; g.fillRect(0, 0, 512, 640);
    const grad = g.createRadialGradient(256, 220, 20, 256, 260, 300);
    grad.addColorStop(0, '#66505b'); grad.addColorStop(1, '#09080c');
    g.fillStyle = grad; g.fillRect(0, 0, 512, 640);
    g.fillStyle = '#b6a18e'; g.fillRect(72, 48, 368, 544);
    g.fillStyle = '#251c25'; g.fillRect(90, 66, 332, 508);
    // A human silhouette, deliberately mysterious and non-graphic.
    g.fillStyle = '#100e15'; g.beginPath(); g.ellipse(256, 220, 110, 142, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a2029'; g.beginPath(); g.moveTo(130, 565); g.quadraticCurveTo(120, 370, 256, 340); g.quadraticCurveTo(392, 370, 382, 565); g.fill();
    g.fillStyle = '#c7a9a0'; g.beginPath(); g.ellipse(256, 245, 63, 82, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#17121a'; g.fillRect(188, 230, 136, 24);
    g.fillStyle = '#8b2833'; g.fillRect(228, 268, 56, 7);
    g.fillStyle = '#d7c6ad'; g.textAlign = 'center'; g.font = 'bold 25px Georgia'; g.fillText('BEFORE THE CURSE', 256, 610);
    return new THREE.CanvasTexture(c);
  }

  function addRoom() {
    const floorMat = material('#29252a');
    const wallMat = material('#211b22');
    const trimMat = material('#59434a', 0.55, 0.22);
    const ceilingMat = material('#17131a');
    box(24, 0.5, 34, 0, -0.3, -5, floorMat);
    box(24, 0.5, 34, 0, 6.2, -5, ceilingMat);
    box(0.5, 6.5, 34, -12, 3, -5, wallMat);
    box(0.5, 6.5, 34, 12, 3, -5, wallMat);
    box(24, 6.5, 0.5, 0, 3, -22, wallMat);
    box(24, 6.5, 0.5, 0, 3, 12, wallMat);
    for (let z = -18; z <= 8; z += 6) {
      box(0.16, 5.8, 0.16, -11.65, 3, z, trimMat);
      box(0.16, 5.8, 0.16, 11.65, 3, z, trimMat);
      box(23.2, 0.16, 0.16, 0, 5.75, z, trimMat);
    }
    // Tall windows on both sides.
    const glass = new THREE.MeshStandardMaterial({ color: '#342b45', emissive: '#281b45', emissiveIntensity: 0.7, roughness: 0.35 });
    for (const side of [-1, 1]) for (let z = -16; z <= 2; z += 9) {
      box(0.12, 3.6, 3.1, side * 11.72, 3.5, z, glass);
      box(0.2, 3.9, 0.18, side * 11.55, 3.5, z - 1.6, trimMat);
      box(0.2, 3.9, 0.18, side * 11.55, 3.5, z + 1.6, trimMat);
    }
    // Central runner carpet.
    box(5.8, 0.06, 25, 0, 0.01, -6, material('#3b2029'));
    for (let z = -17; z < 6; z += 2) box(5.3, 0.025, 0.035, 0, 0.055, z, trimMat);
  }

  function addFurniture() {
    const wood = material('#3b2521');
    const darkWood = material('#211719');
    desk = new THREE.Group();
    box(4.8, 0.28, 2.2, 0, 1.25, -5, wood, desk);
    box(0.28, 1.2, 0.28, -2.05, 0.62, -5.8, darkWood, desk);
    box(0.28, 1.2, 0.28, 2.05, 0.62, -5.8, darkWood, desk);
    box(0.28, 1.2, 0.28, -2.05, 0.62, -4.2, darkWood, desk);
    box(0.28, 1.2, 0.28, 2.05, 0.62, -4.2, darkWood, desk);
    scene.add(desk);
    // Five stacks, one from each earlier chapter.
    for (let i = 0; i < 5; i++) {
      const paper = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.035, 1.05), new THREE.MeshStandardMaterial({ color: '#cbbd9e', roughness: 1 }));
      paper.position.set(-1.7 + i * 0.85, 1.42, -5.15);
      paper.rotation.y = (i - 2) * 0.055;
      paper.userData.chapter = i;
      paper.name = 'paper-' + i;
      desk.add(paper);
      const ink = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.008, 0.025), material('#54433d'));
      ink.position.set(paper.position.x, 1.445, -5.15);
      desk.add(ink);
    }
    // Portrait frame on the wall behind the table.
    const frame = box(2.4, 3.1, 0.18, 0, 2.8, -21.55, material('#72563b', 0.48, 0.3));
    portrait = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 2.72), new THREE.MeshBasicMaterial({ map: makePortraitTexture() }));
    portrait.position.set(0, 2.8, -21.43);
    portrait.visible = false;
    scene.add(portrait);
    // Exit door at far end.
    exitDoor = new THREE.Group();
    box(4.2, 5.3, 0.3, 0, 2.65, -21.6, material('#140f13'), exitDoor);
    box(3.7, 4.9, 0.12, 0, 2.65, -21.38, material('#39242a'), exitDoor);
    const glow = new THREE.PointLight('#c44b57', 0, 10); glow.position.set(0, 2.5, -20.8); exitDoor.add(glow); exitDoor.userData.glow = glow;
    scene.add(exitDoor);
    // Statues and candle-like lights. Built from r128-compatible primitives.
    for (const x of [-8.5, 8.5]) {
      const pedestal = box(1.4, 1.2, 1.4, x, 0.6, -12, material('#51444a'));

      const statue = new THREE.Group();
      const statueBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.48, 1.5, 12),
        material('#75636b')
      );
      statueBody.position.y = 0.95;
      statue.add(statueBody);

      const statueHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 12, 10),
        material('#75636b')
      );
      statueHead.position.y = 1.85;
      statue.add(statueHead);

      statue.position.set(x, 1.2, -12);
      statue.traverse(obj => {
        if (obj.isMesh) obj.castShadow = true;
      });
      scene.add(statue);

      const light = new THREE.PointLight('#e3a875', 1.15, 8);
      light.position.set(x, 3.2, -12);
      scene.add(light);

      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 8, 8),
        new THREE.MeshBasicMaterial({ color: '#ffbf79' })
      );
      flame.position.copy(light.position);
      scene.add(flame);
    }
  }

  function createMonster() {
    monster = new THREE.Group();
    const hide = new THREE.MeshStandardMaterial({ color: '#100b12', roughness: 0.98, metalness: 0.01 });
    const flesh = new THREE.MeshStandardMaterial({ color: '#28121f', roughness: 0.94, metalness: 0.02 });
    const raised = new THREE.MeshStandardMaterial({ color: '#482033', roughness: 0.9, metalness: 0.01 });
    const bone = new THREE.MeshStandardMaterial({ color: '#72505b', roughness: 0.86 });
    const glow = new THREE.MeshStandardMaterial({ color: '#b51f48', emissive: '#6e071f', emissiveIntensity: 2.1, roughness: 0.35 });

    function ellipsoid(parent, x, y, z, sx, sy, sz, mat, rz = 0) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 12), mat);
      m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.z = rz;
      parent.add(m); return m;
    }
    function spike(parent, x, y, z, height, radius, mat, tilt = 0) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 6), mat);
      m.position.set(x, y, z); m.rotation.z = tilt; parent.add(m); return m;
    }
    function limb(parent, a, b, radiusA, radiusB, mat) {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
      const dir = new THREE.Vector3().subVectors(vb, va);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusB, radiusA, dir.length(), 8), mat);
      mesh.position.copy(va).add(vb).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      parent.add(mesh); return mesh;
    }

    // Hunched, narrow torso: the creature leans forward like the sprite-sheet silhouette.
    const torso = ellipsoid(monster, 0, 1.83, 0.02, 0.48, 0.82, 0.34, hide, -0.18);
    const ribcage = ellipsoid(monster, 0, 2.18, 0.12, 0.53, 0.48, 0.39, flesh, -0.2);
    ellipsoid(monster, 0, 1.45, -0.03, 0.36, 0.46, 0.29, hide, 0.12);
    // Thin, exposed-looking ribs and dark crimson ridges.
    for (let i = 0; i < 4; i++) {
      const y = 2.23 - i * 0.19;
      for (const side of [-1, 1]) {
        const rib = ellipsoid(monster, side * (0.27 - i * 0.025), y, 0.31, 0.22, 0.055, 0.055, raised, side * -0.28);
        rib.rotation.y = side * 0.12;
      }
    }
    // Small skull-like head buried between the shoulders, facing +Z.
    const headGroup = new THREE.Group(); headGroup.position.set(0, 2.76, 0.17);
    ellipsoid(headGroup, 0, 0, 0.02, 0.29, 0.35, 0.3, flesh, -0.12);
    ellipsoid(headGroup, 0, -0.16, 0.24, 0.22, 0.16, 0.16, hide, 0.08);
    for (const side of [-1, 1]) {
      ellipsoid(headGroup, side * 0.115, 0.02, 0.285, 0.045, 0.04, 0.035, glow);
      spike(headGroup, side * 0.2, 0.29, -0.02, 0.48, 0.095, hide, side * 0.38);
      spike(headGroup, side * 0.28, -0.02, 0.23, 0.24, 0.045, bone, side * -0.5);
    }
    // A ragged crown of tendrils, not a smooth human head.
    for (let i = 0; i < 7; i++) {
      const side = (i - 3) / 3;
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.045, 0.48 + (i % 3) * 0.13, 5), raised);
      t.position.set(side * 0.19, 0.42 + (i % 2) * 0.05, -0.02);
      t.rotation.z = -side * 0.62; t.rotation.x = (i % 2 ? -1 : 1) * 0.35;
      headGroup.add(t);
    }
    monster.add(headGroup); monsterParts.head = headGroup;

    function makeArm(side) {
      const pivot = new THREE.Group(); pivot.position.set(side * 0.43, 2.35, 0.08);
      // Very long arms hang almost to the knees, with bent elbows.
      limb(pivot, [0, 0, 0], [side * 0.12, -0.73, 0.12], 0.18, 0.125, flesh);
      ellipsoid(pivot, side * 0.12, -0.73, 0.12, 0.14, 0.15, 0.14, raised);
      limb(pivot, [side * 0.12, -0.73, 0.12], [side * 0.02, -1.48, 0.34], 0.12, 0.075, hide);
      ellipsoid(pivot, side * 0.02, -1.48, 0.34, 0.13, 0.16, 0.13, flesh);
      // Three long hooked fingers.
      for (let f = 0; f < 3; f++) {
        const spread = (f - 1) * 0.105;
        limb(pivot, [side * 0.02 + spread, -1.53, 0.38], [side * 0.02 + spread * 1.7, -1.82, 0.48], 0.045, 0.018, bone);
        spike(pivot, side * 0.02 + spread * 1.7, -1.91, 0.49, 0.17, 0.028, hide, side * 0.18);
      }
      // Elbow thorn.
      spike(pivot, side * 0.2, -0.67, 0.04, 0.38, 0.075, hide, side * -0.7);
      monster.add(pivot); return pivot;
    }
    monsterParts.leftArm = makeArm(-1);
    monsterParts.rightArm = makeArm(1);

    function makeLeg(side) {
      const pivot = new THREE.Group(); pivot.position.set(side * 0.22, 1.05, -0.02);
      limb(pivot, [0, 0, 0], [side * 0.05, -0.48, 0.02], 0.19, 0.13, flesh);
      ellipsoid(pivot, side * 0.05, -0.49, 0.02, 0.14, 0.14, 0.14, raised);
      limb(pivot, [side * 0.05, -0.49, 0.02], [side * 0.02, -1.02, 0.2], 0.12, 0.07, hide);
      ellipsoid(pivot, side * 0.02, -1.05, 0.27, 0.11, 0.09, 0.25, flesh);
      for (let toe = -1; toe <= 1; toe++) {
        limb(pivot, [side * 0.02 + toe * 0.055, -1.06, 0.37], [side * 0.02 + toe * 0.07, -1.12, 0.57], 0.045, 0.012, bone);
      }
      spike(pivot, side * 0.17, -0.24, -0.02, 0.28, 0.055, hide, side * 0.7);
      monster.add(pivot); return pivot;
    }
    monsterParts.leftLeg = makeLeg(-1);
    monsterParts.rightLeg = makeLeg(1);

    // Ragged back spines and hanging flesh strips create the asymmetric silhouette.
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1;
      spike(monster, side * (0.27 + (i % 3) * 0.035), 2.38 - i * 0.22, -0.25, 0.38 + (i % 2) * 0.16, 0.07, hide, side * 0.72);
    }
    for (let i = 0; i < 4; i++) {
      const strip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.72 + (i % 2) * 0.25, 5), hide);
      strip.position.set((i - 1.5) * 0.19, 1.12, -0.16); strip.rotation.z = (i - 1.5) * 0.12; monster.add(strip);
    }

    monster.traverse(obj => { if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; } });
    monster.position.set(0, 0, -17);
    monster.visible = false;
    scene.add(monster);
  }

  function addMazeWall(x, z, width, depth) {
    const wall = box(width, 4.8, depth, x, 2.35, z, material('#211a22', 0.94, 0.02));
    // Add stone-colored vertical edges and a faint upper trim.
    box(0.12, 4.65, 0.12, x - width / 2 + 0.08, 2.35, z, material('#554149', 0.82, 0.08));
    box(0.12, 4.65, 0.12, x + width / 2 - 0.08, 2.35, z, material('#554149', 0.82, 0.08));
    mazeWalls.push({ minX: x - width / 2, maxX: x + width / 2, minZ: z - depth / 2, maxZ: z + depth / 2 });
    return wall;
  }

  function addMaze() {
    if (mazeBuilt) return;
    mazeBuilt = true;
    mazeWalls = [];
    const wallDepth = 0.42;
    // Three staggered barriers form a broad zig-zag route from the desk to the exit.
    // Each opening is deliberately offset, so the player must change direction.
    const barriers = [
      { z: -8.2, gapA: -6.4, gapB: -3.2 },
      { z: -12.1, gapA: 3.0, gapB: 6.2 },
      { z: -16.0, gapA: -1.7, gapB: 1.7 }
    ];
    barriers.forEach(row => {
      const leftWidth = row.gapA - (-10.9);
      const rightWidth = 10.9 - row.gapB;
      if (leftWidth > 0.2) addMazeWall((-10.9 + row.gapA) / 2, row.z, leftWidth, wallDepth);
      if (rightWidth > 0.2) addMazeWall((row.gapB + 10.9) / 2, row.z, rightWidth, wallDepth);
    });
    // Short offset partitions make the passages feel like a real labyrinth, not parallel gates.
    addMazeWall(-1.55, -10.15, 0.42, 2.9);
    addMazeWall(1.65, -14.05, 0.42, 2.7);
    addMazeWall(-4.8, -18.0, 4.1, 0.42);
    addMazeWall(6.0, -9.9, 3.0, 0.42);

    // Small amber lamps mark corners without revealing the entire route.
    const lampMat = new THREE.MeshBasicMaterial({ color: '#d69a62' });
    [[-7.6,-8.1],[7.6,-12.0],[-7.8,-16.0],[7.8,-18.5]].forEach(([x,z]) => {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), lampMat);
      lamp.position.set(x, 3.1, z);
      scene.add(lamp);
      const light = new THREE.PointLight('#b56c48', 0.75, 5);
      light.position.copy(lamp.position);
      scene.add(light);
    });
  }

  function init3D() {
    scene = new THREE.Scene(); scene.background = new THREE.Color('#09070c'); scene.fog = new THREE.FogExp2('#09070c', 0.027);
    camera = new THREE.PerspectiveCamera(74, chapter.clientWidth / chapter.clientHeight, 0.1, 90);
    camera.position.set(player.x, 1.68, player.z);
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setSize(chapter.clientWidth, chapter.clientHeight);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    chapter.insertBefore(renderer.domElement, chapter.querySelector('.final3d-top'));
    const hemi = new THREE.HemisphereLight('#8d829a', '#171018', 0.65); scene.add(hemi);
    const moon = new THREE.DirectionalLight('#9d91bb', 0.65); moon.position.set(-5, 10, 4); moon.castShadow = true; scene.add(moon);
    const red = new THREE.PointLight('#7f263d', 1.7, 22); red.position.set(0, 4.4, -18); scene.add(red);
    const playerLight = new THREE.PointLight('#e1d9d0', 1.05, 8); camera.add(playerLight); scene.add(camera);
    addRoom(); addFurniture(); createMonster();
    clock = new THREE.Clock();
    window.addEventListener('resize', resize);
    renderer.domElement.addEventListener('click', requestLock);
    document.addEventListener('pointerlockchange', lockChange);
    document.addEventListener('mousemove', mouseMove);
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    renderer.domElement.addEventListener('touchstart', touchStart, { passive: false });
    renderer.domElement.addEventListener('touchmove', touchMove, { passive: false });
    renderer.domElement.addEventListener('touchend', () => touchLook = null);
    requestAnimationFrame(loop);
    showPanel('THE FINAL TRUTH', `You have escaped five places and collected ${paperCount} pages. Find the old table and arrange the five chapter records to reveal the truth.`, [
      { label: 'ENTER THE FINAL CHAPTER', action: () => { hidePanel(); requestLock(); } }
    ]);
  }

  function resize() {
    if (!renderer || !camera) return;
    camera.aspect = chapter.clientWidth / chapter.clientHeight;
    camera.updateProjectionMatrix(); renderer.setSize(chapter.clientWidth, chapter.clientHeight);
  }
  function requestLock() { if (renderer && renderer.domElement.requestPointerLock && phase !== 'ended') renderer.domElement.requestPointerLock(); }
  function lockChange() { locked = document.pointerLockElement === renderer?.domElement; }
  function mouseMove(e) { if (!locked || overlay && !overlay.hidden) return; player.yaw -= e.movementX * 0.0022; player.pitch -= e.movementY * 0.0018; player.pitch = Math.max(-1.25, Math.min(1.25, player.pitch)); }
  function keyDown(e) {
    const k = e.key.toLowerCase(); keys[k] = true;
    if (['w','a','s','d',' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) e.preventDefault();
    if (k === 'e' && !e.repeat && phase === 'explore') interact();
    if (k === 'escape' && phase === 'explore' && overlay.hidden) hint.textContent = 'CLICK THE SCENE TO CONTINUE · WASD MOVE · E INTERACT';
  }
  function keyUp(e) { keys[e.key.toLowerCase()] = false; }
  function touchStart(e) { if (!e.touches.length) return; touchLook = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }
  function touchMove(e) { if (!touchLook || !e.touches.length) return; const t = e.touches[0]; player.yaw -= (t.clientX - touchLook.x) * 0.004; player.pitch -= (t.clientY - touchLook.y) * 0.003; touchLook = { x: t.clientX, y: t.clientY }; }

  function interact() {
    const dx = player.x, dz = player.z;
    const nearDesk = Math.hypot(dx, dz + 5) < 3.5 && Math.abs(dx) < 4;
    if (phase === 'explore' && nearDesk) { openPaperPanel(); return; }
    if (phase === 'escape' && Math.hypot(dx, dz + 20.5) < 3.2) { finishEnding(); return; }
    if (phase === 'explore') prompt.textContent = 'FIND THE TABLE';
  }

  function openPaperPanel() {
    if (placed.size === 5) { showReveal(); return; }
    const boxNode = el('div', 'final3d-panel-box');
    boxNode.append(el('div', 'final3d-eyebrow', 'THE FIVE CHAPTERS'));
    boxNode.append(el('h2', '', 'ARRANGE THE RECORDS'));
    boxNode.append(el('p', '', 'Place every chapter record on the table. The pages you collected have been gathered into five bundles.'));
    const grid = el('div', 'final3d-paper-grid');
    CHAPTERS.forEach((name, i) => {
      const b = el('button', 'final3d-paper', placed.has(i) ? '✓ ' + name : 'PLACE · ' + name);
      b.disabled = placed.has(i);
      b.addEventListener('click', () => {
        placed.add(i);
        b.disabled = true; b.textContent = '✓ ' + name;
        const paper = desk.children.find(o => o.name === 'paper-' + i);
        if (paper) { paper.position.y += 0.05; paper.material.color.set('#e7d7b6'); }
        if (placed.size === 5) {
          setTimeout(showReveal, 350);
        }
      });
      grid.appendChild(b);
    });
    boxNode.appendChild(grid);
    const close = el('button', 'final3d-button secondary', 'CLOSE'); close.addEventListener('click', hidePanel); boxNode.appendChild(close);
    overlay.innerHTML = ''; overlay.appendChild(boxNode); overlay.hidden = false;
    if (document.pointerLockElement) document.exitPointerLock();
  }

  function showReveal() {
    phase = 'reveal';
    portrait.visible = true;
    showPanel('THE FACE IN THE PAGES', 'The portrait is the same person as the creature that hunted you. This was his face before the curse was placed upon him. A voice rises from the paper: “Everything will collapse now.”', [
      { label: 'RUN', action: beginCollapse }
    ]);
  }

  function beginCollapse() {
    hidePanel(); phase = 'collapse'; collapseTime = 0;
    addMaze();
    hint.textContent = 'THE HOUSE IS COLLAPSING · FOLLOW THE LANTERNS THROUGH THE MAZE · FIND THE EXIT';
    monster.visible = true; monster.position.set(0, 0, -16.5);
    exitDoor.userData.glow.intensity = 5;
    requestLock();
  }

  function update(dt) {
    if (phase === 'ended' || (overlay && !overlay.hidden)) return;
    const forward = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0);
    const side = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    const len = Math.hypot(forward, side) || 1;
    const speed = player.speed * (phase === 'collapse' ? 1.16 : 1);
    const fx = -Math.sin(player.yaw), fz = -Math.cos(player.yaw);
    const rx = Math.cos(player.yaw), rz = -Math.sin(player.yaw);
    const nx = player.x + (fx * forward / len + rx * side / len) * speed * dt;
    const nz = player.z + (fz * forward / len + rz * side / len) * speed * dt;
    // Room boundaries and a solid collision box around the desk.
    const insideRoom = nx > -10.8 && nx < 10.8 && nz > -20.8 && nz < 10.7;
    const hitsDesk = Math.abs(nx) < 2.85 && nz < -3.45 && nz > -6.65;
    const radius = 0.34;
    const hitsMaze = mazeWalls.some(w => nx + radius > w.minX && nx - radius < w.maxX && nz + radius > w.minZ && nz - radius < w.maxZ);
    if (insideRoom && !hitsDesk && !hitsMaze) { player.x = nx; player.z = nz; }
    camera.position.set(player.x, 1.68, player.z);
    camera.rotation.order = 'YXZ'; camera.rotation.y = player.yaw; camera.rotation.x = player.pitch;
    const nearDesk = Math.hypot(player.x, player.z + 5) < 3.5;
    const nearExit = Math.hypot(player.x, player.z + 20.5) < 3.2;
    prompt.textContent = phase === 'escape' && nearExit ? 'PRESS E · ESCAPE' : phase === 'explore' && nearDesk ? 'PRESS E · EXAMINE THE PAPERS' : '';
    if (phase === 'collapse') {
      collapseTime += dt;
      scene.fog.density = 0.027 + Math.min(0.045, collapseTime * 0.003);
      exitDoor.userData.glow.intensity = 4 + Math.sin(collapseTime * 8) * 1.3;
      // The monster follows from behind at a steady, fair pace.
      const vx = player.x - monster.position.x, vz = player.z - monster.position.z;
      const distance = Math.hypot(vx, vz) || 1;
      monster.position.x += (vx / distance) * 1.72 * dt;
      monster.position.z += (vz / distance) * 1.72 * dt;
      const stride = Math.sin(collapseTime * 8.5);
      if (monsterParts.leftArm) monsterParts.leftArm.rotation.x = stride * 0.62;
      if (monsterParts.rightArm) monsterParts.rightArm.rotation.x = -stride * 0.62;
      if (monsterParts.leftLeg) monsterParts.leftLeg.rotation.x = -stride * 0.48;
      if (monsterParts.rightLeg) monsterParts.rightLeg.rotation.x = stride * 0.48;
      if (monsterParts.head) monsterParts.head.rotation.z = Math.sin(collapseTime * 2.2) * 0.055;
      monster.position.y = Math.abs(stride) * 0.035;
      monster.lookAt(player.x, 1.2, player.z);
      if (nearExit) phase = 'escape';
      if (distance < 1.1) { showPanel('THE HOUSE REMEMBERS', 'The darkness has reached you. The final truth remains, but the escape is lost.', [{ label: 'TRY AGAIN', action: restartEscape }]); phase = 'caught'; }
    }
    if (phase === 'escape' && nearExit) prompt.textContent = 'PRESS E · ESCAPE';
  }

  function restartEscape() {
    hidePanel(); player.x = 0; player.z = 8; monster.position.set(0, 0, -16.5); collapseTime = 0; phase = 'collapse'; requestLock();
  }
  function finishEnding() {
    phase = 'ended'; finished = true;
    if (document.pointerLockElement) document.exitPointerLock();
    showPanel('THE END?', 'You escaped the collapsing hall. But from somewhere beyond the door, a final whisper follows you into the dark…', [
      { label: 'RETURN TO THE MAIN MENU', action: () => { window.location.reload(); } }
    ]);
  }

  function animateCollapse(dt) {
    if (phase !== 'collapse') return;
    // Small camera tremor and falling architectural fragments.
    const shake = Math.min(0.045, collapseTime * 0.002) * Math.sin(collapseTime * 24);
    camera.position.x += shake;
    if (Math.random() < 0.035) {
      const debris = new THREE.Mesh(new THREE.BoxGeometry(0.15 + Math.random() * 0.35, 0.12 + Math.random() * 0.3, 0.15 + Math.random() * 0.35), material('#51464b'));
      debris.position.set((Math.random() - 0.5) * 18, 5.8, -18 + Math.random() * 27);
      scene.add(debris);
      debris.userData.fall = 2 + Math.random() * 2;
    }
    scene.children.forEach(o => { if (o.userData.fall) { o.position.y -= o.userData.fall * dt; if (o.position.y < -1) scene.remove(o); } });
  }

  function loop() {
    if (!renderer) return;
    animationId = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05);
    update(dt); animateCollapse(dt);
    renderer.render(scene, camera);
  }

  window.startFinal3DStage = function (options = {}) {
    paperCount = Number(options.paperCount || 0);
    phase = 'explore'; placed.clear(); mazeWalls = []; mazeBuilt = false; monsterParts = {}; player.x = 0; player.z = 8; player.yaw = 0; player.pitch = 0;
    buildUI(); init3D();
  };
})();



