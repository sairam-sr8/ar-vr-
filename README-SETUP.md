# TimeWalk Museum - Setup Instructions

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

This will:
- Start Vite dev server on `http://localhost:8000`
- Automatically open in your browser
- Enable hot module replacement (auto-reload on changes)

### 3. Play the Game!
- Click "START" button
- Click on the dinosaur level
- Click on the game canvas to enable mouse look (360 rotation)
- Use WASD or Arrow Keys to move
- Click on dinosaurs to see info
- Collect 3 knowledge crystals

## 🎮 Controls

- **Mouse Click on Canvas**: Enable mouse look (360 rotation)
- **WASD / Arrow Keys**: Move player
- **Mouse Movement**: Rotate camera (when mouse look is active)
- **ESC**: Exit mouse look mode
- **Click Objects**: Interact with dinosaurs and crystals

## 📁 Project Structure

```
ar game/
├── src/
│   ├── main.js                 # Entry point
│   ├── core/
│   │   └── GameManager.js      # Main game controller
│   └── systems/
│       ├── PlayerController.js # Player movement & mouse look
│       ├── PhysicsSystem.js    # Physics simulation
│       └── SceneManager.js     # Scene loading
├── models/
│   ├── pine-forest/           # Forest environment
│   └── *.glb                   # Dinosaur models
├── index.html
├── styles.css
├── package.json
└── vite.config.js
```

## 🎯 Features

✅ **Modular Architecture**: Clean, organized code structure
✅ **Physics Engine**: Realistic movement with cannon-es
✅ **360 Mouse Look**: Full camera rotation control
✅ **3D Models**: GLB/GLTF model loading
✅ **Pine Forest**: Realistic forest environment
✅ **Dinosaur Models**: Your 3D dinosaur models
✅ **Interactions**: Click to interact with objects

## 🔧 Build for Production

```bash
npm run build
```

Output will be in `dist/` folder.

## 📝 Notes

- Models must be in `models/` folder
- Pine forest is loaded from `models/pine-forest/source/pine.glb`
- Dinosaurs are loaded from `models/*.glb`
- Make sure to run `npm install` first!

## 🐛 Troubleshooting

**Models not loading?**
- Make sure you're using `npm run dev` (Vite server)
- Check browser console for errors
- Verify model files exist in `models/` folder

**Mouse look not working?**
- Click on the game canvas first
- Make sure browser allows pointer lock
- Check console for errors

**Physics not working?**
- Make sure `cannon-es` is installed (`npm install`)
- Check browser console for errors
