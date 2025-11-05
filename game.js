// Game State Management
// THREE is loaded globally from CDN
let scene, camera, renderer;
let player;
let currentScene = 'intro'; // 'intro', 'map', 'dinosaur', 'stone', 'medieval', 'modern', 'ending'
let gameData = {
    score: 0,
    knowledgePoints: 0,
    artifacts: 0,
    crystals: 0,
    items: {
        stones: false,
        sticks: false,
        fire: false,
        sword: false,
        shield: false,
        armor: false,
        helmet: false,
        boots: false,
        engine: false,
        battery: false,
        ai: false,
        wings: false,
        chip: false
    }
};

// Player controls
const keys = {
    w: false, a: false, s: false, d: false,
    ArrowUp: false, ArrowLeft: false, ArrowDown: false, ArrowRight: false
};

const playerSpeed = 0.1;
let playerPosition = { x: 0, y: 0, z: 0 };
let raycaster, mouse;

// Interactive objects
let interactables = [];
let dinosaurs = [];
let crystals = [];
let collectedCrystals = 0;

// 3D Model Loader
let gltfLoader;
let dinosaurModels = {}; // Store loaded dinosaur models (initialize as empty object)

// Initialize Three.js
function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    
    const canvas = document.getElementById('game-canvas');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    
    setupLighting();
    setupEventListeners();
    window.addEventListener('resize', onWindowResize);
    
    // Initialize GLTF Loader for 3D models - MULTIPLE ATTEMPTS TO ENSURE IT WORKS!
    function initGLTF() {
        // Try window.GLTFLoader first
        if (typeof window.GLTFLoader !== 'undefined') {
            try {
                gltfLoader = new window.GLTFLoader();
                console.log('🎉🎉🎉 GLTFLoader INITIALIZED FROM window.GLTFLoader!');
                console.log('✅ GLTFLoader is READY to load your 3D models!');
                loadDinosaurModels();
                return true;
            } catch (e) {
                console.error('❌ Error creating GLTFLoader from window:', e);
            }
        }
        
        // Try global GLTFLoader
        if (typeof GLTFLoader !== 'undefined') {
            try {
                gltfLoader = new GLTFLoader();
                console.log('🎉🎉🎉 GLTFLoader INITIALIZED FROM GLOBAL!');
                console.log('✅ GLTFLoader is READY to load your 3D models!');
                loadDinosaurModels();
                return true;
            } catch (e) {
                console.error('❌ Error creating GLTFLoader from global:', e);
            }
        }
        
        // Try THREE.GLTFLoader
        if (typeof THREE !== 'undefined' && typeof THREE.GLTFLoader !== 'undefined') {
            try {
                gltfLoader = new THREE.GLTFLoader();
                console.log('🎉🎉🎉 GLTFLoader INITIALIZED FROM THREE.GLTFLoader!');
                console.log('✅ GLTFLoader is READY to load your 3D models!');
                loadDinosaurModels();
                return true;
            } catch (e) {
                console.error('❌ Error creating GLTFLoader from THREE:', e);
            }
        }
        
        return false;
    }
    
    // Listen for GLTFLoader ready event from HTML script
    window.addEventListener('gltf-ready', function() {
        console.log('📦📦📦 GLTFLoader script loaded, initializing...');
        if (initGLTF()) {
            console.log('✅ GLTFLoader initialized from event!');
        }
    });
    
    // Try multiple times to ensure GLTFLoader loads
    console.log('🔍 Checking for GLTFLoader availability...');
    let attempts = 0;
    const maxAttempts = 10;
    
    function tryInitGLTF() {
        attempts++;
        if (initGLTF()) {
            console.log(`✅ GLTFLoader initialized successfully on attempt ${attempts}!`);
            return;
        }
        
        if (attempts < maxAttempts) {
            setTimeout(tryInitGLTF, 200);
        } else {
            console.error('');
            console.error('═══════════════════════════════════════════════════════');
            console.error('🚨🚨🚨 GLTFLoader NOT FOUND! 🚨🚨🚨');
            console.error('═══════════════════════════════════════════════════════');
            console.error('To see your 3D dinosaur models:');
            console.error('1. Make sure Python server is running (python -m http.server 8000)');
            console.error('2. Visit: http://localhost:8000 (NOT file://)');
            console.error('3. Refresh the page');
            console.error('4. Check browser console for GLTFLoader errors');
            console.error('═══════════════════════════════════════════════════════');
        }
    }
    
    // Start trying immediately
    tryInitGLTF();
    
    // Start with intro scene
    loadIntroScene();
    
    animate();
}

function loadDinosaurModels() {
    // Check if GLTF loader is available
    if (!gltfLoader) {
        console.log('⚠️ GLTFLoader not available. Using simple geometry for dinosaurs.');
        console.log('⚠️ Make sure you are using http://localhost:8000 (NOT file://)');
        return;
    }
    
    console.log('🦖🦖🦖 STARTING TO LOAD YOUR 3D DINOSAUR MODELS! 🦖🦖🦖');
    
    // Define dinosaur model files - you can add your own models here
    // Save your .glb or .gltf files in a 'models' folder
    const modelFiles = {
        'trex': 'models/trex.glb',
        'triceratops': 'models/triceratops.glb',
        'pterodactyl': 'models/pterodactyl.glb',
        'brachiosaurus': 'models/brachiosaurus.glb',
        'velociraptor': 'models/velociraptor.glb'
    };
    
    let loadedCount = 0;
    const totalModels = Object.keys(modelFiles).length;
    
    // Try to load models
    Object.keys(modelFiles).forEach(dinoType => {
        const modelPath = modelFiles[dinoType];
        console.log(`📦 Loading ${dinoType} from ${modelPath}...`);
        
        gltfLoader.load(
            modelPath,
            (gltf) => {
                loadedCount++;
                console.log(`✅✅✅ SUCCESS! Loaded ${dinoType} 3D model! (${loadedCount}/${totalModels})`);
                dinosaurModels[dinoType] = gltf.scene;
                
                // Enable shadows on all meshes
                gltf.scene.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });
                
                console.log(`🎨 ${dinoType} model is ready to use!`);
                
                // If we're already in dinosaur level, recreate dinosaurs with loaded models
                if (currentScene === 'dinosaur') {
                    console.log(`🔄 Replacing simple geometry with 3D model for ${dinoType}...`);
                    // Find and replace this specific dinosaur
                    dinosaurs.forEach((dino, index) => {
                        if (dino.userData.dinosaurInfo && dino.userData.dinosaurInfo.modelType === dinoType) {
                            const pos = dino.position.clone();
                            const info = dino.userData.dinosaurInfo;
                            const speed = dino.userData.roamSpeed;
                            const target = dino.userData.roamTarget;
                            
                            // Remove old
                            scene.remove(dino);
                            dinosaurs.splice(index, 1);
                            interactables = interactables.filter(obj => obj !== dino);
                            
                            // Create new with model
                            const newDino = createDinosaur(info.color, info.size, dinoType);
                            newDino.position.copy(pos);
                            newDino.userData.dinosaurInfo = info;
                            newDino.userData.roamSpeed = speed;
                            newDino.userData.roamTarget = target;
                            scene.add(newDino);
                            dinosaurs.push(newDino);
                            interactables.push(newDino);
                            animateDinosaurRoam(newDino);
                            
                            console.log(`✨ ${dinoType} now using 3D model!`);
                        }
                    });
                }
            },
            (progress) => {
                // Loading progress
                if (progress.lengthComputable && progress.total > 0) {
                    const percent = Math.round((progress.loaded / progress.total * 100));
                    if (percent % 25 === 0) { // Log every 25%
                        console.log(`⏳ Loading ${dinoType}: ${percent}%`);
                    }
                } else {
                    console.log(`⏳ Loading ${dinoType}...`);
                }
            },
            (error) => {
                // Model not found or failed to load
                console.error(`❌❌❌ FAILED to load ${dinoType} from ${modelPath}`);
                console.error('Error details:', error);
                console.log(`ℹ️ Using simple geometry for ${dinoType}`);
            }
        );
    });
    
    console.log(`📊 Started loading ${totalModels} dinosaur models from models/ folder...`);
}

function setupLighting() {
    // Much brighter ambient light for better visibility
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);
    
    // Stronger directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.left = -50;
    directionalLight.shadow.camera.right = 50;
    directionalLight.shadow.camera.top = 50;
    directionalLight.shadow.camera.bottom = -50;
    scene.add(directionalLight);
    
    // Additional point light for extra visibility
    const pointLight = new THREE.PointLight(0xffffff, 1, 100);
    pointLight.position.set(0, 10, 0);
    scene.add(pointLight);
}

