"use strict";

function _typeof(obj) { if (typeof Symbol === "function" && typeof Symbol.iterator === "symbol") { _typeof = function _typeof(obj) { return typeof obj; }; } else { _typeof = function _typeof(obj) { return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; }; } return _typeof(obj); }

var THREE = _interopRequireWildcard(require("three"));

var _GLTFLoader = require("three/addons/loaders/GLTFLoader.js");

function _getRequireWildcardCache() { if (typeof WeakMap !== "function") return null; var cache = new WeakMap(); _getRequireWildcardCache = function _getRequireWildcardCache() { return cache; }; return cache; }

function _interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } if (obj === null || _typeof(obj) !== "object" && typeof obj !== "function") { return { "default": obj }; } var cache = _getRequireWildcardCache(); if (cache && cache.has(obj)) { return cache.get(obj); } var newObj = {}; var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) { var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null; if (desc && (desc.get || desc.set)) { Object.defineProperty(newObj, key, desc); } else { newObj[key] = obj[key]; } } } newObj["default"] = obj; if (cache) { cache.set(obj, newObj); } return newObj; }

// ===============================
// MOBILE MENU
// ===============================
var menuBtn = document.querySelector("#menuBtn");
var mobileMenu = document.querySelector("#mobileMenu");

if (menuBtn && mobileMenu) {
  menuBtn.addEventListener("click", function () {
    mobileMenu.classList.toggle("show");
  });
}

document.querySelectorAll(".mobile-menu a").forEach(function (link) {
  link.addEventListener("click", function () {
    if (mobileMenu) {
      mobileMenu.classList.remove("show");
    }
  });
}); // ===============================
// BACKGROUND PARTICLES
// ===============================

var canvas = document.querySelector("#backgroundCanvas");
var ctx = canvas.getContext("2d");
var particles = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  createParticles();
}

function createParticles() {
  particles = [];
  var amount = Math.floor(canvas.width * canvas.height / 18000);

  for (var i = 0; i < amount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.7 + 0.4,
      speedX: (Math.random() - 0.5) * 0.25,
      speedY: (Math.random() - 0.5) * 0.25,
      opacity: Math.random() * 0.5 + 0.15
    });
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(function (particle) {
    particle.x += particle.speedX;
    particle.y += particle.speedY;
    if (particle.x < 0) particle.x = canvas.width;
    if (particle.x > canvas.width) particle.x = 0;
    if (particle.y < 0) particle.y = canvas.height;
    if (particle.y > canvas.height) particle.y = 0;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(142, 160, 255, ".concat(particle.opacity, ")");
    ctx.fill();
  });
  requestAnimationFrame(animateParticles);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
animateParticles(); // ===============================
// SHARED 3D HELPERS
// ===============================

function prepareModel(model, wantedScale, tintColor) {
  var box = new THREE.Box3().setFromObject(model);
  var size = new THREE.Vector3();
  var center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  model.position.x -= center.x;
  model.position.y -= center.y;
  model.position.z -= center.z;
  var biggestSide = Math.max(size.x, size.y, size.z);
  var scale = wantedScale / biggestSide;
  model.scale.set(scale, scale, scale);
  model.traverse(function (child) {
    if (!child.isMesh || !child.material) return;
    child.castShadow = false;
    child.receiveShadow = false;
    var materials = Array.isArray(child.material) ? child.material : [child.material];
    var clonedMaterials = materials.map(function (material) {
      var clonedMaterial = material.clone();
      if (material.map) clonedMaterial.map = material.map;
      if (material.normalMap) clonedMaterial.normalMap = material.normalMap;
      if (material.roughnessMap) clonedMaterial.roughnessMap = material.roughnessMap;
      if (material.metalnessMap) clonedMaterial.metalnessMap = material.metalnessMap;
      if ("roughness" in clonedMaterial) clonedMaterial.roughness = 0.55;
      if ("metalness" in clonedMaterial) clonedMaterial.metalness = 0.18;

      if (clonedMaterial.color && !clonedMaterial.map && tintColor) {
        var r = clonedMaterial.color.r;
        var g = clonedMaterial.color.g;
        var b = clonedMaterial.color.b; // Preserve any material that already has a real base color.
        // Only tint surfaces that are essentially white or purely uncolored.

        var isNearWhite = r >= 0.95 && g >= 0.95 && b >= 0.95;

        if (isNearWhite) {
          clonedMaterial.color.setHex(tintColor);
        }
      }

      if ("emissive" in clonedMaterial) {
        clonedMaterial.emissive.set(0x050816);
        clonedMaterial.emissiveIntensity = 0.05;
      }

      clonedMaterial.needsUpdate = true;
      return clonedMaterial;
    });
    child.material = Array.isArray(child.material) ? clonedMaterials : clonedMaterials[0];
  });
}

function createFallbackModel(tintColor) {
  var group = new THREE.Group();
  var shape = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), new THREE.MeshStandardMaterial({
    color: tintColor || 0xffd27a,
    emissive: 0x111827,
    emissiveIntensity: 0.1,
    roughness: 0.45,
    metalness: 0.2
  }));
  group.add(shape);
  return group;
}

