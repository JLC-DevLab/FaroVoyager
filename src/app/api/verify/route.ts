import {NextResponse} from 'next/server';
import {verifyEcho,type StoredEcho} from '@/lib/echo-receipt';
export const runtime='nodejs';
export async function POST(request:Request){
 if(request.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return NextResponse.json({error:'Se requiere application/json'},{status:415});
 if(Number(request.headers.get('content-length')||'0')>8192)return NextResponse.json({error:'Documento demasiado grande'},{status:413});
 let candidate:unknown;
 try{const source=await request.text();if(Buffer.byteLength(source,'utf8')>8192)return NextResponse.json({error:'Documento demasiado grande'},{status:413});candidate=JSON.parse(source);}
 catch{return NextResponse.json({error:'JSON inválido'},{status:400});}
 if(!candidate||typeof candidate!=='object'||Array.isArray(candidate)||!('receipt'in candidate)||!('sha256'in candidate))return NextResponse.json({error:'Estructura de recibo inválida'},{status:422});
 return NextResponse.json({valid:verifyEcho(candidate as StoredEcho),scope:'Integridad del documento; no certifica autoría, registro en servidor ni transmisión radioeléctrica.'},{headers:{'Cache-Control':'no-store'}});
}
