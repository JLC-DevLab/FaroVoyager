"use client";
import {useEffect,useRef,useState} from "react";
import * as THREE from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {DRACOLoader} from "three/addons/loaders/DRACOLoader.js";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";

type FocusTarget="voyager"|"earth"|"sun";
type Props={className?:string;interactive?:boolean;progress?:number|null;act?:number;focus?:FocusTarget};
const gold=0xd4b177,steel=0xb2bdc7;
function beam(a:THREE.Vector3,b:THREE.Vector3,r:number,material:THREE.Material){
 const d=new THREE.Vector3().subVectors(b,a),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),material);
 m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;
}
function createVoyager(){
 const craft=new THREE.Group();
 const aluminum=new THREE.MeshStandardMaterial({color:steel,metalness:.9,roughness:.31,side:THREE.DoubleSide});
 const bright=new THREE.MeshStandardMaterial({color:0xe3e2d9,metalness:.75,roughness:.27,side:THREE.DoubleSide});
 const foil=new THREE.MeshStandardMaterial({color:gold,metalness:.75,roughness:.39,side:THREE.DoubleSide});
 const black=new THREE.MeshStandardMaterial({color:0x19222b,metalness:.4,roughness:.75});
 const dark=new THREE.MeshStandardMaterial({color:0x333f4b,metalness:.65,roughness:.36});
 // 3.7-m high-gain antenna: dish paraboloid with inward curvature.
 const verts:number[]=[],indices:number[]=[];const radial=96,rings=28,R=2.22;
 for(let k=0;k<=rings;k++){const r=R*k/rings;for(let j=0;j<=radial;j++){
  const theta=Math.PI*2*j/radial;verts.push(r*Math.cos(theta),r*Math.sin(theta),-.30*(r/R)*(r/R));
 }}
 for(let k=0;k<rings;k++)for(let j=0;j<radial;j++){const p=k*(radial+1)+j,q=p+radial+1;indices.push(p,q,p+1,q,q+1,p+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
 const dish=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xc5cbd1,metalness:.83,roughness:.32,side:THREE.DoubleSide}));
 dish.position.set(0,.2,1.15);craft.add(dish);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(R,.045,9,96),bright);rim.position.copy(dish.position);rim.position.z-=.30;craft.add(rim);
 // Radial stiffening geometry and central feed assembly.
 for(let i=0;i<24;i++){const a=i*Math.PI/12;
  const outer=new THREE.Vector3(R*Math.cos(a),.2+R*Math.sin(a),.85);
  const inner=new THREE.Vector3(.18*Math.cos(a),.2+.18*Math.sin(a),1.13);
  craft.add(beam(inner,outer,.012,aluminum));
 }
 const feedPoint=new THREE.Vector3(0,.2,2.25);
 for(let i=0;i<3;i++){const a=2*Math.PI*i/3;craft.add(beam(new THREE.Vector3(1.28*Math.cos(a),.2+1.28*Math.sin(a),1.05),feedPoint,.027,bright));}
 const feed=new THREE.Mesh(new THREE.CylinderGeometry(.15,.19,.28,16),foil);feed.rotation.x=Math.PI/2;feed.position.copy(feedPoint);craft.add(feed);
 // Main bus is behind the reflector.
 const mainBus=new THREE.Mesh(new THREE.BoxGeometry(1.28,1.05,1.28),foil);mainBus.position.set(0,-.08,-1.05);craft.add(mainBus);
 const rear=new THREE.Mesh(new THREE.BoxGeometry(1.36,.14,1.36),dark);rear.position.set(0,-.62,-1.05);craft.add(rear);
 for(let i=-2;i<=2;i++){const strip=new THREE.Mesh(new THREE.BoxGeometry(.018,1.08,1.3),black);strip.position.set(i*.22,-.075,-1.05);craft.add(strip);}
 for(let i=0;i<4;i++){const px=i%2===0?-.56:.56,py=i<2?-.50:.36;const panel=new THREE.Mesh(new THREE.BoxGeometry(.20,.18,.24),bright);panel.position.set(px,py,-1.11);craft.add(panel);}
 // Magnetometer / instrument booms and truss struts.
 const b1=new THREE.Vector3(.4,-.19,-1.4),e1=new THREE.Vector3(5.75,-1.08,-2.95);
 craft.add(beam(b1,e1,.045,aluminum));
 for(let i=0;i<10;i++){const t=i/10;const at=b1.clone().lerp(e1,t);craft.add(beam(at,new THREE.Vector3(at.x,at.y+.20,at.z+.08),.014,bright));}
 const b2=new THREE.Vector3(-.35,-.22,-1.25),e2=new THREE.Vector3(-4.2,-2.55,-2.3);
 craft.add(beam(b2,e2,.055,bright));
 // RTGs attached along a boom, identifiable cylindrical fin stacks.
 for(let i=0;i<3;i++){const p=b2.clone().lerp(e2,.45+i*.18);const rtg=new THREE.Group();
 const cylinder=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.62,14),dark);cylinder.rotation.z=Math.PI/2;rtg.add(cylinder);
 for(let j=0;j<10;j++){const fin=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.022,16),aluminum);fin.rotation.z=Math.PI/2;fin.position.x=(j-4.5)*.058;rtg.add(fin);}
 rtg.position.copy(p);rtg.rotation.z=-.4;craft.add(rtg);
 }
 const optics=new THREE.Mesh(new THREE.BoxGeometry(.54,.38,.5),dark);optics.position.set(.8,-.55,-1.55);craft.add(optics);
 const lens=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.15,24),black);lens.rotation.x=Math.PI/2;lens.position.set(.8,-.55,-1.19);craft.add(lens);
 craft.rotation.set(-.20,-.42,.12);return craft;
}
function stars(count:number,range:number,opacity:number){
 let seed=1948;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const values=new Float32Array(count*3);
 for(let i=0;i<count;i++){const theta=random()*Math.PI*2,phi=Math.acos(2*random()-1),r=range*(.6+.4*random());
 values[i*3]=r*Math.sin(phi)*Math.cos(theta);values[i*3+1]=r*Math.sin(phi)*Math.sin(theta);values[i*3+2]=r*Math.cos(phi);}
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(values,3));
 return new THREE.Points(geo,new THREE.PointsMaterial({color:0xcbdcff,size:opacity>.5?1.8:1.05,transparent:true,opacity,sizeAttenuation:false,depthWrite:false}));
}

