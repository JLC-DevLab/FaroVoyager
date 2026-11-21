"use client";
import { useEffect, useState } from "react";
import DeepSpaceExperience from "@/components/deep-space-experience";
import dynamic from "next/dynamic";
const Voyager3DScene=dynamic(()=>import("@/components/voyager-3d-scene"),{ssr:false,loading:()=> <div className="hero-3d-loading">Inicializando observatorio tridimensional…</div>});
import type { VoyagerTelemetry } from "@/lib/horizons";
import {createBrowserEcho,getBrowserEcho,downloadBrowserReceipt,verifyBrowserEcho,type BrowserEcho} from "@/lib/local-echo";
type ApiReply={status:string;data:VoyagerTelemetry|null;message?:string};
type EchoApi={receipt:{echoId:string;message:string;createdAtUtc:string;estimatedCompletionUtc:string;distanceKmAtSnapshot:number;checksumCrc32:string;propagationModel:string};sha256:string;progress:number;verified:boolean;state:string;storage?:string};
const formatLight=(seconds:number)=>{const m=Math.floor(seconds/60);return `${Math.floor(m/60)} h ${String(m%60).padStart(2,"0")} min`;};
const formatKm=(km:number)=>new Intl.NumberFormat("es-ES",{maximumFractionDigits:0}).format(km)+" km";
export default function Dashboard(){
 const [telemetry,setTelemetry]=useState<VoyagerTelemetry|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(false);
 const [message,setMessage]=useState("Que nunca dejemos de explorar.."),[echo,setEcho]=useState<EchoApi|null>(null);
 const [refreshing,setRefreshing]=useState(false),[lastChecked,setLastChecked]=useState<string|null>(null);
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
 useEffect(()=>{
  let cancelled=false;
  const update=async()=>{
   const controller=new AbortController();
   try {
    setRefreshing(true);
    const response=await fetch("/api/voyager",{signal:controller.signal,cache:"no-store"});
    const json=await response.json() as ApiReply;
    if(!response.ok||!json.data)throw new Error("Horizons unavailable");
    if(!cancelled){setTelemetry(json.data);setError(false);setLastChecked(new Date().toISOString());}
   }catch{if(!cancelled)setError(true);}
   finally{if(!cancelled){setLoading(false);setRefreshing(false);}}
  };
  void update();const timer=window.setInterval(()=>{void update();},15*60*1000);
  return ()=>{cancelled=true;window.clearInterval(timer);};
 },[]);
 const liveProgress=echo?Math.max(0,Math.min(1,(now-Date.parse(echo.receipt.createdAtUtc))/(Date.parse(echo.receipt.estimatedCompletionUtc)-Date.parse(echo.receipt.createdAtUtc)))):0;
 const remaining=echo?Math.max(0,Math.floor((Date.parse(echo.receipt.estimatedCompletionUtc)-now)/1000)):0;
 return <div className="site-shell mission-universe-shell">
  <div className="mission-universe-backdrop" aria-hidden="true"><Voyager3DScene progress={echo?liveProgress:null}/></div>
  <div className="mission-content-layer">
  <header className="topbar mission-topbar">
    <a className="brand" href="#inicio"><span className="brand-symbol">✦</span>FARO <em>VOYAGER</em></a>
    <span className="mission-mode-label">OBSERVATORIO DE ESPACIO PROFUNDO · v0.8</span>
    <a className="mission-header-cta" href="#crear">CREAR MI ECO <span aria-hidden="true">↗</span></a>
   </header>
  <main id="inicio">
   <section className="mission-hero" aria-label="Observatorio tridimensional de Voyager 1">
    <div className="mission-hero-depth-label" aria-hidden="true">VISUALIZACIÓN TRIDIMENSIONAL · NO A ESCALA</div>
    <div className="mission-hero-vignette" aria-hidden="true"/>
    <div className="mission-hero-text">
      <span className="eyebrow">UN OBSERVATORIO PARA LA INMENSIDAD</span>
      <h1>Un mensaje.<br/><span>Un día luz.</span></h1>
      <p>La última frontera es la distancia. Observa Voyager 1 en tres dimensiones y descubre cuánto tardaría la luz en alcanzar su lejanía.</p>
      <a className="mission-primary-cta" href="#crear">CREAR UN ECO SIMBÓLICO <span aria-hidden="true">↗</span></a>
      <span className="mission-secondary-line">Desplázate para explorar el universo 3D · Ninguna señal se transmite</span>
    </div>
    <div className="mission-hero-stat">
     <span>VOYAGER 1 · DISTANCIA A LA TIERRA</span>
     <strong>{telemetry?formatKm(telemetry.distanceKm):loading?"Consultando NASA/JPL…":"Sin dato actualizado"}</strong>
     <small>{telemetry?"Efemérides JPL · "+telemetry.observationUtc.replace("T"," ").slice(0,16)+" UTC":"Fuente NASA/JPL Horizons"}</small>
    </div>
   </section>
   <div className="mission-flow-title"><span>01</span><div><strong>Da forma a tu eco</strong><p>Escribe una frase, calcula su recorrido y conserva un recibo verificable.</p></div></div>
  <div className="upper-grid"><section id="crear" className="panel"><div className="panel-label"><span className="indicator">✧</span> CREA TU ECO SIMBÓLICO <span className="panel-detail">01 / MENSAJE</span></div><p className="muted">Escribe una frase que te gustaría imaginar viajando hasta Voyager 1.</p><label className="sr-only" htmlFor="message">Tu mensaje</label><textarea id="message" maxLength={140} value={message} onChange={e=>setMessage(e.target.value)} rows={3}/><div className="compose-bottom"><span>{Array.from(message).length} / 140 caracteres</span><button type="button" disabled={sending||!telemetry||message.trim().length===0||Array.from(message).length>140} onClick={createMessage}>{sending?"CREANDO RECIBO…":"CREAR ECO SIMBÓLICO →"}</button></div><small className="note">Modo de prueba: recibo real SHA-256, guardado exclusivamente en este navegador. No se transmite a Voyager ni se almacena en nuestros servidores.</small>{sendError&&<p className="send-error" role="alert">{sendError}</p>}</section>
  <section id="datos" className="panel"><div className="panel-label"><span className="indicator">◉</span> TELEMETRÍA ASTRONÓMICA <span className="panel-detail">NASA / JPL</span></div><div className="metric"><span>Distancia según Horizons (observador terrestre)</span><strong>{telemetry?formatKm(telemetry.distanceKm):loading?"Consultando...":"No disponible"}</strong></div><div className="metric"><span>Tiempo de luz aproximado · distancia / c</span><strong>{telemetry?formatLight(telemetry.geometricLightSecondsApprox):"—"}</strong></div><div className="metric"><span>Tasa de variación de distancia</span><strong>{telemetry?`${telemetry.rangeRateKmS.toFixed(3)} km/s`:"—"}</strong></div><div className="metric"><span>Instante de efeméride · UTC</span><strong>{telemetry?telemetry.observationUtc.replace("T"," ").slice(0,16):"—"}</strong></div><div className="source"><span className={telemetry?"live-dot":"off-dot"}/>{telemetry?"Datos obtenidos de JPL Horizons":error?"Fuente no disponible":"Consultando fuente oficial"}</div><small className="note">Horizons QUANTITIES=20, centro 500@399, objeto -31. El tiempo calculado como d/c utiliza una distancia congelada; no modela la intercepción exacta de Voyager en movimiento. Muestreo horario, no una transmisión en directo.</small><div className="science-verified"><span>{refreshing?"Consultando fuente…":error?"Actualización no disponible":"Instantánea científica validada"}</span><span>{lastChecked?"Comprobado "+new Date(lastChecked).toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"}):"Esperando consulta"}</span></div></section></div>
  <div className="mission-flow-title"><span>02</span><div><strong>Comprende la distancia</strong><p>Un cálculo reproducible, sin falsas señales ni trayectorias inventadas.</p></div></div>
  <section id="trayecto" className="panel trajectory"><div className="panel-label"><span className="indicator">⌁</span> TRAYECTO TEÓRICO: TIERRA → VOYAGER 1 <span className="panel-detail">SIMULACIÓN</span></div><div className="trajectory-art"><div className="earth-small">TIERRA</div><div className="path-area"><span>VELOCIDAD DE LA LUZ · 299.792.458 m/s</span><svg viewBox="0 0 800 100" role="img" aria-label="Línea conceptual de la Tierra a Voyager 1"><path d="M15 75 Q400 -30 785 75" fill="none" stroke="#F0BB66" strokeWidth="2" strokeDasharray="8 9"/><circle className="signal-marker" cx={15+770*(echo?liveProgress:0.5)} cy={75-210*(echo?liveProgress:0.5)*(1-(echo?liveProgress:0.5))} r="6" fill="#F2C677"/><path d="M778 65 L795 77 L774 80 Z" fill="#F2C677"/></svg><strong>{telemetry?formatLight(telemetry.geometricLightSecondsApprox):"Esperando datos astronómicos"}</strong><small>{echo?`Eco ${liveProgress>=1?"completado":"en tránsito"} · ${(liveProgress*100).toFixed(4)}% del recorrido teórico`:"Representación conceptual del recorrido simbólico"}</small></div><div className="voyager-small">VOYAGER 1</div></div></section>
  <details className="science-explainer"><summary>¿Cómo calculamos este viaje? <span>METODOLOGÍA CIENTÍFICA ↗</span></summary><div><p>Horizons facilita una distancia aparente para una época UTC. Convertimos las unidades astronómicas a kilómetros con <code>1 au = 149.597.870,7 km</code> y estimamos la duración como <code>t ≈ d / 299.792,458 km/s</code>.</p><p>El resultado es una aproximación educativa de distancia fija: no incluye la futura posición de Voyager durante el viaje, ni resuelve la intercepción de luz ascendente (uplink). La cifra mostrada es una instantánea horaria, no una lectura física continua en directo.</p><p>La animación comprime visualmente escalas enormes para facilitar su interpretación; no es una representación geométrica a escala.</p></div></details>
  <div className="mission-flow-title"><span>03</span><div><strong>Conserva la huella</strong><p>Tu recibo documenta la instantánea y la integridad del mensaje.</p></div></div>
  <div className="lower-grid"><section className="panel mini-panel"><div className="panel-label">▤ RECIBO TÉCNICO</div><p className="muted">Identificador, UTF-8, CRC-32 y SHA-256 reproducible.</p>{echo?<div className="receipt-record"><div className="receipt-message">“{echo.receipt.message}”</div><div className="receipt-mode">{mode==="local"?"RECIBO LOCAL · SIN REGISTRO EN SERVIDOR":"RECIBO EN SERVIDOR"}</div><div className="receipt-line"><span>REFERENCIA</span><code>{echo.receipt.echoId.slice(0,18)}…</code></div><div className="receipt-line"><span>CRC-32</span><code>{echo.receipt.checksumCrc32.toUpperCase()}</code></div><div className="receipt-line"><span>INTEGRIDAD</span><strong>{echo.verified?'✓ SHA-256 COINCIDE':'NO VERIFICADA'}</strong></div><code className="receipt-hash">{echo.sha256}</code><div className="receipt-line"><span>VIAJE TEÓRICO</span><strong>{(liveProgress*100).toFixed(4)}%</strong></div><div className="progress-bar" role="progressbar" aria-valuenow={Math.round(liveProgress*100)} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${liveProgress*100}%`}}/></div><div className="receipt-line"><span>RESTANTE</span><strong>{Math.floor(remaining/3600)}h {String(Math.floor(remaining%3600/60)).padStart(2,'0')}m {String(remaining%60).padStart(2,'0')}s</strong></div>{mode==="local"?
 <><button className="share-btn" type="button" onClick={()=>downloadBrowserReceipt(echo as unknown as BrowserEcho)}>DESCARGAR RECIBO JSON VERIFICABLE</button><small className="note">El enlace y el seguimiento funcionan en este navegador. Para compartir entre dispositivos necesitamos la base de datos.</small></>:
 <button className="share-btn" type="button" onClick={async()=>{await navigator.clipboard.writeText(window.location.href);setCopied(true);}}>{copied?'ENLACE COPIADO ✓':'COPIAR ENLACE DEL ECO'}</button>}</div>:<div className="ghost-value">SIN ECO ACTIVO</div>}</section>
  <section className="panel mini-panel"><div className="panel-label">⌁ DEEP SPACE NETWORK</div><p className="muted">Madrid · Goldstone · Canberra</p><div className="ghost-value">INTEGRACIÓN PENDIENTE</div><small className="note">No se muestran estados inventados de antenas.</small></section>
  <section className="panel mini-panel"><div className="panel-label">◇ ARCHIVO DE ECOS</div><p className="muted">Ecos públicos cuando exista persistencia y moderación.</p><div className="ghost-value">ARCHIVO PÚBLICO PENDIENTE</div></section></div>
  <div className="mission-flow-title"><span>04</span><div><strong>Contempla el silencio</strong><p>Apaga el ruido del mundo. Quédate a solas con el cosmos.</p></div></div>
  <DeepSpaceExperience telemetry={telemetry} echoProgress={echo?liveProgress:null} message={echo?.receipt.message??null}/>
  </main>
  <footer className="mission-footer"><div className="mission-footer-brand">FARO <span>VOYAGER</span></div><div className="mission-footer-credit">Developed by <strong>JLC</strong> <span aria-hidden="true">·</span> All right reserved 2026</div></footer>
  </div>
 </div>;
}
