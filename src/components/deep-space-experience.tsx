"use client";
import { useEffect, useRef, useState } from "react";
import type { VoyagerTelemetry } from "@/lib/horizons";

type Props={telemetry:VoyagerTelemetry|null;echoProgress:number|null;message:string|null};
function formatDistance(km:number){return new Intl.NumberFormat("es-ES",{maximumFractionDigits:0}).format(km);}
function timeLight(seconds:number){const whole=Math.round(seconds);return `${Math.floor(whole/3600)} h ${String(Math.floor(whole%3600/60)).padStart(2,"0")} m ${String(whole%60).padStart(2,"0")} s`;}
const stars=Array.from({length:105},(_,i)=>{
 const x=((i*2537+113)**2%997)/9.97,y=((i*1619+79)**2%881)/8.81;
 return {x,y,alpha:.24+(i%7)*.085,size:i%13===0?1.45:.45+(i%3)*.25};
});
export default function DeepSpaceExperience({telemetry,echoProgress,message}:Props){
 const [open,setOpen]=useState(false);
 const closeRef=useRef<HTMLButtonElement|null>(null);
 useEffect(()=>{if(!open)return;
  const previous=document.activeElement as HTMLElement|null;
  const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};
  document.addEventListener("keydown",onKey);document.body.style.overflow="hidden";
  closeRef.current?.focus();
  return ()=>{document.removeEventListener("keydown",onKey);document.body.style.overflow="";previous?.focus?.();};
 },[open]);
 return <>
  <section className="deep-preview" aria-label="Experiencia inmersiva Silencio del espacio profundo">
   <div className="deep-preview-content">
    <span className="deep-eyebrow">EXPERIENCIA INMERSIVA · 01</span>
    <h2>El silencio del<br/><em>espacio profundo.</em></h2>
    <p>Un pequeño mensaje, una sonda solitaria y una distancia que la luz tarda aproximadamente un día en recorrer.</p>
    <button type="button" className="deep-launch" onClick={()=>setOpen(true)}>ENTRAR EN EL COSMOS <span aria-hidden="true">↗</span></button>
    <span className="deep-preview-caption">Viaje contemplativo · Representación artística, no imágenes directas de la sonda</span>
   </div>
   <div className="deep-preview-dish" aria-hidden="true"><VoyagerIllustration/></div>
  </section>
  {open&&<div className="deep-overlay" role="dialog" aria-modal="true" aria-label="Silencio del espacio profundo">
    <div className="deep-scene" aria-hidden="true">
     <div className="deep-nebula"/>
     <svg className="deep-stars" viewBox="0 0 100 100" preserveAspectRatio="none">
      {stars.map((s,i)=><circle key={i} cx={s.x} cy={s.y} r={s.size/10} fill="#D7ECFF" opacity={s.alpha}/>)}
     </svg>
     <div className="deep-earth"><div className="deep-earth-land"/></div>
     <div className="deep-halo"/>
     <div className="deep-probe"><VoyagerIllustration/></div>
     {echoProgress!==null&&<div className="deep-signal-path">
       <div className="deep-signal-dot" style={{left:`${Math.max(0,Math.min(100,echoProgress*100))}%`}}/>
     </div>}
    </div>
    <div className="deep-topline"><strong>FARO <span>VOYAGER</span></strong><span>EXPLORACIÓN · CIENCIA · SILENCIO</span><button ref={closeRef} type="button" onClick={()=>setOpen(false)} aria-label="Cerrar experiencia inmersiva">SALIR <span aria-hidden="true">×</span></button></div>
    <div className="deep-centerwords"><span>EN ALGÚN LUGAR MÁS ALLÁ DE LOS PLANETAS</span><h2>El universo no tiene prisa.</h2><p>{message?`“${message}”`:"La luz necesita casi un día para alcanzar la distancia de Voyager 1."}</p></div>
    <div className="deep-telemetry">
      <div><small>DISTANCIA APARENTE</small><strong>{telemetry?formatDistance(telemetry.distanceKm)+" km":"Dato no disponible"}</strong></div>
      <div><small>TIEMPO LUZ APROXIMADO</small><strong>{telemetry?timeLight(telemetry.geometricLightSecondsApprox):"—"}</strong></div>
      <div><small>{echoProgress===null?"ESTADO":"ECO SIMBÓLICO"}</small><strong>{echoProgress===null?"SIN ECO ACTIVO":(echoProgress*100).toFixed(5)+" %"}</strong></div>
      <div><small>EFEMÉRIDES</small><strong>{telemetry?"NASA/JPL Horizons":"Sin datos recientes"}</strong></div>
    </div>
    <p className="deep-disclaimer">Visualización artística, sin escala espacial real. Los movimientos visuales no representan la orientación física de Voyager 1. Ninguna señal ha sido transmitida.</p>
  </div>}
 </>;
}
/** Illustrative technical SVG; dish, boom, bus, RTG and instruments; not an attitude reconstruction. */
function VoyagerIllustration(){
 return <svg viewBox="0 0 520 390" className="voyager-illustration" role="img" aria-label="Representación artística detallada de Voyager 1">
  <defs>
   <radialGradient id="fv-dish" cx=".3" cy=".2" r=".95"><stop stopColor="#F7F3E7"/><stop offset=".42" stopColor="#B9C3CF"/><stop offset=".78" stopColor="#546776"/><stop offset="1" stopColor="#182633"/></radialGradient>
   <linearGradient id="fv-metal"><stop stopColor="#E4D5B0"/><stop offset=".42" stopColor="#6B7780"/><stop offset=".8" stopColor="#D3C7A0"/><stop offset="1" stopColor="#32414E"/></linearGradient>
   <linearGradient id="fv-gold"><stop stopColor="#E8CA85"/><stop offset=".45" stopColor="#736034"/><stop offset="1" stopColor="#C9A15D"/></linearGradient>
  </defs>
  <g transform="translate(265 175) rotate(-18)">
   <path d="M-4 50 L155 145 M-4 50 L161 138" stroke="#B5C1CE" strokeWidth="3"/>
   {Array.from({length:6},(_,i)=><g key={i} transform={`translate(${54+i*17} ${84+i*10}) rotate(30)`}><rect x="-10" y="-6" width="20" height="12" rx="1" fill="#202932" stroke="#BDAB7A" strokeWidth="1.5"/><path d="M-8 -2 H8" stroke="#9F8761"/></g>)}
   <path d="M-32 35 L-158 115 L-174 121 L-160 109 L-36 28" fill="#8A9AA4" stroke="#DBE7EF" strokeWidth="1"/>
   <path d="M-85 65 L-112 44 M-112 44 L-135 48" fill="none" stroke="#C9A86D" strokeWidth="2"/>
   <path d="M24 37 L165 -28" stroke="#B3C1C9" strokeWidth="3"/>
   <path d="M85 8 L112 -6 L130 8 L109 18 Z" fill="#D8CDAE" stroke="#F2DBA3"/>
   <rect x="-44" y="0" width="84" height="69" rx="5" fill="url(#fv-gold)" stroke="#E9DCC1" strokeWidth="3"/>
   <path d="M-44 16 H40 M-44 35 H40 M-15 0 V69 M11 0 V69" stroke="#332F26" opacity=".66"/>
   <path d="M-13 -18 L-4 6" stroke="#C7C7B2" strokeWidth="6"/>
   <ellipse cx="-10" cy="-43" rx="146" ry="84" fill="url(#fv-dish)" stroke="#DFE8EE" strokeWidth="5" transform="rotate(-11 -10 -43)"/>
   <ellipse cx="-10" cy="-43" rx="114" ry="62" fill="none" stroke="#E1EAF2" strokeOpacity=".55" strokeWidth="1.2" transform="rotate(-11 -10 -43)"/>
   <ellipse cx="-10" cy="-43" rx="76" ry="42" fill="none" stroke="#D6E3EC" strokeOpacity=".38" strokeWidth="1.2" transform="rotate(-11 -10 -43)"/>
   <path d="M-10 -43 L31 -112 M-10 -43 L-43 -108 M-10 -43 L-10 -133" stroke="#EBE3C9" strokeWidth="3"/>
   <ellipse cx="-9" cy="-132" rx="15" ry="7" fill="#DED9CC" stroke="#FFF3D5" strokeWidth="2"/>
   <circle cx="-10" cy="-43" r="8" fill="#F9E5B3" stroke="#637480" strokeWidth="2"/>
  </g>
 </svg>;
}