// Earth is intentionally an unresolved pale-blue light point as viewed from Voyager 1.
// This is an artistic locator, not a textured planetary disc or a scale-accurate ephemeris.
function paleBlueDotTexture(){
 const canvas=document.createElement("canvas");canvas.width=128;canvas.height=128;
 const ctx=canvas.getContext("2d");if(!ctx)return null;
 const g=ctx.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,"rgba(237,250,255,1)");
 g.addColorStop(.065,"rgba(169,219,255,.99)");
 g.addColorStop(.12,"rgba(105,175,249,.54)");
 g.addColorStop(.29,"rgba(50,115,226,.12)");
 g.addColorStop(1,"rgba(25,77,157,0)");
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
function solarCorona(){
 const canvas=document.createElement("canvas");canvas.width=256;canvas.height=256;
 const ctx=canvas.getContext("2d");if(!ctx)return null;
 const g=ctx.createRadialGradient(128,128,0,128,128,128);
 g.addColorStop(0,"rgba(255,255,248,1)");g.addColorStop(.035,"rgba(255,244,198,.98)");g.addColorStop(.11,"rgba(252,200,117,.58)");
 g.addColorStop(.32,"rgba(238,157,85,.19)");g.addColorStop(.7,"rgba(183,114,80,.035)");g.addColorStop(1,"rgba(100,68,62,0)");
 ctx.fillStyle=g;ctx.fillRect(0,0,256,256);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}

