
import{OrbitControls} from "./OrbitControls.js"
import { Clock } from "./three.module.js";
import { EXRLoader } from './EXRLoader.js';




let camera, scene, renderer, canvas, light, controls,planeMat2,clock,uniformData,stickers,plane,color
function init(){

    const canvas = document.querySelector('#c');
    scene = new THREE.Scene();
  THREE.ColorManagement.enabled = true;
    THREE.ColorManagement.legacyMode = true;

  const width = canvas.clientWidth;
  const height = canvas.clientHeight
    const aspect = canvas.clientWidth / canvas.clientHeight;  // the canvas default
    const near = 0.1;
    const far = 1000;

    camera = new THREE.PerspectiveCamera(50, aspect, near, far);
    
    //  camera = new THREE.OrthographicCamera( width / - 2, width / 2, height / 2, height / - 2, 1, 1000 );
    camera.position.set(0,0,2);
  

    renderer = new THREE.WebGLRenderer({canvas,antialias: true});
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    // renderer.sortObjects = false;
    const ambient = new THREE.AmbientLight(0xffffff,0.4);
    const dir = new  THREE.DirectionalLight( 0xffffff, 0.8 );
    scene.add( dir);
    dir.position.set(0,5,10)
    scene.add(ambient);
   renderer.setClearColor(0x000000, 0)
    document.body.querySelector('.main').appendChild(renderer.domElement);

    controls = new OrbitControls( camera, renderer.domElement );
    controls.update();
   controls.enableZoom = false
    controls.enablePan=false



    clock= new THREE.Clock();
      clock.running=true;
      uniformData={
      u_time:{
        type:'f',
        value: clock.getElapsedTime(),
      },
      aspectR:{
        value:canvas.clientWidth / canvas.clientHeight
        },
        user_x:{
          value:0
        },
        user_y:{
          value:0
        },
        campos:{
          value:new THREE.Vector3(camera.position.x)
        },

        camQuat:{
          value:camera.quaternion
        },
        scrollV:{
          value:2
        },
        keys:{
          value:new THREE.Vector3(0,0)
        }
        



      }
    const render =() =>{
      uniformData.u_time.value = clock.getElapsedTime();
      window.requestAnimationFrame(render)
  
  }

  render();
  const planeG = new THREE.PlaneGeometry(2*aspect,2,16,16);
   const planeMat =  new THREE.ShaderMaterial({
    uniforms:uniformData,
    side:THREE.DoubleSide,
    wireframe:false,
    vertexShader:`varying vec2 vUv;
    uniform float u_time;
     float PI = 3.14159265359;
   
    void main(){
      vec4 result;
     vec3 pos = position;
      vUv = uv;
      
  
      gl_Position = projectionMatrix
      *modelViewMatrix
      *vec4(pos, 1.0);
    }
    `, fragmentShader:`
    varying vec2 vUv;
    uniform float u_time;
    uniform float aspectR;
    uniform vec3 campos;
    uniform vec4 camQuat;
    uniform float fi;
    uniform float teta;
    uniform float scrollV;
    uniform vec3 keys;
    vec4 map(vec3 p,vec3 v);
    float sinDist(float time);
    mat4 rotationMatrix(vec3 axis, float angle) {
      axis = normalize(axis);
      float s = sin(angle);
      float c = cos(angle);
      float oc = 1.0 - c;
      
      return mat4(oc * axis.x * axis.x + c,           oc * axis.x * axis.y - axis.z * s,  oc * axis.z * axis.x + axis.y * s,  0.0,
                  oc * axis.x * axis.y + axis.z * s,  oc * axis.y * axis.y + c,           oc * axis.y * axis.z - axis.x * s,  0.0,
                  oc * axis.z * axis.x - axis.y * s,  oc * axis.y * axis.z + axis.x * s,  oc * axis.z * axis.z + c,           0.0,
                  0.0,                                0.0,                                0.0,                                1.0);
  }
  
  vec3 rotate(vec3 v, vec3 axis, float angle) {
    mat4 m = rotationMatrix(axis, angle);
    return (m * vec4(v, 1.0)).xyz;
  }
  float sinDist(float time,vec3 v){
    float d;
    for(float i=1.;i<6.;i++){
      d=sin(v.x)*cos(v.y);
    }
    return d;
}
    
    float sdSphere( vec3 p, float s )
    {
      return length(p)-s;
    }

    float sdBox( vec3 p, vec3 b )
{
  vec3 q = abs(p) - b;
  return length(max(q,0.0)) + min(max(q.x,max(q.y,q.z)),0.0);
}

float sdPlane( vec3 p, vec3 n, float h )
{
  // n must be normalized
  return dot(p,n) + h-sinDist(u_time,p);
}

float opSmoothUnion( float d1, float d2, float k )
{
    float h = clamp( 0.5 + 0.5*(d2-d1)/k, 0.0, 1.0 );
    return mix( d2, d1, h ) - k*h*(1.0-h);
}

float smin( float a, float b, float k )
{
    k *= 2.0;
    float x = (b-a)/k;
    float g = 0.5*(x+sqrt(x*x+1.0));
    return b - k * g;
}
vec3 quatRotate(vec3 p,vec4 q){
  vec3 p2;
  p2.x = p.x*(q.x*q.x+q.w*q.w-q.y*q.y-q.z*q.z)+p.y*(2.*q.x*q.y-2.*q.w*q.z)+p.z*(2.*q.x*q.z+2.*q.w*q.y);
  p2.y = p.x*(2.*q.w*q.z+2.*q.x*q.y)+p.y*(q.w*q.w-q.x*q.x+q.y*q.y-q.z*q.z)+ p.z*(-2.*q.w*q.x+2.*q.y*q.z);
  p2.z = p.x*(-2.*q.w*q.y+2.*q.x*q.z)+p.y*(2.*q.w*q.x+2.*q.y*q.z)+p.z*(q.w*q.w-q.x*q.x-q.y*q.y+q.z*q.z);
  
  return p2;
}
vec3 repeated( vec3 p, float s )
{
    vec3 p2 = p ;
    return p2;
}


vec3 StarryNightColorsP(float t) {
  return clamp((((vec3(4.93,0,-14.8)*t+vec3(-8.68,-1.09,36.43))*t+vec3(2.56,1.85,-27.3))*t+vec3(2.25,.22,6.77))*t+vec3(-.02,.03,-.1),0.,1.);
}
    vec4 map(vec3 p){
     vec3 Npos = quatRotate(p,camQuat);


      vec3 planeVec = quatRotate(vec3(0.,1.,0.),camQuat);

      planeVec = normalize(planeVec);
     //Npos = sin(Npos);
     Npos = sin(Npos)*abs(cos(u_time/10.+2.)+0.1);
     vec3 oxmove = keys;
     planeVec -=oxmove;
      oxmove = quatRotate(oxmove,camQuat);
    Npos-=oxmove;
    

  
    Npos = repeated(Npos,1.);
      float box = sdBox(Npos,vec3(.2));
      float sphere = sdSphere(Npos+vec3(0.,0.0,0.),0.2);


      float plane = sdPlane(p,planeVec,2.);
     
      float shape = smin(box,sphere,0.3);
       vec3 color = mix(vec3(1.,1.,1.),vec3(1.,0.,0.),shape);
      return vec4(shape,color);
     
    }

    vec3 calcNormal( in vec3 p ) // for function f(p)
    {
        const float eps = 0.0001; // or some other value
        const vec2 h = vec2(eps,0);
        return normalize( vec3(map(p+h.xyy).x - map(p-h.xyy).x,
                               map(p+h.yxy).x - map(p-h.yxy).x,
                               map(p+h.yyx).x - map(p-h.yyx).x ) );
    }
    vec2 calcUv(vec3 eye, vec3 normal) {
      vec3 reflected = reflect(eye, normal);
      float m = 2.8284271247461903 * sqrt( reflected.z+1.0 );
      return reflected.xy / m + 0.5;
    }

    void main(){    
      vec2 nUv = vUv-vec2(.5);//do zmiany
      nUv*=vec2(aspectR,1.);
      vec3 camPos = vec3(0.,0.,2.);
     float factor = scrollV/length(camPos);
     camPos*=factor;
 
     camPos;
      vec3 diffcol;
      float depth;
      vec3 ray = normalize(vec3(nUv,-1.));
      vec3 rayPos = camPos;
      float t = 0.;
      float tMax = 1500.;
      for (int i=0;i<1024;++i){
        vec3 pos = camPos+t*ray;
     
        float h = map(pos).x;
         diffcol = map(pos).yzw;
        if(h<0.00001||t>tMax) break;
        t+=h;

      }
    vec4 col = vec4(0.);
   
    if(t<tMax){
      vec3 pos = camPos+t*ray;
 
      vec3 Vnormal = calcNormal(pos);
   vec2 rUv = calcUv(pos,Vnormal);
    rUv = fract(rUv*100.);
    float rcirc = length(rUv-vec2(0.5));
 
      vec3 light = normalize(vec3(1.,1.,1.));
      rcirc = step(rcirc,0.3*dot(light,Vnormal));
      col = vec4(vec3(max(dot(light,Vnormal),0.2))*Vnormal,1.);
   

    }
vec3 colF = StarryNightColorsP(col.y);
      gl_FragColor = vec4(vec3(col ),1.);
    }`
  })
 
//   }
   plane = new THREE.Mesh(planeG,planeMat);
  scene.add(plane); 
 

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
    plane.quaternion.copy(camera.quaternion)
    controls.update();
    if (resizeRendererToDisplaySize(renderer)) {
      canvas = renderer.domElement;
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
      
    };
    const time = uniformData.u_time.value
    uniformData.campos.value = new THREE.Vector3(camera.position.x,camera.position.y,camera.position.z)
    uniformData.camQuat.value = camera.quaternion;
  
    

}
init()

