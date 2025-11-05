// Main entry point - Bootstraps the game
import { GameManager } from './core/GameManager.js';

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎮 Initializing TimeWalk Museum...');
    const gameManager = new GameManager();
    window.gameManager = gameManager; // Make it accessible globally
    gameManager.init();
});