// INTRO SCENE - Museum Entrance
function loadIntroScene() {
    currentScene = 'intro';
    clearScene();
    
    // Create museum building
    createMuseum();
    
    // Create player avatar
    createPlayer();
    player.position.set(0, 0, -10);
    
    // Setup third-person camera
    camera.position.set(0, 3, 8);
    camera.lookAt(0, 0, 0);
    
    // Add rain effect
    createRain();
    
    // Show intro UI
    document.getElementById('intro-screen').classList.remove('hidden');
}

function createMuseum() {
    // Museum base
    const baseGeometry = new THREE.BoxGeometry(15, 2, 15);
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x888888 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 1;
    base.receiveShadow = true;
    scene.add(base);
    
    // Museum walls
    const wallMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x444444,
        emissive: 0x222222
    });
    
    // Front walls with entrance
    const leftWall = new THREE.Mesh(
        new THREE.BoxGeometry(1, 8, 15),
        wallMaterial
    );
    leftWall.position.set(-7, 5, 0);
    scene.add(leftWall);
    
    const rightWall = new THREE.Mesh(
        new THREE.BoxGeometry(1, 8, 15),
        wallMaterial
    );
    rightWall.position.set(7, 5, 0);
    scene.add(rightWall);
    
    // Museum dome (glass effect)
    const domeGeometry = new THREE.SphereGeometry(12, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMaterial = new THREE.MeshStandardMaterial({
        color: 0x88aaff,
        transparent: true,
        opacity: 0.3,
        emissive: 0x001122
    });
    const dome = new THREE.Mesh(domeGeometry, domeMaterial);
    dome.position.y = 8;
    dome.rotation.x = Math.PI;
    scene.add(dome);
    
    // Museum title sign
    const signGeometry = new THREE.PlaneGeometry(8, 2);
    const signMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFD700,
        emissive: 0xFFD700,
        emissiveIntensity: 0.5
    });
    const sign = new THREE.Mesh(signGeometry, signMaterial);
    sign.position.set(0, 7, -7.5);
    scene.add(sign);
    
    // Entrance doors (will animate open)
    const doorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x654321,
        emissive: 0x332211
    });
    
    const leftDoor = new THREE.Mesh(
        new THREE.BoxGeometry(3, 6, 0.2),
        doorMaterial
    );
    leftDoor.position.set(-1.5, 4, 0.1);
    scene.add(leftDoor);
    
    const rightDoor = new THREE.Mesh(
        new THREE.BoxGeometry(3, 6, 0.2),
        doorMaterial
    );
    rightDoor.position.set(1.5, 4, 0.1);
    scene.add(rightDoor);
    
    // Ground
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
}

function createRain() {
    const rainGeometry = new THREE.BufferGeometry();
    const rainCount = 1000;
    const positions = new Float32Array(rainCount * 3);
    
    for (let i = 0; i < rainCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 50;
        positions[i + 1] = Math.random() * 30 + 10;
        positions[i + 2] = (Math.random() - 0.5) * 50;
    }
    
    rainGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const rainMaterial = new THREE.PointsMaterial({
        color: 0xaaaaaa,
        size: 0.1,
        transparent: true,
        opacity: 0.6
    });
    
    const rain = new THREE.Points(rainGeometry, rainMaterial);
    scene.add(rain);
    
    // Animate rain
    function animateRain() {
        if (currentScene === 'intro') {
            const positions = rain.geometry.attributes.position.array;
            for (let i = 1; i < positions.length; i += 3) {
                positions[i] -= 0.5;
                if (positions[i] < 0) {
                    positions[i] = 30;
                }
            }
            rain.geometry.attributes.position.needsUpdate = true;
            requestAnimationFrame(animateRain);
        }
    }
    animateRain();
}

// MAP SCENE
function loadMapScene() {
    currentScene = 'map';
    clearScene();
    
    // Create museum interior
    createMuseumInterior();
    
    // Create holographic map in center
    createHolographicMap();
    
    // Position player
    player.position.set(0, 0, 5);
    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);
    
    // Show map UI
    document.getElementById('map-screen').classList.remove('hidden');
}

function createMuseumInterior() {
    // Museum floor
    const floorGeometry = new THREE.PlaneGeometry(30, 30);
    const floorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x2a2a2a,
        metalness: 0.3,
        roughness: 0.7
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    
    // Museum walls
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        emissive: 0x000011
    });
    
    // Floating artifacts around
    for (let i = 0; i < 20; i++) {
        const artifactGeometry = new THREE.BoxGeometry(
            0.5 + Math.random() * 0.5,
            0.5 + Math.random() * 0.5,
            0.5 + Math.random() * 0.5
        );
        const artifactMaterial = new THREE.MeshStandardMaterial({
            color: new THREE.Color().setHSL(Math.random(), 0.7, 0.5),
            emissive: new THREE.Color().setHSL(Math.random(), 0.7, 0.2)
        });
        const artifact = new THREE.Mesh(artifactGeometry, artifactMaterial);
        
        const angle = (i / 20) * Math.PI * 2;
        const radius = 8 + Math.random() * 4;
        artifact.position.set(
            Math.cos(angle) * radius,
            2 + Math.sin(i) * 2,
            Math.sin(angle) * radius
        );
        
        artifact.userData.floatSpeed = 0.01 + Math.random() * 0.02;
        scene.add(artifact);
        
        // Animate floating
        function float() {
            if (currentScene === 'map') {
                artifact.position.y += Math.sin(Date.now() * artifact.userData.floatSpeed) * 0.01;
                requestAnimationFrame(float);
            }
        }
        float();
    }
}

function createHolographicMap() {
    // Central holographic platform
    const platformGeometry = new THREE.CylinderGeometry(5, 5, 0.2, 32);
    const platformMaterial = new THREE.MeshStandardMaterial({
        color: 0x0011ff,
        emissive: 0x0011ff,
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.3
    });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = 0.5;
    scene.add(platform);
    
    // Holographic paths
    const pathColors = [0xff4400, 0xff8800, 0xffaa00, 0x00aaff];
    const pathPositions = [
        { x: -3, z: 0 },
        { x: 0, z: -3 },
        { x: 3, z: 0 },
        { x: 0, z: 3 }
    ];
    
    pathPositions.forEach((pos, index) => {
        const pathGeometry = new THREE.ConeGeometry(1, 3, 8);
        const pathMaterial = new THREE.MeshStandardMaterial({
            color: pathColors[index],
            emissive: pathColors[index],
            emissiveIntensity: 0.8,
            transparent: true,
            opacity: 0.6
        });
        const pathMarker = new THREE.Mesh(pathGeometry, pathMaterial);
        pathMarker.position.set(pos.x, 2, pos.z);
        pathMarker.rotation.x = Math.PI;
        scene.add(pathMarker);
        
        // Animate pulse
        function pulse() {
            if (currentScene === 'map') {
                pathMarker.scale.y = 1 + Math.sin(Date.now() * 0.003 + index) * 0.2;
                pathMarker.rotation.y += 0.01;
                requestAnimationFrame(pulse);
            }
        }
        pulse();
    });
}

// LEVEL 1 - Dinosaur Age
function loadDinosaurLevel() {
    currentScene = 'dinosaur';
    clearScene();
    collectedCrystals = 0;
    
    // Create prehistoric jungle
    createPrehistoricJungle();
    
    // Create player
    createPlayer();
    player.position.set(0, 0, 0);
    
    // Create dinosaurs
    createDinosaurs();
    
    // Create knowledge crystals
    createKnowledgeCrystals();
    
    // Setup camera - positioned to see dinosaurs better
    camera.position.set(0, 7, 12);
    camera.lookAt(0, 0, 0);
    
    // Show HUD and GTA UI
    document.getElementById('game-hud').classList.remove('hidden');
    document.getElementById('gta-ui').classList.remove('hidden');
    document.getElementById('instructions').classList.remove('hidden');
    updateHUD();
    setupMinimap();
}

function createPrehistoricJungle() {
    // Ground - much larger and more colorful
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x4a7c3a,
        emissive: 0x2a4a1a,
        emissiveIntensity: 0.2
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    
    // Sky with fog
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.Fog(0x87CEEB, 30, 100);
    
    // Giant ferns - more spread out
    for (let i = 0; i < 50; i++) {
        const fern = createFern();
        fern.position.set(
            (Math.random() - 0.5) * 180,
            0,
            (Math.random() - 0.5) * 180
        );
        scene.add(fern);
    }
    
    // Trees - more spread out
    for (let i = 0; i < 40; i++) {
        const tree = createTree();
        tree.position.set(
            (Math.random() - 0.5) * 190,
            0,
            (Math.random() - 0.5) * 190
        );
        scene.add(tree);
    }
}

