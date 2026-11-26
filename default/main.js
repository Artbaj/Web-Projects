import * as THREE from "./three.module.js";
import { OrbitControls } from "./OrbitControls.js";
import { GUI } from "./lil-gui.module.min.js";

let camera, scene, renderer, controls, material, box;
const clock = new THREE.Clock();

// --- template state ---------------------------------------------------
// lil-gui slider value, 0..1
const params = { slider: 0.5 };

// pointer position normalized across the viewport: (0,0) bottom-left .. (1,1) top-right
const mouse = new THREE.Vector2(0.5, 0.5);

// page scroll position normalized: 0 = top .. 1 = bottom
let scroll = 0;

const vertexShader = /* glsl */`
    varying vec2 vUv;
    varying vec3 vNormal;
    void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

// Default fragment shader: just the dot product of the surface normal and
// an arbitrary point (uPoint). The other uniforms (slider/scroll/mouse/time/
// texture) are wired in and ready to use, just not consumed here yet.
const fragmentShader = /* glsl */`
    uniform sampler2D keith;
    uniform float uTime;
    uniform float uSlider;
    uniform float uScroll;
    uniform vec2 uMouse;
    uniform vec3 uPoint;

    varying vec2 vUv;
    varying vec3 vNormal;

    void main() {
        float d = dot(normalize(vNormal), normalize(uPoint));
        gl_FragColor = vec4(vec3(d), 1.0);
    }
`;

function init() {
    const canvas = document.querySelector("#c");

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    const aspect = canvas.clientWidth / canvas.clientHeight;
    camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 1000);
    camera.position.set(0, 0, 3);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

    // left-drag orbit, wheel zoom, right-drag pan
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const keith = new THREE.TextureLoader().load("./texture.jpg");

    material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
            keith: { value: keith },
            uTime: { value: 0 },
            uSlider: { value: params.slider },
            uScroll: { value: 0 },
            uMouse: { value: mouse },
            uPoint: { value: new THREE.Vector3(1, 1, 1) },
        },
    });

    box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
    scene.add(box);

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onResize);
    onResize();
    initGui();
}

function initGui() {
    const gui = new GUI();
    gui.add(params, "slider", 0, 1, 0.001)
        .name("slider")
        .onChange((value) => {
            material.uniforms.uSlider.value = value;
            updateHud();
        });
}

// --- HUD: prints the slider / scroll / mouse values on screen ---------
const hud = document.createElement("div");
hud.style.cssText =
    "position:fixed;left:12px;top:12px;z-index:10;font:12px/1.4 monospace;color:#0f0;background:rgba(0,0,0,.8);padding:6px 8px;border:1px solid #0f0;border-radius:4px;pointer-events:none";
document.body.appendChild(hud);

function updateHud() {
    hud.textContent =
        `slider ${params.slider.toFixed(3)}\n` +
        `scroll ${scroll.toFixed(3)}\n` +
        `mouse  ${mouse.x.toFixed(3)}, ${mouse.y.toFixed(3)}`;
}
updateHud();

function onPointerMove(event) {
    mouse.x = event.clientX / window.innerWidth;
    mouse.y = 1 - event.clientY / window.innerHeight;
    updateHud();
}

function onScroll() {
    const max = document.body.scrollHeight - window.innerHeight;
    scroll = max > 0 ? window.scrollY / max : 0;
    material.uniforms.uScroll.value = scroll;
    updateHud();
}

function onResize() {
    const canvas = renderer.domElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
}

function animate() {
    requestAnimationFrame(animate);
    material.uniforms.uTime.value = clock.getElapsedTime();
    controls.update();
    renderer.render(scene, camera);
}

init();
animate();
