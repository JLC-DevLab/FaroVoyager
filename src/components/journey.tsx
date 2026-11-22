"use client";
import {useEffect,useState} from "react";
import dynamic from "next/dynamic";
import type {VoyagerTelemetry} from "@/lib/horizons";
import {createBrowserEcho,getBrowserEcho,downloadBrowserReceipt,verifyBrowserEcho,type BrowserEcho} from "@/lib/local-echo";
const Space=dynamic(()=>import("@/components/voyager-3d-scene"),{ssr:false,loading:()=> <div className="journey-loading">Preparando el universo…</div>});
type ExplorerMode="explore"|"guided"|"science";
type ExplorerFocus="voyager"|"earth"|"sun";
const titles=["Un mensaje.\nUn día luz.","La inmensidad","La viajera","Un mensaje al infinito"];
const descriptions=[
 "Una pequeña nave, una Tierra casi invisible y la distancia más extraordinaria que podemos imaginar. Comienza el viaje hacia Voyager 1.",
 "En el vacío entre las estrellas, la distancia deja de parecer un número. Hay lugares que la luz tarda casi un día en alcanzar.",
 "Desde 1977, Voyager 1 continúa su travesía. Una pieza de ingeniería humana en el espacio interestelar.",
 "Escribe una frase. No llegará físicamente a Voyager, pero podrás seguir un viaje simbólico a la velocidad de la luz."
];
const fmt=(n:number)=>new Intl.NumberFormat("es-ES",{maximumFractionDigits:0}).format(n);
const duration=(seconds:number)=>{const s=Math.max(0,Math.round(seconds));return `${Math.floor(s/3600)} h ${String(Math.floor(s%3600/60)).padStart(2,"0")} min ${String(s%60).padStart(2,"0")} s`;};
export default function Journey(){
 const [mode,setMode]=useState<ExplorerMode>("explore"),[focus,setFocus]=useState<ExplorerFocus>("voyager");
 const [act,setAct]=useState(0),[telemetry,setTelemetry]=useState<VoyagerTelemetry|null>(null),[telemetryError,setTelemetryError]=useState(false),[loading,setLoading]=useState(true),[now,setNow]=useState(Date.now());
 const [modelState,setModelState]=useState<"loading"|"nasa"|"procedural">("loading");
 const [message,setMessage]=useState("Que nunca dejemos de explorar."),[echo,setEcho]=useState<BrowserEcho|null>(null),[sending,setSending]=useState(false),[sendError,setSendError]=useState(""),[info,setInfo]=useState(false);
 const progress=echo?Math.max(0,Math.min(1,(now-Date.parse(echo.receipt.createdAtUtc))/(Date.parse(echo.receipt.estimatedCompletionUtc)-Date.parse(echo.receipt.createdAtUtc)))):null;
 useEffect(()=>{const onModel=(event:Event)=>{const state=(event as CustomEvent<string>).detail;if(state==="nasa"||state==="procedural")setModelState(state);};window.addEventListener("faro-voyager-model",onModel);return()=>window.removeEventListener("faro-voyager-model",onModel);},[]);
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return ()=>window.clearInterval(timer);},[]);
 useEffect(()=>{let alive=true;const load=async()=>{try{const r=await fetch("/api/voyager",{cache:"no-store"});const v=await r.json() as {data:VoyagerTelemetry|null};if(!r.ok||!v.data)throw new Error("Sin datos");if(alive){setTelemetry(v.data);setTelemetryError(false);}}catch{if(alive)setTelemetryError(true);}finally{if(alive)setLoading(false);}};void load();const timer=window.setInterval(()=>void load(),900000);return()=>{alive=false;window.clearInterval(timer);};},[]);
 useEffect(()=>{const id=new URLSearchParams(window.location.search).get("echo");if(!id)return;let alive=true;getBrowserEcho(id).then(v=>{if(alive&&v){setEcho(v);setAct(3);}}).catch(()=>{});return()=>{alive=false;};},[]);
 useEffect(()=>{const handler=(e:KeyboardEvent)=>{if(e.key==="Escape"){setInfo(false);return;}if(e.target instanceof HTMLTextAreaElement||e.target instanceof HTMLInputElement)return;if(e.key==="ArrowRight"||e.key==="PageDown")setAct(x=>Math.min(3,x+1));if(e.key==="ArrowLeft"||e.key==="PageUp")setAct(x=>Math.max(0,x-1));};window.addEventListener("keydown",handler);return()=>window.removeEventListener("keydown",handler);},[]);
 const create=async()=>{if(!telemetry||sending)return;setSending(true);setSendError("");try{const saved=await createBrowserEcho(message,telemetry);setEcho(saved);window.history.replaceState(null,"",`/?echo=${encodeURIComponent(saved.receipt.echoId)}`);}catch(e){setSendError(e instanceof Error?e.message:"No se pudo crear el eco");}finally{setSending(false);}};
 return <div className="journey-root">
   <div className={`journey-universe ${mode==="explore"?"journey-universe-interactive":""}`}><Space act={act} progress={progress} interactive={mode==="explore"} focus={focus}/></div>
   <div className="journey-vignette" aria-hidden="true"/>
   <header className="journey-header">
     <div className="journey-wordmark"><span>✦</span> FARO <em>VOYAGER</em><small>OBSERVATORIO INTERESTELAR</small></div>
     <div className="journey-header-right"><span className="journey-signal">● &nbsp; NASA/JPL HORIZONS</span><button className="journey-icon-button" onClick={()=>setInfo(true)} aria-label="Consultar fuentes y metodología">ⓘ <span>FUENTES</span></button></div>
   </header>
   <nav className="explorer-mode-switch" aria-label="Modos del observatorio">
     <button type="button" className={mode==="explore"?"active":""} onClick={()=>setMode("explore")} aria-pressed={mode==="explore"}>✦ EXPLORAR</button>
     <button type="button" className={mode==="guided"?"active":""} onClick={()=>setMode("guided")} aria-pressed={mode==="guided"}>◉ VIAJE GUIADO</button>
     <button type="button" className={mode==="science"?"active":""} onClick={()=>{setMode("science");setAct(1);}} aria-pressed={mode==="science"}>⌁ OBSERVATORIO</button>
   </nav>
   {mode==="explore"&&<section className="explorer-ui" aria-label="Control de exploración espacial">
     <div className="explorer-eyebrow">FARO VOYAGER / EXPLORER 3D</div>
     <h1>El universo es tuyo.</h1>
     <p>Explora Voyager 1 en el espacio profundo. La Tierra es ya un diminuto punto azul y el Sol, una estrella lejana.</p>
     <div className="explorer-focus" role="group" aria-label="Objeto de enfoque">
       <button className={focus==="voyager"?"active":""} onClick={()=>setFocus("voyager")} aria-pressed={focus==="voyager"}>VOYAGER 1</button>
       <button className={focus==="earth"?"active":""} onClick={()=>setFocus("earth")} aria-pressed={focus==="earth"}>TIERRA</button>
       <button className={focus==="sun"?"active":""} onClick={()=>setFocus("sun")} aria-pressed={focus==="sun"}>SOL</button>
     </div>
     <div className="explorer-hint">↻ ARRASTRA PARA ORBITAR <span>·</span> ± RUEDA O PINZA PARA ZOOM <span>·</span> DOS DEDOS EN MÓVIL</div>
     <div className="explorer-object-label">{focus==="voyager"?"SONDA INTERESTELAR · LANZAMIENTO 1977":focus==="earth"?"PALE BLUE DOT · UN PUNTO AZUL EN LA OSCURIDAD":"SOL · UNA ESTRELLA BRILLANTE Y LEJANA"}</div>
     <small className="explorer-scale-note">VISTA ARTÍSTICA · SEPARACIONES VISUALES NO A ESCALA · DISTANCIAS CIENTÍFICAS NASA/JPL</small>
   </section>}
   {mode!=="explore"&&<main className="journey-stage" aria-live="polite">
     <div key={act} className="journey-story">
       <div className="journey-kicker"><span className="journey-line"/> ACTO 0{act+1} <span className="journey-kicker-note">/ 04</span></div>
       <h1 className={act===0?"journey-opening-title":""}>{titles[act].split("\n").map((line,i)=><span key={line}>{i>0&&<br/>}{line}</span>)}</h1>
       <p className="journey-description">{descriptions[act]}</p>
       {act===0&&<div className="journey-opening-actions"><button type="button" onClick={()=>setAct(1)}>INICIAR EL VIAJE <span aria-hidden="true">↗</span></button><div className="journey-opening-hint">VOYAGER 1 · 1977 — EL VIAJE CONTINÚA</div></div>}
       {act===1&&<div className="journey-science-readout">
         <span>VOYAGER 1 · DISTANCIA APARENTE DESDE LA TIERRA</span>
         <strong>{telemetry?fmt(telemetry.distanceKm):loading?"Consultando NASA/JPL…":"Dato no disponible"} <small>{telemetry?"km":""}</small></strong>
         <div className="journey-readout-bottom"><span>TIEMPO LUZ APROXIMADO</span><b>{telemetry?duration(telemetry.geometricLightSecondsApprox):"—"}</b></div>
         <small className="journey-observation">{telemetry?`EFEMÉRIDE: ${telemetry.observationUtc.slice(0,16).replace("T"," ")} UTC · NASA/JPL HORIZONS`:"Horizons no disponible. No se muestran cifras inventadas."}</small>
       </div>}
       {act===2&&<div className="journey-science-readout journey-compact">
         <span>VOYAGER 1 · MISIÓN INTERESTELAR</span>
         <div className="journey-readout-bottom"><span>LANZAMIENTO</span><b>05 SEP 1977</b></div>
         <div className="journey-readout-bottom"><span>VARIACIÓN RADIAL APARENTE</span><b>{telemetry?`${telemetry.rangeRateKmS.toFixed(3)} km/s`:"—"}</b></div>
         <small className="journey-observation">Maqueta 3D artística · No representa la orientación real de la sonda.</small>
       </div>}
       {act===3&&<div className="journey-compose">
         {!echo?<><label htmlFor="journey-message">TU MENSAJE PARA EL INFINITO</label>
           <textarea id="journey-message" maxLength={140} value={message} onChange={e=>setMessage(e.target.value)} rows={3} placeholder="Escribe algo que merezca viajar entre las estrellas…"/>
           <div className="journey-compose-actions"><small>{Array.from(message).length} / 140</small><button disabled={sending||!telemetry||message.trim().length===0||Array.from(message).length>140} onClick={()=>void create()}>{sending?"GENERANDO…":"CREAR ECO SIMBÓLICO ↗"}</button></div>
           {sendError&&<p role="alert" className="journey-error">{sendError}</p>}
           <small className="journey-observation">Recibo SHA-256/CRC-32 guardado en este navegador. No se envía ninguna señal.</small></>:
           <div className="journey-echo-result">
             <span>✧ ECO SIMBÓLICO EN CURSO</span>
             <blockquote>“{echo.receipt.message}”</blockquote>
             <div className="journey-echo-meter"><div style={{width:`${(progress??0)*100}%`}}/></div>
             <div className="journey-readout-bottom"><span>RECORRIDO TEÓRICO</span><b>{((progress??0)*100).toFixed(5)} %</b></div>
             <div className="journey-readout-bottom"><span>TIEMPO RESTANTE</span><b>{duration((Date.parse(echo.receipt.estimatedCompletionUtc)-now)/1000)}</b></div>
             <button className="journey-secondary-cta" onClick={()=>downloadBrowserReceipt(echo)}>DESCARGAR RECIBO VERIFICABLE ↓</button>
             <small className="journey-observation">El mensaje es local, no público. Tiempo estimado con distancia aparente fija.</small>
           </div>}
       </div>}
     </div>
   </main>}
   {mode!=="explore"&&act===0&&<aside className="journey-hero-hud" aria-label="Datos científicos de Voyager 1">
      <div className="journey-hero-hud-header"><span aria-hidden="true">◉</span> TELEMETRÍA / VOYAGER 1</div>
      <div className="journey-hero-hud-item"><small>DISTANCIA APARENTE</small><strong>{telemetry?`${fmt(telemetry.distanceKm)} km`:loading?"CONSULTANDO…":"NO DISPONIBLE"}</strong></div>
      <div className="journey-hero-hud-item"><small>TIEMPO LUZ (d/c)</small><strong>{telemetry?duration(telemetry.geometricLightSecondsApprox):"—"}</strong></div>
      <div className="journey-hero-hud-model" aria-live="polite">{modelState==="nasa"?"✧ MODELO 3D OFICIAL NASA":modelState==="procedural"?"✧ MODELO 3D DE RESPALDO":"✧ CARGANDO MODELO 3D NASA"}</div>
      <div className="journey-hero-hud-bottom"><span>NASA / JPL HORIZONS</span><small>{telemetry?`${telemetry.observationUtc.slice(0,16).replace("T"," ")} UTC`:"SIN EFEMÉRIDE VALIDADA"}</small></div>
   </aside>}
   {mode!=="explore"&&<div className="journey-bottom">
      <div className="journey-wayfinding"><span className="journey-tiny-label">NAVEGACIÓN</span><div className="journey-act-buttons">{titles.map((t,i)=><button key={t} className={act===i?"active":""} onClick={()=>setAct(i)} aria-current={act===i?"step":undefined} aria-label={`Acto ${i+1}: ${t}`}><i>0{i+1}</i><span>{["Origen","Distancia","Voyager","Tu eco"][i]}</span></button>)}</div></div>
      <div className="journey-transport"><button disabled={act===0} onClick={()=>setAct(v=>Math.max(0,v-1))} aria-label="Acto anterior">←</button><button onClick={()=>setAct(v=>v===3?0:v+1)}>{act===3?"VOLVER AL ORIGEN":"CONTINUAR EL VIAJE"} <span>→</span></button></div>
   </div>}
   <footer className="journey-footer"><span>ESCENA ARTÍSTICA NO A ESCALA · DATOS CIENTÍFICOS NASA/JPL · SIN TRANSMISIONES REALES</span><span>Developed by <b>JLC</b> · All right reserved 2026</span></footer>
   {info&&<div className="journey-modal-backdrop" onClick={()=>setInfo(false)}><section className="journey-science-modal" role="dialog" aria-modal="true" aria-labelledby="journey-method" onClick={e=>e.stopPropagation()}>
     <button className="journey-modal-close" onClick={()=>setInfo(false)} aria-label="Cerrar explicación">×</button>
     <span className="journey-kicker">ARCHIVO CIENTÍFICO</span><h2 id="journey-method">Lo que sabemos. Lo que imaginamos.</h2>
     <p>Los datos de distancia y velocidad radial se obtienen de <strong>NASA/JPL Horizons</strong> para Voyager 1 (objeto -31) con observador geocéntrico (500@399). Son efemérides horarias, no telemetría en directo.</p>
     <p>Usamos <code>d = distancia aparente en km</code> y <code>t ≈ d / 299.792,458 km/s</code>. Esta aproximación congela la distancia y no calcula la posición futura de Voyager ni una intercepción física real.</p>
     <p>La nave utiliza el modelo GLB público <strong>Voyager Probe (B)</strong> de NASA Science cuando está disponible, con alternativa geométrica propia. La posición de cámara, orientación artística y distancias visuales no reproducen una vista real a escala. Un eco es una simulación educativa conservada en el navegador, con SHA-256 y CRC-32.</p><p><a href="https://science.nasa.gov/3d-resources/voyager-probe-b/" target="_blank" rel="noopener noreferrer">Modelo 3D NASA Science ↗</a></p>
     <a href="https://ssd.jpl.nasa.gov/horizons/" target="_blank" rel="noopener noreferrer">Consultar Horizons (NASA/JPL) ↗</a>
     {telemetryError&&<p className="journey-error">La última consulta de la fuente científica no está disponible.</p>}
   </section></div>}
 </div>;
}
