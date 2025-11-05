// GameManager - Central game controller
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PhysicsSystem } from '../systems/PhysicsSystem.js';
import { PlayerController } from '../systems/PlayerController.js';
import { SceneManager } from '../systems/SceneManager.js';

export class GameManager {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        // Systems
        this.physics = null;
        this.playerController = null;
        this.sceneManager = null;
        
        // Loaders
        this.gltfLoader = new GLTFLoader();
        
        // State
        this.currentScene = 'intro';
        this.gameData = {
            score: 0,
            knowledgePoints: 0,
            artifacts: 0,
            crystals: 0
        };
        
        // Models
        this.dinosaurModels = {};
        this.pineForest = null;
        
        // Objects
        this.dinosaurs = [];
        this.interactables = [];
        this.crystals = [];
        this.collectedCrystals = 0;
        
        // Animation
        this.animationMixers = [];
        this.clock = new THREE.Clock();
    }
    
    init() {
        // Setup Three.js
        this.setupThreeJS();
        
        // Initialize systems
        this.physics = new PhysicsSystem(this.scene);
        this.playerController = new PlayerController(this.camera, this.scene, this.physics);
        this.sceneManager = new SceneManager(this.scene, this.gltfLoader);
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Load models
        this.loadModels();
        
        // Start animation loop
        this.animate();
        
        // Start with intro scene
        this.loadIntroScene();
        
        console.log('✅ GameManager initialized!');
    }
    
    setupThreeJS() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 5, 10);
        
        // Renderer
        const canvas = document.getElementById('game-canvas');
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Lighting
        this.setupLighting();
        
        // Window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        // Directional light (sun)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(50, 100, 50);
        directionalLight.castShadow = true;
        directionalLight.shadow.camera.left = -100;
        directionalLight.shadow.camera.right = 100;
        directionalLight.shadow.camera.top = 100;
        directionalLight.shadow.camera.bottom = -100;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);
        
        // Hemisphere light for natural look
        const hemiLight = new THREE.HemisphereLight(0x87CEEB, 0x8B7355, 0.5);
        this.scene.add(hemiLight);
    }
    
    async loadModels() {
        console.log('📦 Starting to load all 3D models...');
        
        // Load pine forest environment
        try {
            const forestGLTF = await this.gltfLoader.loadAsync('models/pine-forest/source/pine.glb');
            this.pineForest = forestGLTF.scene;
            this.pineForest.scale.set(10, 10, 10); // Scale up the forest
            this.pineForest.position.set(0, 0, 0);
            console.log('✅ Pine forest loaded!');
        } catch (error) {
            console.error('❌ Failed to load pine forest:', error);
        }
        
        // Load dinosaur models
        const dinosaurFiles = {
            'trex': 'models/trex.glb',
            'triceratops': 'models/triceratops.glb',
            'pterodactyl': 'models/pterodactyl.glb',
            'brachiosaurus': 'models/brachiosaurus.glb',
            'velociraptor': 'models/velociraptor.glb'
        };
        
        for (const [dinoType, path] of Object.entries(dinosaurFiles)) {
            try {
                const gltf = await this.gltfLoader.loadAsync(path);
                this.dinosaurModels[dinoType] = gltf.scene;
                
                // Enable shadows
                gltf.scene.traverse((child) => {
                    if (child.isMesh) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });
                
                console.log(`✅ Loaded ${dinoType} model!`);
            } catch (error) {
                console.error(`❌ Failed to load ${dinoType}:`, error);
            }
        }
        
        console.log('📊 Model loading complete!');
    }
    
    setupEventListeners() {
        // UI Buttons
        document.getElementById('start-museum-btn')?.addEventListener('click', () => {
            this.showEntryPass();
        });
        
        document.querySelectorAll('.map-path-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const level = btn.dataset.level;
                this.loadLevel(level);
            });
        });
        
        // Mouse click for interactions
        window.addEventListener('click', (e) => this.onMouseClick(e));
        
        // Close buttons
        document.querySelectorAll('.close-btn, .close-craft-btn, .close-painting-btn, .close-puzzle-btn, .close-assembly-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.hidden').forEach(el => el.classList.add('hidden'));
            });
        });
    }
    
    onMouseClick(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.interactables, true);
        
        if (intersects.length > 0) {
            const obj = intersects[0].object;
            if (obj.userData.dinosaurInfo) {
                this.showDinosaurInfo(obj.userData.dinosaurInfo);
            } else if (obj.userData.crystal) {
                this.collectCrystal(obj);
            }
        }
    }
    
    showDinosaurInfo(info) {
        const popup = document.getElementById('info-popup');
        document.getElementById('popup-title').textContent = info.name;
        document.getElementById('popup-body').innerHTML = `
            <p><strong>Time Period:</strong> ${info.period}</p>
            <p><strong>Diet:</strong> ${info.diet}</p>
            <p><strong>Fact:</strong> ${info.fact}</p>
        `;
        popup.classList.remove('hidden');
    }
    
    collectCrystal(crystal) {
        if (crystal.userData.collected) return;
        
        crystal.userData.collected = true;
        this.scene.remove(crystal);
        this.collectedCrystals++;
        this.gameData.crystals++;
        
        document.getElementById('crystals-count').textContent = this.collectedCrystals;
        
        if (this.collectedCrystals >= 3) {
            this.showLevelComplete('dinosaur');
        }
    }
    
    showEntryPass() {
        document.getElementById('intro-screen').classList.add('hidden');
        document.getElementById('entry-pass-screen').classList.remove('hidden');
        
        setTimeout(() => {
            document.getElementById('entry-pass-screen').classList.add('hidden');
            document.getElementById('map-screen').classList.remove('hidden');
        }, 2000);
    }
    
    loadIntroScene() {
        // Hide all UI except intro
        document.querySelectorAll('#ui-overlay > div').forEach(el => el.classList.add('hidden'));
        document.getElementById('intro-screen').classList.remove('hidden');
        this.currentScene = 'intro';
    }
    
    async loadLevel(levelName) {
        document.getElementById('map-screen').classList.add('hidden');
        document.getElementById('game-hud').classList.remove('hidden');
        document.getElementById('instructions').classList.remove('hidden');
        this.currentScene = levelName;
        
        // Clear previous scene (but keep pine forest if it exists)
        const toRemove = [];
        this.scene.children.forEach(child => {
            // Keep camera, lights, AND pine forest
            if (child !== this.camera && 
                child.type !== 'Light' && 
                !(child.userData && child.userData.isPineForest)) {
                toRemove.push(child);
            }
        });
        toRemove.forEach(child => this.scene.remove(child));
        this.dinosaurs = [];
        this.interactables = [];
        this.crystals = [];
        this.collectedCrystals = 0;
        
        if (levelName === 'dinosaur') {
            await this.loadDinosaurLevel();
        }
    }
    
    async loadDinosaurLevel() {
        console.log('🌲 Starting to load dinosaur level...');
        
        // STEP 1: Add pine forest as base environment (YOUR SUGGESTION)
        if (this.pineForest) {
            const forestClone = this.pineForest.clone();
            // Make sure forest is visible and properly positioned
            forestClone.position.set(0, 0, 0);
            forestClone.visible = true;
            // IMPORTANT: Mark forest as NOT locked - so ground locking doesn't affect it
            forestClone.userData.locked = false;
            forestClone.userData.isPineForest = true; // Mark as pine forest
            forestClone.traverse((child) => {
                if (child.isMesh) {
                    child.visible = true;
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            this.scene.add(forestClone);
            console.log('✅ Pine forest added to scene and made visible!');
        } else {
            console.log('⚠️ Pine forest model not loaded yet! Will use basic ground.');
        }
        
        // STEP 2: Add lighting (YOUR SUGGESTION - ensure good lighting)
        // Lighting is already set up in setupLighting(), but ensure it's bright enough
        const existingLights = this.scene.children.filter(child => child.type.includes('Light'));
        if (existingLights.length === 0) {
            this.setupLighting();
        }
        
        // STEP 3: Add ground plane (basic fallback if forest doesn't load)
        const groundGeometry = new THREE.PlaneGeometry(200, 200);
        const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x4a5d23 });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.position.set(0, 0, 0); // LOCKED position - NO SHAKING
        ground.receiveShadow = true;
        ground.userData.locked = true; // Mark as locked
        this.scene.add(ground);
        console.log('✅ Ground plane added at Y=0 - LOCKED (no shaking)');
        
        // STEP 4: Add physics ground (only if physics is working)
        // NOTE: Ground should NOT have physics to prevent shaking
        // Physics is only for player, not ground
        try {
            if (this.physics && this.physics.world) {
                // Create ground WITHOUT physics - just visual
                // Physics ground is created but marked as static and locked
                this.physics.addGround(0, 0, 0, 200);
                // Ensure ground bodies are marked as locked
                this.physics.groundBodies.forEach(body => {
                    body.type = CANNON.Body.STATIC; // Force static
                    body.mass = 0; // Ensure zero mass
                });
            }
        } catch (error) {
            console.error('⚠️ Physics ground error:', error);
        }
        
        // STEP 5: Add debug helpers (YOUR SUGGESTION - AxesHelper and GridHelper)
        const axesHelper = new THREE.AxesHelper(10);
        this.scene.add(axesHelper);
        const gridHelper = new THREE.GridHelper(100, 100);
        gridHelper.position.y = 0;
        this.scene.add(gridHelper);
        console.log('✅ Debug helpers added (axes and grid)');
        
        // STEP 6: Create dinosaurs (YOUR SUGGESTION - place them nearby)
        console.log('🦖 About to create dinosaurs...');
        console.log(`🦖 Dinosaur models loaded: ${Object.keys(this.dinosaurModels).length}`);
        this.createDinosaurs();
        console.log(`🦖 After creation - dinosaurs array length: ${this.dinosaurs.length}`);
        console.log(`🦖 Scene children after dinosaurs: ${this.scene.children.length}`);
        
        // STEP 7: Create knowledge crystals
        this.createCrystals();
        
        // STEP 8: Set camera and controls (YOUR SUGGESTION)
        this.camera.position.set(0, 5, 10);
        this.camera.lookAt(0, 0, 0);
        console.log('✅ Camera positioned');
        
        // STEP 9: Set player start position ABOVE GROUND (YOUR SUGGESTION)
        this.playerController.position.set(0, 5, 0); // High enough to see clearly
        console.log('✅ Player position set to Y=5 (above ground)');
        
        // STEP 10: Enable player controls (YOUR SUGGESTION - last step)
        try {
            this.playerController.enable();
        } catch (error) {
            console.error('⚠️ Player enable error:', error);
        }
        
        console.log('🦖 Dinosaur level loaded successfully!');
        console.log(`🦖 Dinosaurs in scene: ${this.dinosaurs.length}`);
        console.log(`🦖 Scene children count: ${this.scene.children.length}`);
        console.log(`🦖 Pine forest visible: ${this.pineForest ? 'YES' : 'NO'}`);
    }
    
    createDinosaurs() {
        const dinosaurData = [
            { name: 'Tyrannosaurus Rex', period: 'Cretaceous', diet: 'Carnivore', fact: 'Lived 68-66 million years ago', color: 0x8B4513, size: 2, modelType: 'trex', needsRotation: false },
            { name: 'Triceratops', period: 'Late Cretaceous', diet: 'Herbivore', fact: 'Had three horns on its face', color: 0x556B2F, size: 1.0, modelType: 'triceratops', needsRotation: true }, // Fixed size: 1.0 (same as player base size)
            { name: 'Pterodactyl', period: 'Late Jurassic', diet: 'Carnivore', fact: 'Flying reptile with wingspan up to 3 meters', color: 0x708090, size: 1, modelType: 'pterodactyl', needsRotation: false },
            { name: 'Brachiosaurus', period: 'Late Jurassic', diet: 'Herbivore', fact: 'One of the tallest dinosaurs, up to 13m tall', color: 0x8B7355, size: 2.5, modelType: 'brachiosaurus', needsRotation: false },
            { name: 'Velociraptor', period: 'Late Cretaceous', diet: 'Carnivore', fact: 'Fast hunter with sharp claws', color: 0x654321, size: 0.8, modelType: 'velociraptor', needsRotation: false }
        ];
        
        // Position dinosaurs SPREAD OUT on pine forest ground (different places!)
        // MUCH MORE SPREAD OUT to prevent clustering
        const positions = [
            { x: -20, z: -15 },   // Very far left-front
            { x: 25, z: -18 },    // Very far right-front
            { x: -25, z: 20 },    // Very far left-back
            { x: 30, z: 15 },     // Very far right-back
            { x: 10, z: -10 }     // Medium center-front
        ];
        
        console.log('🦖 Creating dinosaurs in pine forest...');
        console.log('🔍 Checking dinosaur models:', Object.keys(this.dinosaurModels));
        
        console.log(`🦖 Creating ${dinosaurData.length} dinosaurs...`);
        
        dinosaurData.forEach((data, index) => {
            const dino = this.createDinosaur(data.color, data.size, data.modelType, data.needsRotation);
            
            // Position on ground surface (Y = 0.5) - feet on ground on pine forest
            dino.position.set(positions[index].x, 0.5, positions[index].z);
            dino.userData.dinosaurInfo = data;
            
            // ENABLE roaming movement (but fix to prevent ground shaking)
            dino.userData.roamSpeed = 0.02 + Math.random() * 0.02; // Slower to prevent shaking
            // Set roam target near starting position (not too far)
            dino.userData.roamTarget = new THREE.Vector3(
                positions[index].x + (Math.random() - 0.5) * 10, // Smaller range (10 instead of 15)
                0.5, // Keep at ground level
                positions[index].z + (Math.random() - 0.5) * 10
            );
            
            // Make sure dinosaur is visible and on ground
            dino.position.y = 0.5; // Feet on ground (not floating)
            dino.visible = true; // Make absolutely sure it's visible
            
            // Make dinosaur 1:2 ratio (1 = player, 2 = dinosaur)
            // Triceratops should be 1x player size, others 2x player size
            if (data.modelType === 'triceratops') {
                dino.scale.set(1.0, 1.0, 1.0); // Same size as player (1:1 ratio)
            } else {
                dino.scale.set(2.0, 2.0, 2.0); // 2x player size (1:2 ratio)
            }
            
            // Add to scene IMMEDIATELY
            this.scene.add(dino);
            this.dinosaurs.push(dino);
            this.interactables.push(dino);
            
            // Remove huge debug spheres - they cause performance issues!
            // Keep it simple for better performance
            
            // Log info (reduced verbosity for performance)
            console.log(`✅ Created ${data.name} at (${positions[index].x}, 0.5, ${positions[index].z})`);
            console.log(`   - Scale: ${dino.scale.x}x`);
            console.log(`   - Visible: ${dino.visible}`);
            if (this.scene.children.includes(dino)) {
                console.log(`   ✅ In scene`);
            }
            
            // ENABLE roaming animation (but fixed to prevent ground shaking)
            this.animateDinosaurRoam(dino);
        });
        
        console.log(`🦖 Total dinosaurs created: ${this.dinosaurs.length}`);
    }
    
    createDinosaur(color, size, dinoType, needsRotation = false) {
        const dino = new THREE.Group();
        let modelLoaded = false;
        
        // Try to use 3D model
        if (dinoType && this.dinosaurModels[dinoType]) {
            try {
                const modelClone = this.dinosaurModels[dinoType].clone();
                const box = new THREE.Box3().setFromObject(modelClone);
                const modelSize = box.getSize(new THREE.Vector3());
                const maxSize = Math.max(modelSize.x, modelSize.y, modelSize.z);
                const scaleFactor = size * 2 / maxSize;
                modelClone.scale.multiplyScalar(scaleFactor);
                
                box.setFromObject(modelClone);
                const center = box.getCenter(new THREE.Vector3());
                modelClone.position.sub(center);
                
                // FIX INVERSION: Rotate if needed (especially for triceratops)
                if (needsRotation) {
                    // Rotate 180 degrees on Y axis to flip it right-side up
                    modelClone.rotation.y += Math.PI; // 180 degrees
                    console.log(`🔄 Fixed rotation for ${dinoType} - rotated 180° on Y axis`);
                }
                
                // FIX POSITION: Ensure model is not inverted (feet on ground)
                // Get bounding box again after rotation
                box.setFromObject(modelClone);
                const bottom = box.min.y;
                const centerY = box.getCenter(new THREE.Vector3()).y;
                
                // If model is inverted (bottom is above center), flip it
                if (bottom > 0) {
                    // Model is upside down - rotate 180 degrees on X or Z axis too
                    modelClone.rotation.x += Math.PI; // Flip upside down
                    console.log(`🔄 Fixed inversion for ${dinoType} - rotated 180° on X axis`);
                    // Recalculate box after rotation
                    box.setFromObject(modelClone);
                    const newBottom = box.min.y;
                    modelClone.position.y = -newBottom; // Move so bottom is at Y=0
                } else {
                    // Normal orientation - just center bottom at Y=0
                    modelClone.position.y = -bottom;
                }
                
                // Make sure model is visible
                modelClone.traverse((child) => {
                    if (child.isMesh) {
                        child.visible = true;
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });
                
                dino.add(modelClone);
                modelLoaded = true;
                console.log(`✅✅✅ Using 3D model for ${dinoType.toUpperCase()}!`);
            } catch (e) {
                console.error(`Error using model for ${dinoType}:`, e);
            }
        } else {
            console.log(`⚠️ Model not loaded yet for ${dinoType}, using fallback geometry`);
        }
        
        // Fallback geometry - REASONABLE SIZE (1:2 ratio with player)
        // Player is ~2 units tall, dinosaur should be ~4 units tall
        if (!modelLoaded) {
            console.log(`📦📦📦 WHY YOU SEE BOXES: 📦📦📦`);
            console.log(`   The 3D dinosaur model (${dinoType}.glb) is not loading!`);
            console.log(`   So the game is using simple colored boxes as fallback.`);
            console.log(`   These boxes are: ${dinoType || 'dinosaur'} (fallback geometry)`);
            console.log(`   To see your 3D models: Make sure models/ folder has the .glb files!`);
            console.log(`📦 Using fallback geometry for ${dinoType || 'dinosaur'}`);
            // Reasonable size - 1:2 ratio (player : dinosaur)
            // Body: 4 units long, 2 units tall, 3 units deep (reasonable)
            const bodyGeometry = new THREE.BoxGeometry(4 * size, 2 * size, 3 * size);
            const bodyMaterial = new THREE.MeshStandardMaterial({ 
                color: color, 
                emissive: color, 
                emissiveIntensity: 0.5, // Moderate brightness (was 1.5)
                metalness: 0.2,
                roughness: 0.5 // Normal surface (was 0.0)
            });
            const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
            body.position.y = size * 1.5; // Normal height
            body.castShadow = true;
            body.receiveShadow = true;
            body.visible = true;
            dino.add(body);
            
            // Add a reasonable head
            const headGeometry = new THREE.BoxGeometry(1.5 * size, 1 * size, 1.5 * size);
            const headMaterial = bodyMaterial.clone();
            const head = new THREE.Mesh(headGeometry, headMaterial);
            head.position.set(0, size * 2.5, size * 2);
            head.castShadow = true;
            head.visible = true;
            dino.add(head);
            
            // Add reasonable legs (fewer polygons for performance)
            const legGeometry = new THREE.CylinderGeometry(0.3 * size, 0.3 * size, 1.5 * size, 8); // 8 sides instead of 16
            const legMaterial = bodyMaterial.clone();
            const legPositions = [
                { x: -1.2 * size, z: 1.2 * size },
                { x: 1.2 * size, z: 1.2 * size },
                { x: -1.2 * size, z: -1.2 * size },
                { x: 1.2 * size, z: -1.2 * size }
            ];
            legPositions.forEach(pos => {
                const leg = new THREE.Mesh(legGeometry, legMaterial);
                leg.position.set(pos.x, size * 0.75, pos.z);
                leg.castShadow = true;
                leg.visible = true;
                dino.add(leg);
            });
            
            console.log(`✅ Fallback geometry created - reasonable size`);
        }
        
        // Glow for interactivity
        const glowGeometry = new THREE.BoxGeometry(3 * size, 2 * size, 4 * size);
        const glowMaterial = new THREE.MeshStandardMaterial({
            color: 0x00ff00,
            emissive: 0x00ff00,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.y = size * 0.8;
        dino.userData.glow = glow;
        dino.add(glow);
        
        return dino;
    }
    
    createCrystals() {
        const positions = [
            { x: 10, z: 10 },
            { x: -15, z: 15 },
            { x: 20, z: -10 }
        ];
        
        positions.forEach(pos => {
            const crystalGeometry = new THREE.OctahedronGeometry(1, 0);
            const crystalMaterial = new THREE.MeshStandardMaterial({
                color: 0x00ffff,
                emissive: 0x00ffff,
                emissiveIntensity: 0.8,
                transparent: true,
                opacity: 0.9
            });
            const crystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
            crystal.position.set(pos.x, 2, pos.z);
            crystal.castShadow = true;
            crystal.userData.crystal = true;
            crystal.userData.collected = false;
            this.scene.add(crystal);
            this.crystals.push(crystal);
            this.interactables.push(crystal);
        });
    }
    
    animateDinosaurRoam(dino) {
        // FIXED: Store animation ID to prevent multiple loops
        if (dino.userData.animateId) {
            return; // Already animating
        }
        
        const animate = () => {
            if (this.currentScene !== 'dinosaur') {
                dino.userData.animateId = null;
                return;
            }
            
            // Only move horizontally (X and Z) - keep Y locked at ground level
            const currentY = dino.position.y; // Lock Y position
            
            const direction = new THREE.Vector3()
                .subVectors(dino.userData.roamTarget, dino.position)
                .normalize();
            
            if (dino.position.distanceTo(dino.userData.roamTarget) > 2) {
                // Move only on horizontal plane (X, Z) - don't change Y
                const moveVector = new THREE.Vector3(direction.x, 0, direction.z).normalize();
                moveVector.multiplyScalar(dino.userData.roamSpeed || 0.02);
                dino.position.add(moveVector);
                
                // Lock Y position to prevent sinking or floating
                dino.position.y = currentY;
                
                // Look at target (but keep on ground level) - SMOOTH rotation
                const lookTarget = dino.userData.roamTarget.clone();
                lookTarget.y = dino.position.y; // Keep at same Y level
                dino.lookAt(lookTarget);
            } else {
                // Set new target (but keep Y locked at ground)
                dino.userData.roamTarget = new THREE.Vector3(
                    dino.position.x + (Math.random() - 0.5) * 20, // Smaller range
                    0.5, // Always at ground level
                    dino.position.z + (Math.random() - 0.5) * 20
                );
            }
            
            dino.userData.animateId = requestAnimationFrame(animate);
        };
        dino.userData.animateId = requestAnimationFrame(animate);
    }
    
    showLevelComplete(level) {
        const completeScreen = document.getElementById('level-complete-screen');
        document.getElementById('complete-title').textContent = 'Level Complete!';
        document.getElementById('complete-message').textContent = `You have completed ${level}!`;
        completeScreen.classList.remove('hidden');
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        
        // Update physics (with error handling)
        if (this.physics && this.physics.world) {
            try {
                this.physics.update(delta);
            } catch (error) {
                console.error('Physics error caught:', error);
                // Continue rendering even if physics fails
            }
        }
        
        // Update player
        if (this.playerController) {
            try {
                this.playerController.update(delta);
            } catch (error) {
                console.error('Player update error:', error);
            }
        }
        
        // Update animation mixers
        try {
            this.animationMixers.forEach(mixer => mixer.update(delta));
        } catch (error) {
            console.error('Animation mixer error:', error);
        }
        
        // For mouse look, camera is already positioned by PlayerController
        // Only update third-person follow if pointer is not locked
        // FIXED: Use direct position instead of lerp to prevent shaking
        if (this.playerController && this.currentScene !== 'intro' && this.currentScene !== 'map' && !this.playerController.isLocked) {
            try {
                const playerPos = this.playerController.position;
                // Direct position - NO lerp to prevent shaking
                this.camera.position.set(playerPos.x, playerPos.y + 5, playerPos.z + 8);
                this.camera.lookAt(playerPos.x, playerPos.y + 1, playerPos.z);
            } catch (error) {
                console.error('Camera update error:', error);
            }
        }
        
        // COMPLETELY LOCK GROUND - Prevent ALL shaking
        // BUT EXCLUDE pine forest - don't lock it!
        this.scene.traverse((child) => {
            // SKIP pine forest and ALL its children - never lock it!
            let isPineForestChild = false;
            let current = child;
            while (current && current.parent) {
                if (current.userData && current.userData.isPineForest) {
                    isPineForestChild = true;
                    break;
                }
                current = current.parent;
            }
            // Also check the child itself
            if (child.userData && child.userData.isPineForest) {
                isPineForestChild = true;
            }
            
            if (isPineForestChild) {
                return; // Don't lock ANY pine forest children
            }
            
            // Only lock ground plane (userData.locked = true)
            // AND make sure it's NOT part of pine forest
            if (child.userData && child.userData.locked && !isPineForestChild) {
                // FORCE lock ground position - prevent ANY shaking
                child.position.set(0, 0, 0); // Set directly (no check)
                // Lock rotation too - completely static
                if (child.rotation) {
                    child.rotation.set(-Math.PI / 2, 0, 0); // Set directly
                }
                // Disable any animations or updates
                child.matrixAutoUpdate = false;
                child.updateMatrix();
            }
        });
        
        // ALWAYS render the scene (even if other systems have errors)
        try {
            if (this.renderer && this.scene && this.camera) {
                this.renderer.render(this.scene, this.camera);
            }
        } catch (error) {
            console.error('Render error:', error);
        }
    }
}