function addBasicLights(scene) {
  var ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
  scene.add(ambientLight);
  var hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x111827, 1.15);
  scene.add(hemiLight);
  var frontLight = new THREE.DirectionalLight(0xffffff, 2.2);
  frontLight.position.set(0, 2.5, 7);
  scene.add(frontLight);
  var leftBlueLight = new THREE.DirectionalLight(0x60a5fa, 1.4);
  leftBlueLight.position.set(-5, 3, 5);
  scene.add(leftBlueLight);
  var rightPurpleLight = new THREE.DirectionalLight(0xa78bfa, 1.3);
  rightPurpleLight.position.set(5, -2, 5);
  scene.add(rightPurpleLight);
} // ===============================
// HERO 3D MODELS
// ===============================


var heroCanvas = document.querySelector("#heroModelsCanvas");
var heroScene;
var heroCamera;
var heroRenderer;
var heroObjects = [];
var hoveredObject = null;
var mouse = new THREE.Vector2();
var raycaster = new THREE.Raycaster();
var heroModelFiles = [{
  name: "Movies",
  path: "/models/clapperboard.glb",
  scale: 1.45,
  positionIndex: 0
}, {
  name: "Music",
  path: "/models/f-hole_music_note_ring_cad_design.glb",
  scale: 1.35,
  positionIndex: 1
}, {
  name: "Anime",
  path: "/models/flamel_dogtag_fullmetal_alchemist.glb",
  scale: 1.15,
  positionIndex: 2
}, {
  name: "Games",
  path: "/models/xbox_inalambric_controller_black.glb",
  scale: 1.35,
  positionIndex: 3
}, {
  name: "Fantasy",
  path: "/models/witcher_wolf_pendant.glb",
  scale: 1.3,
  positionIndex: 4
}];

function initHeroModels() {
  if (!heroCanvas) return;
  heroScene = new THREE.Scene();
  heroCamera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
  heroCamera.position.set(0, 0, 8.5);
  heroRenderer = new THREE.WebGLRenderer({
    canvas: heroCanvas,
    alpha: true,
    antialias: true
  });
  heroRenderer.setSize(window.innerWidth, window.innerHeight);
  heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  heroRenderer.outputColorSpace = THREE.SRGBColorSpace;
  heroRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  heroRenderer.toneMappingExposure = 1.0;
  addBasicLights(heroScene);
  var loader = new _GLTFLoader.GLTFLoader();
  heroModelFiles.forEach(function (item) {
    var wrapper = new THREE.Group();
    var position = getHeroCirclePosition(item.positionIndex);
    wrapper.position.set(position.x, position.y, position.z);
    wrapper.userData = {
      name: item.name,
      positionIndex: item.positionIndex,
      spinSpeed: 0.006 + item.positionIndex * 0.0007,
      hoverSpinSpeed: 0.026,
      targetScale: 1
    };
    loader.load(item.path, function (gltf) {
      var model = gltf.scene;
      prepareModel(model, item.scale, item.tint);
      model.rotation.set(0.2, Math.PI * 0.35, 0);
      wrapper.add(model);
    }, undefined, function () {
      var fallback = createFallbackModel(item.tint);
      wrapper.add(fallback);
    });
    heroScene.add(wrapper);
    heroObjects.push(wrapper);
  });
  heroCanvas.addEventListener("mousemove", handleHeroHover);
  heroCanvas.addEventListener("mouseleave", clearHeroHover);
  animateHeroModels();
}

function getHeroCirclePosition(index) {
  var desktopPositions = [{
    x: -2.35,
    y: 1.35,
    z: 0
  }, {
    x: 2.35,
    y: 1.2,
    z: 0
  }, {
    x: -2.45,
    y: -1.1,
    z: 0
  }, {
    x: 2.45,
    y: -1.1,
    z: 0
  }, {
    x: 0,
    y: -1.85,
    z: 0
  }];
  var tabletPositions = [{
    x: -1.9,
    y: 1.25,
    z: 0
  }, {
    x: 1.9,
    y: 1.15,
    z: 0
  }, {
    x: -2.0,
    y: -1.0,
    z: 0
  }, {
    x: 2.0,
    y: -1.0,
    z: 0
  }, {
    x: 0,
    y: -1.65,
    z: 0
  }];
  var phonePositions = [{
    x: -1.25,
    y: 1.45,
    z: 0
  }, {
    x: 1.25,
    y: 1.35,
    z: 0
  }, {
    x: -1.35,
    y: -0.95,
    z: 0
  }, {
    x: 1.35,
    y: -0.95,
    z: 0
  }, {
    x: 0,
    y: -1.65,
    z: 0
  }];
  if (window.innerWidth < 760) return phonePositions[index];
  if (window.innerWidth < 1100) return tabletPositions[index];
  return desktopPositions[index];
}

function getHeroLinePosition(index) {
  var spacing = window.innerWidth < 760 ? 0.82 : 1.22;
  var startX = -2 * spacing;
  return {
    x: startX + index * spacing,
    y: -2.25,
    z: 0
  };
}

