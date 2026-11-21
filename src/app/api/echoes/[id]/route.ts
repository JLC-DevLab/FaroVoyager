import {NextResponse} from 'next/server';
import {loadEcho} from '@/lib/echo-storage';
import {publicEcho,verifyEcho} from '@/lib/echo-receipt';
export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(_req:Request,context:{params:Promise<{id:string}>}){
 try{const {id}=await context.params;const echo=await loadEcho(id);
  if(!echo)return NextResponse.json({error:'Eco no encontrado'},{status:404});
  if(!verifyEcho(echo))return NextResponse.json({error:'Fallo de integridad del recibo'},{status:409});
  return NextResponse.json(publicEcho(echo),{headers:{'Cache-Control':'no-store'}});
 }catch{return NextResponse.json({error:'Servicio no disponible'},{status:503});}
}
