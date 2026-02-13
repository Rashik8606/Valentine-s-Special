import * as THREE from 'three';

// Setup Scene
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0c0c0c, 0.02);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.getElementById('canvas-container').appendChild(renderer.domElement);

// --- 3D Heart Geometry ---
const x = 0, y = 0;
const heartShape = new THREE.Shape();

heartShape.moveTo(x + 5, y + 5);
heartShape.bezierCurveTo(x + 5, y + 5, x + 4, y, x, y);
heartShape.bezierCurveTo(x - 6, y, x - 6, y + 7, x - 6, y + 7);
heartShape.bezierCurveTo(x - 6, y + 11, x - 3, y + 15.4, x + 5, y + 19);
heartShape.bezierCurveTo(x + 12, y + 15.4, x + 16, y + 11, x + 16, y + 7);
heartShape.bezierCurveTo(x + 16, y + 7, x + 16, y, x + 10, y);
heartShape.bezierCurveTo(x + 7, y, x + 5, y + 5, x + 5, y + 5);

const extrudeSettings = {
    depth: 2,
    bevelEnabled: true,
    bevelSegments: 4,
    bevelSize: 0.5,
    bevelThickness: 0.5
};

const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
geometry.center();
geometry.rotateZ(Math.PI);

const material = new THREE.MeshPhysicalMaterial({
    color: 0xff0040,
    emissive: 0x700020,
    roughness: 0.2,
    metalness: 0.5,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide
});

const heartMesh = new THREE.Mesh(geometry, material);
scene.add(heartMesh);
heartMesh.scale.set(0.15, 0.15, 0.15);

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0xffffff, 2);
pointLight1.position.set(5, 5, 5);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0xff4d6d, 3);
pointLight2.position.set(-5, -5, 5);
scene.add(pointLight2);

// --- Particle System ---
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 2000;
const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 50;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

const sprite = new THREE.TextureLoader().load('https://threejs.org/examples/textures/sprites/disc.png');
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.1,
    color: 0xffaec9,
    map: sprite,
    transparent: true,
    alphaTest: 0.5,
    blending: THREE.AdditiveBlending
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// --- Interaction & Animation ---
let mouseX = 0;
let mouseY = 0;
let targetRotationX = 0;
let targetRotationY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);

    // 3D Tilt Logic for Photo Card
    if (!photoOverlay.classList.contains('hidden') && photoOverlay.classList.contains('visible')) {
        const rotateX = (event.clientY / window.innerHeight - 0.5) * 30; // Max 15 deg tilt
        const rotateY = (event.clientX / window.innerWidth - 0.5) * 30;

        photoCard.style.transform = `rotateX(${-rotateX}deg) rotateY(${rotateY}deg)`;
    }
});

// UI Elements
const musicBtn = document.getElementById('music-btn');
const audio = document.getElementById('bg-music');
const mainOverlay = document.querySelector('.overlay');
const photoOverlay = document.getElementById('photo-overlay');
const closeBtn = document.getElementById('close-btn');
const photoCard = document.getElementById('photo-card');

let isPlaying = false;
let bubbleInterval;

// Play Music & Show Photo Flow
musicBtn.addEventListener('click', () => {
    if (!isPlaying) {
        // 1. Immediate Visual Transition
        musicBtn.textContent = '⏸ Pause Music';
        isPlaying = true;

        mainOverlay.classList.add('hidden');
        photoOverlay.classList.remove('hidden');
        setTimeout(() => {
            photoOverlay.classList.add('visible');
        }, 10);

        createBurst();
        triggerConfetti();
        startLoveBubbles();

        // 2. Audio
        audio.play().catch(error => {
            console.warn("Audio autoplay prevented or failed:", error);
            musicBtn.textContent = '⏸ Pause (No Music)';
        });

    } else {
        // Pause Logic
        audio.pause();
        musicBtn.textContent = '🎵 Play Music';
        isPlaying = false;
        stopLoveBubbles();
    }
});

// Close Button Logic
closeBtn.addEventListener('click', () => {
    photoOverlay.classList.remove('visible');
    setTimeout(() => {
        photoOverlay.classList.add('hidden');
        mainOverlay.classList.remove('hidden');
    }, 500);

    photoCard.style.transform = `rotateX(0) rotateY(0)`;
});

function createBurst() {
    heartMesh.scale.set(0.25, 0.25, 0.25); // Burst scale
}

// --- Confetti & Bubbles ---
function triggerConfetti() {
    // Check if confetti exists (loaded via CDN)
    if (window.confetti) {
        var duration = 3 * 1000;
        var end = Date.now() + duration;

        (function frame() {
            window.confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#ff4d6d', '#ff758c', '#ffffff']
            });
            window.confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#ff4d6d', '#ff758c', '#ffffff']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }
}

function startLoveBubbles() {
    if (bubbleInterval) clearInterval(bubbleInterval);

    bubbleInterval = setInterval(() => {
        const bubble = document.createElement('div');
        bubble.classList.add('love-bubble');
        bubble.innerHTML = '❤️';
        bubble.style.left = Math.random() * 100 + 'vw';
        bubble.style.animationDuration = (Math.random() * 2 + 3) + 's'; // 3-5s float
        bubble.style.fontSize = (Math.random() * 2 + 1) + 'rem';

        document.body.appendChild(bubble);

        // Remove after animation
        setTimeout(() => {
            bubble.remove();
        }, 5000);
    }, 800); // New bubble every 800ms
}

function stopLoveBubbles() {
    clearInterval(bubbleInterval);
}

// --- Animation Loop ---
function animate() {
    requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    // Heart Beat
    const scale = 1 + Math.sin(time * 2.5) * 0.1;
    heartMesh.scale.lerp(new THREE.Vector3(scale * 0.15, scale * 0.15, scale * 0.15), 0.1);

    // Rotation
    targetRotationY = mouseX * 0.001;
    targetRotationX = mouseY * 0.001;

    heartMesh.rotation.y += 0.05 * (targetRotationY - heartMesh.rotation.y);
    heartMesh.rotation.x += 0.05 * (targetRotationX - heartMesh.rotation.x);
    heartMesh.rotation.y += 0.005;

    particlesMesh.rotation.y = -time * 0.05;
    particlesMesh.rotation.x = time * 0.02;

    pointLight2.intensity = 2 + Math.sin(time * 3) * 1;

    renderer.render(scene, camera);
}

// Initial Autoplay Attempt removed by user request
// audio.play()...

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