function handleHeroHover(event) {
  if (!heroRenderer || !heroCamera) return;
  var rect = heroRenderer.domElement.getBoundingClientRect();
  mouse.x = (event.clientX - rect.left) / rect.width * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, heroCamera);
  var intersects = raycaster.intersectObjects(heroObjects, true);

  if (intersects.length > 0) {
    var hitObject = getWrapperFromHit(intersects[0].object);

    if (hoveredObject !== hitObject) {
      if (hoveredObject) {
        hoveredObject.userData.targetScale = 1;
      }

      hoveredObject = hitObject;
      hoveredObject.userData.targetScale = 1.16;
    }
  } else {
    clearHeroHover();
  }
}

function getWrapperFromHit(object) {
  var current = object;

  while (current && !heroObjects.includes(current)) {
    current = current.parent;
  }

  return current;
}

function clearHeroHover() {
  if (hoveredObject) {
    hoveredObject.userData.targetScale = 1;
    hoveredObject = null;
  }
}

function animateHeroModels() {
  requestAnimationFrame(animateHeroModels);
  var time = performance.now() * 0.001;
  var scrollProgress = Math.min(window.scrollY / (window.innerHeight * 0.85), 1);
  var fadeAfterHero = window.scrollY > window.innerHeight * 1.45;

  if (heroCanvas) {
    heroCanvas.style.opacity = fadeAfterHero ? "0" : String(THREE.MathUtils.lerp(1, 0.35, scrollProgress));
  }

  heroObjects.forEach(function (object) {
    var isHovered = object === hoveredObject;
    var circlePosition = getHeroCirclePosition(object.userData.positionIndex);
    var linePosition = getHeroLinePosition(object.userData.positionIndex);
    var targetX = THREE.MathUtils.lerp(circlePosition.x, linePosition.x, scrollProgress);
    var targetY = THREE.MathUtils.lerp(circlePosition.y, linePosition.y, scrollProgress);
    var targetZ = THREE.MathUtils.lerp(circlePosition.z, linePosition.z, scrollProgress);
    object.position.x += (targetX - object.position.x) * 0.08;
    object.position.y += (targetY - object.position.y) * 0.08;
    object.position.z += (targetZ - object.position.z) * 0.08;
    var spinSpeed = isHovered ? object.userData.hoverSpinSpeed : object.userData.spinSpeed;
    object.rotation.y += spinSpeed;
    object.rotation.x = Math.sin(time * 0.6) * 0.08;
    var fadeScale = THREE.MathUtils.lerp(1, 0.58, scrollProgress);
    var targetScale = object.userData.targetScale * fadeScale;
    object.scale.x += (targetScale - object.scale.x) * 0.08;
    object.scale.y += (targetScale - object.scale.y) * 0.08;
    object.scale.z += (targetScale - object.scale.z) * 0.08;
  });
  heroRenderer.render(heroScene, heroCamera);
}

