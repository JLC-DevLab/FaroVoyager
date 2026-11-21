"use client";
import { useEffect, useState } from "react";
import DeepSpaceExperience from "@/components/deep-space-experience";
import type { VoyagerTelemetry } from "@/lib/horizons";
import {createBrowserEcho,getBrowserEcho,downloadBrowserReceipt,verifyBrowserEcho,type BrowserEcho} from "@/lib/local-echo";
type ApiReply={status:string;data:VoyagerTelemetry|null;message?:string};
type EchoApi={receipt:{echoId:string;message:string;createdAtUtc:string;estimatedCompletionUtc:string;distanceKmAtSnapshot:number;checksumCrc32:string;propagationModel:string};sha256:string;progress:number;verified:boolean;state:string;storage?:string};
const formatLight=(seconds:number)=>{const m=Math.floor(seconds/60);return `${Math.floor(m/60)} h ${String(m%60).padStart(2,"0")} min`;};
const formatKm=(km:number)=>new Intl.NumberFormat("es-ES",{maximumFractionDigits:0}).format(km)+" km";
export default function Dashboard(){
 const [telemetry,setTelemetry]=useState<VoyagerTelemetry|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(false);
 const [message,setMessage]=useState("Que nunca dejemos de explorar.."),[echo,setEcho]=useState<EchoApi|null>(null);
 const [sending,setSending]=useState(false),[sendError,setSendError]=useState(""),[now,setNow]=useState(Date.now()),[copied,setCopied]=useState(false),[mode,setMode]=useState<"local"|"remote">("local");
 async function createMessage(){
  if(!telemetry)return;
  setSending(true);setSendError("");setCopied(false);
  try{
    const local=await createBrowserEcho(message,telemetry);
    setMode("local");
    setEcho({...local,progress:0,verified:await verifyBrowserEcho(local),state:"in-transit-theoretical"} as EchoApi);
    window.history.replaceState(null,"",`/?echo=${encodeURIComponent(local.receipt.echoId)}`);
  }catch(e){setSendError(e instanceof Error?e.message:"No se pudo generar el recibo");}
  finally{setSending(false);}
 }
 useEffect(()=>{
  const id=new URLSearchParams(window.location.search).get("echo");
  if(!id)return;
  let mounted=true;
  getBrowserEcho(id).then(async local=>{
    if(local&&mounted){
      setMode("local");
      setEcho({...local,progress:0,verified:await verifyBrowserEcho(local),state:"in-transit-theoretical"} as EchoApi);
    } else if(mounted) {
      const response=await fetch(`/api/echoes/${encodeURIComponent(id)}`);
      if(response.ok){const stored=await response.json() as EchoApi;if(mounted){setMode("remote");setEcho(stored);}}
    }
  }).catch(()=>{});
  return ()=>{mounted=false;};
 },[]);
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return ()=>window.clearInterval(timer);},[]);
 useEffect(()=>{const c=new AbortController();fetch("/api/voyager",{signal:c.signal})
  .then(async r=>{const json=await r.json() as ApiReply;if(!r.ok||!json.data)throw new Error("No data");return json.data;})
  .then(d=>{setTelemetry(d);setError(false);}).catch(e=>{if(e.name!=="AbortError")setError(true);})
  .finally(()=>{if(!c.signal.aborted)setLoading(false);});return ()=>c.abort();},[]);
 const liveProgress=echo?Math.max(0,Math.min(1,(now-Date.parse(echo.receipt.createdAtUtc))/(Date.parse(echo.receipt.estimatedCompletionUtc)-Date.parse(echo.receipt.createdAtUtc)))):0;
 const remaining=echo?Math.max(0,Math.floor((Date.parse(echo.receipt.estimatedCompletionUtc)-now)/1000)):0;
 return <div className="site-shell">
  <header className="topbar"><a className="brand" href="#inicio"><span className="brand-symbol">✦</span>FARO <em>VOYAGER</em></a><nav aria-label="Navegación"><a href="#inicio">INICIO</a><a href="#crear">CREAR ECO</a><a href="#trayecto">TRAYECTO</a><a href="#datos">DATOS NASA</a></nav><span className="demo-pill">LABORATORIO 0.6 · 3D</span></header>
  <main id="inicio"><section className="hero"><div className="hero-copy"><span className="eyebrow">EL ESPACIO PROFUNDO, A ESCALA HUMANA</span><h1>Un mensaje.<br/><span>Un día luz.</span></h1><p>Explora la distancia que nos separa de Voyager 1. Un faro digital para imaginar el viaje de una frase a través del espacio interestelar.</p><span className="warning">◇ Simulación independiente. No se transmite ninguna señal a Voyager 1 ni a la DSN.</span></div><div className="hero-art" aria-label="Representación artística del espacio profundo"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="planet"><div className="planet-shine"/></div><div className="ship"><div className="dish"/><div className="antenna"/><div className="module"/></div><span className="space-label">VOYAGER 1 / TRAYECTORIA SIMBÓLICA</span></div></section>
  <div className="upper-grid"><section id="crear" className="panel"><div className="panel-label"><span className="indicator">✧</span> CREA TU ECO SIMBÓLICO <span className="panel-detail">01 / MENSAJE</span></div><p className="muted">Escribe una frase que te gustaría imaginar viajando hasta Voyager 1.</p><label className="sr-only" htmlFor="message">Tu mensaje</label><textarea id="message" maxLength={140} value={message} onChange={e=>setMessage(e.target.value)} rows={3}/><div className="compose-bottom"><span>{Array.from(message).length} / 140 caracteres</span><button type="button" disabled={sending||!telemetry||message.trim().length===0||Array.from(message).length>140} onClick={createMessage}>{sending?"CREANDO RECIBO…":"CREAR ECO SIMBÓLICO →"}</button></div><small className="note">Modo de prueba: recibo real SHA-256, guardado exclusivamente en este navegador. No se transmite a Voyager ni se almacena en nuestros servidores.</small>{sendError&&<p className="send-error" role="alert">{sendError}</p>}</section>
  <section id="datos" className="panel"><div className="panel-label"><span className="indicator">◉</span> TELEMETRÍA ASTRONÓMICA <span className="panel-detail">NASA / JPL</span></div><div className="metric"><span>Distancia aparente a Voyager 1</span><strong>{telemetry?formatKm(telemetry.distanceKm):loading?"Consultando...":"No disponible"}</strong></div><div className="metric"><span>Tiempo luz aproximado</span><strong>{telemetry?formatLight(telemetry.geometricLightSecondsApprox):"—"}</strong></div><div className="metric"><span>Velocidad radial aparente</span><strong>{telemetry?`${telemetry.rangeRateKmS.toFixed(3)} km/s`:"—"}</strong></div><div className="metric"><span>Instante de referencia (UTC)</span><strong>{telemetry?telemetry.observationUtc.replace("T"," ").slice(0,16):"—"}</strong></div><div className="source"><span className={telemetry?"live-dot":"off-dot"}/>{telemetry?"Datos obtenidos de JPL Horizons":error?"Fuente no disponible":"Consultando fuente oficial"}</div><small className="note">Distancia aparente de observación (downlink), no tiempo de intercepción de uplink.</small></section></div>
  <section id="trayecto" className="panel trajectory"><div className="panel-label"><span className="indicator">⌁</span> TRAYECTO TEÓRICO: TIERRA → VOYAGER 1 <span className="panel-detail">SIMULACIÓN</span></div><div className="trajectory-art"><div className="earth-small">TIERRA</div><div className="path-area"><span>VELOCIDAD DE LA LUZ · 299.792.458 m/s</span><svg viewBox="0 0 800 100" role="img" aria-label="Línea conceptual de la Tierra a Voyager 1"><path d="M15 75 Q400 -30 785 75" fill="none" stroke="#F0BB66" strokeWidth="2" strokeDasharray="8 9"/><circle className="signal-marker" cx={15+770*(echo?liveProgress:0.5)} cy={75-210*(echo?liveProgress:0.5)*(1-(echo?liveProgress:0.5))} r="6" fill="#F2C677"/><path d="M778 65 L795 77 L774 80 Z" fill="#F2C677"/></svg><strong>{telemetry?formatLight(telemetry.geometricLightSecondsApprox):"Esperando datos astronómicos"}</strong><small>{echo?`Eco ${liveProgress>=1?"completado":"en tránsito"} · ${(liveProgress*100).toFixed(4)}% del recorrido teórico`:"Representación conceptual del recorrido simbólico"}</small></div><div className="voyager-small">VOYAGER 1</div></div></section>
  <div className="lower-grid"><section className="panel mini-panel"><div className="panel-label">▤ RECIBO TÉCNICO</div><p className="muted">Identificador, UTF-8, CRC-32 y SHA-256 reproducible.</p>{echo?<div className="receipt-record"><div className="receipt-message">“{echo.receipt.message}”</div><div className="receipt-mode">{mode==="local"?"RECIBO LOCAL · SIN REGISTRO EN SERVIDOR":"RECIBO EN SERVIDOR"}</div><div className="receipt-line"><span>REFERENCIA</span><code>{echo.receipt.echoId.slice(0,18)}…</code></div><div className="receipt-line"><span>CRC-32</span><code>{echo.receipt.checksumCrc32.toUpperCase()}</code></div><div className="receipt-line"><span>INTEGRIDAD</span><strong>{echo.verified?'✓ SHA-256 COINCIDE':'NO VERIFICADA'}</strong></div><code className="receipt-hash">{echo.sha256}</code><div className="receipt-line"><span>VIAJE TEÓRICO</span><strong>{(liveProgress*100).toFixed(4)}%</strong></div><div className="progress-bar" role="progressbar" aria-valuenow={Math.round(liveProgress*100)} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${liveProgress*100}%`}}/></div><div className="receipt-line"><span>RESTANTE</span><strong>{Math.floor(remaining/3600)}h {String(Math.floor(remaining%3600/60)).padStart(2,'0')}m {String(remaining%60).padStart(2,'0')}s</strong></div>{mode==="local"?
 <><button className="share-btn" type="button" onClick={()=>downloadBrowserReceipt(echo as unknown as BrowserEcho)}>DESCARGAR RECIBO JSON VERIFICABLE</button><small className="note">El enlace y el seguimiento funcionan en este navegador. Para compartir entre dispositivos necesitamos la base de datos.</small></>:
 <button className="share-btn" type="button" onClick={async()=>{await navigator.clipboard.writeText(window.location.href);setCopied(true);}}>{copied?'ENLACE COPIADO ✓':'COPIAR ENLACE DEL ECO'}</button>}</div>:<div className="ghost-value">SIN ECO ACTIVO</div>}</section>
  <section className="panel mini-panel"><div className="panel-label">⌁ DEEP SPACE NETWORK</div><p className="muted">Madrid · Goldstone · Canberra</p><div className="ghost-value">INTEGRACIÓN PENDIENTE</div><small className="note">No se muestran estados inventados de antenas.</small></section>
  <section className="panel mini-panel"><div className="panel-label">◇ ARCHIVO DE ECOS</div><p className="muted">Ecos públicos cuando exista persistencia y moderación.</p><div className="ghost-value">ARCHIVO PÚBLICO PENDIENTE</div></section></div>
  <DeepSpaceExperience telemetry={telemetry} echoProgress={echo?liveProgress:null} message={echo?.receipt.message??null}/>
  <section className="visual-reference"><div className="panel-label">✧ DIRECCIÓN ARTÍSTICA · CONCEPTO FINAL</div><p className="muted">Imagen conceptual de referencia; no es una captura de funciones implementadas.</p><div className="visual-placeholder">VISIÓN DE FARO VOYAGER — CENTRO DE CONTROL ESPACIAL</div></section></main>
  <footer>FARO <span>VOYAGER</span><small>SIMULACIÓN · EXPLORACIÓN · CIENCIA · DIVULGACIÓN ESPACIAL</small></footer>
 </div>;
}
