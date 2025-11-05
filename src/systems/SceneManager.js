// SceneManager - Handles scene loading and management
import * as THREE from 'three';

export class SceneManager {
    constructor(scene, gltfLoader) {
        this.scene = scene;
        this.gltfLoader = gltfLoader;
        this.loadedScenes = {};
    }
    
    async loadScene(path, name) {
        try {
            const gltf = await this.gltfLoader.loadAsync(path);
            this.loadedScenes[name] = gltf.scene;
            return gltf.scene;
        } catch (error) {
            console.error(`Failed to load scene ${name}:`, error);
            return null;
        }
    }
    
    addToScene(object) {
        this.scene.add(object);
    }
    
    removeFromScene(object) {
        this.scene.remove(object);
    }
    
    clearScene() {
        // Remove all objects except lights and camera
        const toRemove = [];
        this.scene.traverse((child) => {
            if (child.type !== 'Light' && child.type !== 'PerspectiveCamera' && child.type !== 'AmbientLight' && child.type !== 'DirectionalLight' && child.type !== 'HemisphereLight') {
                toRemove.push(child);
            }
        });
        toRemove.forEach(obj => {
            if (obj.parent === this.scene) {
                this.scene.remove(obj);
            }
        });
    }
}