function resizeHeroModels() {
  if (!heroRenderer || !heroCamera) return;
  heroCamera.aspect = window.innerWidth / window.innerHeight;
  heroCamera.updateProjectionMatrix();
  heroRenderer.setSize(window.innerWidth, window.innerHeight);
  heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

window.addEventListener("resize", resizeHeroModels);
initHeroModels(); // ===============================
// FLOATING SECTION MODEL
// ===============================

var floatingCanvas = document.querySelector("#floatingSectionModelCanvas");
var floatingScene;
var floatingCamera;
var floatingRenderer;
var floatingModel;
var floatingModelKey = "";
var floatingTargetOpacity = 0;
var floatingCurrentOpacity = 0;
var floatingModels = {
  anime: {
    path: "/models/flamel_dogtag_fullmetal_alchemist.glb",
    scale: 1.35,
    scrollScale: 0.95
  },
  music: {
    path: "/models/f-hole_music_note_ring_cad_design.glb",
    scale: 1.35,
    scrollScale: 0.95
  },
  games: {
    path: "/models/xbox_inalambric_controller_black.glb",
    scale: 1.35,
    scrollScale: 0.95
  },
  movies: {
    path: "/models/clapperboard.glb",
    scale: 1.25,
    scrollScale: 0.85
  }
};

function initFloatingSectionModel() {
  if (!floatingCanvas) return;
  floatingScene = new THREE.Scene();
  floatingCamera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
  floatingCamera.position.set(0, 0, 8);
  floatingRenderer = new THREE.WebGLRenderer({
    canvas: floatingCanvas,
    alpha: true,
    antialias: true
  });
  floatingRenderer.setSize(window.innerWidth, window.innerHeight);
  floatingRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  floatingRenderer.outputColorSpace = THREE.SRGBColorSpace;
  floatingRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  floatingRenderer.toneMappingExposure = 1.05;
  addBasicLights(floatingScene);
  animateFloatingSectionModel();
}

function loadFloatingModel(sectionKey) {
  if (!floatingScene || !floatingModels[sectionKey]) return;
  if (floatingModelKey === sectionKey) return;
  floatingModelKey = sectionKey;

  if (floatingModel) {
    floatingScene.remove(floatingModel);
    floatingModel = null;
  }

  var item = floatingModels[sectionKey];
  var loader = new _GLTFLoader.GLTFLoader();
  loader.load(item.path, function (gltf) {
    var model = gltf.scene;
    var wrapper = new THREE.Group();
    prepareModel(model, item.scale, item.tint);
    model.rotation.set(0.2, Math.PI * 0.35, 0);
    wrapper.userData.scrollScale = item.scrollScale;
    wrapper.add(model);
    floatingModel = wrapper;
    floatingScene.add(floatingModel);
  }, undefined, function () {
    var fallback = createFallbackModel(item.tint);
    fallback.userData.scrollScale = item.scrollScale;
    floatingModel = fallback;
    floatingScene.add(floatingModel);
  });
}

function getActiveSectionModelData() {
  var sections = ["anime", "music", "games", "movies"];
  var viewportCenter = window.innerHeight * 0.5;
  var bestMatch = null;
  var bestDistance = Infinity;
  sections.forEach(function (sectionKey) {
    var section = document.querySelector("#".concat(sectionKey));
    if (!section) return;
    var rect = section.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    var sectionCenter = rect.top + rect.height / 2;
    var distance = Math.abs(sectionCenter - viewportCenter);

    if (distance < bestDistance) {
      bestDistance = distance;
      var rawProgress = (window.innerHeight * 0.75 - rect.top) / (rect.height + window.innerHeight * 0.25);
      var progress = THREE.MathUtils.clamp(rawProgress, 0, 1);
      bestMatch = {
        key: sectionKey,
        progress: progress
      };
    }
  });
  return bestMatch;
}

function animateFloatingSectionModel() {
  requestAnimationFrame(animateFloatingSectionModel);
  if (!floatingRenderer || !floatingScene || !floatingCamera) return;
  var activeData = getActiveSectionModelData();

  if (activeData) {
    loadFloatingModel(activeData.key);
    floatingTargetOpacity = 0.75;
  } else {
    floatingTargetOpacity = 0;
  }

  floatingCurrentOpacity += (floatingTargetOpacity - floatingCurrentOpacity) * 0.08;

  if (floatingModel) {
    var progress = activeData ? activeData.progress : 0;
    var curve = Math.sin(progress * Math.PI);
    var cornerX = window.innerWidth < 760 ? 1.75 : 2.55;
    var centerX = window.innerWidth < 760 ? 0.85 : 1.1;
    var targetX = THREE.MathUtils.lerp(cornerX, centerX, curve);
    var targetY = THREE.MathUtils.lerp(1.25, -0.15, curve);
    var scrollScale = floatingModel.userData.scrollScale || 1;
    var targetScale = THREE.MathUtils.lerp(0.72, 1.25, curve) * scrollScale;
    floatingModel.position.x += (targetX - floatingModel.position.x) * 0.07;
    floatingModel.position.y += (targetY - floatingModel.position.y) * 0.07;
    floatingModel.position.z = 0;
    floatingModel.rotation.y += 0.01;
    floatingModel.rotation.x = Math.sin(performance.now() * 0.001) * 0.08;
    floatingModel.scale.x += (targetScale - floatingModel.scale.x) * 0.06;
    floatingModel.scale.y += (targetScale - floatingModel.scale.y) * 0.06;
    floatingModel.scale.z += (targetScale - floatingModel.scale.z) * 0.06;
    floatingModel.traverse(function (child) {
      if (child.isMesh && child.material) {
        var materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach(function (material) {
          material.transparent = true;
          material.opacity = floatingCurrentOpacity;
        });
      }
    });
  }

  floatingRenderer.render(floatingScene, floatingCamera);
}

function resizeFloatingSectionModel() {
  if (!floatingRenderer || !floatingCamera) return;
  floatingCamera.aspect = window.innerWidth / window.innerHeight;
  floatingCamera.updateProjectionMatrix();
  floatingRenderer.setSize(window.innerWidth, window.innerHeight);
  floatingRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

window.addEventListener("resize", resizeFloatingSectionModel);
initFloatingSectionModel(); // ===============================
// TV MODEL
// ===============================

var tvModelCanvas = document.querySelector("#tvModelCanvas");
var tvModelScene;
var tvModelCamera;
var tvModelRenderer;
var tvModelObject;

function initTvModel() {
  if (!tvModelCanvas) return;
  tvModelScene = new THREE.Scene();
  tvModelCamera = new THREE.PerspectiveCamera(34, 16 / 11, 0.1, 100);
  tvModelCamera.position.set(0, 0, 7);
  tvModelRenderer = new THREE.WebGLRenderer({
    canvas: tvModelCanvas,
    alpha: true,
    antialias: true
  });
  tvModelRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  tvModelRenderer.outputColorSpace = THREE.SRGBColorSpace;
  tvModelRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  tvModelRenderer.toneMappingExposure = 1.05;
  addBasicLights(tvModelScene);
  var loader = new _GLTFLoader.GLTFLoader();
  loader.load("/models/tv_screen.glb", function (gltf) {
    tvModelObject = gltf.scene;
    prepareModel(tvModelObject, 4.2, 0x93c5fd);
    tvModelObject.position.set(0, 0, 0);
    tvModelObject.rotation.set(0, 0, 0);
    tvModelScene.add(tvModelObject);
    resizeTvModel();
  }, undefined, function () {
    tvModelObject = createFallbackModel(0x93c5fd);
    tvModelScene.add(tvModelObject);
    resizeTvModel();
  });
  animateTvModel();
}

function resizeTvModel() {
  if (!tvModelRenderer || !tvModelCamera || !tvModelCanvas) return;
  var rect = tvModelCanvas.getBoundingClientRect();
  tvModelCamera.aspect = rect.width / rect.height;
  tvModelCamera.updateProjectionMatrix();
  tvModelRenderer.setSize(rect.width, rect.height);
}

function animateTvModel() {
  requestAnimationFrame(animateTvModel);

  if (tvModelRenderer && tvModelScene && tvModelCamera) {
    tvModelRenderer.render(tvModelScene, tvModelCamera);
  }
}

window.addEventListener("resize", resizeTvModel);
initTvModel(); // ===============================
// GAME SHOWCASE DATA
// ===============================

var gameData = [{
  label: "Featured Game",
  title: "God of War Ragnarök",
  genre: "Action · Adventure · Mythology",
  description: "A cinematic action-adventure game about Kratos and Atreus travelling through Norse realms while facing gods, monsters, and the coming of Ragnarök.",
  trailer: "https://www.youtube.com/embed/hfJ4Km46A-0?autoplay=1&mute=1&loop=1&playlist=hfJ4Km46A-0&controls=0&modestbranding=1&rel=0",
  cardIcon: "⚔",
  cardText: "Mythology, combat, story, and cinematic action.",
  infoCards: [{
    label: "Type",
    title: "AAA Action",
    text: "A high-budget cinematic game with polished combat, detailed worlds, and large story moments."
  }, {
    label: "Setting",
    title: "Norse Realms",
    text: "The game takes place across mythological lands filled with gods, monsters, and prophecy."
  }, {
    label: "Story",
    title: "Family and Fate",
    text: "Kratos and Atreus face choices about identity, destiny, and the consequences of the past."
  }, {
    label: "Gameplay",
    title: "Melee Combat",
    text: "The player fights with powerful weapons, abilities, puzzles, exploration, and boss battles."
  }]
}, {
  label: "Climbing Game",
  title: "Jusant",
  genre: "Climbing · Puzzle · Exploration",
  description: "A meditative climbing game where the player climbs a massive tower and slowly discovers the history of a lost civilization.",
  trailer: "https://www.youtube.com/embed/6WorCBu7ZsI?autoplay=1&mute=1&loop=1&playlist=6WorCBu7ZsI&controls=0&modestbranding=1&rel=0",
  cardIcon: "△",
  cardText: "A quiet climbing game about reaching the top.",
  infoCards: [{
    label: "Type",
    title: "Indie Exploration",
    text: "A slower experience focused on climbing, atmosphere, discovery, and peaceful movement."
  }, {
    label: "Setting",
    title: "Giant Tower",
    text: "The world is built around a massive tower with old structures and forgotten spaces."
  }, {
    label: "Mood",
    title: "Calm and Lonely",
    text: "The game feels quiet, beautiful, and reflective instead of loud or combat-heavy."
  }, {
    label: "Gameplay",
    title: "Climbing Tools",
    text: "The player uses stamina, rope movement, route planning, and careful climbing mechanics."
  }]
}, {
  label: "Fishing Horror",
  title: "DREDGE",
  genre: "Fishing · Horror · Exploration",
  description: "A fishing adventure with a dark horror twist, where the player explores strange waters, catches fish, upgrades a boat, and discovers secrets.",
  trailer: "https://www.youtube.com/embed/jZe5kR3UWRA?autoplay=1&mute=1&loop=1&playlist=jZe5kR3UWRA&controls=0&modestbranding=1&rel=0",
  cardIcon: "◌",
  cardText: "A fishing adventure with cosmic horror underneath.",
  infoCards: [{
    label: "Type",
    title: "Indie Horror",
    text: "A smaller-scale game that mixes fishing, exploration, upgrades, and unsettling mystery."
  }, {
    label: "Setting",
    title: "Dark Ocean",
    text: "The player explores strange islands, foggy waters, and dangerous routes at night."
  }, {
    label: "Mood",
    title: "Calm but Creepy",
    text: "It starts peaceful, but the deeper you go, the more disturbing the world becomes."
  }, {
    label: "Gameplay",
    title: "Fish and Survive",
    text: "Catch fish, sell them, upgrade your boat, manage risks, and uncover hidden secrets."
  }]
}, {
  label: "Puzzle World",
  title: "COCOON",
  genre: "Puzzle · Sci-Fi · Adventure",
  description: "A puzzle adventure where entire worlds exist inside orbs, and the player moves between them to solve layered environmental puzzles.",
  trailer: "https://www.youtube.com/embed/JDp0Be_UVXE?autoplay=1&mute=1&loop=1&playlist=JDp0Be_UVXE&controls=0&modestbranding=1&rel=0",
  cardIcon: "◎",
  cardText: "A sci-fi puzzle game about worlds inside orbs.",
  infoCards: [{
    label: "Type",
    title: "Puzzle Adventure",
    text: "A clever puzzle game with minimal dialogue, clean visuals, and strong environmental design."
  }, {
    label: "Setting",
    title: "Alien Worlds",
    text: "The game takes place across strange sci-fi spaces where worlds exist inside orbs."
  }, {
    label: "Concept",
    title: "Worlds Inside Worlds",
    text: "The main idea is carrying worlds, entering them, and using them to solve puzzles."
  }, {
    label: "Gameplay",
    title: "Layered Puzzles",
    text: "The player moves between layers, changes connections, and solves puzzles by observing how worlds affect each other."
  }]
}, {
  label: "Cyberpunk Action",
  title: "REPLACED",
  genre: "Cyberpunk · Action · Neon",
  description: "A cinematic cyberpunk action game with a dark futuristic style.",
  trailer: "https://www.youtube.com/embed/Egkzeiy6yp8?autoplay=1&mute=1&loop=1&playlist=Egkzeiy6yp8&controls=0&modestbranding=1&rel=0",
  cardIcon: "▣",
  cardText: "A neon-soaked action experience with high-tech combat and city danger.",
  infoCards: [{
    label: "Type",
    title: "Cyberpunk Action",
    text: "A gritty futuristic game where combat and style meet city-level stakes."
  }, {
    label: "Setting",
    title: "Neo-Noir City",
    text: "Dark neon streets, towering skyscrapers, and a world corrupted by tech."
  }, {
    label: "Mood",
    title: "High-Octane",
    text: "Fast-paced action, tense encounters, and slick cybernetic flow."
  }, {
    label: "Gameplay",
    title: "Tech Combat",
    text: "Blend shooting, hacking, and movement across vertical cityscapes."
  }]
}];
var currentGameIndex = 0;
var gameSection = document.querySelector("#games");
var gameBackgroundTrailer = document.querySelector("#gameBackgroundTrailer");
var gameLabel = document.querySelector("#gameLabel");
var gameTitle = document.querySelector("#gameTitle");
var gameGenre = document.querySelector("#gameGenre");
var gameDescription = document.querySelector("#gameDescription");
var gameInfoCleanGrid = document.querySelector("#gameInfoCleanGrid");
var gameQuickCards = document.querySelector("#gameQuickCards");
var gameSelectCards = document.querySelectorAll(".game-select-card");
var prevGame = document.querySelector("#prevGame");
var nextGame = document.querySelector("#nextGame");

function createGameSelectCards() {
  if (!gameQuickCards) return;
  gameQuickCards.innerHTML = "";
  gameData.forEach(function (game, index) {
    var card = document.createElement("article");
    card.classList.add("game-select-card");
    card.dataset.gameIndex = index;
    card.innerHTML = "\n      <span>".concat(game.cardIcon, "</span>\n      <h3>").concat(game.title, "</h3>\n      <p>").concat(game.cardText, "</p>\n    ");
    gameQuickCards.appendChild(card);
  });
  gameSelectCards = document.querySelectorAll(".game-select-card");
  gameSelectCards.forEach(function (card) {
    card.addEventListener("click", function () {
      var selectedIndex = Number(card.dataset.gameIndex);
      currentGameIndex = selectedIndex;
      renderGame(currentGameIndex);
    });
  });
}

function renderGameInfoCards(game) {
  if (!gameInfoCleanGrid) return;
  gameInfoCleanGrid.innerHTML = "";
  game.infoCards.forEach(function (card) {
    var infoCard = document.createElement("article");
    infoCard.classList.add("game-clean-card");
    infoCard.innerHTML = "\n      <span>".concat(card.label, "</span>\n      <h4>").concat(card.title, "</h4>\n      <p>").concat(card.text, "</p>\n    ");
    gameInfoCleanGrid.appendChild(infoCard);
  });
}

function renderGame(index) {
  var game = gameData[index];
  if (!game) return;

  if (gameSection) {
    gameSection.style.background = "#030712";
  }

  if (gameBackgroundTrailer) {
    gameBackgroundTrailer.src = game.trailer || "";
    gameBackgroundTrailer.style.display = game.trailer ? "block" : "none";
  }

  if (gameLabel) gameLabel.textContent = game.label;
  if (gameTitle) gameTitle.textContent = game.title;
  if (gameGenre) gameGenre.textContent = game.genre;
  if (gameDescription) gameDescription.textContent = game.description;
  renderGameInfoCards(game);
  gameSelectCards.forEach(function (card) {
    card.classList.remove("active-game-select");

    if (Number(card.dataset.gameIndex) === index) {
      card.classList.add("active-game-select");
    }
  });
}

function nextFeaturedGame() {
  currentGameIndex++;

  if (currentGameIndex >= gameData.length) {
    currentGameIndex = 0;
  }

  renderGame(currentGameIndex);
}

function previousFeaturedGame() {
  currentGameIndex--;

  if (currentGameIndex < 0) {
    currentGameIndex = gameData.length - 1;
  }

  renderGame(currentGameIndex);
}

if (nextGame) {
  nextGame.addEventListener("click", nextFeaturedGame);
}

if (prevGame) {
  prevGame.addEventListener("click", previousFeaturedGame);
}

createGameSelectCards();
renderGame(currentGameIndex); // ===============================
// TV CHANNEL DATA
// ===============================

var tvShows = [{
  label: "Featured Series",
  title: "Stranger Things",
  genre: "Sci-Fi · Mystery · Drama",
  channel: "01",
  trailer: "https://www.youtube.com/embed/b9EkMc79ZSU?autoplay=1&mute=1&loop=1&playlist=b9EkMc79ZSU&controls=0&modestbranding=1&rel=0",
  description: "A mystery series about strange events, hidden experiments, and a group of friends facing something from another world.",
  about: "The show follows a group of friends in Hawkins as they discover secret experiments, supernatural danger, and a dark world connected to their town.",
  mood: "It fits this section because it has a strong visual identity, mystery, nostalgia, horror, and a trailer style that works well with a TV channel concept.",
  chips: ["Sci-Fi", "Supernatural", "80s Mood", "Mystery"]
}, {
  label: "Drama Channel",
  title: "The Last of Us",
  genre: "Drama · Survival · Thriller",
  channel: "02",
  trailer: "https://www.youtube.com/embed/uLtkt8BonwM?autoplay=1&mute=1&loop=1&playlist=uLtkt8BonwM&controls=0&modestbranding=1&rel=0",
  description: "A survival story about connection, loss, and travelling through a dangerous world after a global outbreak.",
  about: "The story follows Joel and Ellie as they travel through a ruined world, facing infected enemies, dangerous people, and emotional choices.",
  mood: "It works well because the show feels cinematic, emotional, tense, and character-driven, making it perfect for a dramatic TV showcase.",
  chips: ["Survival", "Emotional", "Post-Apocalyptic", "Character Driven"]
}, {
  label: "Crime Channel",
  title: "Breaking Bad",
  genre: "Crime · Drama · Thriller",
  channel: "03",
  trailer: "https://www.youtube.com/embed/HhesaQXLuRY?autoplay=1&mute=1&loop=1&playlist=HhesaQXLuRY&controls=0&modestbranding=1&rel=0",
  description: "A crime drama about choices, consequences, transformation, and how ambition can change a person's life.",
  about: "The series follows Walter White as his life changes from teacher to criminal figure, showing how pressure, ego, and power affect him.",
  mood: "It fits because the tone is serious, tense, and dramatic, giving the TV world a darker prestige-show feeling.",
  chips: ["Crime", "Drama", "Tension", "Transformation"]
}];
var currentTvIndex = 0;
var tvIsOn = false;
var tvTrailerFrame = document.querySelector("#tvTrailerFrame");
var tvStaticOverlay = document.querySelector("#tvStaticOverlay");
var tvOffScreen = document.querySelector("#tvOffScreen");
var tvPowerButton = document.querySelector("#tvPowerButton");
var tvLabel = document.querySelector("#tvLabel");
var tvTitle = document.querySelector("#tvTitle");
var tvGenre = document.querySelector("#tvGenre");
var tvDescription = document.querySelector("#tvDescription");
var tvAbout = document.querySelector("#tvAbout");
var tvMood = document.querySelector("#tvMood");
var tvChipRow = document.querySelector("#tvChipRow");
var tvChannelNumber = document.querySelector("#tvChannelNumber");
var prevTvShow = document.querySelector("#prevTvShow");
var nextTvShow = document.querySelector("#nextTvShow");

function showTvStatic() {
  if (!tvStaticOverlay) return;
  tvStaticOverlay.classList.add("show-static");
  setTimeout(function () {
    tvStaticOverlay.classList.remove("show-static");
  }, 620);
}

function turnTvOn() {
  tvIsOn = true;

  if (tvPowerButton) {
    tvPowerButton.classList.add("tv-is-on");
  }

  if (tvOffScreen) {
    tvOffScreen.classList.add("tv-on");
  }

  showTvStatic();
  setTimeout(function () {
    renderTvShow(currentTvIndex);
  }, 260);
}

function turnTvOff() {
  tvIsOn = false;

  if (tvPowerButton) {
    tvPowerButton.classList.remove("tv-is-on");
  }

  if (tvOffScreen) {
    tvOffScreen.classList.remove("tv-on");
  }

  if (tvTrailerFrame) {
    tvTrailerFrame.src = "";
  }

  if (tvDescription) {
    tvDescription.textContent = "The TV is currently off. Press the power button on the remote to start the channel.";
  }

  if (tvAbout) {
    tvAbout.textContent = "Turn on the TV to load the show description.";
  }

  if (tvMood) {
    tvMood.textContent = "This section is designed like a real channel-switching experience.";
  }

  if (tvChipRow) {
    tvChipRow.innerHTML = "";
  }
}

function toggleTvPower() {
  if (tvIsOn) {
    turnTvOff();
  } else {
    turnTvOn();
  }
}

function renderTvShow(index) {
  var show = tvShows[index];
  if (!show || !tvIsOn) return;
  showTvStatic();
  setTimeout(function () {
    if (tvTrailerFrame) tvTrailerFrame.src = show.trailer;
    if (tvLabel) tvLabel.textContent = show.label;
    if (tvTitle) tvTitle.textContent = show.title;
    if (tvGenre) tvGenre.textContent = show.genre;
    if (tvDescription) tvDescription.textContent = show.description;
    if (tvAbout) tvAbout.textContent = show.about;
    if (tvMood) tvMood.textContent = show.mood;
    if (tvChannelNumber) tvChannelNumber.textContent = show.channel;

    if (tvChipRow) {
      tvChipRow.innerHTML = "";
      show.chips.forEach(function (chip) {
        var chipElement = document.createElement("span");
        chipElement.textContent = chip;
        tvChipRow.appendChild(chipElement);
      });
    }
  }, 220);
}

function nextChannel() {
  currentTvIndex++;

  if (currentTvIndex >= tvShows.length) {
    currentTvIndex = 0;
  }

  if (tvIsOn) {
    renderTvShow(currentTvIndex);
  } else if (tvChannelNumber) {
    tvChannelNumber.textContent = tvShows[currentTvIndex].channel;
  }
}

function previousChannel() {
  currentTvIndex--;

  if (currentTvIndex < 0) {
    currentTvIndex = tvShows.length - 1;
  }

  if (tvIsOn) {
    renderTvShow(currentTvIndex);
  } else if (tvChannelNumber) {
    tvChannelNumber.textContent = tvShows[currentTvIndex].channel;
  }
}

if (tvPowerButton) {
  tvPowerButton.addEventListener("click", toggleTvPower);
}

if (nextTvShow) {
  nextTvShow.addEventListener("click", nextChannel);
}

if (prevTvShow) {
  prevTvShow.addEventListener("click", previousChannel);
} // ===============================
// SCROLL REVEAL
// ===============================


var revealItems = document.querySelectorAll(".reveal");
var revealObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
    }
  });
}, {
  threshold: 0.2
});
revealItems.forEach(function (item) {
  revealObserver.observe(item);
}); // ===============================
// MODAL CONTENT
// ===============================

