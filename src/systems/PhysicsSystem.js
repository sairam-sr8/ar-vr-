// PhysicsSystem - Handles physics simulation with cannon-es
import * as CANNON from 'cannon-es';

export class PhysicsSystem {
    constructor(scene) {
        this.scene = scene;
        
        // Create physics world
        this.world = new CANNON.World({
            gravity: new CANNON.Vec3(0, -9.82, 0) // Earth gravity
        });
        
        // Default material
        this.world.defaultMaterial = new CANNON.Material('default');
        
        // Contact material
        const defaultContactMaterial = new CANNON.ContactMaterial(
            this.world.defaultMaterial,
            this.world.defaultMaterial,
            {
                friction: 0.4,
                restitution: 0.3
            }
        );
        this.world.addContactMaterial(defaultContactMaterial);
        
        // Ground bodies
        this.groundBodies = [];
        
        console.log('✅ Physics system initialized!');
    }
    
    addGround(x, y, z, size) {
        // Create a thick box ground for reliable collision detection
        // The ground box top surface will be at Y=0 (ground level)
        const groundThickness = 1; // Thickness of ground
        const boxGround = new CANNON.Body({ mass: 0 }); // Static body
        boxGround.addShape(new CANNON.Box(new CANNON.Vec3(size/2, groundThickness/2, size/2)));
        // Position so top surface is at Y=0
        boxGround.position.set(x, y - groundThickness/2, z); // Center at y - half thickness
        
        // Use addBody method or add to bodies array (cannon-es API)
        if (typeof this.world.addBody === 'function') {
            this.world.addBody(boxGround);
        } else if (typeof this.world.add === 'function') {
            this.world.add(boxGround);
        } else {
            // Fallback: add to bodies array directly
            this.world.bodies.push(boxGround);
        }
        this.groundBodies.push(boxGround);
        
        // Also add a plane for extra safety
        const groundPlane = new CANNON.Plane();
        const planeBody = new CANNON.Body({ mass: 0 });
        planeBody.addShape(groundPlane);
        planeBody.position.set(x, y, z);
        planeBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
        
        if (typeof this.world.addBody === 'function') {
            this.world.addBody(planeBody);
        } else if (typeof this.world.add === 'function') {
            this.world.add(planeBody);
        } else {
            this.world.bodies.push(planeBody);
        }
        this.groundBodies.push(planeBody);
        
        console.log(`✅ Ground created with top surface at Y=${y}`);
    }
    
    addBody(mesh, mass = 0, shape = null) {
        // Create physics body from mesh
        if (!shape) {
            // Auto-detect shape from geometry
            if (mesh.geometry) {
                const geometry = mesh.geometry;
                if (geometry.type === 'BoxGeometry') {
                    const size = new CANNON.Vec3(
                        geometry.parameters.width / 2,
                        geometry.parameters.height / 2,
                        geometry.parameters.depth / 2
                    );
                    shape = new CANNON.Box(size);
                } else if (geometry.type === 'SphereGeometry') {
                    shape = new CANNON.Sphere(geometry.parameters.radius);
                } else if (geometry.type === 'CylinderGeometry') {
                    shape = new CANNON.Cylinder(
                        geometry.parameters.radiusTop,
                        geometry.parameters.radiusBottom,
                        geometry.parameters.height,
                        geometry.parameters.radialSegments || 8
                    );
                }
            }
        }
        
        if (!shape) {
            // Default box
            shape = new CANNON.Box(new CANNON.Vec3(0.5, 0.5, 0.5));
        }
        
        const body = new CANNON.Body({ mass });
        body.addShape(shape);
        body.position.set(
            mesh.position.x,
            mesh.position.y,
            mesh.position.z
        );
        
        // Use addBody method or add to bodies array (cannon-es API)
        if (typeof this.world.addBody === 'function') {
            this.world.addBody(body);
        } else if (typeof this.world.add === 'function') {
            this.world.add(body);
        } else {
            this.world.bodies.push(body);
        }
        
        // Store reference
        mesh.userData.physicsBody = body;
        body.userData.mesh = mesh;
        
        return body;
    }
    
    update(delta) {
        // Step physics simulation
        
        if (this.world && typeof this.world.step === 'function') {
            try {
                this.world.step(1/60, delta, 3);
                
                // Sync physics bodies with meshes - ONLY if they have mesh data
                if (this.world.bodies && Array.isArray(this.world.bodies)) {
                    this.world.bodies.forEach(body => {
                        // SAFE CHECK: Only sync if body exists, has userData, and has mesh
                        if (body && body.userData && body.userData.mesh) {
                            const mesh = body.userData.mesh;
                            // Extra safety check: make sure mesh is still valid
                            if (mesh && mesh.position && mesh.quaternion) {
                                mesh.position.copy(body.position);
                                mesh.quaternion.copy(body.quaternion);
                            }
                        }
                    });
                }
            } catch (error) {
                console.error('Physics update error:', error);
                // Don't crash - just skip physics this frame
            }
        }
    }
    
    removeBody(body) {
        if (body && body.userData && body.userData.mesh) {
            delete body.userData.mesh.userData.physicsBody;
        }
        
        // Use removeBody method or remove from bodies array (cannon-es API)
        if (typeof this.world.removeBody === 'function') {
            this.world.removeBody(body);
        } else if (typeof this.world.remove === 'function') {
            this.world.remove(body);
        } else {
            // Remove from bodies array
            const index = this.world.bodies.indexOf(body);
            if (index > -1) {
                this.world.bodies.splice(index, 1);
            }
        }
    }
}