export default function Voyager3DScene({className="",interactive=false,progress=null,act=2,focus="voyager"}:Props){
 const mount=useRef<HTMLDivElement|null>(null);const progressRef=useRef(progress);const actRef=useRef(act);const focusRef=useRef<FocusTarget>(focus);const [failed,setFailed]=useState(false);
 useEffect(()=>{progressRef.current=progress;},[progress]);
 useEffect(()=>{actRef.current=act;},[act]);
 useEffect(()=>{focusRef.current=focus;},[focus]);
 useEffect(()=>{
  const host=mount.current;if(!host)return;
  let renderer:THREE.WebGLRenderer;let disposed=false;let raf=0;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"high-performance"});}catch{queueMicrotask(()=>setFailed(true));return;}
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x020813,.00022);
  const camera=new THREE.PerspectiveCamera(40,1,.1,1000);camera.position.set(0,.3,10);camera.lookAt(.8,0,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<650?1.35:1.8));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  renderer.setClearColor(0x020713,0);host.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enabled=interactive;controls.enableDamping=true;controls.dampingFactor=.055;controls.enablePan=false;
  controls.rotateSpeed=.58;controls.zoomSpeed=.8;controls.minDistance=2.7;controls.maxDistance=160;
  controls.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN};
  renderer.domElement.style.touchAction=interactive?"none":"auto";
  let activeFocus:FocusTarget|null=null;
  let voyager=createVoyager();voyager.position.set(2.1,-.3,0);voyager.scale.setScalar(1.11);scene.add(voyager);
  let officialModelLoaded=false;
  // The NASA GLB has substantially more accurate geometry than the procedural fallback.
  const glbLoader=new GLTFLoader();
  const draco=new DRACOLoader();
  draco.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
  glbLoader.setDRACOLoader(draco);
  glbLoader.load("/api/voyager-model",(asset)=>{
   if(disposed)return;
   const nasaScene=asset.scene;
   const bounds=new THREE.Box3().setFromObject(nasaScene);
   const dimensions=bounds.getSize(new THREE.Vector3());
   if(!Number.isFinite(dimensions.length())||dimensions.length()===0)return;
   const center=bounds.getCenter(new THREE.Vector3());
   nasaScene.position.sub(center);
   const model=new THREE.Group();
   model.add(nasaScene);
   model.scale.setScalar(8.7/Math.max(dimensions.x,dimensions.y,dimensions.z));
   model.position.set(2.2,-.15,0);
   model.rotation.set(-.23,.38,.11);
   scene.remove(voyager);
   voyager.traverse(obj=>{if(obj instanceof THREE.Mesh){obj.geometry.dispose();const materials=Array.isArray(obj.material)?obj.material:[obj.material];for(const mat of materials)mat.dispose();}});
   voyager=model;
   officialModelLoaded=true;
   scene.add(voyager);
   host.dataset.model="nasa";
   window.dispatchEvent(new CustomEvent("faro-voyager-model",{detail:"nasa"}));
  },undefined,()=>{if(!disposed){host.dataset.model="procedural";window.dispatchEvent(new CustomEvent("faro-voyager-model",{detail:"procedural"}));}});

  const lowPower=window.innerWidth<650;
  const farStars=stars(lowPower?1900:4800,230,.97);const nearStars=stars(lowPower?450:1100,115,.53);scene.add(farStars,nearStars);
  // Both points are placed far beyond the spacecraft and close in apparent direction.
  // Coordinates are deliberately illustrative; actual orbital ephemerides are not encoded in the 3D scene.
  const earthPosition=new THREE.Vector3(12,4.8,-106);
  const sunPosition=new THREE.Vector3(10,5.4,-126);
  const blueDotMap=paleBlueDotTexture();
  const earth=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8),new THREE.MeshBasicMaterial({color:0xc3e9ff,toneMapped:false}));
  earth.position.copy(earthPosition);scene.add(earth);
  let earthHalo:THREE.Sprite|null=null;
  if(blueDotMap){
   earthHalo=new THREE.Sprite(new THREE.SpriteMaterial({map:blueDotMap,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));
   earthHalo.position.copy(earthPosition);earthHalo.scale.set(2.3,2.3,1);scene.add(earthHalo);
  }
  const solarMap=solarCorona();
  let sunSprite:THREE.Sprite|null=null;
  if(solarMap){sunSprite=new THREE.Sprite(new THREE.SpriteMaterial({map:solarMap,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));sunSprite.position.copy(sunPosition);sunSprite.scale.set(8,8,1);scene.add(sunSprite);}
  const sunCore=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),new THREE.MeshBasicMaterial({color:0xfff3d4,toneMapped:false}));sunCore.position.copy(sunPosition);scene.add(sunCore);
  const sunlight=new THREE.DirectionalLight(0xffdfab,5.2);sunlight.position.set(13,10,8);scene.add(sunlight);
  const bounce=new THREE.DirectionalLight(0x81b7e6,1.15);bounce.position.set(5,-3,-5);scene.add(bounce);
  scene.add(new THREE.AmbientLight(0x7586ad,.33));
  const glow=new THREE.PointLight(0x78bfff,32,25);glow.position.set(-6,3,4);scene.add(glow);
  const light=new THREE.PointLight(0xffd99f,5,15);light.position.set(1.4,0,2);scene.add(light);
  const progressOrb=new THREE.Mesh(new THREE.SphereGeometry(.10,12,12),new THREE.MeshBasicMaterial({color:0xffdda1}));scene.add(progressOrb);
  const resize=()=>{if(disposed)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.fov=w<600?57:40;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  let pageScroll=0;const trackScroll=()=>{const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);pageScroll=Math.min(1,Math.max(0,window.scrollY/max));};
  if(!interactive){window.addEventListener("scroll",trackScroll,{passive:true});trackScroll();}
  // OrbitControls owns dragging and pinch zoom; mouse drift remains visual-only.
  const dragX=0,dragY=0;let mouseX=0,mouseY=0;
  const onGlobalPointer=(e:PointerEvent)=>{if(e.pointerType!=="mouse")return;mouseX=(e.clientX/window.innerWidth-.5)*2;mouseY=(e.clientY/window.innerHeight-.5)*2;};
  window.addEventListener("pointermove",onGlobalPointer,{passive:true});
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;const clock=new THREE.Clock();
  const positions=[new THREE.Vector3(.0,.5,10.4),new THREE.Vector3(-2,.3,23),new THREE.Vector3(1.2,.5,8.5),new THREE.Vector3(-.6,.3,14)];
  const foci=[new THREE.Vector3(.4,0,0),new THREE.Vector3(-1,-.4,-7),new THREE.Vector3(1.6,0,0),new THREE.Vector3(.2,0,-1)];
  const aim=new THREE.Vector3(.4,0,0);
  const frame=()=>{
   if(disposed)return;
   const t=clock.getElapsedTime();
   voyager.rotation.y=(officialModelLoaded?.38:-.28)+dragX+(reduced?0:Math.sin(t*.12)*.11);
   voyager.rotation.x=(officialModelLoaded?-.23:-.14)+dragY+(reduced?0:Math.sin(t*.17)*.035);
   voyager.position.y=(officialModelLoaded?-.15:-.3)+(reduced?0:Math.sin(t*.22)*.09)+(interactive?0:pageScroll*.75);
   voyager.position.x=(officialModelLoaded?2.2:2.1)+(interactive?0:pageScroll*1.8);
   if(interactive){
    const selected=focusRef.current;
    if(selected!==activeFocus){
     const target=selected==="voyager"?new THREE.Vector3(2.15,-.1,0):selected==="earth"?earthPosition.clone():sunPosition.clone();
     const distance=selected==="voyager"?12:selected==="earth"?26:56;
     controls.target.copy(target);
     camera.position.copy(target).add(new THREE.Vector3(distance*.4,distance*.15,distance));
     camera.lookAt(target);
     activeFocus=selected;
     controls.saveState();
    }
    controls.update();
   }else{
    const index=Math.max(0,Math.min(3,Math.floor(actRef.current)));
    const speed=reduced?.18:.035;
    camera.position.lerp(positions[index],speed);
    aim.lerp(foci[index],speed);
    if(!reduced){camera.position.x+=mouseX*.003;camera.position.y-=mouseY*.002;}
    camera.lookAt(aim);
   }
   // Subtle twinkle only; the distant blue point must never swell into a close-up globe.
   if(earthHalo)earthHalo.material.opacity=reduced?.92:.89+Math.sin(t*.38)*.055;
   if(!reduced){farStars.rotation.y=t*.00014;nearStars.rotation.y=-t*.00026;if(sunSprite)sunSprite.material.opacity=.93+Math.sin(t*.5)*.045;}
   progressOrb.visible=progressRef.current!==null;
   if(progressRef.current!==null){progressOrb.position.set(-7+Math.max(0,Math.min(1,progressRef.current))*8,.9,1.8);}
   if(!document.hidden)renderer.render(scene,camera);
   raf=requestAnimationFrame(frame);
  };
  frame();
  const canvas=renderer.domElement;const onLoss=(event:Event)=>{event.preventDefault();setFailed(true);};
  canvas.addEventListener("webglcontextlost",onLoss);
  return ()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener("scroll",trackScroll);window.removeEventListener("pointermove",onGlobalPointer);canvas.removeEventListener("webglcontextlost",onLoss);
   controls.dispose();
   scene.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.Points){obj.geometry.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];for(const m of mats)m.dispose();}});blueDotMap?.dispose();solarMap?.dispose();draco.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();
  };
 },[interactive]);
 return <div ref={mount} className={`voyager-webgl ${className}`} aria-label="Maqueta tridimensional artística de Voyager 1; arrastra para cambiar el ángulo de observación">
  {failed&&<div className="voyager-3d-fallback" role="status">Vista 3D no disponible en este dispositivo. Puedes seguir utilizando el observatorio y la telemetría.</div>}
 </div>;
}