function createFern() {
    const fern = new THREE.Group();
    const stemGeometry = new THREE.CylinderGeometry(0.1, 0.1, 2, 8);
    const stemMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x3d6016,
        emissive: 0x1d3016,
        emissiveIntensity: 0.1
    });
    const stem = new THREE.Mesh(stemGeometry, stemMaterial);
    fern.add(stem);
    
    const frondGeometry = new THREE.ConeGeometry(1, 3, 6);
    const frondMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x5a9c3a,
        emissive: 0x2a5c1a,
        emissiveIntensity: 0.2
    });
    for (let i = 0; i < 6; i++) {
        const frond = new THREE.Mesh(frondGeometry, frondMaterial);
        frond.position.y = 1.5;
        frond.rotation.y = (i / 6) * Math.PI * 2;
        frond.rotation.x = -0.3;
        fern.add(frond);
    }
    
    return fern;
}

function createTree() {
    const tree = new THREE.Group();
    
    // Trunk - more colorful
    const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.8, 5, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x6a5a4a,
        emissive: 0x3a2a1a,
        emissiveIntensity: 0.1
    });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 2.5;
    trunk.castShadow = true;
    tree.add(trunk);
    
    // Leaves - brighter green
    const leavesGeometry = new THREE.SphereGeometry(3, 8, 8);
    const leavesMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x4a7c3a,
        emissive: 0x2a5a1a,
        emissiveIntensity: 0.3
    });
    const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
    leaves.position.y = 5;
    tree.add(leaves);
    
    return tree;
}

function createDinosaurs() {
    const dinosaurData = [
        { name: 'Tyrannosaurus Rex', period: 'Cretaceous', diet: 'Carnivore', fact: 'Lived 68-66 million years ago', color: 0x8B4513, size: 2, modelType: 'trex' },
        { name: 'Triceratops', period: 'Late Cretaceous', diet: 'Herbivore', fact: 'Had three horns on its face', color: 0x556B2F, size: 1.5, modelType: 'triceratops' },
        { name: 'Pterodactyl', period: 'Late Jurassic', diet: 'Carnivore', fact: 'Flying reptile with wingspan up to 3 meters', color: 0x708090, size: 1, modelType: 'pterodactyl' },
        { name: 'Brachiosaurus', period: 'Late Jurassic', diet: 'Herbivore', fact: 'One of the tallest dinosaurs, up to 13m tall', color: 0x8B7355, size: 2.5, modelType: 'brachiosaurus' },
        { name: 'Velociraptor', period: 'Late Cretaceous', diet: 'Carnivore', fact: 'Fast hunter with sharp claws', color: 0x654321, size: 0.8, modelType: 'velociraptor' }
    ];
    
    // Place dinosaurs at a distance (as requested - they should be far)
    const positions = [
        { x: -25, z: -20 },   // Far
        { x: 25, z: -25 },    // Far
        { x: -30, z: 30 },    // Far
        { x: 30, z: 20 },     // Far
        { x: -20, z: 35 }     // Far
    ];
    
    console.log('🦖 Creating ' + dinosaurData.length + ' dinosaurs...');
    
    dinosaurData.forEach((data, index) => {
        // Use 3D model if available, otherwise use simple geometry
        const dino = createDinosaur(data.color, data.size, data.modelType);
        dino.position.set(positions[index].x, 0, positions[index].z);
        dino.userData.dinosaurInfo = data;
        dino.userData.roamSpeed = 0.02 + Math.random() * 0.03;
        dino.userData.roamAngle = Math.random() * Math.PI * 2;
        // Keep roaming closer to spawn position
        dino.userData.roamTarget = new THREE.Vector3(
            positions[index].x + (Math.random() - 0.5) * 15,
            0,
            positions[index].z + (Math.random() - 0.5) * 15
        );
        
        scene.add(dino);
        dinosaurs.push(dino);
        interactables.push(dino);
        
        console.log(`✅ Created ${data.name} at position (${positions[index].x}, 0, ${positions[index].z})`);
        
        // Start roaming animation
        animateDinosaurRoam(dino);
    });
    
    console.log('✅ All dinosaurs created! Total: ' + dinosaurs.length);
}

