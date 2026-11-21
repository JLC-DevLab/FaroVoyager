import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { assembleReceiptFields, canonicalReceipt, crc32, normalizeMessage, progressAt, type ReceiptPayload } from './echo-core.ts';
export type StoredEcho = { receipt: ReceiptPayload; sha256: string };
export function hashReceipt(receipt: ReceiptPayload): string {
  return createHash('sha256').update(canonicalReceipt(receipt), 'utf8').digest('hex');
}
export function createEcho(message: string, telemetry: {distanceKm:number;observationUtc:string}, createdAtUtc = new Date().toISOString()):StoredEcho {
  const receipt=assembleReceiptFields(randomUUID(),message,createdAtUtc,telemetry.observationUtc,telemetry.distanceKm);
  return {receipt,sha256:hashReceipt(receipt)};
}
export function verifyEcho(echo:StoredEcho):boolean {
  if (!echo || !echo.receipt || !/^[a-f0-9]{64}$/.test(echo.sha256)) return false;
  try {
    const r=echo.receipt;
    if(r.schema!=='FV-RECEIPT-1'||r.propagationModel!=='apparent-range-frozen-approximation') return false;
    if(normalizeMessage(r.message)!==r.message) return false;
    if(crc32(new TextEncoder().encode(r.message))!==r.checksumCrc32) return false;
    if(!Number.isFinite(r.distanceKmAtSnapshot)||r.distanceKmAtSnapshot<=0) return false;
    if(!Number.isFinite(r.lightSecondsApprox)||r.lightSecondsApprox<=0) return false;
    if(![r.createdAtUtc,r.sourceObservedAtUtc,r.estimatedCompletionUtc].every(s=>!Number.isNaN(Date.parse(s)))) return false;
    if(Math.abs(r.lightSecondsApprox-r.distanceKmAtSnapshot/299792.458)>1e-5) return false;
    if(Math.abs((Date.parse(r.estimatedCompletionUtc)-Date.parse(r.createdAtUtc))/1000-r.lightSecondsApprox)>0.002) return false;
    const actual=Buffer.from(hashReceipt(r),'hex');
    const supplied=Buffer.from(echo.sha256,'hex');
    return actual.length===supplied.length && timingSafeEqual(actual,supplied);
  }catch{return false;}
}
export function publicEcho(echo:StoredEcho,atUtc=new Date().toISOString()){
 const progress=progressAt(echo.receipt.createdAtUtc,echo.receipt.estimatedCompletionUtc,atUtc);
 return {...echo,progress,state:progress>=1?'completed-theoretical':'in-transit-theoretical',verified:verifyEcho(echo),
 disclaimer:'Recorrido simbólico. No se ha transmitido ninguna señal a Voyager 1 ni a la DSN.'};
}
