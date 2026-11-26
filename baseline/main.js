import * as THREE from "./three.module.js";
import { OrbitControls } from "./OrbitControls.js";

let camera, scene, renderer, controls, material;
const clock = new THREE.Clock();

const vertexShader = /* glsl */`
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const fragmentShader = /* glsl */`
    uniform sampler2D uTexture;
    uniform float uTime;
    varying vec2 vUv;
    void main() {
  
        gl_FragColor = vec4(texture2D(1., vUv),1.);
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

    // OrbitControls: left-drag orbit, wheel zoom, right-drag pan
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const texture = new THREE.TextureLoader().load("./texture.jpg");

    material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
            uTexture: { value: texture },
            uTime: { value: 0 },
        },
    });

    const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(plane);

    window.addEventListener("resize", onResize);
    onResize();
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