var modal = document.querySelector("#infoModal");
var closeModal = document.querySelector("#closeModal");
var modalEyebrow = document.querySelector("#modalEyebrow");
var modalTitle = document.querySelector("#modalTitle");
var modalText = document.querySelector("#modalText");
var modalData = {
  intro: {
    eyebrow: "Concept",
    title: "Realm of Entertainment",
    text: "Realm of Entertainment is an interactive entertainment website where anime, music, games, TV shows, and movies become separate worlds inside one digital realm. The design uses 3D objects, motion, and cinematic sections to make discovery feel more exciting than a normal website."
  },
  anime: {
    eyebrow: "Anime World",
    title: "Explore Anime",
    text: "Anime World focuses on genres like action, romance, fantasy, sports, and slice of life. Each genre can open cards with recommendations, trailers, descriptions, and visual previews."
  },
  music: {
    eyebrow: "Music World",
    title: "Sound Made Visual",
    text: "Music World is redesigned as a premium interactive audio space. It uses a cinematic player, glowing album disc, mood cards, and genre tiles to make music discovery feel more visual and modern."
  },
  games: {
    eyebrow: "Game World",
    title: "Dynamic Game Showcase",
    text: "The Game World section shows a trailer on the left and clean information cards on the right. Each selected game changes the trailer, mood, genre, and gameplay information."
  },
  tv: {
    eyebrow: "TV Show World",
    title: "Channel Switching Experience",
    text: "TV Show World works like changing channels. The TV starts off, and the user turns it on with a remote before switching between show trailers."
  },
  movies: {
    eyebrow: "Movie World",
    title: "Cinematic Movie Discovery",
    text: "Movie World now uses a cleaner featured-film card instead of the projector layout. It focuses on trailers, genres, and cinematic movie discovery."
  }
};
document.querySelectorAll("[data-modal]").forEach(function (button) {
  button.addEventListener("click", function () {
    var modalKey = button.dataset.modal;
    var data = modalData[modalKey];
    if (!data) return;
    modalEyebrow.textContent = data.eyebrow;
    modalTitle.textContent = data.title;
    modalText.textContent = data.text;
    modal.classList.add("show");
    document.body.classList.add("modal-open");
  });
});

function hideModal() {
  modal.classList.remove("show");
  document.body.classList.remove("modal-open");
}

if (closeModal) {
  closeModal.addEventListener("click", hideModal);
}

if (modal) {
  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      hideModal();
    }
  });
}

window.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    hideModal();
  }
});
//# sourceMappingURL=script.dev.js.map