function createDinosaur(color, size, dinoType = null) {
    const dino = new THREE.Group();
    let modelLoaded = false;
    
    // Try to use 3D model if available - PRIORITY!
    if (dinoType && dinosaurModels && dinosaurModels[dinoType]) {
        console.log(`🎨🎨🎨 USING YOUR 3D MODEL FOR ${dinoType.toUpperCase()}! 🎨🎨🎨`);
        try {
            const modelClone = dinosaurModels[dinoType].clone();
            
            // Scale model to appropriate size
            const box = new THREE.Box3().setFromObject(modelClone);
            const modelSize = box.getSize(new THREE.Vector3());
            const maxSize = Math.max(modelSize.x, modelSize.y, modelSize.z);
            const scaleFactor = size * 2 / maxSize;
            modelClone.scale.multiplyScalar(scaleFactor);
            
            // Center the model
            box.setFromObject(modelClone);
            const center = box.getCenter(new THREE.Vector3());
            modelClone.position.sub(center);
            
            dino.add(modelClone);
            modelLoaded = true;
            console.log(`✅✅✅ ${dinoType} 3D MODEL IS NOW VISIBLE! ✅✅✅`);
        } catch (e) {
            console.error(`Error using 3D model for ${dinoType}:`, e);
            modelLoaded = false;
        }
    } else {
        console.log(`📦 No 3D model loaded yet for ${dinoType}, using simple geometry`);
    }
    
    // Fallback to simple geometry if model not loaded - MAKE THEM BIG AND BRIGHT!
    if (!modelLoaded) {
        console.log(`📦 Using simple geometry for ${dinoType || 'dinosaur'} (model not loaded yet)`);
        
        // Body - MUCH BIGGER and brighter
        const bodyGeometry = new THREE.BoxGeometry(4 * size, 3 * size, 5 * size);
        const bodyMaterial = new THREE.MeshStandardMaterial({ 
            color: color,
            emissive: color,
            emissiveIntensity: 0.9  // Very bright!
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = size * 2.5;
        body.castShadow = true;
        dino.add(body);
        
        // Head - BIGGER
        const headGeometry = new THREE.BoxGeometry(2 * size, 1.5 * size, 2.5 * size);
        const headMaterial = new THREE.MeshStandardMaterial({ 
            color: color,
            emissive: color,
            emissiveIntensity: 0.8
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.set(0, size * 2.5, size * 3);
        head.castShadow = true;
        dino.add(head);
        
        // Tail - BIGGER
        const tailGeometry = new THREE.BoxGeometry(1 * size, 1 * size, 4 * size);
        const tailMaterial = new THREE.MeshStandardMaterial({ 
            color: color,
            emissive: color,
            emissiveIntensity: 0.7
        });
        const tail = new THREE.Mesh(tailGeometry, tailMaterial);
        tail.position.set(0, size * 2.5, -size * 4);
        dino.add(tail);
        
        // Add BIG legs for better visibility
        const legGeometry = new THREE.CylinderGeometry(0.5 * size, 0.5 * size, 2 * size, 8);
        const legMaterial = new THREE.MeshStandardMaterial({ 
            color: color * 0.8,
            emissive: color * 0.8,
            emissiveIntensity: 0.6
        });
        
        // Front legs
        const frontLeftLeg = new THREE.Mesh(legGeometry, legMaterial);
        frontLeftLeg.position.set(-1.5 * size, size, 2 * size);
        frontLeftLeg.castShadow = true;
        dino.add(frontLeftLeg);
        
        const frontRightLeg = new THREE.Mesh(legGeometry, legMaterial);
        frontRightLeg.position.set(1.5 * size, size, 2 * size);
        frontRightLeg.castShadow = true;
        dino.add(frontRightLeg);
        
        // Back legs
        const backLeftLeg = new THREE.Mesh(legGeometry, legMaterial);
        backLeftLeg.position.set(-1.5 * size, size, -2 * size);
        backLeftLeg.castShadow = true;
        dino.add(backLeftLeg);
        
        const backRightLeg = new THREE.Mesh(legGeometry, legMaterial);
        backRightLeg.position.set(1.5 * size, size, -2 * size);
        backRightLeg.castShadow = true;
        dino.add(backRightLeg);
    }
    
    // Visible glow effect for interactivity - make it MORE visible!
    const glowGeometry = new THREE.BoxGeometry(4 * size, 3 * size, 5 * size);
    const glowMaterial = new THREE.MeshStandardMaterial({
        color: 0x00ff00,
        emissive: 0x00ff00,
        emissiveIntensity: 0.8,  // Brighter!
        transparent: true,
        opacity: 0.4,  // More visible!
        side: THREE.DoubleSide
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.y = size * 2;
    dino.userData.glow = glow;
    dino.add(glow);
    glow.visible = true; // Make it visible so players know they can click
    
    // Animate glow pulse - more visible pulse
    function pulseGlow() {
        if (glow.parent && currentScene === 'dinosaur') {
            const intensity = 0.5 + Math.sin(Date.now() * 0.005) * 0.3;
            glow.material.emissiveIntensity = intensity;
            glow.material.opacity = 0.3 + Math.sin(Date.now() * 0.005) * 0.2;
            requestAnimationFrame(pulseGlow);
        }
    }
    pulseGlow();
    
    return dino;
}

function createKnowledgeCrystals() {
    const positions = [
        { x: -20, z: 15 },
        { x: 25, z: -25 },
        { x: -30, z: -15 }
    ];
    
    positions.forEach((pos, index) => {
        const crystal = createCrystal();
        crystal.position.set(pos.x, 1, pos.z);
        crystal.userData.crystalId = index;
        scene.add(crystal);
        crystals.push(crystal);
        interactables.push(crystal);
    });
}

function createCrystal() {
    const crystal = new THREE.Group();
    
    const geometry = new THREE.OctahedronGeometry(0.5, 0);
    const material = new THREE.MeshStandardMaterial({
        color: 0x00ffff,
        emissive: 0x00ffff,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.9
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    crystal.add(mesh);
    
    // Rotating animation
    function rotate() {
        if (crystal.parent) {
            crystal.rotation.y += 0.02;
            crystal.position.y = 1 + Math.sin(Date.now() * 0.005 + crystal.userData.crystalId) * 0.3;
            requestAnimationFrame(rotate);
        }
    }
    rotate();
    
    return crystal;
}

// Player Creation
function createPlayer() {
    if (player) {
        scene.remove(player);
    }
    
    const playerGroup = new THREE.Group();
    
    // Body
    const bodyGeometry = new THREE.BoxGeometry(0.6, 1, 0.6);
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x3498db });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.5;
    body.castShadow = true;
    playerGroup.add(body);
    
    // Head
    const headGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const headMaterial = new THREE.MeshStandardMaterial({ color: 0xffdbac });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.25;
    head.castShadow = true;
    playerGroup.add(head);
    
    // Legs
    const legGeometry = new THREE.BoxGeometry(0.15, 0.5, 0.15);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x34495e });
    
    const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
    leftLeg.position.set(-0.15, 0.25, 0);
    leftLeg.castShadow = true;
    playerGroup.add(leftLeg);
    
    const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
    rightLeg.position.set(0.15, 0.25, 0);
    rightLeg.castShadow = true;
    playerGroup.add(rightLeg);
    
    scene.add(playerGroup);
    player = playerGroup;
}

// Event Listeners
function setupEventListeners() {
    // Keyboard
    window.addEventListener('keydown', (e) => {
        if (keys.hasOwnProperty(e.key)) {
            keys[e.key] = true;
            e.preventDefault();
        }
    });
    
    window.addEventListener('keyup', (e) => {
        if (keys.hasOwnProperty(e.key)) {
            keys[e.key] = false;
            e.preventDefault();
        }
    });
    
    // Mouse click for interactions
    window.addEventListener('click', onMouseClick);
    
    // Start Museum Button
    document.getElementById('start-museum-btn').addEventListener('click', () => {
        document.getElementById('intro-screen').classList.add('hidden');
        showEntryPass();
    });
    
    // Map path buttons
    document.querySelectorAll('.map-path-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const level = e.currentTarget.dataset.level;
            loadLevel(level);
        });
    });
    
    // Close buttons
    document.querySelector('.close-btn')?.addEventListener('click', () => {
        document.getElementById('info-popup').classList.add('hidden');
    });
    
    document.querySelector('.close-craft-btn')?.addEventListener('click', () => {
        document.getElementById('crafting-screen').classList.add('hidden');
    });
    
    document.querySelector('.close-painting-btn')?.addEventListener('click', () => {
        document.getElementById('cave-painting-screen').classList.add('hidden');
    });
    
    document.querySelector('.close-puzzle-btn')?.addEventListener('click', () => {
        document.getElementById('puzzle-screen').classList.add('hidden');
    });
    
    document.querySelector('.close-assembly-btn')?.addEventListener('click', () => {
        document.getElementById('vehicle-assembly-screen').classList.add('hidden');
    });
    
    // Level complete buttons
    document.getElementById('next-level-btn')?.addEventListener('click', () => {
        // Load next level based on current
        if (currentScene === 'dinosaur') loadLevel('stone');
        else if (currentScene === 'stone') loadLevel('medieval');
        else if (currentScene === 'medieval') loadLevel('modern');
        document.getElementById('level-complete-screen').classList.add('hidden');
    });
    
    document.getElementById('back-to-map-btn')?.addEventListener('click', () => {
        loadMapScene();
        document.getElementById('level-complete-screen').classList.add('hidden');
    });
    
    // Restart game
    document.getElementById('restart-game-btn')?.addEventListener('click', () => {
        gameData = {
            score: 0, knowledgePoints: 0, artifacts: 0, crystals: 0,
            items: { stones: false, sticks: false, fire: false, sword: false,
                shield: false, armor: false, helmet: false, boots: false,
                engine: false, battery: false, ai: false, wings: false, chip: false }
        };
        loadIntroScene();
        document.getElementById('ending-screen').classList.add('hidden');
    });
}

function showEntryPass() {
    document.getElementById('entry-pass-screen').classList.remove('hidden');
    
    setTimeout(() => {
        document.getElementById('entry-pass-screen').classList.add('hidden');
        setTimeout(() => {
            loadMapScene();
        }, 1000);
    }, 3000);
}

function loadLevel(level) {
    document.getElementById('map-screen').classList.add('hidden');
    
    if (level === 'dinosaur') {
        loadDinosaurLevel();
    } else if (level === 'stone') {
        loadStoneAgeLevel();
    } else if (level === 'medieval') {
        loadMedievalLevel();
    } else if (level === 'modern') {
        loadModernLevel();
    }
}

function onMouseClick(event) {
    if (currentScene === 'intro' || currentScene === 'map') return;
    
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    
    // First check if clicking on a group's children
    let intersects = raycaster.intersectObjects(scene.children, true);
    
    // If no intersects, try interactables directly
    if (intersects.length === 0) {
        intersects = raycaster.intersectObjects(interactables, true);
    }
    
    if (intersects.length > 0) {
        let object = intersects[0].object;
        
        // Traverse up the parent chain to find the interactable object
        while (object && !object.userData.dinosaurInfo && 
               object.userData.crystalId === undefined && 
               !object.userData.itemType && 
               !object.userData.triggerType && 
               object.parent) {
            object = object.parent;
        }
        
        // Dinosaur Age interactions
        if (object.userData && object.userData.dinosaurInfo) {
            showDinosaurInfo(object.userData.dinosaurInfo);
            return;
        }
        
        if (object.userData && object.userData.crystalId !== undefined) {
            collectCrystal(object);
            return;
        }
        
        // Stone Age interactions
        if (object.userData && (object.userData.itemType === 'stone' || object.userData.itemType === 'stick')) {
            collectStoneAgeItem(object);
            return;
        }
        
        if (object.userData && object.userData.triggerType === 'cave_painting') {
            openCavePainting();
            return;
        }
        
        // Medieval Age interactions
        if (object.userData && object.userData.itemType && ['sword', 'shield', 'armor', 'helmet', 'boots'].includes(object.userData.itemType)) {
            if (object.userData.hasPuzzle) {
                showPuzzle(object);
            } else {
                collectMedievalItem(object);
            }
            return;
        }
        
        // Modern Age interactions
        if (object.userData && object.userData.itemType && ['engine', 'battery', 'ai', 'wings', 'chip'].includes(object.userData.itemType)) {
            collectVehiclePart(object);
            return;
        }
    }
    
    // Debug: log when clicking but nothing happens
    console.log('Click detected but no interaction. Mouse:', mouse, 'Interactables:', interactables.length);
}

function showDinosaurInfo(info) {
    document.getElementById('popup-title').textContent = info.name;
    document.getElementById('popup-body').innerHTML = `
        <p><strong>Time Period:</strong> ${info.period}</p>
        <p><strong>Diet:</strong> ${info.diet}</p>
        <p><strong>Fact:</strong> ${info.fact}</p>
    `;
    document.getElementById('info-popup').classList.remove('hidden');
    gameData.knowledgePoints += 10;
    updateHUD();
}

function collectCrystal(crystal) {
    if (!crystal.userData.collected) {
        crystal.userData.collected = true;
        scene.remove(crystal);
        collectedCrystals++;
        gameData.score += 50;
        gameData.crystals++;
        
        updateHUD();
        
        if (collectedCrystals >= 3) {
            setTimeout(() => {
                showLevelComplete('dinosaur', 'Stage 1 Complete — You have survived the Unfathomed Era.');
            }, 500);
        }
    }
}

function showLevelComplete(level, message) {
    document.getElementById('complete-title').textContent = 'Level Complete!';
    document.getElementById('complete-message').textContent = message;
    document.getElementById('level-complete-screen').classList.remove('hidden');
    
    // If all levels complete, show ending
    if (currentScene === 'modern') {
        setTimeout(() => {
            loadEndingScene();
        }, 3000);
    }
}

// Stone Age Interactions
function collectStoneAgeItem(item) {
    if (!item.userData.collected) {
        item.userData.collected = true;
        gameData.items[item.userData.itemType] = true;
        scene.remove(item);
        gameData.score += 20;
        gameData.artifacts++;
        updateHUD();
        updateCraftingUI();
        
        // Check if can craft fire
        if (gameData.items.stones && gameData.items.sticks) {
            setTimeout(() => {
                document.getElementById('instructions').innerHTML = 'Collect stones and sticks, then craft fire at the cave!';
            }, 500);
        }
    }
}

function updateCraftingUI() {
    const stoneSlot = document.getElementById('slot-stone1');
    const stickSlot = document.getElementById('slot-sticks');
    
    if (gameData.items.stones) {
        stoneSlot.classList.add('has-item');
        stoneSlot.textContent = 'Stones ✓';
    }
    
    if (gameData.items.sticks) {
        stickSlot.classList.add('has-item');
        stickSlot.textContent = 'Sticks ✓';
    }
}

function openCavePainting() {
    if (gameData.items.fire) {
        document.getElementById('cave-painting-screen').classList.remove('hidden');
        setupCavePainting();
    } else if (gameData.items.stones && gameData.items.sticks) {
        document.getElementById('crafting-screen').classList.remove('hidden');
        updateCraftingUI();
        
        const craftBtn = document.getElementById('craft-btn');
        if (craftBtn) {
            craftBtn.onclick = () => {
                if (gameData.items.stones && gameData.items.sticks) {
                    gameData.items.fire = true;
                    gameData.score += 100;
                    gameData.knowledgePoints += 50;
                    updateHUD();
                    document.getElementById('crafting-screen').classList.add('hidden');
                    showNarration("Fire changed everything — warmth, light, protection, and cooking. Humanity's true beginning.");
                    setTimeout(() => {
                        openCavePainting();
                    }, 2000);
                }
            };
        }
    } else {
        alert('Collect stones and sticks first!');
    }
}

let paintingListeners = { mousedown: null, mousemove: null, mouseup: null };

function setupCavePainting() {
    const canvas = document.getElementById('painting-canvas');
    const ctx = canvas.getContext('2d');
    let isDrawing = false;
    
    ctx.fillStyle = '#8B6914';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    
    // Remove existing listeners if any
    if (paintingListeners.mousedown) {
        canvas.removeEventListener('mousedown', paintingListeners.mousedown);
        canvas.removeEventListener('mousemove', paintingListeners.mousemove);
        canvas.removeEventListener('mouseup', paintingListeners.mouseup);
    }
    
    paintingListeners.mousedown = (e) => {
        isDrawing = true;
        const rect = canvas.getBoundingClientRect();
        ctx.beginPath();
        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    };
    
    paintingListeners.mousemove = (e) => {
        if (isDrawing) {
            const rect = canvas.getBoundingClientRect();
            ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
            ctx.stroke();
        }
    };
    
    paintingListeners.mouseup = () => {
        isDrawing = false;
    };
    
    canvas.addEventListener('mousedown', paintingListeners.mousedown);
    canvas.addEventListener('mousemove', paintingListeners.mousemove);
    canvas.addEventListener('mouseup', paintingListeners.mouseup);
    
    const finishBtn = document.getElementById('finish-painting-btn');
    if (finishBtn) {
        finishBtn.onclick = () => {
            gameData.score += 150;
            gameData.knowledgePoints += 30;
            updateHUD();
            document.getElementById('cave-painting-screen').classList.add('hidden');
            
            setTimeout(() => {
                showLevelComplete('stone', 'Stage 2 Complete — You have mastered the Stone Age.');
            }, 1000);
        };
    }
}

// Medieval Interactions
function showPuzzle(item) {
    const puzzles = [
        {
            question: 'What guards the blacksmith\'s chest?',
            answer: 'a riddle',
            hint: 'Think about what protects knowledge...'
        },
        {
            question: 'What is the key to a knight\'s shield?',
            answer: 'honor',
            hint: 'A knight\'s most valuable trait...'
        },
        {
            question: 'What forges the strongest armor?',
            answer: 'courage',
            hint: 'Inner strength...'
        },
        {
            question: 'What protects a knight\'s head?',
            answer: 'wisdom',
            hint: 'Knowledge is power...'
        },
        {
            question: 'What guides a knight\'s steps?',
            answer: 'valor',
            hint: 'Bravery in battle...'
        }
    ];
    
    const puzzle = puzzles[item.userData.puzzleId];
    document.getElementById('puzzle-title').textContent = 'Solve the Riddle';
    document.getElementById('puzzle-content').innerHTML = `
        <p style="font-size: 18px; margin: 20px 0;">${puzzle.question}</p>
        <p style="color: #FFD700; font-style: italic;">${puzzle.hint}</p>
    `;
    document.getElementById('puzzle-answer').value = '';
    document.getElementById('puzzle-screen').classList.remove('hidden');
    
    document.getElementById('submit-puzzle-btn').onclick = () => {
        const answer = document.getElementById('puzzle-answer').value.toLowerCase().trim();
        if (answer === puzzle.answer) {
            document.getElementById('puzzle-screen').classList.add('hidden');
            collectMedievalItem(item);
            showNarration('Bravery forged kingdoms, and knowledge built empires.');
        } else {
            alert('Try again! Hint: ' + puzzle.hint);
        }
    };
}

function collectMedievalItem(item) {
    if (!item.userData.collected) {
        item.userData.collected = true;
        gameData.items[item.userData.itemType] = true;
        scene.remove(item);
        gameData.score += 50;
        gameData.artifacts++;
        updateHUD();
        
        const collectedItems = ['sword', 'shield', 'armor', 'helmet', 'boots'].filter(type => gameData.items[type]).length;
        if (collectedItems >= 5) {
            setTimeout(() => {
                showLevelComplete('medieval', 'Stage 3 Complete — You have defended the kingdom!');
            }, 1000);
        }
    }
}

// Modern Age Interactions
function collectVehiclePart(part) {
    if (!part.userData.collected) {
        part.userData.collected = true;
        gameData.items[part.userData.itemType] = true;
        scene.remove(part);
        gameData.score += 75;
        gameData.artifacts++;
        updateHUD();
        updateVehicleAssembly();
        
        const collectedParts = ['engine', 'battery', 'ai', 'wings', 'chip'].filter(type => gameData.items[type]).length;
        if (collectedParts >= 5) {
            setTimeout(() => {
                document.getElementById('vehicle-assembly-screen').classList.remove('hidden');
                setupVehicleAssembly();
            }, 500);
        }
    }
}

function updateVehicleAssembly() {
    document.querySelectorAll('.part-slot').forEach(slot => {
        const partType = slot.dataset.part;
        if (gameData.items[partType]) {
            slot.classList.add('collected');
            const originalText = slot.textContent.split(' ✓')[0];
            slot.textContent = originalText + ' ✓';
        }
    });
}

function setupVehicleAssembly() {
    const assembleBtn = document.getElementById('assemble-btn');
    if (assembleBtn) {
        // Remove existing listener if any
        const newBtn = assembleBtn.cloneNode(true);
        assembleBtn.parentNode.replaceChild(newBtn, assembleBtn);
        
        newBtn.onclick = () => {
            const allParts = ['engine', 'battery', 'ai', 'wings', 'chip'].every(type => gameData.items[type]);
            if (allParts) {
                gameData.score += 500;
                gameData.knowledgePoints += 100;
                updateHUD();
                document.getElementById('vehicle-assembly-screen').classList.add('hidden');
                showNarration("From survival to creation, from fire to flight — You have walked the path of time.");
                
                // Flight sequence
                startFlightSequence();
            } else {
                alert('Collect all parts first!');
            }
        };
    }
}

function startFlightSequence() {
    // Move camera for flight sequence
    const flightDuration = 10000; // 10 seconds
    const startTime = Date.now();
    const startPos = camera.position.clone();
    const endPos = new THREE.Vector3(0, 50, 0);
    
    function fly() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / flightDuration, 1);
        
        camera.position.lerpVectors(startPos, endPos, progress);
        camera.lookAt(0, 0, 0);
        
        if (progress < 1) {
            requestAnimationFrame(fly);
        } else {
            setTimeout(() => {
                loadEndingScene();
            }, 2000);
        }
    }
    fly();
}

