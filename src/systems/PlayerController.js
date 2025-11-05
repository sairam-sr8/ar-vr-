// PlayerController - Handles player movement and mouse look (360 rotation)
import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class PlayerController {
    constructor(camera, scene, physicsSystem) {
        this.camera = camera;
        this.scene = scene;
        this.physics = physicsSystem;
        
        // Player position (THREE.js)
        this.position = new THREE.Vector3(0, 2, 0);
        
        // Physics body
        this.body = null;
        
        // Movement
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.speed = 10; // Increased speed for faster movement
        
        // Mouse look (360 rotation)
        this.isLocked = false;
        this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
        this.PI_2 = Math.PI / 2;
        this.sensitivity = 0.002;
        
        // Keys
        this.keys = {
            w: false,
            a: false,
            s: false,
            d: false,
            ArrowUp: false,
            ArrowDown: false,
            ArrowLeft: false,
            ArrowRight: false
        };
        
        // Setup
        this.setupKeyboard();
        this.setupMouse();
    }
    
    setupKeyboard() {
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            if (this.keys.hasOwnProperty(key)) {
                this.keys[key] = true;
            }
            // Also check for arrow keys
            if (e.key === 'ArrowUp') this.keys.ArrowUp = true;
            if (e.key === 'ArrowDown') this.keys.ArrowDown = true;
            if (e.key === 'ArrowLeft') this.keys.ArrowLeft = true;
            if (e.key === 'ArrowRight') this.keys.ArrowRight = true;
        });
        
        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (this.keys.hasOwnProperty(key)) {
                this.keys[key] = false;
            }
            if (e.key === 'ArrowUp') this.keys.ArrowUp = false;
            if (e.key === 'ArrowDown') this.keys.ArrowDown = false;
            if (e.key === 'ArrowLeft') this.keys.ArrowLeft = false;
            if (e.key === 'ArrowRight') this.keys.ArrowRight = false;
        });
    }
    
    setupMouse() {
        // Lock pointer on click
        const canvas = document.getElementById('game-canvas');
        
        canvas.addEventListener('click', () => {
            if (!this.isLocked) {
                canvas.requestPointerLock();
            }
        });
        
        // Pointer lock events
        document.addEventListener('pointerlockchange', () => {
            this.isLocked = document.pointerLockElement === canvas;
        });
        
        document.addEventListener('pointerlockerror', () => {
            console.error('Pointer lock failed');
        });
        
        // Mouse movement for camera rotation (360 degrees)
        document.addEventListener('mousemove', (e) => {
            if (!this.isLocked) return;
            
            const movementX = e.movementX || e.mozMovementX || 0;
            const movementY = e.movementY || e.mozMovementY || 0;
            
            // Rotate camera based on mouse movement
            this.euler.setFromQuaternion(this.camera.quaternion);
            
            // Rotate horizontally (Y-axis)
            this.euler.y -= movementX * this.sensitivity;
            
            // Rotate vertically (X-axis) - clamp to prevent flipping
            this.euler.x -= movementY * this.sensitivity;
            this.euler.x = Math.max(-this.PI_2, Math.min(this.PI_2, this.euler.x));
            
            // Apply rotation to camera
            this.camera.quaternion.setFromEuler(this.euler);
        });
    }
    
    enable() {
        // Create physics body for player
        if (this.physics && this.physics.world) {
            // Use a box shape instead of cylinder for better ground collision
            const shape = new CANNON.Box(new CANNON.Vec3(0.5, 1, 0.5)); // Width, Height, Depth
            this.body = new CANNON.Body({ mass: 1 });
            this.body.addShape(shape);
            
            // Position WELL ABOVE GROUND to prevent sinking
            // Box center at Y=3.0 means bottom at Y=2.0, top at Y=4.0
            const startY = 3.0; // Start HIGH above ground
            this.body.position.set(this.position.x, startY, this.position.z);
            this.position.set(this.position.x, startY + 1, this.position.z); // Visual 1 unit above body
            
            this.body.fixedRotation = true; // Prevent tipping
            this.body.material = this.physics.world.defaultMaterial;
            // Reduce friction to prevent sticking
            this.body.material.friction = 0.3;
            
            // Use addBody method or add to bodies array (cannon-es API)
            if (typeof this.physics.world.addBody === 'function') {
                this.physics.world.addBody(this.body);
            } else if (typeof this.physics.world.add === 'function') {
                this.physics.world.add(this.body);
            } else {
                this.physics.world.bodies.push(this.body);
            }
            
            console.log(`✅ Player physics body created at Y=${startY} (well above ground)`);
        }
    }
    
    disable() {
        if (this.body && this.physics && this.physics.world) {
            // Use removeBody method or remove from bodies array (cannon-es API)
            if (typeof this.physics.world.removeBody === 'function') {
                this.physics.world.removeBody(this.body);
            } else if (typeof this.physics.world.remove === 'function') {
                this.physics.world.remove(this.body);
            } else {
                const index = this.physics.world.bodies.indexOf(this.body);
                if (index > -1) {
                    this.physics.world.bodies.splice(index, 1);
                }
            }
            this.body = null;
        }
        document.exitPointerLock();
        this.isLocked = false;
    }
    
    update(delta) {
        // Only update if locked or in game scene
        const currentScene = window.gameManager?.currentScene || 'intro';
        if (!this.isLocked && currentScene === 'intro') return;
        
        // Get movement direction from keys (FIXED: reversed z direction)
        this.direction.set(0, 0, 0);
        
        if (this.keys.w || this.keys.ArrowUp) this.direction.z += 1;    // Forward (was backward)
        if (this.keys.s || this.keys.ArrowDown) this.direction.z -= 1;  // Backward (was forward)
        if (this.keys.a || this.keys.ArrowLeft) this.direction.x -= 1;  // Left
        if (this.keys.d || this.keys.ArrowRight) this.direction.x += 1; // Right
        
        this.direction.normalize();
        
        // Apply camera rotation to movement direction
        const forward = new THREE.Vector3(0, 0, -1);
        const right = new THREE.Vector3(1, 0, 0);
        
        forward.applyQuaternion(this.camera.quaternion);
        right.applyQuaternion(this.camera.quaternion);
        
        // Keep movement on horizontal plane
        forward.y = 0;
        right.y = 0;
        forward.normalize();
        right.normalize();
        
        // Calculate final movement vector
        const moveVector = new THREE.Vector3();
        moveVector.addScaledVector(forward, this.direction.z);
        moveVector.addScaledVector(right, this.direction.x);
        moveVector.normalize();
        moveVector.multiplyScalar(this.speed);
        
        // Update physics body
        if (this.body) {
            this.body.velocity.x = moveVector.x;
            this.body.velocity.z = moveVector.z;
            this.body.velocity.y = this.body.velocity.y || 0; // Keep Y velocity (gravity)
            
            // Sync position - SMOOTH to prevent shaking
            // Use lerp to smooth position updates and reduce jitter
            const targetX = this.body.position.x;
            const targetY = this.body.position.y + 1; // Visual 1 unit above physics body
            const targetZ = this.body.position.z;
            
            // Smooth position update (reduces shaking)
            this.position.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.8);
            
            // STRONG anti-sink: If player goes below safe height, push back up IMMEDIATELY
            const minSafeHeight = 2.5; // Minimum safe height above ground
            if (this.body.position.y < minSafeHeight) {
                this.body.position.y = 3.0; // Reset to high position
                this.body.velocity.y = 0; // Stop falling
                // Also update visual position immediately
                this.position.set(targetX, 3.0 + 1, targetZ);
            }
            
            // Emergency safety check - prevent falling through ground completely
            if (this.body.position.y < 1.0) {
                this.body.position.y = 3.0;
                this.body.velocity.y = Math.max(0, this.body.velocity.y);
                // Also update visual position immediately
                this.position.set(targetX, 3.0 + 1, targetZ);
            }
        } else {
            // Fallback: direct movement without physics
            moveVector.multiplyScalar(delta);
            this.position.add(moveVector);
        }
        
        // When mouse look is active, camera is at player position with rotation
        // When not active, GameManager handles third-person follow
        if (this.isLocked) {
            // First-person view - camera at eye level
            this.camera.position.set(
                this.position.x,
                this.position.y,
                this.position.z
            );
        }
    }
}
