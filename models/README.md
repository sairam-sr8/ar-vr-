# 3D Models Folder

✅ YOUR MODELS ARE HERE! 
Files found:
- trex.glb ✅
- triceratops.glb ✅
- pterodactyl.glb ✅
- brachiosaurus.glb ✅
- velociraptor.glb ✅

**TO SEE YOUR 3D MODELS IN THE GAME:**

## Supported Formats
- **.glb** (recommended - binary GLTF, smaller file size)
- **.gltf** (text-based GLTF with separate texture files)

## How to Add Models

1. Download or create 3D dinosaur models in GLTF/GLB format
2. Save them in this `models` folder with these exact names:
   - `trex.glb` - For Tyrannosaurus Rex
   - `triceratops.glb` - For Triceratops  
   - `pterodactyl.glb` - For Pterodactyl
   - `brachiosaurus.glb` - For Brachiosaurus
   - `velociraptor.glb` - For Velociraptor

3. The game will automatically load them if they exist!
   - If models are found → Uses your 3D models
   - If models not found → Uses simple geometry (fallback)

## Where to Get Free 3D Models

- **Sketchfab** - https://sketchfab.com (search for "dinosaur gltf")
- **Poly Haven** - https://polyhaven.com/models
- **Free3D** - https://free3d.com
- **TurboSquid** - https://www.turbosquid.com (free models available)

## Model Requirements

- Format: GLTF or GLB
- Scale: Models will be auto-scaled, but reasonably sized models work best
- Textures: Include textures if possible for better visuals
- Polygons: Keep under 50k polygons per model for performance

## Example Structure

```
ar game/
  ├── models/
  │   ├── trex.glb
  │   ├── triceratops.glb
  │   ├── pterodactyl.glb
  │   ├── brachiosaurus.glb
  │   └── velociraptor.glb
  ├── index.html
  ├── game.js
  └── styles.css
```

Happy modeling! 🦖

