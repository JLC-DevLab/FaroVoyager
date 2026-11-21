import { NextResponse } from 'next/server';
import {getVoyagerTelemetry} from '@/lib/horizons';
import {createEcho,publicEcho} from '@/lib/echo-receipt';
import {saveEcho} from '@/lib/echo-storage';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const recent=new Map<string,{count:number;expires:number}>();
function limited():boolean{
 const now=Date.now();if(recent.size>4096)for(const [k,v]of recent)if(v.expires<now)recent.delete(k);
 const key='local-instance',item=recent.get(key);
 if(!item||item.expires<now){recent.set(key,{count:1,expires:now+60000});return false;}
 item.count++;return item.count>3;
}
export async function POST(request:Request){
 if(process.env.NODE_ENV==='production'&&process.env.FARO_ALLOW_SINGLE_INSTANCE_STORAGE!=='true')
  return NextResponse.json({error:'Registro deshabilitado hasta configurar almacenamiento de producción.'},{status:503});
 if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')
  return NextResponse.json({error:'Se requiere application/json'},{status:415});
 if(Number(request.headers.get('content-length')||'0')>2048)
  return NextResponse.json({error:'Solicitud demasiado grande'},{status:413});
 if(limited())return NextResponse.json({error:'Límite temporal alcanzado'},{status:429,headers:{'Retry-After':'60'}});
 let body:unknown;
 try{const raw=await request.text();if(Buffer.byteLength(raw,'utf8')>2048)return NextResponse.json({error:'Solicitud demasiado grande'},{status:413});body=JSON.parse(raw);}
 catch{return NextResponse.json({error:'JSON inválido'},{status:400});}
 if(!body||typeof body!=='object'||Array.isArray(body)||!('message'in body)||typeof body.message!=='string')
  return NextResponse.json({error:'Mensaje inválido'},{status:400});
 try{
  const telemetry=await getVoyagerTelemetry();
  const echo=createEcho(body.message,telemetry);
  await saveEcho(echo);
  return NextResponse.json(publicEcho(echo),{status:201,headers:{'Cache-Control':'no-store'}});
 }catch(error){
  const reason=error instanceof Error?error.message:'';
  if(/mensaje|caracteres|control/i.test(reason))return NextResponse.json({error:reason},{status:422});
  console.error('Echo creation unavailable:',reason);
  return NextResponse.json({error:'No se puede generar un eco verificable en este momento.'},{status:503});
 }
}