// Ending Scene
function loadEndingScene() {
    currentScene = 'ending';
    clearScene();
    
    // Return to museum
    createMuseum();
    
    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);
    
    // Show ending screen
    document.getElementById('ending-screen').classList.remove('hidden');
    document.getElementById('game-hud').classList.add('hidden');
    document.getElementById('instructions').classList.add('hidden');
    
    document.getElementById('final-artifacts').textContent = gameData.artifacts;
    document.getElementById('final-knowledge').textContent = gameData.knowledgePoints;
    
    // Create fireworks
    createFireworks();
}

function createFireworks() {
    const fireworkColors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
    
    function launchFirework() {
        if (currentScene === 'ending') {
            const color = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
            const x = (Math.random() - 0.5) * 20;
            const y = Math.random() * 10 + 5;
            const z = (Math.random() - 0.5) * 20;
            
            for (let i = 0; i < 20; i++) {
                const particle = createFireworkParticle(color, x, y, z);
                scene.add(particle);
                
                setTimeout(() => {
                    scene.remove(particle);
                }, 1000);
            }
            
            setTimeout(launchFirework, 500);
        }
    }
    
    launchFirework();
}

function createFireworkParticle(color, x, y, z) {
    const geometry = new THREE.SphereGeometry(0.1, 8, 8);
    const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 2
    });
    const particle = new THREE.Mesh(geometry, material);
    particle.position.set(x, y, z);
    
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.1 + Math.random() * 0.1;
    const tx = Math.cos(angle) * speed;
    const ty = Math.sin(angle) * speed;
    const tz = (Math.random() - 0.5) * speed;
    
    particle.userData.velocity = new THREE.Vector3(tx, ty, tz);
    
    function animate() {
        if (particle.parent) {
            particle.position.add(particle.userData.velocity);
            particle.userData.velocity.multiplyScalar(0.98);
            particle.scale.multiplyScalar(0.99);
            requestAnimationFrame(animate);
        }
    }
    animate();
    
    return particle;
}

