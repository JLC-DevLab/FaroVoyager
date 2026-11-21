import {NextResponse} from "next/server";

/**
 * NASA Science publishes this 3D spacecraft model in its public 3D Resources catalogue.
 * Cache on our own origin so Three.js can access a same-origin GLB without CORS hacks.
 * Source: https://science.nasa.gov/3d-resources/voyager-probe-b/
 */
const NASA_MODEL="https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/voyager-probe-%28b%29/Voyager%20Probe%20%28B%29.glb";
export const runtime="nodejs";
export async function GET(){
 try{
  const response=await fetch(NASA_MODEL,{signal:AbortSignal.timeout(18000),next:{revalidate:86400},headers:{Accept:"model/gltf-binary,application/octet-stream"}});
  if(!response.ok||!response.body)throw new Error(`NASA model fetch failed: ${response.status}`);
  const len=Number(response.headers.get("content-length")||"0");
  if(len>15_000_000)throw new Error("Unexpected model size");
  return new NextResponse(response.body,{status:200,headers:{"Content-Type":"model/gltf-binary","Cache-Control":"public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800","X-Model-Origin":"NASA Science / Voyager Probe (B)"}});
 }catch(error){
  console.error("NASA GLB unavailable",error instanceof Error?error.message:"Unknown error");
  return NextResponse.json({status:"unavailable",message:"No se ha podido obtener el modelo 3D oficial de NASA."},{status:503,headers:{"Cache-Control":"no-store"}});
 }
}
