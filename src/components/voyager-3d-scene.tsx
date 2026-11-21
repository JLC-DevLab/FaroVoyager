"use client";
import {useEffect,useRef,useState} from "react";
import * as THREE from "three";

type Props={className?:string;interactive?:boolean;progress?:number|null;act?:number};
const gold=0xc6a66e,steel=0x9aafc2;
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
 const verts:number[]=[],indices:number[]=[];const radial=72,rings=20,R=2.22;
 for(let k=0;k<=rings;k++){const r=R*k/rings;for(let j=0;j<=radial;j++){
  const theta=Math.PI*2*j/radial;verts.push(r*Math.cos(theta),r*Math.sin(theta),-.30*(r/R)*(r/R));
 }}
 for(let k=0;k<rings;k++)for(let j=0;j<radial;j++){const p=k*(radial+1)+j,q=p+radial+1;indices.push(p,q,p+1,q,q+1,p+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
 const dish=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0xc5cbd1,metalness:.77,roughness:.46,side:THREE.DoubleSide}));
 dish.position.set(0,.2,1.15);craft.add(dish);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(R,.045,9,96),bright);rim.position.copy(dish.position);rim.position.z-=.30;craft.add(rim);
 // Radial stiffening geometry and central feed assembly.
 for(let i=0;i<16;i++){const a=i*Math.PI/8;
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
 return new THREE.Points(geo,new THREE.PointsMaterial({color:0xcbdcff,size:.09,transparent:true,opacity,sizeAttenuation:true,depthWrite:false}));
}
export default function Voyager3DScene({className="",interactive=false,progress=null,act=2}:Props){
 const mount=useRef<HTMLDivElement|null>(null);const progressRef=useRef(progress);const actRef=useRef(act);const [failed,setFailed]=useState(false);
 useEffect(()=>{progressRef.current=progress;},[progress]);
 useEffect(()=>{actRef.current=act;},[act]);
 useEffect(()=>{
  const host=mount.current;if(!host)return;
  let renderer:THREE.WebGLRenderer;let disposed=false;let raf=0;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"high-performance"});}catch{queueMicrotask(()=>setFailed(true));return;}
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x020813,.0018);
  const camera=new THREE.PerspectiveCamera(40,1,.1,1000);camera.position.set(0,.15,16);camera.lookAt(.2,0,0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<650?1.25:1.65));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.45;
  renderer.setClearColor(0x020713,0);host.appendChild(renderer.domElement);
  const voyager=createVoyager();voyager.position.set(1.3,-.2,0);voyager.scale.setScalar(.96);scene.add(voyager);
  const lowPower=window.innerWidth<650;
  scene.add(stars(lowPower?680:1450,240,.88));scene.add(stars(lowPower?240:480,110,.4));
  const earthMaterial=new THREE.MeshStandardMaterial({color:0x185e9a,metalness:.05,roughness:.77,emissive:0x051324,emissiveIntensity:.3});
  const earth=new THREE.Mesh(new THREE.SphereGeometry(3.3,64,48),earthMaterial);earth.position.set(-7.5,-1.7,-12);scene.add(earth);
  const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(3.43,36,24),new THREE.MeshBasicMaterial({color:0x268bcb,transparent:true,opacity:.075,side:THREE.BackSide}));atmosphere.position.copy(earth.position);scene.add(atmosphere);
  const sunlight=new THREE.DirectionalLight(0xe2f2ff,4.2);sunlight.position.set(-4,8,9);scene.add(sunlight);
  const bounce=new THREE.DirectionalLight(0xffbb6e,2.0);bounce.position.set(5,-3,-5);scene.add(bounce);
  scene.add(new THREE.AmbientLight(0x7b95be,.58));
  const glow=new THREE.PointLight(0x78bfff,32,25);glow.position.set(-6,3,4);scene.add(glow);
  const light=new THREE.PointLight(0xffd99f,5,15);light.position.set(1.4,0,2);scene.add(light);
  const progressOrb=new THREE.Mesh(new THREE.SphereGeometry(.10,12,12),new THREE.MeshBasicMaterial({color:0xffdda1}));scene.add(progressOrb);
  const resize=()=>{if(disposed)return;const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.fov=w<600?54:40;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  let pageScroll=0;const trackScroll=()=>{const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);pageScroll=Math.min(1,Math.max(0,window.scrollY/max));};
  if(!interactive){window.addEventListener("scroll",trackScroll,{passive:true});trackScroll();}
  let pointerDown=false,oldX=0,oldY=0,dragX=0,dragY=0;
  const onDown=(e:PointerEvent)=>{if(!interactive)return;pointerDown=true;oldX=e.clientX;oldY=e.clientY;host.setPointerCapture(e.pointerId);};
  const onMove=(e:PointerEvent)=>{if(!pointerDown)return;dragX=Math.max(-.75,Math.min(.75,dragX+(e.clientX-oldX)*.004));dragY=Math.max(-.35,Math.min(.35,dragY+(e.clientY-oldY)*.004));oldX=e.clientX;oldY=e.clientY;};
  const onUp=()=>{pointerDown=false;};
  host.addEventListener("pointerdown",onDown);host.addEventListener("pointermove",onMove);host.addEventListener("pointerup",onUp);host.addEventListener("pointercancel",onUp);
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;const clock=new THREE.Clock();
  const positions=[new THREE.Vector3(-5,-.1,12),new THREE.Vector3(-2,.2,25),new THREE.Vector3(1.1,.1,11),new THREE.Vector3(-.9,.1,17)];
  const foci=[new THREE.Vector3(-7.5,-1.7,-12),new THREE.Vector3(-1,-.4,-3),new THREE.Vector3(.8,0,0),new THREE.Vector3(-.5,0,-2)];
  const aim=new THREE.Vector3(.2,0,0);
  const frame=()=>{
   if(disposed)return;
   const t=clock.getElapsedTime();
   voyager.rotation.y=-.42+dragX+(reduced?0:Math.sin(t*.09)*.075);
   voyager.rotation.x=-.20+dragY+(reduced?0:Math.sin(t*.13)*.025);
   voyager.position.y=-.2+(reduced?0:Math.sin(t*.25)*.075)+(interactive?0:pageScroll*.75);
   voyager.position.x=1.3+(interactive?0:pageScroll*1.8);
   const index=Math.max(0,Math.min(3,Math.floor(actRef.current)));
   const speed=reduced?.18:.035;
   camera.position.lerp(positions[index],speed);
   aim.lerp(foci[index],speed);
   camera.lookAt(aim);
   earth.rotation.y=reduced?0:t*.001;
   progressOrb.visible=progressRef.current!==null;
   if(progressRef.current!==null){progressOrb.position.set(-7+Math.max(0,Math.min(1,progressRef.current))*8,.9,1.8);}
   if(!document.hidden)renderer.render(scene,camera);
   if(!reduced||interactive)raf=requestAnimationFrame(frame);
  };
  frame();
  const canvas=renderer.domElement;const onLoss=(event:Event)=>{event.preventDefault();setFailed(true);};
  canvas.addEventListener("webglcontextlost",onLoss);
  return ()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();host.removeEventListener("pointerdown",onDown);host.removeEventListener("pointermove",onMove);host.removeEventListener("pointerup",onUp);host.removeEventListener("pointercancel",onUp);window.removeEventListener("scroll",trackScroll);canvas.removeEventListener("webglcontextlost",onLoss);
   scene.traverse(obj=>{if(obj instanceof THREE.Mesh||obj instanceof THREE.Points){obj.geometry.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];for(const m of mats)m.dispose();}});renderer.dispose();renderer.forceContextLoss();canvas.remove();
  };
 },[interactive]);
 return <div ref={mount} className={`voyager-webgl ${className}`} aria-label="Maqueta tridimensional artística de Voyager 1; arrastra para cambiar el ángulo de observación">
  {failed&&<div className="voyager-3d-fallback" role="status">Vista 3D no disponible en este dispositivo. Puedes seguir utilizando el observatorio y la telemetría.</div>}
 </div>;
}
