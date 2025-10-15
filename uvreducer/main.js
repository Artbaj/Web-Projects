
import{OrbitControls} from "./OrbitControls.js"
import { Clock, Light, Vector3 } from "./three.module.js";
import { EXRLoader } from './EXRLoader.js';
// import { GLTFLoader } from './GLTFLoader.js';



let camera, scene, renderer, canvas, light, controls,planeMat2,clock,uniformData,stickers,plane,color,planeMat,sound,listener
function init(){

    const canvas = document.querySelector('#c');
    scene = new THREE.Scene();
  THREE.ColorManagement.enabled = true;
    THREE.ColorManagement.legacyMode = true;
  const col2 = new THREE.Color(0x010440)
  const col1 = new THREE.Color(0xF25C5C)
const pcol = new THREE.Color(0xF1E6C3)
    const aspect = canvas.clientWidth / canvas.clientHeight;  // the canvas default
    const near = 0.1;
    const far = 1000;
    const axesHelper = new THREE.AxesHelper( 5 );
// scene.add( axesHelper );
var textureLoader = new EXRLoader();
    textureLoader.load("./park.exr", function(texture){
      texture.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = texture;
      scene.background = new THREE.Color(0x08094C);

    })
    
    camera = new THREE.PerspectiveCamera(50, aspect, near, far);
    camera.position.set(0,0,1);
    camera.lookAt(0,camera.position.y,0)
   
  
    renderer = new THREE.WebGLRenderer({canvas,antialias: true});
    renderer.toneMapping = THREE.ACESFilmicToneMapping

    // renderer.sortObjects = false;
    const ambient = new THREE.AmbientLight(0xffffff,0.4);
    const dir = new  THREE.DirectionalLight( 0xffffff, 0.8 );
    scene.add( dir);
    dir.position.set(0,5,10)
    scene.add(ambient);

    document.body.querySelector('.main').appendChild(renderer.domElement);

    controls = new OrbitControls( camera, renderer.domElement );
    controls.update();
    



    const image = new THREE.TextureLoader().load("./closed.png")
    const image2 =  new THREE.TextureLoader().load("./pressed.png")
    const image3 =  new THREE.TextureLoader().load("./flag.png")
    const image4 =  new THREE.TextureLoader().load("./mine.png")
    const image5 =  new THREE.TextureLoader().load("./keith.jpg")
    const image6 =  new THREE.TextureLoader().load("./brick.jpg")

    const images =[];
    images[0]=image;
    images[1]=image2
    images[2]=image3
    images[3]=image4
    images[4]=image5
    images[5]=image6
    clock= new THREE.Clock();
      clock.running=true;
      uniformData={
      u_time:{
        type:'f',
        value: clock.getElapsedTime(),
      },
      aspectR:{
        value:window.innerHeight / window.innerWidth
        },
        user_y:{
          value:0
        },
        user_x:{
          value:0
        },
        light:{
          value: new THREE.Vector3(0.,0.,0.)
        },
        colL:{
          value:col1
        },
        colD:{
          value:col2
        },
        pcol:{
          value:pcol
        },
        image:{
          value:[
            images[0],
            images[1],
            images[2],
            images[3],
            images[4],
            images[5]
          
          ]
        },
        image2:{
          value:image
        }
        
       

      }
    const render =() =>{
      uniformData.u_time.value = clock.getElapsedTime();
      window.requestAnimationFrame(render)
   
  }
  render();

 


const halftoneG = new THREE.PlaneGeometry(1,1,1024,1024)
const halftoneMat =  new THREE.ShaderMaterial({
  uniforms:uniformData,
  side:THREE.DoubleSide,
  transparent:true,
  wireframe:false,
  vertexShader:`varying vec2 vUv;
  uniform float u_time;
   float PI = 3.14159265359;
  varying vec3 pos;
  varying float noise;
  uniform float user_x;
  uniform float user_y;
  varying vec3 Vnormal;
  uniform vec3 light;
 varying float noise2;
 
 
  float map(float value, float min1, float max1, float min2, float max2) {
    return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
  }
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
  float snoise(vec3 v){ 
    const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
    const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
  
  // First corner
    vec3 i  = floor(v + dot(v, C.yyy) );
    vec3 x0 =   v - i + dot(i, C.xxx) ;
  
  // Other corners
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min( g.xyz, l.zxy );
    vec3 i2 = max( g.xyz, l.zxy );
  
    //  x0 = x0 - 0. + 0.0 * C 
    vec3 x1 = x0 - i1 + 1.0 * C.xxx;
    vec3 x2 = x0 - i2 + 2.0 * C.xxx;
    vec3 x3 = x0 - 1. + 3.0 * C.xxx;
  
  // Permutations
    i = mod(i, 289.0 ); 
    vec4 p = permute( permute( permute( 
               i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
             + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
  
  // Gradients
  // ( N*N points uniformly over a square, mapped onto an octahedron.)
    float n_ = 1.0/7.0; // N=7
    vec3  ns = n_ * D.wyz - D.xzx;
  
    vec4 j = p - 49.0 * floor(p * ns.z *ns.z);  //  mod(p,N*N)
  
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)
  
    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
  
    vec4 b0 = vec4( x.xy, y.xy );
    vec4 b1 = vec4( x.zw, y.zw );
  
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
  
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
  
    vec3 p0 = vec3(a0.xy,h.x);
    vec3 p1 = vec3(a0.zw,h.y);
    vec3 p2 = vec3(a1.xy,h.z);
    vec3 p3 = vec3(a1.zw,h.w);
  
  //Normalise gradients
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
  
  // Mix final noise value
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), 
                                  dot(p2,x2), dot(p3,x3) ) );
  }
  void main(){
    vec4 result;
    pos = position;
    vUv = uv;
    Vnormal = normal;
    vec3 pos = vec3(position.x,position.y,position.z);
  
    
    gl_Position = projectionMatrix
    *modelViewMatrix
    *vec4(pos, 1.0);

  }
  `, fragmentShader:`
  varying vec2 vUv;
  varying vec3 pos;
  uniform float u_time;
  uniform float aspectR;
  uniform float user_x;
  uniform float user_y;
  varying vec3 Vnormal;
  varying vec3 scaledPos;
  uniform vec3 light;
  uniform vec3 colL;
  uniform vec3 colD;
  uniform sampler2D image[5];
  varying float noise;
  varying float noise2;
 
  uniform vec3 pcol;
  vec3 palette( in float t, in vec3 a, in vec3 b, in vec3 c, in vec3 d )
{
  return a + b*cos( 6.28318*(c*t+d) );
}

const mat2 myt = mat2(.12121212, .13131313, -.13131313, .12121212);
const vec2 mys = vec2(1e4, 1e6);

vec2 rhash(vec2 uv) {
  uv *= myt;
  uv *= mys;
  return fract(fract(uv / mys) * uv);
}

vec3 hash(vec3 p) {
  return fract(sin(vec3(dot(p, vec3(1.0, 57.0, 113.0)),
                        dot(p, vec3(57.0, 113.0, 1.0)),
                        dot(p, vec3(113.0, 1.0, 57.0)))) *
               43758.5453);
}

float voronoi2d(const in vec2 point) {
  vec2 p = floor(point);
  vec2 f = fract(point);
  float res = 5.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 b = vec2(i, j);
      vec2 r = vec2(b) - f + rhash(p + b);
      res += 1. / pow(dot(r, r), 15.);
    }
  }
  return pow(9. / res, 0.0625/2.);
}


vec3 RGBtoHCV(in vec3 rgb)
{
const float EPSILON = 1e-10;
    // RGB [0..1] to Hue-Chroma-Value [0..1]
    // Based on work by Sam Hocevar and Emil Persson
    vec4 p = (rgb.g < rgb.b) ? vec4(rgb.bg, -1., 2. / 3.) : vec4(rgb.gb, 0., -1. / 3.);
    vec4 q = (rgb.r < p.x) ? vec4(p.xyw, rgb.r) : vec4(rgb.r, p.yzx);
    float c = q.x - min(q.w, q.y);
    float h = abs((q.w - q.y) / (6. * c + EPSILON) + q.z);
    return vec3(h, c, q.x);
}

vec2 rotate(vec2 v, float a) {
	float s = sin(a);
	float c = cos(a);
	mat2 m = mat2(c, s, -s, c);
	return m * v;
}

vec3 NeonColorsP(float t) {
    return clamp((((vec3(0,-3.39,-3.65)*t+vec3(0,5.26,7.87))*t+vec3(-.33,-1.04,-4.42))*t+vec3(.44,-1.62,.7))*t+vec3(.69,.95,.27),0.,1.);
}

  void main(){    
  vec3 finalCol;
  float timing = (sin(u_time/15.)+1.);
  timing = pow(timing,2.);
    float scale = 100.*timing;
    vec2 Nuv = vUv*scale;
  
    vec2 Puv = floor(vUv*scale)/scale;
    vec3 texture1 = texture2D(image[4], vec2(vUv.x,vUv.y)).xyz;

    float delay =1.01;
    float amnt = 3.;
      float noise = voronoi2d(vUv*vec2(amnt,amnt)+u_time/10.);
      float noiseg = voronoi2d(vUv*delay*vec2(amnt,amnt)+u_time/10.);
       float noiseb = voronoi2d((vUv/delay)*vec2(amnt,amnt)+u_time/10.);
      // noise = pow(noise,5.);
      noise = smoothstep(.8,0.1,noise)*5.+0.2;
            noiseg = smoothstep(.8,0.1,noiseg)*5.+0.2;
                  noiseb = smoothstep(.8,0.1,noiseb)*5.+0.2;

       float circ = sin(length(vec2(Nuv.x+noise*5.,Nuv.y+u_time)));
         float circg = sin(length(vec2(Nuv.x+noiseg*5.,Nuv.y+u_time)));
           float circb = sin(length(vec2(Nuv.x+noiseb*5.,Nuv.y+u_time)));

       circ = step(circ,texture1.x);
         circg = step(circg,texture1.x);
           circb = step(circb,texture1.x);
          
    float prefin = pow(length(vec3(circ,circb,circg)),3.);
    vec3 color =  NeonColorsP(prefin);

    gl_FragColor = vec4(vec3(color),1.);
 
  }`
})



const halftoneMat2 = new THREE.MeshPhysicalMaterial({
  color:0xff0000,
  metalness:.0,
  roughness:1,
  reflectivity:0.,
  clearcoat:0.,
  flatShading:true,



})
halftoneMat2.onBeforeCompile = (shader)=>{
  // shader.uniforms.progress = {value:0};
 
  shader.uniforms={ ...shader.uniforms, ...uniformData}
  console.log(shader.uniforms.u_time)
 
  shader.vertexShader = shader.vertexShader.replace(
    `#include <clipping_planes_pars_vertex>`,
    `#include <clipping_planes_pars_vertex>


varying vec2 vUv;
  uniform float u_time;

  varying vec3 pos;
  varying float noise;
  uniform float user_x;
  uniform float user_y;
  varying vec3 Vnormal;
  uniform vec3 light;
 varying float noise2;
 varying float userpos;
 

  


  const mat2 myt = mat2(.12121212, .13131313, -.13131313, .12121212);
const vec2 mys = vec2(0., 0.);

vec2 rhash(vec2 uv) {
  uv *= myt;
  uv *= mys;
  return fract(fract(uv / mys) * uv);
}

vec3 hash(vec3 p) {
  return fract(
      sin(vec3(dot(p, vec3(1.0, 57.0, 113.0)), dot(p, vec3(57.0, 113.0, 1.0)),
               dot(p, vec3(113.0, 1.0, 57.0)))) *
      43758.5453);
}

vec3 voronoi3d(const in vec3 x) {
  vec3 p = floor(x);
  vec3 f = fract(x);

  float id = 0.0;
  vec2 res = vec2(100.);
  for (int k = -1; k <= 1; k++) {
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec3 b = vec3(float(i), float(j), float(k));
        vec3 r = vec3(b) - f + hash(p + b);
        float d = dot(r, r);

        float cond = max(sign(res.x - d), 0.0);
        float nCond = 1.0 - cond;

        float cond2 = nCond * max(sign(res.y - d), 0.0);
        float nCond2 = 1.0 - cond2;

        id = (dot(p + b, vec3(1.0, 5.0, 13.0)) * cond) + (id * nCond);
        res = vec2(d, res.x) * cond + res * nCond;

        res.y = cond2 * d + nCond2 * res.y;
      }
    }
  }

  return vec3(sqrt(res), abs(id));
} `,
      
     
    ),
    shader.vertexShader = shader.vertexShader.replace(
       `#include <project_vertex>`,
      `

    vec4 result;
    pos = position;
    vUv = uv;
    Vnormal = normal;
    vec3 pos = vec3(position.x,position.y,position.z);
    noise2 = voronoi3d(vec3(vUv*5.,u_time/50.)).x;
      vec3 roz = voronoi3d(vec3(vUv*5.,u_time/50.));
    
    noise2*=-1.;
    noise2++;
    
    noise2 = pow(noise2,3.);
     
     pos.z+=noise2/9.;
      userpos = length(vUv-vec2(0.5)-vec2(-user_x,-user_y));
      userpos = smoothstep(1.,0.,userpos);
       noise2+=userpos*9.;
     vec4 mvPosition = vec4(vec3(pos), 1.0 );
            mvPosition = modelViewMatrix * mvPosition;
            gl_Position = projectionMatrix * mvPosition;
  
    
  `, )
  shader.fragmentShader = shader.fragmentShader.replace( 
     `#include <common>`,
      `#include <common>
  varying vec2 vUv;
  varying vec3 pos;
  uniform float u_time;
  uniform float aspectR;
  uniform float user_x;
  uniform float user_y;
  varying vec3 Vnormal;
  varying vec3 scaledPos;
  uniform vec3 light;
  uniform vec3 colL;
  uniform vec3 colD;
  uniform sampler2D image[5];
  varying float noise;
  varying float noise2;
 varying float userpos;
  uniform vec3 pcol;
  vec3 NeonColorsP(float t) {
  return clamp((((vec3(0,-3.39,-3.65)*t+vec3(0,5.26,7.87))*t+vec3(-.33,-1.04,-4.42))*t+vec3(.44,-1.62,.7))*t+vec3(.69,.95,.27),0.,1.);
}
 ` ),
    shader.fragmentShader = shader.fragmentShader.replace(
      `#include <normal_fragment_maps>`,
      `#include <normal_fragment_maps>

      float scale = 15.;
      float wave = sin((vUv.x*userpos+u_time/15.)*scale+cos(vUv.y*scale+noise2*userpos)+noise2);
      wave = pow(wave,2.);
      vec3 col=NeonColorsP(0.2);
          
          
        
      diffuseColor.rgb = vec3(col*userpos/5.);
      
      `
    )
    halftoneMat2.userData.shader = shader;
  }


const brickMat =  new THREE.ShaderMaterial({
  uniforms:uniformData,
  side:THREE.DoubleSide,
  transparent:true,
  wireframe:false,
  vertexShader:`varying vec2 vUv;
  uniform float u_time;
   float PI = 3.14159265359;
  varying vec3 pos;
  varying float noise;
  uniform float user_x;
  uniform float user_y;
  varying vec3 Vnormal;
  uniform vec3 light;
 varying float noise2;
 
 
  float map(float value, float min1, float max1, float min2, float max2) {
    return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
  }
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
  float snoise(vec3 v){ 
    const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
    const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
  
  // First corner
    vec3 i  = floor(v + dot(v, C.yyy) );
    vec3 x0 =   v - i + dot(i, C.xxx) ;
  
  // Other corners
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min( g.xyz, l.zxy );
    vec3 i2 = max( g.xyz, l.zxy );
  
    //  x0 = x0 - 0. + 0.0 * C 
    vec3 x1 = x0 - i1 + 1.0 * C.xxx;
    vec3 x2 = x0 - i2 + 2.0 * C.xxx;
    vec3 x3 = x0 - 1. + 3.0 * C.xxx;
  
  // Permutations
    i = mod(i, 289.0 ); 
    vec4 p = permute( permute( permute( 
               i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
             + i.y + vec4(0.0, i1.y, i2.y, 1.0 )) 
             + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
  
  // Gradients
  // ( N*N points uniformly over a square, mapped onto an octahedron.)
    float n_ = 1.0/7.0; // N=7
    vec3  ns = n_ * D.wyz - D.xzx;
  
    vec4 j = p - 49.0 * floor(p * ns.z *ns.z);  //  mod(p,N*N)
  
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)
  
    vec4 x = x_ *ns.x + ns.yyyy;
    vec4 y = y_ *ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
  
    vec4 b0 = vec4( x.xy, y.xy );
    vec4 b1 = vec4( x.zw, y.zw );
  
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
  
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
  
    vec3 p0 = vec3(a0.xy,h.x);
    vec3 p1 = vec3(a0.zw,h.y);
    vec3 p2 = vec3(a1.xy,h.z);
    vec3 p3 = vec3(a1.zw,h.w);
  
  //Normalise gradients
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
  
  // Mix final noise value
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), 
                                  dot(p2,x2), dot(p3,x3) ) );
  }
  void main(){
    vec4 result;
    pos = position;
    vUv = uv;
    Vnormal = normal;
    vec3 pos = vec3(position.x,position.y,position.z);
  
    
    gl_Position = projectionMatrix
    *modelViewMatrix
    *vec4(pos, 1.0);

  }
  `, fragmentShader:`
  varying vec2 vUv;
  varying vec3 pos;
  uniform float u_time;
  uniform float aspectR;
  uniform float user_x;
  uniform float user_y;
  varying vec3 Vnormal;
  varying vec3 scaledPos;
  uniform vec3 light;
  uniform vec3 colL;
  uniform vec3 colD;
  uniform sampler2D image[6];
  varying float noise;
  varying float noise2;
 
  uniform vec3 pcol;

  vec3 palette( in float t, in vec3 a, in vec3 b, in vec3 c, in vec3 d )
{
  return a + b*cos( 6.28318*(c*t+d) );
}


vec3 RGBtoHCV(in vec3 rgb)
{
const float EPSILON = 1e-10;
    // RGB [0..1] to Hue-Chroma-Value [0..1]
    // Based on work by Sam Hocevar and Emil Persson
    vec4 p = (rgb.g < rgb.b) ? vec4(rgb.bg, -1., 2. / 3.) : vec4(rgb.gb, 0., -1. / 3.);
    vec4 q = (rgb.r < p.x) ? vec4(p.xyw, rgb.r) : vec4(rgb.r, p.yzx);
    float c = q.x - min(q.w, q.y);
    float h = abs((q.w - q.y) / (6. * c + EPSILON) + q.z);
    return vec3(h, c, q.x);
}

vec2 rotate(vec2 v, float a) {
	float s = sin(a);
	float c = cos(a);
	mat2 m = mat2(c, s, -s, c);
	return m * v;
}

vec3 NeonColorsP(float t) {
  return clamp((((vec3(0,-3.39,-3.65)*t+vec3(0,5.26,7.87))*t+vec3(-.33,-1.04,-4.42))*t+vec3(.44,-1.62,.7))*t+vec3(.69,.95,.27),0.,1.);
}

  void main(){    
float PI =  3.14159265359;
    float scale = 2.;
    vec2 Nuv = fract(vUv*scale);
    vec2 Puv = floor(vUv*scale*16.)/(scale*16.);
    vec2 rUv = fract(rotate(vUv,PI/2.)*scale);
    vec3 texture1 = texture2D(image[4], fract(Puv)).xyz;
    vec3 texture2 = texture2D(image[5], Nuv).xyz;
    vec3 finalCol = texture1*texture2;


   
    
    gl_FragColor = vec4(vec3(finalCol),1.);
 
  }`
})
const halftone = new THREE.Mesh(halftoneG,halftoneMat)
scene.add(halftone);

}
 
function resizeRendererToDisplaySize(renderer) {
    const canvas = renderer.domElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const needResize = canvas.width !== width || canvas.height !== height;
    if (needResize) {
      renderer.setSize(width, height, false);
    
    }
    return needResize;
  };

function animate(){ 
    requestAnimationFrame(animate);


    renderer.render(scene, camera);
 
    controls.update();
    if (resizeRendererToDisplaySize(renderer)) {
      canvas = renderer.domElement;
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
      
    };



}
init()

animate();
const logKey = (e) =>{
  const mouseX= (2*e.clientX/canvas.clientWidth)-1
  const mouseY = (2*e.clientY/canvas.clientHeight)-1
  uniformData.user_x.value = -mouseX
  uniformData.user_y.value = mouseY;


}


document.addEventListener('mousemove', logKey);
