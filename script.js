import * as THREE from "https://esm.sh/three@0.160.0";
import { GLTFLoader } from "https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";

const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");
const startButton = document.getElementById("startButton");

try {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#17120f");
  scene.fog = new THREE.Fog("#17120f", 18, 55);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 5.2, 14);
  camera.lookAt(0, 2.1, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  document.getElementById("museum").prepend(renderer.domElement);

  const ambient = new THREE.HemisphereLight("#ffe5c1", "#40302a", 2);
  scene.add(ambient);

  const moonLight = new THREE.DirectionalLight("#ffe0ad", 3);
  moonLight.position.set(-5, 9, 7);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(2048, 2048);
  scene.add(moonLight);

  const entranceLight = new THREE.PointLight("#e7a95c", 35, 13);
  entranceLight.position.set(0, 4, 0.2);
  scene.add(entranceLight);

  const insideLight = new THREE.PointLight("#ffcc80", 28, 14);
  insideLight.position.set(0, 3, -3);
  scene.add(insideLight);

  const stone = new THREE.MeshStandardMaterial({ color: "#b69a76", roughness: 0.85 });
  const darkStone = new THREE.MeshStandardMaterial({ color: "#45352a", roughness: 0.8 });
  const gold = new THREE.MeshStandardMaterial({ color: "#c99b56", metalness: 0.65, roughness: 0.3 });
  const wood = new THREE.MeshStandardMaterial({ color: "#382015", roughness: 0.45 });

  function addBox(parent, width, height, depth, material, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({ color: "#29221c", roughness: 0.9 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  scene.add(ground);

  const pathMaterial = new THREE.MeshStandardMaterial({ color: "#71604d", roughness: 0.8 });
  for (let i = 0; i < 5; i++) {
    addBox(scene, 5.5, 0.12, 1.15, pathMaterial, 0, 0.02 + i * 0.005, 5.5 + i * 1.15);
  }

    addBox(scene, 4.9, 7, 2.3, stone, -4.05, 3.5, -2);
  addBox(scene, 4.9, 7, 2.3, stone, 4.05, 3.5, -2);
  addBox(scene, 3.2, 1.9, 2.3, stone, 0, 6.05, -2);
  addBox(scene, 14, 0.35, 2.8, darkStone, 0, 7.1, -2);
  addBox(scene, 14.5, 0.25, 3, gold, 0, 7.35, -2);
  addBox(scene, 7.5, 0.4, 2.8, darkStone, 0, 7.75, -2);
  addBox(scene, 6.8, 0.25, 2.4, gold, 0, 8.05, -2);

  function createColumn(x) {
    const column = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.4, 5.7, 24),
      new THREE.MeshStandardMaterial({ color: "#e0c9a3", roughness: 0.65 })
    );
    column.position.set(x, 3, -0.25);
    column.castShadow = true;
    column.receiveShadow = true;
    scene.add(column);
    addBox(scene, 0.95, 0.3, 0.95, gold, x, 0.2, -0.25);
    addBox(scene, 0.95, 0.3, 0.95, gold, x, 5.85, -0.25);
  }
  createColumn(-4.5);
  createColumn(4.5);

  addBox(scene, 3.2, 0.35, 0.5, gold, 0, 5.25, -0.65);
  addBox(scene, 0.35, 5.1, 0.5, gold, -1.55, 2.7, -0.65);
  addBox(scene, 0.35, 5.1, 0.5, gold, 1.55, 2.7, -0.65);

  const doorLeft = new THREE.Group();
  doorLeft.position.set(-1.38, 0, -0.55);
  scene.add(doorLeft);
  addBox(doorLeft, 1.38, 4.5, 0.22, wood, 0.69, 2.35, 0);
  addBox(doorLeft, 1.12, 3.95, 0.08, gold, 0.69, 2.35, 0.14);
  addBox(doorLeft, 0.92, 3.72, 0.08, wood, 0.69, 2.35, 0.2);
  addBox(doorLeft, 0.12, 0.12, 0.12, gold, 1.17, 2.2, 0.28);

  const doorRight = new THREE.Group();
  doorRight.position.set(1.38, 0, -0.55);
  scene.add(doorRight);
  addBox(doorRight, 1.38, 4.5, 0.22, wood, -0.69, 2.35, 0);
  addBox(doorRight, 1.12, 3.95, 0.08, gold, -0.69, 2.35, 0.14);
  addBox(doorRight, 0.92, 3.72, 0.08, wood, -0.69, 2.35, 0.2);
  addBox(doorRight, 0.12, 0.12, 0.12, gold, -1.17, 2.2, 0.28);

  function wallLamp(x) {
    const lamp = new THREE.PointLight("#ffbd70", 9, 5);
    lamp.position.set(x, 3.7, -0.65);
    scene.add(lamp);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 16, 16),
      new THREE.MeshBasicMaterial({ color: "#ffd69a" })
    );
    bulb.position.copy(lamp.position);
    scene.add(bulb);
  }
  wallLamp(-3.2);
  wallLamp(3.2);

  const interiorWall = new THREE.MeshStandardMaterial({ color: "#49382d", roughness: 0.85 });
  addBox(scene, 0.5, 7, 34, interiorWall, -6, 3.5, -18);
  addBox(scene, 0.5, 7, 34, interiorWall, 6, 3.5, -18);

  for (let z = -5; z >= -33; z -= 4) {
    addBox(scene, 12, 0.18, 0.25, gold, 0, 6.8, z);
  }
  for (let z = -8; z >= -32; z -= 8) {
    const corridorLight = new THREE.PointLight("#ffca83", 16, 9);
    corridorLight.position.set(0, 5.2, z);
    scene.add(corridorLight);
  }

    const museumMessages = [
    "Every Love Story Has a Beginning.",
    "You Became My Favorite Part of Every Day.",
    "With You, Even Silence Feels Beautiful.",
    "You Make My Ordinary World Extraordinary.",
    "I Don't Just Want Moments With You. I Want a Lifetime.",
    "And Today, I Have One Question for You..."
  ];

  const messageStations = [];

  function createMessageFrame(message, index, z) {
    const frame = new THREE.Group();
    const side = index % 2 === 0 ? -1 : 1;
    const frameMaterial = new THREE.MeshStandardMaterial({ color: "#bd9658", metalness: 0.65, roughness: 0.3 });
    const darkPanel = new THREE.MeshStandardMaterial({ color: "#211914", roughness: 0.7 });

    const backing = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.7, 0.18), frameMaterial);
    frame.add(backing);

    const innerPanel = new THREE.Mesh(new THREE.BoxGeometry(4.25, 2.45, 0.06), darkPanel);
    innerPanel.position.z = 0.12;
    frame.add(innerPanel);

    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#211914";
    ctx.fillRect(0, 0, 1024, 512);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#d7b77e";
    ctx.font = "30px Georgia";
    ctx.fillText("A LITTLE PIECE OF OUR STORY", 512, 105);

    ctx.fillStyle = "#fff0d8";
    ctx.font = "bold 48px Georgia";

    const words = message.split(" ");
    const lines = [];
    let line = "";
    for (const word of words) {
      const testLine = line ? line + " " + word : word;
      if (ctx.measureText(testLine).width > 820) {
        lines.push(line);
        line = word;
      } else {
        line = testLine;
      }
    }
    if (line) lines.push(line);

    const lineHeight = 65;
    const startY = 256 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((text, i) => ctx.fillText(text, 512, startY + i * lineHeight));

    ctx.fillStyle = "#d7b77e";
    ctx.font = "28px Georgia";
    ctx.fillText("ASHIQ  ♡  NUSRAT", 512, 425);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const textBoard = new THREE.Mesh(new THREE.PlaneGeometry(4.15, 2.35), new THREE.MeshBasicMaterial({ map: texture }));
    textBoard.position.z = 0.16;
    frame.add(textBoard);

    frame.position.set(side * 5.68, 2.8, z);
    frame.rotation.y = -side * Math.PI / 2;
    scene.add(frame);

    const light = new THREE.PointLight("#ffc77c", 12, 7);
    light.position.set(side * 5.05, 4.6, z);
    scene.add(light);

    messageStations.push({ z, message, frame, side });
  }

  for (let i = 0; i < museumMessages.length; i++) {
    createMessageFrame(museumMessages[i], i, -10 - i * 4);
  }

    const loader = new GLTFLoader();

  async function loadCharacter(path, name, x, z) {
    const gltf = await loader.loadAsync(path);
    const character = gltf.scene;
    character.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });

    const originalBox = new THREE.Box3().setFromObject(character);
    const originalSize = new THREE.Vector3();
    originalBox.getSize(originalSize);
    if (originalSize.y === 0) throw new Error(name + " model has invalid dimensions.");

    const scale = 1.15 / originalSize.y;
    character.scale.setScalar(scale);

    const scaledBox = new THREE.Box3().setFromObject(character);
    character.position.y -= scaledBox.min.y;

    const group = new THREE.Group();
    group.add(character);
    group.position.set(x, 0, z);
    group.rotation.y = Math.PI;
    scene.add(group);

    const mixer = new THREE.AnimationMixer(character);
    const walkClip = gltf.animations.find((clip) => /walk/i.test(clip.name));
    const idleClip = gltf.animations.find((clip) => /idle/i.test(clip.name));
    const defaultClip = idleClip || walkClip || gltf.animations[0];

    const idleAction = idleClip ? mixer.clipAction(idleClip) : null;
    const walkAction = walkClip ? mixer.clipAction(walkClip) : null;
    if (idleAction) idleAction.setLoop(THREE.LoopRepeat);
    if (walkAction) walkAction.setLoop(THREE.LoopRepeat);

    let currentAction = null;
    if (defaultClip) {
      currentAction = mixer.clipAction(defaultClip);
      currentAction.setLoop(THREE.LoopRepeat);
      currentAction.play();
    }

    const bones = {};
    character.traverse((object) => {
      if (object.isBone) {
        bones[object.name] = object;
        object.userData.originalQuaternion = object.quaternion.clone();
        object.userData.originalPosition = object.position.clone();
      }
    });

    return { group, character, mixer, idleAction, walkAction, currentAction, bones };
  }

  const ashiqData = await loadCharacter("./assets/Ashiq.glb", "Ashiq", -0.35, 5.8);
  const fabihaData = await loadCharacter("./assets/Fabiha.glb", "Nusrat", 0.5, 5.8);
  const ashiq = ashiqData.group;
  const fabiha = fabihaData.group;
  const characterData = [ashiqData, fabihaData];

  function createRingBox(handBone) {
    const boxGroup = new THREE.Group();
    const velvet = new THREE.MeshStandardMaterial({ color: "#641c32", roughness: 0.75 });
    const innerVelvet = new THREE.MeshStandardMaterial({ color: "#35101d", roughness: 0.9 });
    const ringGold = new THREE.MeshStandardMaterial({ color: "#e6bd65", metalness: 0.9, roughness: 0.18 });
    const diamondMaterial = new THREE.MeshPhysicalMaterial({ color: "#ffffff", metalness: 0.1, roughness: 0.04, transmission: 0.25, clearcoat: 1 });

    addBox(boxGroup, 0.16, 0.055, 0.13, velvet, 0, 0, 0);
    addBox(boxGroup, 0.125, 0.012, 0.10, innerVelvet, 0, 0.032, 0);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.025, -0.06);
    boxGroup.add(lidPivot);
    addBox(lidPivot, 0.16, 0.012, 0.13, velvet, 0, 0.055, -0.065);
    addBox(lidPivot, 0.13, 0.008, 0.105, innerVelvet, 0, 0.048, -0.065);
    lidPivot.rotation.x = -0.95;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.004, 12, 32), ringGold);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.057, 0.005);
    boxGroup.add(ring);

    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.012, 0), diamondMaterial);
    diamond.position.set(0, 0.084, 0.005);
    boxGroup.add(diamond);

    const goldDot = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 12), ringGold);
    goldDot.position.set(0, 0.085, 0.005);
    boxGroup.add(goldDot);

    handBone.add(boxGroup);
    boxGroup.position.set(0.02, 0.14, 0.05);
    boxGroup.rotation.set(0.15, -Math.PI / 2, 0.25);
    boxGroup.scale.setScalar(0.65);
    boxGroup.visible = false;
    return boxGroup;
  }

  const ringBox = ashiqData.bones.RightHand ? createRingBox(ashiqData.bones.RightHand) : null;

    function playCharacterAnimation(data, type) {
    const nextAction = type === "walk" ? data.walkAction : data.idleAction;
    if (!nextAction) return;
    if (nextAction === data.currentAction) {
      if (!nextAction.isRunning()) nextAction.play();
      return;
    }
    nextAction.reset();
    nextAction.setLoop(THREE.LoopRepeat);
    nextAction.setEffectiveTimeScale(1);
    nextAction.setEffectiveWeight(1);
    nextAction.play();
    if (data.currentAction) nextAction.crossFadeFrom(data.currentAction, 0.3, true);
    data.currentAction = nextAction;
  }

  let proposalPoseApplied = false;

  function resetBonePose(data) {
    Object.values(data.bones).forEach((bone) => {
      if (bone.userData.originalQuaternion) bone.quaternion.copy(bone.userData.originalQuaternion);
      if (bone.userData.originalPosition) bone.position.copy(bone.userData.originalPosition);
    });
  }

  function setBoneRotation(bone, x, y, z) {
    if (!bone || !bone.userData.originalQuaternion) return;
    const adjustment = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "XYZ"));
    bone.quaternion.copy(bone.userData.originalQuaternion).multiply(adjustment);
  }

  function applyKneelingPose(data) {
    data.mixer.stopAllAction();
    data.currentAction = null;
    resetBonePose(data);

    const b = data.bones;
    setBoneRotation(b.LeftUpLeg, 1.35, 0.05, -0.05);
    setBoneRotation(b.LeftLeg, -1.45, 0, 0);
    setBoneRotation(b.LeftFoot, 0.15, 0, 0);

    setBoneRotation(b.RightUpLeg, -0.25, -0.05, 0.05);
    setBoneRotation(b.RightLeg, -1.55, 0, 0);
    setBoneRotation(b.RightFoot, -0.45, 0, 0);

    setBoneRotation(b.Spine, -0.05, 0, 0);
    setBoneRotation(b.Spine1, -0.05, 0, 0);
    setBoneRotation(b.Spine2, 0.05, 0, 0);

    setBoneRotation(b.Neck, -0.18, 0, 0);
    setBoneRotation(b.Head, -0.18, 0, 0);

    setBoneRotation(b.RightArm, 0.65, 0.25, -0.35);
    setBoneRotation(b.RightForeArm, 0.35, 0.1, -0.25);
    setBoneRotation(b.RightHand, 0, 0, 0.15);

    setBoneRotation(b.LeftArm, 0.25, -0.1, 0.2);
    setBoneRotation(b.LeftForeArm, 0.35, 0, 0.1);

    if (b.Hips && b.Hips.userData.originalPosition) {
      b.Hips.position.copy(b.Hips.userData.originalPosition);
      b.Hips.position.y -= 0.39;
    }

    if (ringBox) ringBox.visible = true;
    scene.updateMatrixWorld(true);
    proposalPoseApplied = true;
  }

  function applyNusratReaction(data) {
    const b = data.bones;
    setBoneRotation(b.Neck, 0.16, 0, 0.04);
    setBoneRotation(b.Head, 0.18, 0, 0.04);
    setBoneRotation(b.LeftArm, 0.12, 0, 0.15);
    setBoneRotation(b.RightArm, 0.12, 0, -0.15);

    data.character.traverse((obj) => {
      if (obj.isMesh && obj.morphTargetDictionary && obj.morphTargetInfluences) {
        const dict = obj.morphTargetDictionary;
        for (const key in dict) {
          if (/smile|happy|joy|mouthSmile/i.test(key)) {
            obj.morphTargetInfluences[dict[key]] = 0.75;
          }
        }
      }
    });
  }

  const storyCaption = document.createElement("div");
  storyCaption.style.cssText = `
    position: fixed; left: 50%; bottom: 8%; width: min(85%, 650px);
    padding: 20px 25px; text-align: center; color: #fff0d8;
    background: rgba(25, 18, 14, 0.91); border: 1px solid rgba(215, 183, 126, 0.75);
    border-radius: 12px; font-family: Georgia, serif; font-size: clamp(17px, 2.2vw, 24px);
    line-height: 1.5; opacity: 0; transform: translateX(-50%) scale(0.94);
    transition: opacity 0.8s ease, transform 0.8s ease; pointer-events: none; z-index: 20;
    box-shadow: 0 8px 35px rgba(0,0,0,0.35);
  `;
  document.body.appendChild(storyCaption);

  function showCaption(html) {
    storyCaption.innerHTML = html;
    storyCaption.style.opacity = "1";
    storyCaption.style.transform = "translateX(-50%) scale(1)";
  }

  function hideCaption() {
    storyCaption.style.opacity = "0";
    storyCaption.style.transform = "translateX(-50%) scale(0.94)";
  }

  function messageCaption(index, message) {
    return `
      <div style="font-size:12px; letter-spacing:3px; color:#d7b77e; margin-bottom:10px;">
        MESSAGE ${String(index + 1).padStart(2, "0")} / 06
      </div>
      <div>${message}</div>
    `;
  }

  const proposalText = document.createElement("div");
  proposalText.innerHTML = `
    <div class="proposal-main">Will You Marry Me?</div>
    <div class="proposal-sub">♡ FOREVER WITH YOU ♡</div>
  `;
  proposalText.style.cssText = `
    position: fixed; top: 0.5%; left: 50%; width: 95%; text-align: center;
    transform: translateX(-50%) scale(0.85); opacity: 0; pointer-events: none;
    z-index: 30; transition: opacity 2s ease, transform 2s ease; font-family: Georgia, serif;
  `;

  const proposalStyle = document.createElement("style");
  proposalStyle.textContent = `
    .proposal-main {
      color: #fff0d8; font-size: clamp(28px, 5vw, 54px); font-weight: bold;
      text-shadow: 0 0 8px #fff0d8, 0 0 20px #e8bd75, 0 0 40px #d49b4e;
    }
    .proposal-sub {
      color: #e7c98f; font-size: clamp(12px, 2vw, 18px); letter-spacing: 5px;
      margin-top: 6px; text-shadow: 0 0 15px #e8bd75;
    }
  `;
  document.head.appendChild(proposalStyle);
  document.body.appendChild(proposalText);

    let started = false;
  let finished = false;
  let startTime = 0;
  let scene2Started = false;
  let scene2StartTime = 0;
  let scene3Started = false;
  let scene3StartTime = 0;
  let proposalStartAshiq = null;
  let proposalStartNusrat = null;

  function smoothStep(t) {
    return t * t * (3 - 2 * t);
  }

    function startRomanticPiano() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioCtx();

    const melodyNotes = [
      261.63, 329.63, 392.00, 523.25,
      220.00, 261.63, 329.63, 493.88,
      174.61, 220.00, 261.63, 349.23,
      196.00, 246.94, 293.66, 392.00
    ];

    let step = 0;
    function playNextNote() {
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(melodyNotes[step % melodyNotes.length], now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now);
      osc.stop(now + 1.85);
      step++;
    }

    playNextNote();
    setInterval(playNextNote, 850);
  }

  startButton.addEventListener("click", () => {
    if (started) return;

    startRomanticPiano();

    started = true;
    startTime = performance.now();
    characterData.forEach((data) => playCharacterAnimation(data, "walk"));
    startButton.textContent = "OUR STORY BEGINS...";
    startButton.disabled = true;
    startButton.style.opacity = "0.65";
  });

  const clock = new THREE.Clock();
  let elapsed = 0;

  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    elapsed += delta;

    characterData.forEach((data) => data.mixer.update(delta));

    if (scene2Started) {
      const elapsedTime = (performance.now() - scene2StartTime) / 1000;
      const stationTime = elapsedTime % 7;
      if (stationTime >= 4 && elapsedTime < 42) {
        characterData.forEach((data) => {
          if (data.bones.Neck) setBoneRotation(data.bones.Neck, 0.18, 0, 0);
          if (data.bones.Head) setBoneRotation(data.bones.Head, 0.20, 0, 0);
        });
      }
    }

    if (started && !finished) {
      const t = Math.min((performance.now() - startTime) / 7000, 1);
      const doorProgress = smoothStep(Math.min(t / 0.28, 1));
      doorLeft.rotation.y = doorProgress * 1.25;
      doorRight.rotation.y = -doorProgress * 1.25;

      const walkProgress = smoothStep(Math.max(0, Math.min((t - 0.14) / 0.86, 1)));
      const entranceZ = THREE.MathUtils.lerp(5.8, -4.3, walkProgress);

      ashiq.position.x = -0.65;
      fabiha.position.x = 0.65;
      ashiq.position.z = entranceZ;
      fabiha.position.z = entranceZ;

      camera.position.z = THREE.MathUtils.lerp(14, 10, walkProgress);
      camera.position.y = THREE.MathUtils.lerp(5.2, 4.4, walkProgress);
      camera.lookAt(0, 2.1, THREE.MathUtils.lerp(0, -1.4, walkProgress));

      if (t >= 1) {
        finished = true;
        characterData.forEach((data) => playCharacterAnimation(data, "idle"));
        const intro = document.querySelector(".intro");
        const bottomNote = document.querySelector(".bottom-note");
        if (intro) intro.style.display = "none";
        if (bottomNote) bottomNote.style.display = "none";
        scene2Started = true;
        scene2StartTime = performance.now();
      }
    }

    if (scene2Started) {
      const elapsedTime = (performance.now() - scene2StartTime) / 1000;
      const stationDuration = 7;
      const walkDuration = 4;
      const totalDuration = stationDuration * messageStations.length;

      if (elapsedTime < totalDuration) {
        const stationIndex = Math.min(Math.floor(elapsedTime / stationDuration), messageStations.length - 1);
        const stationTime = elapsedTime % stationDuration;
        const station = messageStations[stationIndex];
        const previousStation = stationIndex === 0 ? null : messageStations[stationIndex - 1];
        const previousStopZ = previousStation ? previousStation.z : -4.3;
        const previousSideX = previousStation ? previousStation.side * 4.1 : 0;
        const currentStopZ = station.z;
        const currentSideX = station.side * 4.1;

        if (stationTime < walkDuration) {
          const progress = smoothStep(stationTime / walkDuration);
          const previousX = previousStation ? previousSideX : 0;

          ashiq.position.x = THREE.MathUtils.lerp(previousX - 0.65, currentSideX - 0.65, progress);
          fabiha.position.x = THREE.MathUtils.lerp(previousX + 0.65, currentSideX + 0.65, progress);
          const walkingZ = THREE.MathUtils.lerp(previousStopZ, currentStopZ, progress);
          ashiq.position.z = walkingZ;
          fabiha.position.z = walkingZ;
          ashiq.rotation.y = Math.PI;
          fabiha.rotation.y = Math.PI;

          characterData.forEach((data) => {
            playCharacterAnimation(data, "walk");
            if (data.bones.Neck && data.bones.Neck.userData.originalQuaternion) {
              data.bones.Neck.quaternion.copy(data.bones.Neck.userData.originalQuaternion);
            }
            if (data.bones.Head && data.bones.Head.userData.originalQuaternion) {
              data.bones.Head.quaternion.copy(data.bones.Head.userData.originalQuaternion);
            }
          });

          hideCaption();
          camera.position.x = THREE.MathUtils.lerp(previousStation ? previousSideX * 0.3 : 0, station.side * 1.4, progress);
          camera.position.z = THREE.MathUtils.lerp(previousStopZ + 6, currentStopZ + 5.5, progress);
          camera.position.y = 4.1;
          camera.lookAt(THREE.MathUtils.lerp(0, station.side * 4.8, progress), 2.6, THREE.MathUtils.lerp(previousStopZ - 1, currentStopZ, progress));
        } else {
          ashiq.position.x = station.side * 4.5;
          fabiha.position.x = station.side * 4.5;
          ashiq.position.z = currentStopZ - 0.65;
          fabiha.position.z = currentStopZ + 0.65;

          const facingAngle = station.side === -1 ? -Math.PI / 2 : Math.PI / 2;
          ashiq.rotation.y = facingAngle;
          fabiha.rotation.y = facingAngle;

          characterData.forEach((data) => playCharacterAnimation(data, "idle"));
          showCaption(messageCaption(stationIndex, station.message));

          camera.position.x = station.side * 1.5;
          camera.position.z = station.z + 5.5;
          camera.position.y = 3.7;
          camera.lookAt(station.side * 5.2, 2.8, station.z);
        }
      } else {
        scene2Started = false;
        scene3Started = true;
        scene3StartTime = performance.now();
        proposalStartAshiq = ashiq.position.clone();
        proposalStartNusrat = fabiha.position.clone();
        proposalPoseApplied = false;
        if (ringBox) ringBox.visible = false;
        proposalText.style.opacity = "0";
        hideCaption();
      }
    }

      // =================================
    // SCENE 3 - PROPOSAL (5:04 PM SMOOTH VERSION)
    // =================================

    if (scene3Started) {
      const finalZ = messageStations[5].z;
      const targetAshiqX = -1.15;
      const targetNusratX = 0.95;

      const step = delta * 5.8;

      if (ashiq.position.x > targetAshiqX + 0.02) {
        ashiq.position.x = Math.max(targetAshiqX, ashiq.position.x - step);
        fabiha.position.x = Math.max(targetNusratX, fabiha.position.x - step * 0.65);

        ashiq.position.z = THREE.MathUtils.lerp(ashiq.position.z, finalZ - 0.12, 0.15);
        fabiha.position.z = THREE.MathUtils.lerp(fabiha.position.z, finalZ + 0.12, 0.15);

        if (ashiq.position.x > 0.2) {
          ashiq.rotation.y = -Math.PI / 2;
        } else {
          ashiq.rotation.y = THREE.MathUtils.lerp(ashiq.rotation.y, Math.PI / 2, 0.25);
        }
        fabiha.rotation.y = -Math.PI / 2;

        camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.12);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, 2.3, 0.12);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, finalZ + 10.2, 0.12);
        camera.lookAt(0, 1.45, finalZ);

        playCharacterAnimation(ashiqData, "walk");
        playCharacterAnimation(fabihaData, "walk");
      } else {
        ashiq.position.set(targetAshiqX, 0, finalZ - 0.12);
        fabiha.position.set(targetNusratX, 0, finalZ + 0.12);

        ashiq.rotation.y = Math.PI / 2;
        fabiha.rotation.y = -Math.PI / 2;

        camera.position.set(0, 2.3, finalZ + 10.2);
        camera.lookAt(0, 1.45, finalZ);

        if (!proposalPoseApplied) {
          applyKneelingPose(ashiqData);

          fabihaData.mixer.stopAllAction();
          if (fabihaData.idleAction) {
            fabihaData.idleAction.reset();
            fabihaData.idleAction.timeScale = 1;
            fabihaData.idleAction.setLoop(THREE.LoopRepeat);
            fabihaData.idleAction.play();
            fabihaData.currentAction = fabihaData.idleAction;
          }

          setTimeout(() => {
            const yesBtn = document.getElementById("yesProposalBtn");
            if (yesBtn) {
              yesBtn.style.opacity = "1";
              yesBtn.style.pointerEvents = "auto";
              yesBtn.style.transform = "translateX(-50%) translateY(0)";
            }
          }, 1500);
        }

        applyNusratReaction(fabihaData);

        if (ringBox) {
          ringBox.visible = true;
        }

        proposalText.style.opacity = "1";
        proposalText.style.transform = "translateX(-50%) scale(1)";
      }
    }


    entranceLight.intensity = 32 + Math.sin(elapsed * 1.5) * 3;
    renderer.render(scene, camera);
  }

  const yesButton = document.createElement("button");
  yesButton.id = "yesProposalBtn";
  yesButton.innerHTML = "YES, I WILL! ♡";
  yesButton.style.cssText = `
    position: fixed; bottom: 6%; left: 50%; transform: translateX(-50%) translateY(20px);
    padding: 16px 42px; font-family: Georgia, serif; font-size: clamp(18px, 2.5vw, 24px);
    font-weight: bold; letter-spacing: 3px; color: #1c130d;
    background: linear-gradient(135deg, #f3d299 0%, #d49b4e 100%);
    border: 2px solid #fff0d8; border-radius: 50px; cursor: pointer;
    opacity: 0; pointer-events: none; z-index: 40;
    box-shadow: 0 0 25px rgba(232, 189, 117, 0.7);
    transition: opacity 1.2s ease, transform 1.2s ease, box-shadow 0.3s ease;
  `;

  yesButton.addEventListener("mouseenter", () => {
    yesButton.style.boxShadow = "0 0 40px rgba(255, 240, 216, 1)";
    yesButton.style.transform = "translateX(-50%) scale(1.06)";
  });
  yesButton.addEventListener("mouseleave", () => {
    yesButton.style.boxShadow = "0 0 25px rgba(232, 189, 117, 0.7)";
    yesButton.style.transform = "translateX(-50%) scale(1)";
  });
  yesButton.addEventListener("click", () => {
    window.location.href = "yes.html";
  });
  document.body.appendChild(yesButton);

  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  loading.style.display = "none";

} catch (error) {
  console.error("Museum error:", error);
  loading.style.display = "none";
  errorMessage.style.display = "block";
  errorMessage.textContent = "Museum could not start. Please check the model files and internet connection. " + error.message;
}
