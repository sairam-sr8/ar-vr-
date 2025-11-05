# Upload Commands for AR Game Project

## Option 1: Upload to GitHub (Recommended)

### Step 1: Add all changes and commit
```powershell
cd "C:\Users\asus\Desktop\ar game"
git add .
git commit -m "Initial commit: AR Game project with 3D models and game systems"
```

### Step 2: Push to GitHub
```powershell
git push -u origin master
```

**Note:** If this is your first push, you might need to authenticate. Use:
- Personal Access Token (recommended)
- Or GitHub CLI: `gh auth login`

---

## Option 2: Deploy to Web Hosting Services

### Netlify (Free)
```powershell
# First, build the project
npm run build

# Then install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=dist
```

### Vercel (Free)
```powershell
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### GitHub Pages
```powershell
# Build the project
npm run build

# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json scripts:
# "deploy": "gh-pages -d dist"

# Deploy
npm run deploy
```

---

## Option 3: Upload via FTP/SFTP

### Using FileZilla or WinSCP (GUI)
1. Connect to your server
2. Upload the entire project folder
3. Make sure to upload `dist/` folder after building

### Using PowerShell (SCP)
```powershell
# Build first
npm run build

# Upload dist folder (replace with your server details)
scp -r dist/* username@yourserver.com:/path/to/website/
```

---

## Option 4: Package for Distribution

### Create ZIP file
```powershell
# Build the project
npm run build

# Create ZIP (Windows)
Compress-Archive -Path dist\* -DestinationPath ar-game-release.zip
```

---

## Quick Commands (All-in-One)

### For GitHub Upload:
```powershell
cd "C:\Users\asus\Desktop\ar game"
git add .
git commit -m "Initial commit: AR Game project"
git push -u origin master
```

### For Web Deployment:
```powershell
cd "C:\Users\asus\Desktop\ar game"
npm run build
npm install -g vercel
vercel --prod
```

---

## Current Status
- ✅ Git repository initialized
- ✅ Remote configured: https://github.com/sairam-sr8/ar-vr-.git
- ✅ Files staged for commit
- ⚠️  One modified file: `src/systems/PhysicsSystem.js` (needs to be added)

