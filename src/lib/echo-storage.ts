/** Development-only single-instance persistent store. Production requires database. */
import { mkdir,readFile,writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { StoredEcho } from './echo-receipt';
const ROOT=process.env.FARO_ECHO_DIR??join(process.cwd(),'.local-data','echoes');
const ID_RE=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function assertEnabled(){
 if(process.env.NODE_ENV==='production'&&process.env.FARO_ALLOW_SINGLE_INSTANCE_STORAGE!=='true') throw new Error('Persistent production storage not configured');
}
export async function saveEcho(echo:StoredEcho):Promise<void>{
 assertEnabled();const id=echo.receipt.echoId;if(!ID_RE.test(id))throw new Error('Invalid echo identifier');
 await mkdir(ROOT,{recursive:true,mode:0o700});
 await writeFile(join(ROOT,`${id}.json`),JSON.stringify(echo),{flag:'wx',mode:0o600});
}
export async function loadEcho(id:string):Promise<StoredEcho|null>{
 assertEnabled();if(!ID_RE.test(id))return null;
 try{const source=await readFile(join(ROOT,`${id}.json`),'utf8');if(source.length>16_384)throw new Error('Oversized stored document');return JSON.parse(source) as StoredEcho;}
 catch(error){if((error as NodeJS.ErrnoException).code==='ENOENT')return null;throw error;}
}
