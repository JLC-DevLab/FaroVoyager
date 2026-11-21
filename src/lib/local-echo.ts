import {assembleReceiptFields,canonicalReceipt,progressAt,type ReceiptPayload} from './echo-core';
export type BrowserEcho={receipt:ReceiptPayload;sha256:string;storage:'browser-only'};
const KEY='farovoyager-local-echoes-v1';
async function sha256Utf8(input:string):Promise<string>{
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input));
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
function safeParse(raw:string|null):Record<string,BrowserEcho>{
 if(!raw)return {};
 try{
  const v=JSON.parse(raw);
  if(!v||typeof v!=='object'||Array.isArray(v))return {};
  return v as Record<string,BrowserEcho>;
 }catch{return {};}
}
export async function createBrowserEcho(message:string,telemetry:{distanceKm:number;observationUtc:string}):Promise<BrowserEcho>{
 if(!globalThis.crypto?.subtle||!globalThis.crypto.randomUUID)throw new Error('Este navegador requiere un contexto HTTPS seguro');
 const record=assembleReceiptFields(crypto.randomUUID(),message,new Date().toISOString(),telemetry.observationUtc,telemetry.distanceKm);
 const receipt:BrowserEcho={receipt:record,sha256:await sha256Utf8(canonicalReceipt(record)),storage:'browser-only'};
 try{
  const saved=safeParse(localStorage.getItem(KEY));
  const entries=Object.entries(saved).sort((a,b)=>Date.parse(b[1].receipt?.createdAtUtc||'')-Date.parse(a[1].receipt?.createdAtUtc||'')).slice(0,19);
  localStorage.setItem(KEY,JSON.stringify({...Object.fromEntries(entries),[record.echoId]:receipt}));
 }catch{throw new Error('El navegador no ha permitido conservar el recibo. Revisa el modo privado o el almacenamiento.');}
 return receipt;
}
export async function verifyBrowserEcho(value:BrowserEcho):Promise<boolean>{
 if(!value?.receipt||typeof value.sha256!=='string'||!/^[0-9a-f]{64}$/.test(value.sha256))return false;
 return (await sha256Utf8(canonicalReceipt(value.receipt)))===value.sha256;
}
export async function getBrowserEcho(id:string):Promise<BrowserEcho|null>{
 if(!/^[0-9a-f-]{36}$/i.test(id))return null;
 const record=safeParse(localStorage.getItem(KEY))[id];
 return record&&await verifyBrowserEcho(record)?record:null;
}
export function browserProgress(echo:BrowserEcho,now:string):number{
 return progressAt(echo.receipt.createdAtUtc,echo.receipt.estimatedCompletionUtc,now);
}
export function downloadBrowserReceipt(echo:BrowserEcho):void{
 const blob=new Blob([JSON.stringify({...echo,disclaimer:'Simulación local. Ninguna señal ha sido transmitida ni se ha registrado este recibo en el servidor.'},null,2)],{type:'application/json'});
 const href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download=`FaroVoyager-${echo.receipt.echoId}.json`;a.click();URL.revokeObjectURL(href);
}