animate();
const logKey = (e) =>{
  const mouseX= (2*e.clientX/canvas.clientWidth)-1
  const mouseY = (2*e.clientY/canvas.clientHeight)-1
  uniformData.user_x.value = -mouseX
  uniformData.user_y.value = mouseY;

  
}
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
function colorC(secColor){
  var docStyle = getComputedStyle(document.documentElement);
  color = docStyle.getPropertyValue("--Bg-col")
 
  gsap.to(color,{secColor,duration:1})

}

function scroll(e){
  if(e.wheelDelta<0){
    uniformData.scrollV.value+=0.5
  }
  else if(e.wheelDelta>0){
    uniformData.scrollV.value-=0.5
  }
}
document.addEventListener('mousemove', logKey);
document.addEventListener('wheel',scroll )
document.addEventListener('keydown', function(e) {

  if(e.key=="ArrowLeft"){//left

    uniformData.keys.value.x-=.1
  }
  else if(e.key=="ArrowRight"){//right
    uniformData.keys.value.x+=.1
  }
  else if(e.key=="ArrowUp"){
    uniformData.keys.value.y+=.1
  }
  else if(e.key=="ArrowDown"){
    uniformData.keys.value.y-=.1
  }
  else if(e.key=="."){
    uniformData.keys.value.z+=1;
  }
  else if(e.key==","){
    uniformData.keys.value.z-=1;
  }
});