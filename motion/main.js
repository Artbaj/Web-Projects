import * as THREE from "./three.module.js";
import { OrbitControls } from "./OrbitControls.js";
import { GUI } from "./lil-gui.module.min.js";

let camera, scene, renderer, controls, material, sliderValue;
const clock = new THREE.Clock();

// --- template state ---------------------------------------------------
// lil-gui slider value, 0..1
const params = { slider: 0.0 };

// pointer position normalized across the viewport: (0,0) bottom-left .. (1,1) top-right
const mouse = new THREE.Vector2(0.5, 0.5);

// page scroll position normalized: 0 = top .. 1 = bottom
let scroll = 0;

const vertexShader = /* glsl */`
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 pos;
    uniform float y;
    uniform float uSlider;
    void main() {
        vUv = uv;
        pos = position;
        float treshold = step(0.1,pos.y);
        float displace = uSlider*sign(y);
        
        vec3 posModified = pos+vec3(0.,displace*treshold-0.5,0.);
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(posModified, 1.0);
      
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
    uniform float y;
    varying vec2 vUv;   
    varying vec3 vNormal;
    varying vec3 pos;
    void main() {
    
        float displace = uSlider - y;
        float val = clamp(displace / (2.0 * abs(y)) + 0.5, 0., 1.);
        gl_FragColor = vec4(vec3(val), 1.0);
       
    }
`;

function init() {
    const canvas = document.querySelector("#c");

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);
const aspect = canvas.clientWidth / canvas.clientHeight;
const frustumSize = 6; // controls how much of the scene is visible vertically

camera = new THREE.OrthographicCamera(
  (-frustumSize * aspect) / 2,
  (frustumSize * aspect) / 2,
  frustumSize / 2,
  -frustumSize / 2,
  0.1,
  1000
);
camera.position.set(0, 0, 3);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

    // left-drag orbit, wheel zoom, right-drag pan
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false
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
            y:{value:0}
        },
    });
    const radius = 0.5;
    const count = 10; 
    const height = 2.5
    const spheres = [];

    for (let n = 0; n < count; n++) {
        const sphereGeometry = new THREE.SphereGeometry(radius, 32, 17);

        const sphereTop = new THREE.Mesh(sphereGeometry, material);
        const sphereBottom = new THREE.Mesh(sphereGeometry, material);

        // stash each mesh's own y value
        sphereTop.userData.yOffset = height;
        sphereBottom.userData.yOffset = -height;

        // set the uniform to this mesh's value right before it's drawn
        sphereTop.onBeforeRender = function (renderer, scene, camera, geometry, mat) {
            mat.uniforms.y.value = this.userData.yOffset;
        };
        sphereBottom.onBeforeRender = function (renderer, scene, camera, geometry, mat) {
            mat.uniforms.y.value = this.userData.yOffset;
    };

    const x = -2 * radius * n + radius * (count - 1);
    sphereTop.position.set(x, height, 0);
    sphereBottom.position.set(x, -height, 0);
  

    scene.add(sphereTop);
    scene.add(sphereBottom);
    spheres.push(sphereTop);
    spheres.push(sphereBottom);
}
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onResize);
    onResize();
    initGui();
}

function initGui() {
    const gui = new GUI();
    gui.add(params, "slider", -2.5, 2.5, 0.001)
        .name("slider")
        .onChange((value) => {
            material.uniforms.uSlider.value = value;
            updateHud();
          
        });
}

// --- HUD: prints the slider / scroll / mouse values on screen ---------
const hud = document.createElement("div");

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
