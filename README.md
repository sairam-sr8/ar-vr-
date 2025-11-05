# TimeWalk Museum - 3D Educational Game

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Three.js](https://img.shields.io/badge/Three.js-0.160.0-orange.svg)
![Vite](https://img.shields.io/badge/Vite-5.0.0-purple.svg)

A web-based 3D educational game built with **Three.js** and **cannon-es** physics engine. Explore different historical eras including the Dinosaur Age, Stone Age, Medieval Age, and Modern Age in an immersive 3D environment.

## 🎮 Game Features

- **Immersive 3D Environments**: Realistic pine forest environments with detailed 3D models
- **Interactive Dinosaurs**: Animated dinosaurs that roam and move in the world
- **First-Person Controls**: 360-degree mouse look with WASD/Arrow key movement
- **Physics Simulation**: Realistic gravity, collision detection, and player movement
- **Multiple Historical Eras**: Explore Dinosaur Age, Stone Age, Medieval Age, and Modern Age
- **GTA-Style UI**: Modern HUD with crosshair and mini-map
- **Interactive Objects**: Click on objects to learn more about them
- **Knowledge Crystals**: Collect crystals to unlock information

## 🛠️ Tech Stack

### Core Technologies
- **Three.js 0.160.0** - 3D rendering engine (WebGL)
- **cannon-es 0.20.0** - Physics simulation engine
- **Vite 5.0.0** - Build tool and development server
- **JavaScript ES6+** - Modern JavaScript with ES modules
- **HTML5 & CSS3** - UI structure and styling

### Architecture
- **Modular Design**: Separated into core systems (GameManager, PhysicsSystem, PlayerController, SceneManager)
- **ES Modules**: Modern JavaScript module system
- **GLB/GLTF Format**: Optimized 3D model loading

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v16.0.0 or higher)
   - Download from [nodejs.org](https://nodejs.org/)
   - Verify installation: `node --version`

2. **npm** (comes with Node.js)
   - Verify installation: `npm --version`

3. **Modern Web Browser**
   - Chrome/Edge (recommended)
   - Firefox
   - Safari

## 🚀 Installation

### Step 1: Clone or Download the Repository

If you have the project files, navigate to the project directory:

```bash
cd "ar game"
```

### Step 2: Install Dependencies

Install all required packages using npm:

```bash
npm install
```

This will install:
- `three` - Three.js 3D library
- `cannon-es` - Physics engine
- `vite` - Build tool (development dependency)

**Expected output:**
```
added 50 packages in 30s
```

### Step 3: Verify Installation

Check that `node_modules` folder exists and contains the dependencies:

```bash
ls node_modules/three
ls node_modules/cannon-es
```

## 🎯 Running the Application

### Development Mode (Recommended)

Start the development server with hot module reloading:

```bash
npm run dev
```

**What happens:**
- Vite starts a development server on `http://localhost:8000`
- Your browser should automatically open
- Code changes are automatically reloaded (Hot Module Replacement)

**Access the game:**
- Open your browser and go to: `http://localhost:8000`

### Production Build

To create an optimized production build:

```bash
npm run build
```

This creates a `dist` folder with optimized files.

**Preview production build:**
```bash
npm run preview
```

## 📁 Project Structure

```
ar game/
├── src/                          # Source code
│   ├── main.js                   # Application entry point
│   ├── core/
│   │   └── GameManager.js        # Central game controller
│   └── systems/
│       ├── PhysicsSystem.js      # Physics simulation
│       ├── PlayerController.js   # Player movement & controls
│       └── SceneManager.js      # Scene loading & management
├── models/                       # 3D model files
│   ├── trex.glb                  # Tyrannosaurus Rex model
│   ├── triceratops.glb          # Triceratops model
│   ├── pterodactyl.glb          # Pterodactyl model
│   ├── brachiosaurus.glb        # Brachiosaurus model
│   ├── velociraptor.glb         # Velociraptor model
│   └── pine-forest/             # Pine forest environment
│       └── source/
│           └── pine.glb          # Pine forest GLB file
├── index.html                   # Main HTML file
├── styles.css                   # UI styling
├── package.json                 # Dependencies & scripts
├── vite.config.js              # Vite configuration
└── README.md                    # This file
```

## 🎮 How to Play

### Controls

- **Movement**: 
  - `W` / `↑` - Move forward
  - `S` / `↓` - Move backward
  - `A` / `←` - Move left
  - `D` / `→` - Move right
- **Camera**: 
  - Move mouse to look around (360-degree rotation)
  - Click to lock pointer (first-person mode)
- **Interaction**: 
  - Click on objects to interact with them
  - Click on dinosaurs to learn about them

### Game Flow

1. **Start Screen**: Click "START" button
2. **Map Selection**: Choose your era (Dinosaur Age, Stone Age, etc.)
3. **Explore**: Move around and interact with objects
4. **Collect**: Gather knowledge crystals
5. **Learn**: Click on objects to read information

## 🔧 Troubleshooting

### Issue: "Cannot find module" errors

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### Issue: CORS errors when loading models

**Solution:**
- Make sure you're running through Vite (`npm run dev`)
- Don't open `index.html` directly with `file://` protocol
- Always use `http://localhost:8000`

### Issue: Pine forest or dinosaurs not visible

**Possible causes:**
1. **Models not loaded**: Check browser console for errors
2. **Wrong file paths**: Ensure model files are in `models/` folder
3. **CORS issues**: Use Vite dev server, not file://

**Solution:**
- Open browser DevTools (F12)
- Check Console tab for errors
- Verify model files exist in `models/` folder

### Issue: Player sinking into ground

**Solution:**
- Player physics body is set to Y=3.0 (above ground)
- If still sinking, check browser console for physics errors
- Ensure ground is properly added to physics world

### Issue: Ground shaking

**Solution:**
- Ground is locked to prevent shaking
- If shaking persists, check `PhysicsSystem.js` ground body settings
- Verify `ground.userData.locked = true` in `GameManager.js`

### Issue: Dinosaurs not moving

**Solution:**
- Dinosaurs should automatically roam
- Check console for animation errors
- Verify dinosaur models loaded successfully

### Issue: Port 8000 already in use

**Solution:**
```bash
# Change port in vite.config.js
# Or use a different port
npm run dev -- --port 3000
```

## 📦 Required 3D Models

The game requires the following GLB/GLTF model files in the `models/` folder:

- ✅ `trex.glb` - Tyrannosaurus Rex
- ✅ `triceratops.glb` - Triceratops
- ✅ `pterodactyl.glb` - Pterodactyl
- ✅ `brachiosaurus.glb` - Brachiosaurus
- ✅ `velociraptor.glb` - Velociraptor
- ✅ `pine-forest/source/pine.glb` - Pine forest environment

**Note**: If models are missing, the game will use fallback geometry (simple boxes).

## 🛠️ Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Code Structure

- **GameManager.js**: Central controller managing game state, scenes, and systems
- **PhysicsSystem.js**: Handles all physics simulation (gravity, collisions)
- **PlayerController.js**: Manages player movement and camera controls
- **SceneManager.js**: Handles scene loading and asset management

### Adding New Features

1. **New 3D Models**: Place `.glb` files in `models/` folder
2. **New Levels**: Add level loading logic in `GameManager.js`
3. **New Interactions**: Add raycasting logic in `GameManager.js`

## 📝 Browser Compatibility

- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ⚠️ Internet Explorer (not supported - requires ES6+)

## 🐛 Known Issues

- Ground locking may prevent some dynamic updates (by design to prevent shaking)
- Large models may cause performance issues on low-end devices
- Some models may need rotation adjustments for proper orientation

## 📄 License

This project is open source. Feel free to use and modify as needed.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

If you encounter any issues:

1. Check the **Troubleshooting** section above
2. Open browser DevTools (F12) and check Console for errors
3. Verify all dependencies are installed: `npm install`
4. Ensure you're running through Vite: `npm run dev`

## 🎯 Future Enhancements

- [ ] Mobile touch controls
- [ ] Multiplayer support
- [ ] More historical eras
- [ ] Enhanced graphics with post-processing
- [ ] Sound effects and background music
- [ ] Save/load game progress
- [ ] Leaderboards

## 📚 Additional Resources

- [Three.js Documentation](https://threejs.org/docs/)
- [cannon-es Documentation](https://github.com/pmndrs/cannon-es)
- [Vite Documentation](https://vitejs.dev/)
- [GLTF Format Specification](https://www.khronos.org/gltf/)

---

**Enjoy exploring the TimeWalk Museum! 🦖⚔️🚀**

