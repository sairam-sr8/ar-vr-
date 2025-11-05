// Simple GLTFLoader wrapper that works with local files
(function() {
    // Load GLTFLoader from CDN
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/js/loaders/GLTFLoader.js';
    
    script.onload = function() {
        if (typeof GLTFLoader !== 'undefined') {
            window.GLTFLoader = GLTFLoader;
            console.log('✅ GLTFLoader is ready!');
            // Trigger custom event
            window.dispatchEvent(new Event('gltfloader-ready'));
        }
    };
    
    script.onerror = function() {
        console.log('⚠️ Failed to load GLTFLoader from primary CDN');
        // Try fallback
        const fallback = document.createElement('script');
        fallback.src = 'https://threejs.org/examples/js/loaders/GLTFLoader.js';
        fallback.onload = function() {
            if (typeof GLTFLoader !== 'undefined') {
                window.GLTFLoader = GLTFLoader;
                console.log('✅ GLTFLoader loaded from fallback!');
                window.dispatchEvent(new Event('gltfloader-ready'));
            }
        };
        document.head.appendChild(fallback);
    };
    
    document.head.appendChild(script);
})();

