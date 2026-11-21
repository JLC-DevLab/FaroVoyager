"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
const Voyager3DScene=dynamic(()=>import("@/components/voyager-3d-scene"),{ssr:false,loading:()=> <div className="voyager-3d-loading">Preparando observatorio tridimensional…</div>});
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
    <span className="deep-preview-caption">Voyager 1 en WebGL · Maqueta 3D artística · Datos NASA/JPL</span>
   </div>
   <div className="deep-preview-dish" aria-hidden="true">{!open&&<Voyager3DScene/>}</div>
  </section>
  {open&&<div className="deep-overlay" role="dialog" aria-modal="true" aria-label="Silencio del espacio profundo">
    <div className="deep-scene" aria-hidden="true">
      <Voyager3DScene className="deep-three-stage" interactive progress={echoProgress}/>
      <div className="deep-cinematic-vignette"/>
    </div>
    <div className="deep-topline"><strong>FARO <span>VOYAGER</span></strong><span>VISUALIZACIÓN 3D · ARRASTRA PARA EXPLORAR</span><button ref={closeRef} type="button" onClick={()=>setOpen(false)} aria-label="Cerrar experiencia inmersiva">SALIR <span aria-hidden="true">×</span></button></div>
    <div className="deep-centerwords"><span>EN ALGÚN LUGAR MÁS ALLÁ DE LOS PLANETAS</span><h2>El universo no tiene prisa.</h2><p>{message?`“${message}”`:"La luz necesita casi un día para alcanzar la distancia de Voyager 1."}</p></div>
    <div className="deep-telemetry">
      <div><small>DISTANCIA APARENTE</small><strong>{telemetry?formatDistance(telemetry.distanceKm)+" km":"Dato no disponible"}</strong></div>
      <div><small>TIEMPO LUZ APROXIMADO</small><strong>{telemetry?timeLight(telemetry.geometricLightSecondsApprox):"—"}</strong></div>
      <div><small>{echoProgress===null?"ESTADO":"ECO SIMBÓLICO"}</small><strong>{echoProgress===null?"SIN ECO ACTIVO":(echoProgress*100).toFixed(5)+" %"}</strong></div>
      <div><small>EFEMÉRIDES</small><strong>{telemetry?"NASA/JPL Horizons":"Sin datos recientes"}</strong></div>
    </div>
    <p className="deep-disclaimer">Maqueta tridimensional artística, sin escala espacial ni orientación instrumental exactas. Los datos de distancia proceden de Horizons; los gráficos no representan una imagen en directo. Ninguna señal ha sido transmitida.</p>
  </div>}
 </>;
}