function showNarration(text) {
    const narration = document.createElement('div');
    narration.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 30px;
        border-radius: 10px;
        border: 2px solid #FFD700;
        font-size: 20px;
        text-align: center;
        z-index: 1000;
        pointer-events: none;
    `;
    narration.textContent = text;
    document.body.appendChild(narration);
    
    setTimeout(() => {
        narration.remove();
    }, 3000);
}

// Update HUD
function updateHUD() {
    document.getElementById('crystals-count').textContent = collectedCrystals;
    document.getElementById('items-count').textContent = Object.values(gameData.items).filter(Boolean).length;
    document.getElementById('score-display').textContent = gameData.score;
}

function setupMinimap() {
    const canvas = document.getElementById('mini-map-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    function updateMinimap() {
        if (currentScene !== 'dinosaur' && currentScene !== 'stone' && currentScene !== 'medieval' && currentScene !== 'modern') return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw background
        ctx.fillStyle = '#1a3a2a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Center point (player)
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        
        // Draw player
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw dinosaurs/objects relative to player
        if (currentScene === 'dinosaur' && player) {
            dinosaurs.forEach(dino => {
                if (dino.parent) {
                    const dx = (dino.position.x - player.position.x) * 0.3;
                    const dy = (dino.position.z - player.position.z) * 0.3;
                    const x = centerX + dx;
                    const y = centerY + dy;
                    
                    if (x >= 0 && x < canvas.width && y >= 0 && y < canvas.height) {
                        ctx.fillStyle = '#ff0000';
                        ctx.beginPath();
                        ctx.arc(x, y, 2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            });
            
            crystals.forEach(crystal => {
                if (crystal.parent) {
                    const dx = (crystal.position.x - player.position.x) * 0.3;
                    const dy = (crystal.position.z - player.position.z) * 0.3;
                    const x = centerX + dx;
                    const y = centerY + dy;
                    
                    if (x >= 0 && x < canvas.width && y >= 0 && y < canvas.height) {
                        ctx.fillStyle = '#00ffff';
                        ctx.beginPath();
                        ctx.arc(x, y, 2, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            });
        }
        
        // Draw compass indicator
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - 10);
        ctx.lineTo(centerX - 5, centerY - 5);
        ctx.moveTo(centerX, centerY - 10);
        ctx.lineTo(centerX + 5, centerY - 5);
        ctx.stroke();
        
        requestAnimationFrame(updateMinimap);
    }
    updateMinimap();
}

// Player Movement
function updatePlayerMovement() {
    if (currentScene === 'intro' || currentScene === 'map' || !player) return;
    
    let deltaX = 0;
    let deltaZ = 0;
    
    if (keys.w || keys.ArrowUp) deltaZ = -playerSpeed;
    if (keys.s || keys.ArrowDown) deltaZ = playerSpeed;
    if (keys.a || keys.ArrowLeft) deltaX = -playerSpeed;
    if (keys.d || keys.ArrowRight) deltaX = playerSpeed;
    
    playerPosition.x += deltaX;
    playerPosition.z += deltaZ;
    
    player.position.x = playerPosition.x;
    player.position.z = playerPosition.z;
    
    // Third-person camera follow
    if (camera && player) {
        const cameraOffset = new THREE.Vector3(0, 5, 8);
        const cameraPosition = player.position.clone().add(cameraOffset);
        camera.position.lerp(cameraPosition, 0.1);
        camera.lookAt(player.position);
    }
}

// LEVEL 2 - Stone Age
function loadStoneAgeLevel() {
    currentScene = 'stone';
    clearScene();
    
    // Create rocky landscape
    createStoneAgeLandscape();
    
    // Create player
    createPlayer();
    player.position.set(0, 0, 0);
    
    // Create collectible items
    createStoneAgeItems();
    
    // Create cave entrance
    createCaveEntrance();
    
    // Setup camera
    camera.position.set(0, 5, 8);
    camera.lookAt(0, 0, 0);
    
    document.getElementById('game-hud').classList.remove('hidden');
    document.getElementById('gta-ui').classList.remove('hidden');
    document.getElementById('instructions').classList.remove('hidden');
    updateHUD();
    setupMinimap();
}

function createStoneAgeLandscape() {
    // Ground - much larger and colorful
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x8a7a6a,
        emissive: 0x5a4a3a,
        emissiveIntensity: 0.3
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    
    scene.background = new THREE.Color(0x5a6a7a);
    scene.fog = new THREE.Fog(0x5a6a7a, 30, 100);
    
    // Rocks - more and colorful
    for (let i = 0; i < 60; i++) {
        const rock = createRock();
        rock.position.set(
            (Math.random() - 0.5) * 180,
            0,
            (Math.random() - 0.5) * 180
        );
        scene.add(rock);
    }
    
    // Fireflies - more
    createFireflies();
    
    // Add colorful grass patches
    for (let i = 0; i < 100; i++) {
        const grass = createGrass();
        grass.position.set(
            (Math.random() - 0.5) * 190,
            0,
            (Math.random() - 0.5) * 190
        );
        scene.add(grass);
    }
}

function createRock() {
    const rock = new THREE.Group();
    const size = 0.5 + Math.random() * 1;
    const rockGeometry = new THREE.DodecahedronGeometry(size, 0);
    const rockMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x8a7a6a,
        emissive: 0x4a3a2a,
        emissiveIntensity: 0.2
    });
    const rockMesh = new THREE.Mesh(rockGeometry, rockMaterial);
    rockMesh.position.y = size;
    rockMesh.castShadow = true;
    rock.add(rockMesh);
    return rock;
}

function createGrass() {
    const grass = new THREE.Group();
    const grassGeometry = new THREE.ConeGeometry(0.2, 0.5, 6);
    const grassMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x5a8a4a,
        emissive: 0x2a5a1a,
        emissiveIntensity: 0.3
    });
    const grassMesh = new THREE.Mesh(grassGeometry, grassMaterial);
    grassMesh.position.y = 0.25;
    grass.add(grassMesh);
    return grass;
}

function createFireflies() {
    const fireflyGeometry = new THREE.SphereGeometry(0.1, 8, 8);
    const fireflyMaterial = new THREE.MeshStandardMaterial({
        color: 0xffff00,
        emissive: 0xffff00,
        emissiveIntensity: 2
    });
    
    for (let i = 0; i < 30; i++) {
        const firefly = new THREE.Mesh(fireflyGeometry, fireflyMaterial);
        firefly.position.set(
            (Math.random() - 0.5) * 45,
            Math.random() * 5 + 1,
            (Math.random() - 0.5) * 45
        );
        firefly.userData.speed = 0.01 + Math.random() * 0.02;
        firefly.userData.offset = Math.random() * Math.PI * 2;
        scene.add(firefly);
        
        function animateFirefly() {
            if (currentScene === 'stone' && firefly.parent) {
                firefly.position.y += Math.sin(Date.now() * firefly.userData.speed + firefly.userData.offset) * 0.02;
                firefly.position.x += Math.cos(Date.now() * firefly.userData.speed + firefly.userData.offset) * 0.01;
                requestAnimationFrame(animateFirefly);
            }
        }
        animateFirefly();
    }
}

function createStoneAgeItems() {
    // Stones
    const stonePositions = [{ x: -8, z: -5 }, { x: 8, z: -8 }];
    stonePositions.forEach((pos, index) => {
        const stone = createCollectibleItem(0x888888, 'stone');
        stone.position.set(pos.x, 0.5, pos.z);
        stone.userData.itemType = 'stone';
        stone.userData.itemIndex = index;
        scene.add(stone);
        interactables.push(stone);
    });
    
    // Sticks
    const stickPositions = [{ x: -10, z: 10 }, { x: 12, z: 5 }];
    stickPositions.forEach((pos, index) => {
        const stick = createCollectibleItem(0x8B4513, 'stick');
        stick.position.set(pos.x, 0.5, pos.z);
        stick.userData.itemType = 'stick';
        stick.userData.itemIndex = index;
        scene.add(stick);
        interactables.push(stick);
    });
}

function createCollectibleItem(color, type) {
    const item = new THREE.Group();
    let geometry;
    
    if (type === 'stone') {
        geometry = new THREE.DodecahedronGeometry(0.3, 0);
    } else {
        geometry = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
    }
    
    const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.3
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    item.add(mesh);
    
    function rotate() {
        if (item.parent) {
            item.rotation.y += 0.02;
            item.position.y = 0.5 + Math.sin(Date.now() * 0.005) * 0.2;
            requestAnimationFrame(rotate);
        }
    }
    rotate();
    
    return item;
}

function createCaveEntrance() {
    const caveGroup = new THREE.Group();
    
    // Cave opening
    const caveGeometry = new THREE.SphereGeometry(3, 16, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI);
    const caveMaterial = new THREE.MeshStandardMaterial({ color: 0x2a2a2a });
    const cave = new THREE.Mesh(caveGeometry, caveMaterial);
    cave.position.set(0, 3, -12);
    cave.rotation.x = Math.PI;
    caveGroup.add(cave);
    
    // Cave wall
    const wallGeometry = new THREE.PlaneGeometry(10, 6);
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x3a3a2a });
    const wall = new THREE.Mesh(wallGeometry, wallMaterial);
    wall.position.set(0, 3, -12);
    caveGroup.add(wall);
    
    // Painting canvas area (invisible trigger)
    const canvasTrigger = new THREE.Mesh(
        new THREE.BoxGeometry(4, 4, 1),
        new THREE.MeshStandardMaterial({ visible: false })
    );
    canvasTrigger.position.set(0, 3, -11);
    canvasTrigger.userData.triggerType = 'cave_painting';
    caveGroup.add(canvasTrigger);
    interactables.push(canvasTrigger);
    
    scene.add(caveGroup);
}

// LEVEL 3 - Medieval Age
function loadMedievalLevel() {
    currentScene = 'medieval';
    clearScene();
    
    createMedievalCastle();
    
    createPlayer();
    player.position.set(0, 0, 0);
    
    createMedievalItems();
    
    camera.position.set(0, 8, 12);
    camera.lookAt(0, 0, 0);
    
    document.getElementById('game-hud').classList.remove('hidden');
    document.getElementById('gta-ui').classList.remove('hidden');
    document.getElementById('instructions').classList.remove('hidden');
    updateHUD();
    setupMinimap();
}

function createMedievalCastle() {
    // Ground - larger and colorful
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x6a5a4a,
        emissive: 0x3a2a1a,
        emissiveIntensity: 0.2
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    
    scene.background = new THREE.Color(0x3a4a5a);
    scene.fog = new THREE.Fog(0x3a4a5a, 30, 100);
    
    // Castle walls - more colorful
    const wallMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x8a7a6a,
        emissive: 0x4a3a2a,
        emissiveIntensity: 0.2
    });
    
    for (let i = -30; i <= 30; i += 60) {
        const wall = new THREE.Mesh(
            new THREE.BoxGeometry(100, 15, 2),
            wallMaterial
        );
        wall.position.set(i, 7.5, 0);
        wall.castShadow = true;
        scene.add(wall);
    }
    
    // Burning towers - more
    for (let i = -40; i <= 40; i += 40) {
        const tower = createBurningTower();
        tower.position.set(i, 0, -30);
        scene.add(tower);
    }
    
    // Knights in distance (decorative and moving)
    createDecorativeKnights();
    
    // Add colorful banners
    for (let i = 0; i < 10; i++) {
        const banner = createBanner();
        banner.position.set(
            (Math.random() - 0.5) * 150,
            10,
            (Math.random() - 0.5) * 150
        );
        scene.add(banner);
    }
}

function createBurningTower() {
    const tower = new THREE.Group();
    
    const towerGeometry = new THREE.CylinderGeometry(2, 2.5, 8, 8);
    const towerMaterial = new THREE.MeshStandardMaterial({ color: 0x5a5a4a });
    const towerMesh = new THREE.Mesh(towerGeometry, towerMaterial);
    towerMesh.castShadow = true;
    tower.add(towerMesh);
    
    // Fire effect
    const fireGeometry = new THREE.ConeGeometry(1.5, 2, 8);
    const fireMaterial = new THREE.MeshStandardMaterial({
        color: 0xff4400,
        emissive: 0xff4400,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.7
    });
    const fire = new THREE.Mesh(fireGeometry, fireMaterial);
    fire.position.y = 4.5;
    tower.add(fire);
    
    function animateFire() {
        if (currentScene === 'medieval' && fire.parent) {
            fire.rotation.y += 0.1;
            fire.scale.y = 1 + Math.sin(Date.now() * 0.01) * 0.3;
            requestAnimationFrame(animateFire);
        }
    }
    animateFire();
    
    return tower;
}

function createDecorativeKnights() {
    for (let i = 0; i < 15; i++) {
        const knight = createKnight();
        knight.position.set(
            (Math.random() - 0.5) * 150,
            0,
            (Math.random() - 0.5) * 150
        );
        knight.userData.walkSpeed = 0.01 + Math.random() * 0.02;
        knight.userData.walkAngle = Math.random() * Math.PI * 2;
        scene.add(knight);
        
        // Animate knights walking
        animateKnightWalk(knight);
    }
}

function animateKnightWalk(knight) {
    function walk() {
        if (knight.parent && currentScene === 'medieval') {
            knight.position.x += Math.cos(knight.userData.walkAngle) * knight.userData.walkSpeed;
            knight.position.z += Math.sin(knight.userData.walkAngle) * knight.userData.walkSpeed;
            
            knight.rotation.y = knight.userData.walkAngle;
            
            // Change direction occasionally
            if (Math.random() < 0.01) {
                knight.userData.walkAngle += (Math.random() - 0.5) * 0.5;
            }
            
            requestAnimationFrame(walk);
        }
    }
    walk();
}

function createBanner() {
    const banner = new THREE.Group();
    const poleGeometry = new THREE.CylinderGeometry(0.1, 0.1, 8, 8);
    const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x8a7a6a });
    const pole = new THREE.Mesh(poleGeometry, poleMaterial);
    pole.position.y = 4;
    banner.add(pole);
    
    const flagGeometry = new THREE.PlaneGeometry(2, 3);
    const flagColor = new THREE.Color().setHSL(Math.random(), 0.8, 0.5);
    const flagMaterial = new THREE.MeshStandardMaterial({ 
        color: flagColor,
        emissive: flagColor,
        emissiveIntensity: 0.5
    });
    const flag = new THREE.Mesh(flagGeometry, flagMaterial);
    flag.position.set(1, 6, 0);
    banner.add(flag);
    
    return banner;
}

function createRoad() {
    const roadGeometry = new THREE.PlaneGeometry(20, 3);
    const roadMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x3a3a3a,
        emissive: 0x1a1a1a,
        emissiveIntensity: 0.1
    });
    const road = new THREE.Mesh(roadGeometry, roadMaterial);
    road.rotation.x = -Math.PI / 2;
    return road;
}

function createKnight() {
    const knight = new THREE.Group();
    
    // Body
    const bodyGeometry = new THREE.BoxGeometry(0.8, 1.5, 0.8);
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.75;
    knight.add(body);
    
    // Helmet
    const helmetGeometry = new THREE.BoxGeometry(0.6, 0.6, 0.6);
    const helmetMaterial = new THREE.MeshStandardMaterial({ color: 0x777777 });
    const helmet = new THREE.Mesh(helmetGeometry, helmetMaterial);
    helmet.position.y = 1.8;
    knight.add(helmet);
    
    return knight;
}

function createMedievalItems() {
    const items = [
        { type: 'sword', pos: { x: -8, z: -5 }, color: 0xCCCCCC },
        { type: 'shield', pos: { x: 8, z: -8 }, color: 0x8B4513 },
        { type: 'armor', pos: { x: -10, z: 10 }, color: 0x444444 },
        { type: 'helmet', pos: { x: 12, z: 5 }, color: 0x666666 },
        { type: 'boots', pos: { x: 0, z: -12 }, color: 0x333333 }
    ];
    
    items.forEach((itemData, index) => {
        const item = createMedievalItem(itemData.type, itemData.color);
        item.position.set(itemData.pos.x, 1, itemData.pos.z);
        item.userData.itemType = itemData.type;
        item.userData.hasPuzzle = true;
        item.userData.puzzleId = index;
        scene.add(item);
        interactables.push(item);
    });
}

function createMedievalItem(type, color) {
    const item = new THREE.Group();
    
    let geometry;
    if (type === 'sword') {
        geometry = new THREE.BoxGeometry(0.2, 2, 0.1);
    } else if (type === 'shield') {
        geometry = new THREE.CylinderGeometry(0.8, 0.8, 0.1, 16);
    } else {
        geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
    }
    
    const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.2
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    item.add(mesh);
    
    function rotate() {
        if (item.parent) {
            item.rotation.y += 0.02;
            item.position.y = 1 + Math.sin(Date.now() * 0.005) * 0.2;
            requestAnimationFrame(rotate);
        }
    }
    rotate();
    
    return item;
}

// LEVEL 4 - Modern Age
function loadModernLevel() {
    currentScene = 'modern';
    clearScene();
    
    createModernCity();
    
    createPlayer();
    player.position.set(0, 0, 0);
    
    createVehicleParts();
    
    camera.position.set(0, 15, 20);
    camera.lookAt(0, 0, 0);
    
    document.getElementById('game-hud').classList.remove('hidden');
    document.getElementById('gta-ui').classList.remove('hidden');
    document.getElementById('instructions').classList.remove('hidden');
    updateHUD();
    setupMinimap();
}

function createModernCity() {
    // Ground - much larger and colorful
    const groundGeometry = new THREE.PlaneGeometry(300, 300);
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x2a2a3a,
        emissive: 0x001133,
        emissiveIntensity: 0.5,
        metalness: 0.8,
        roughness: 0.2
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);
    
    scene.background = new THREE.Color(0x001144);
    scene.fog = new THREE.Fog(0x001144, 80, 250);
    
    // Skyscrapers - more and colorful
    for (let i = 0; i < 30; i++) {
        const building = createSkyscraper();
        building.position.set(
            (Math.random() - 0.5) * 280,
            0,
            (Math.random() - 0.5) * 280
        );
        scene.add(building);
    }
    
    // Neon lights and drones
    createModernEffects();
    
    // Add road markings
    for (let i = 0; i < 20; i++) {
        const road = createRoad();
        road.position.set(
            (Math.random() - 0.5) * 250,
            0.01,
            (Math.random() - 0.5) * 250
        );
        scene.add(road);
    }
}

function createSkyscraper() {
    const building = new THREE.Group();
    
    const height = 10 + Math.random() * 20;
    const width = 3 + Math.random() * 3;
    
    const geometry = new THREE.BoxGeometry(width, height, width);
    const material = new THREE.MeshStandardMaterial({
        color: 0x2a2a3a,
        emissive: new THREE.Color().setHSL(Math.random(), 0.7, 0.3),
        emissiveIntensity: 0.5
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = height / 2;
    mesh.castShadow = true;
    building.add(mesh);
    
    // Windows
    for (let i = 0; i < Math.floor(height / 2); i++) {
        const windowGeometry = new THREE.PlaneGeometry(width * 0.9, 1);
        const windowMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffaa,
            emissive: 0xffffaa,
            emissiveIntensity: 0.8
        });
        const window = new THREE.Mesh(windowGeometry, windowMaterial);
        window.position.set(0, i * 2 - height / 2 + 1, width / 2 + 0.01);
        building.add(window);
    }
    
    return building;
}

function createModernEffects() {
    // Drones (flying)
    for (let i = 0; i < 10; i++) {
        const drone = createDrone();
        drone.position.set(
            (Math.random() - 0.5) * 60,
            Math.random() * 15 + 5,
            (Math.random() - 0.5) * 60
        );
        scene.add(drone);
        
        function animateDrone() {
            if (currentScene === 'modern' && drone.parent) {
                drone.position.x += Math.sin(Date.now() * 0.001 + i) * 0.05;
                drone.position.z += Math.cos(Date.now() * 0.001 + i) * 0.05;
                drone.rotation.y += 0.02;
                requestAnimationFrame(animateDrone);
            }
        }
        animateDrone();
    }
}

function createDrone() {
    const drone = new THREE.Group();
    
    const bodyGeometry = new THREE.BoxGeometry(0.5, 0.2, 0.5);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0x00aaff,
        emissive: 0x00aaff,
        emissiveIntensity: 0.5
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    drone.add(body);
    
    // Propellers
    const propGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.05, 8);
    const propMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
    
    for (let i = 0; i < 4; i++) {
        const prop = new THREE.Mesh(propGeometry, propMaterial);
        const angle = (i / 4) * Math.PI * 2;
        prop.position.set(
            Math.cos(angle) * 0.4,
            0.15,
            Math.sin(angle) * 0.4
        );
        drone.add(prop);
    }
    
    return drone;
}

function createVehicleParts() {
    const parts = [
        { type: 'engine', pos: { x: -10, z: -10 }, color: 0xff4400 },
        { type: 'battery', pos: { x: 10, z: -10 }, color: 0x00ff00 },
        { type: 'ai', pos: { x: -10, z: 10 }, color: 0x00aaff },
        { type: 'wings', pos: { x: 10, z: 10 }, color: 0xffffff },
        { type: 'chip', pos: { x: 0, z: -15 }, color: 0xff00ff }
    ];
    
    parts.forEach((partData, index) => {
        const part = createVehiclePart(partData.type, partData.color);
        part.position.set(partData.pos.x, 2, partData.pos.z);
        part.userData.itemType = partData.type;
        part.userData.puzzleId = index;
        scene.add(part);
        interactables.push(part);
    });
}

function createVehiclePart(type, color) {
    const part = new THREE.Group();
    
    let geometry;
    if (type === 'engine') {
        geometry = new THREE.BoxGeometry(1, 1, 1);
    } else if (type === 'wings') {
        geometry = new THREE.PlaneGeometry(1.5, 1, 8);
    } else {
        geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8);
    }
    
    const material = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.9
    });
    
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    part.add(mesh);
    
    function rotate() {
        if (part.parent) {
            part.rotation.y += 0.03;
            part.position.y = 2 + Math.sin(Date.now() * 0.005) * 0.3;
            requestAnimationFrame(rotate);
        }
    }
    rotate();
    
    return part;
}

function clearScene() {
    while (scene.children.length > 0) {
        scene.remove(scene.children[0]);
    }
    interactables = [];
    dinosaurs = [];
    crystals = [];
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animateDinosaurRoam(dino) {
    function roam() {
        if (dino.parent && currentScene === 'dinosaur') {
            // Move towards target
            const direction = new THREE.Vector3()
                .subVectors(dino.userData.roamTarget, dino.position)
                .normalize();
            
            dino.position.add(direction.multiplyScalar(dino.userData.roamSpeed));
            
            // Rotate to face direction of movement
            if (direction.length() > 0.1) {
                dino.rotation.y = Math.atan2(direction.x, direction.z);
            }
            
            // Animate walk cycle
            const time = Date.now() * 0.01;
            dino.position.y = Math.sin(time * 2) * 0.1;
            
            // If reached target, pick new target
            const distance = dino.position.distanceTo(dino.userData.roamTarget);
            if (distance < 5) {
                dino.userData.roamTarget = new THREE.Vector3(
                    dino.position.x + (Math.random() - 0.5) * 60,
                    0,
                    dino.position.z + (Math.random() - 0.5) * 60
                );
            }
            
            requestAnimationFrame(roam);
        }
    }
    roam();
}

function animate() {
    requestAnimationFrame(animate);
    
    updatePlayerMovement();
    
    // Animate player walk
    if (player && (currentScene === 'dinosaur' || currentScene === 'stone' || currentScene === 'medieval' || currentScene === 'modern')) {
        player.position.y = 0.05 + Math.sin(Date.now() * 0.01) * 0.05;
    }
    
    renderer.render(scene, camera);
}

// Initialize
init();
