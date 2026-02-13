import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// Setup Scene
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050505, 0.02);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
document.getElementById('canvas-container').appendChild(renderer.domElement);

// --- Post Processing (Bloom) ---
const renderScene = new RenderPass(scene, camera);

const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
bloomPass.threshold = 0.2;
bloomPass.strength = 1.2;
bloomPass.radius = 0.5;

const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(bloomPass);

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
    depth: 3,
    bevelEnabled: true,
    bevelSegments: 5,
    bevelSize: 0.5,
    bevelThickness: 0.5
};

const geometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
geometry.center();
geometry.rotateZ(Math.PI);

// --- Crystal/Glass Material ---
const material = new THREE.MeshPhysicalMaterial({
    color: 0xff0040,
    emissive: 0x200010,
    metalness: 0.1,
    roughness: 0.1,
    transmission: 0.6,
    thickness: 2.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide
});

const heartMesh = new THREE.Mesh(geometry, material);
scene.add(heartMesh);
heartMesh.scale.set(0.15, 0.15, 0.15);

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0xffffff, 2, 50);
pointLight1.position.set(5, 5, 5);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0xff4d6d, 4, 50);
pointLight2.position.set(-5, -5, 5);
scene.add(pointLight2);

const backLight = new THREE.PointLight(0x00ffff, 2, 50);
backLight.position.set(0, 5, -5);
scene.add(backLight);

// --- Particle System ---
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 3000;
const posArray = new Float32Array(particlesCount * 3);

for (let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 60;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

const sprite = new THREE.TextureLoader().load('https://threejs.org/examples/textures/sprites/spark1.png');
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.15,
    color: 0xffaec9,
    map: sprite,
    transparent: true,
    alphaTest: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false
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

    if (!photoOverlay.classList.contains('hidden') && photoOverlay.classList.contains('visible')) {
        const rotateX = (event.clientY / window.innerHeight - 0.5) * 30;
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
const loveBtn = document.getElementById('love-btn');

let isPlaying = false;
let bubbleInterval;

// Play Music & Show Photo Flow
musicBtn.addEventListener('click', () => {
    if (!isPlaying) {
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

        audio.play().catch(error => {
            console.warn("Audio autoplay prevented or failed:", error);
            musicBtn.textContent = '⏸ Pause (No Music)';
        });

    } else {
        audio.pause();
        musicBtn.textContent = '🎵 Play Music';
        isPlaying = false;
        stopLoveBubbles();
    }
});

// Love World Interaction
loveBtn.addEventListener('click', () => {
    const loveWorld = document.getElementById('love-world');
    loveWorld.classList.add('visible');
    initLoveParticles();
});

const loveCloseBtn = document.getElementById('love-close-btn');
loveCloseBtn.addEventListener('click', () => {
    document.getElementById('love-world').classList.remove('visible');
});

// Love World Particles
function initLoveParticles() {
    const container = document.getElementById('love-particles');
    if (container.children.length > 0) return;

    const particleCount = 20;
    for (let i = 0; i < particleCount; i++) {
        const p = document.createElement('div');
        p.classList.add('particle');
        p.style.left = Math.random() * 100 + 'vw';
        p.style.animationDuration = (Math.random() * 5 + 5) + 's';
        p.style.animationDelay = (Math.random() * 5) + 's';
        p.style.opacity = Math.random() * 0.5 + 0.1;
        container.appendChild(p);
    }
}

closeBtn.addEventListener('click', () => {
    photoOverlay.classList.remove('visible');
    setTimeout(() => {
        photoOverlay.classList.add('hidden');
        mainOverlay.classList.remove('hidden');
    }, 500);

    photoCard.style.transform = `rotateX(0) rotateY(0)`;
});

function createBurst() {
    heartMesh.scale.set(0.25, 0.25, 0.25);
    bloomPass.strength = 3.0;
    setTimeout(() => { bloomPass.strength = 1.2; }, 200);
}

function triggerConfetti() {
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
        bubble.style.animationDuration = (Math.random() * 2 + 3) + 's';
        bubble.style.fontSize = (Math.random() * 2 + 1) + 'rem';

        document.body.appendChild(bubble);

        setTimeout(() => {
            bubble.remove();
        }, 5000);
    }, 800);
}

function stopLoveBubbles() {
    clearInterval(bubbleInterval);
}

function animate() {
    requestAnimationFrame(animate);

    const time = Date.now() * 0.001;

    const scale = 1 + Math.sin(time * 2.5) * 0.1;
    heartMesh.scale.lerp(new THREE.Vector3(scale * 0.15, scale * 0.15, scale * 0.15), 0.1);

    targetRotationY = mouseX * 0.001;
    targetRotationX = mouseY * 0.001;

    heartMesh.rotation.y += 0.05 * (targetRotationY - heartMesh.rotation.y);
    heartMesh.rotation.x += 0.05 * (targetRotationX - heartMesh.rotation.x);
    heartMesh.rotation.y += 0.005;

    camera.position.x += (Math.sin(time * 0.5) * 0.2 - camera.position.x) * 0.05;
    camera.position.y += (Math.cos(time * 0.5) * 0.2 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    pointLight1.position.x = Math.sin(time) * 5;
    pointLight1.position.z = Math.cos(time) * 5;

    pointLight2.position.x = Math.sin(time + 2) * -5;
    pointLight2.position.z = Math.cos(time + 2) * 5;

    particlesMesh.rotation.y = -time * 0.05;
    particlesMesh.rotation.x = time * 0.02;

    composer.render();
}

animate();

window.addEventListener('resize', () => {
    // Mobile Adjustment
    if (window.innerWidth < 768) {
        camera.position.z = 7;
    } else {
        camera.position.z = 5;
    }

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});

// Initial Mobile Check
if (window.innerWidth < 768) {
    camera.position.z = 7;
}
