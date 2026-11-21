/** Pure deterministic primitives for symbolic message receipts. No RF transmission. */
export const C_KM_PER_SECOND = 299_792.458;
export const MAX_MESSAGE_CHARS = 140;
export function normalizeMessage(value: string): string {
  if (typeof value !== 'string') throw new Error('El mensaje debe ser texto');
  const normalized = value.normalize('NFC').trim();
  const count = Array.from(normalized).length;
  if (count < 1 || count > MAX_MESSAGE_CHARS) throw new Error('El mensaje debe tener entre 1 y 140 caracteres');
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(normalized)) throw new Error('El mensaje contiene caracteres de control');
  return normalized;
}
export function crc32(bytes: Uint8Array): string {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let b = 0; b < 8; b++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}
export type ReceiptPayload = {
  schema: 'FV-RECEIPT-1'; echoId: string; message: string;
  createdAtUtc: string; sourceObservedAtUtc: string; distanceKmAtSnapshot: number;
  lightSecondsApprox: number; estimatedCompletionUtc: string;
  propagationModel: 'apparent-range-frozen-approximation'; checksumCrc32: string;
};
export function canonicalReceipt(p: ReceiptPayload): string {
  return JSON.stringify({
    schema: p.schema, echoId: p.echoId, message: p.message, createdAtUtc: p.createdAtUtc,
    sourceObservedAtUtc: p.sourceObservedAtUtc, distanceKmAtSnapshot: p.distanceKmAtSnapshot,
    lightSecondsApprox: p.lightSecondsApprox, estimatedCompletionUtc: p.estimatedCompletionUtc,
    propagationModel: p.propagationModel, checksumCrc32: p.checksumCrc32
  });
}
export function progressAt(createdAtUtc: string, arrivalUtc: string, atUtc: string): number {
  const begin = Date.parse(createdAtUtc), end = Date.parse(arrivalUtc), now = Date.parse(atUtc);
  if (![begin,end,now].every(Number.isFinite) || end <= begin) throw new Error('Invalid timestamps');
  return Math.max(0, Math.min(1, (now-begin)/(end-begin)));
}
export function assembleReceiptFields(id:string,message:string,timestamp:string,sourceObservation:string,distanceKm:number):ReceiptPayload {
  if (!Number.isFinite(distanceKm)||distanceKm<=0) throw new Error('Invalid distance');
  if (!Number.isFinite(Date.parse(timestamp))||!Number.isFinite(Date.parse(sourceObservation))) throw new Error('Invalid dates');
  const normalized=normalizeMessage(message), lightSeconds=distanceKm/C_KM_PER_SECOND;
  const arrival=new Date(Date.parse(timestamp)+lightSeconds*1000);
  return {
    schema:'FV-RECEIPT-1',echoId:id,message:normalized,createdAtUtc:timestamp,
    sourceObservedAtUtc:sourceObservation,distanceKmAtSnapshot:Number(distanceKm.toFixed(3)),
    lightSecondsApprox:Number(lightSeconds.toFixed(6)),estimatedCompletionUtc:arrival.toISOString(),
    propagationModel:'apparent-range-frozen-approximation',
    checksumCrc32:crc32(new TextEncoder().encode(normalized))
  };
}
