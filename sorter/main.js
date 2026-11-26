import * as THREE from "./three.module.js";
import { OrbitControls } from "./OrbitControls.js";

let camera, scene, renderer, controls, material, plane;
const clock = new THREE.Clock();

// pointer in Normalized Device Coords (-1..1), then resolved to plane UV
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();

// smoothstep edges controlled by the wheel: x = min (edge0), y = max (edge1)
const stepEdges = new THREE.Vector2(0.0, 1.0);

const vertexShader = /* glsl */`
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const fragmentShader = /* glsl */`
vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
           -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
  + i.x + vec3(0.0, i1.x, 1.0 ));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
    dot(x12.zw,x12.zw)), 0.0);
  m = m*m ;
  m = m*m ;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float map(float value, float min1, float max1, float min2, float max2) {
  return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
}

    uniform sampler2D uTexture;
    uniform float uTime;
    uniform vec2 uMouse;      // 0..1 across the plane, (0,0) = bottom-left
    uniform vec2 uStep;       // x = smoothstep min edge, y = smoothstep max edge (wheel)
    varying vec2 vUv;
    void main() {
        float scale = uStep.x;
        vec2 uvf = vUv*scale;
        vec2 uv2 = vUv;
        float res = 90.;
        uvf = floor(uvf*res)/res;
        

        float noise= snoise((uvf*9.));
        float time = floor(uTime);
        float noiseOG= abs(snoise(uvf*9.));
        noise = abs(noise);            // [-1..1] -> [0..1] so the edges bite
        noise = step(noise,0.4);
        float noisedmouse = snoise(vec2(uStep.y,9.));
    
        //uv2 = min(vec2(noisedmouse),uv2);
        vec3 textu = texture(uTexture,vUv).rgb;

        uv2= abs(sin(uv2+noiseOG));
        uv2 = abs(sin(uv2+vec2(uStep.y-1.)));
        vec3 textu2 =  texture(uTexture,uv2).rgb;
       
        noise = sin(length(vUv*90.+noise+uTime));
        if(0.2<noise){
            textu=textu2;    
        }
     
        gl_FragColor = vec4(vec3(textu2),1.);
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
    controls.enabled=false
    const texture = new THREE.TextureLoader().load("./texture.jpg");

    material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
            uTexture: { value: texture },
            uTime: { value: 0 },
            uMouse: { value: new THREE.Vector2(0.5, 0.5) },
            uStep: { value: stepEdges },
        },
    });

    plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(plane);

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", onResize);
    onResize();
}

const hud = document.createElement("div");
hud.style.cssText =
    "position:fixed;left:12px;top:12px;z-index:10;font:12px/1.4 monospace;color:#0f0;background:rgba(0,0,0,.8);padding:6px 8px;border:1px solid #0f0;border-radius:4px;pointer-events:none";
document.body.appendChild(hud);

function updateHud() {
    hud.textContent =
        `min ${stepEdges.x.toFixed(3)}  max ${stepEdges.y.toFixed(3)}\n` +
        `wheel = max   shift+wheel = min`;
}
updateHud();

function onWheel(event) {
   

    const step = Math.sign(event.deltaY) * 0.03;

    if (event.shiftKey) {
        // hold Shift -> move the min edge, keep it below the max edge
        stepEdges.x += step;
    } else {
        // plain wheel -> move the max edge, keep it above the min edge
        stepEdges.y += step;
    }

  
}

function onPointerMove(event) {
    const rect = renderer.domElement.getBoundingClientRect();

    // client pixels -> NDC (-1..1), y flipped
    pointerNDC.x = ((event.clientX - rect.left) / rect.width) * 2.2 - 1;
    pointerNDC.y = -(((event.clientY - rect.top) / rect.height) * 2.2 - 1);

    raycaster.setFromCamera(pointerNDC, camera);
    const hit = raycaster.intersectObject(plane, false)[0];

    // hit.uv is already 0..1 across the plane surface, independent of
    // camera orbit/zoom/pan. Only update while the pointer is over the plane.
    if (hit && hit.uv) {
        material.uniforms.uMouse.value.copy(hit.uv);
    }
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
   
    renderer.render(scene, camera);
}

init();
animate();
