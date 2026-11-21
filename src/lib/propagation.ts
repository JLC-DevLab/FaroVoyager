/** Educational linear-motion interception model. Common inertial reference, km and km/s. */
import { C_KM_PER_SECOND } from './echo-core.ts';
export type Vec3 = readonly [number,number,number];
const dot=(u:Vec3,v:Vec3)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
const sub=(u:Vec3,v:Vec3):Vec3=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]];
export type Interception={lightSeconds:number;distanceKm:number;staticRangeSeconds:number;differenceSeconds:number;model:'constant-velocity-interception'};
export function interceptLinear(earthAtEmission:Vec3,craftAtEmission:Vec3,craftVelocity:Vec3):Interception {
 for(const n of [...earthAtEmission,...craftAtEmission,...craftVelocity]) if(!Number.isFinite(n)) throw new Error('Invalid state vector');
 const r=sub(craftAtEmission,earthAtEmission),rr=dot(r,r);
 if(rr<=0) throw new Error('Coincident positions are not supported');
 const vv=dot(craftVelocity,craftVelocity);
 if(vv>=C_KM_PER_SECOND*C_KM_PER_SECOND) throw new Error('Speed must be subluminal');
 const a=vv-C_KM_PER_SECOND*C_KM_PER_SECOND,b=2*dot(r,craftVelocity);
 const disc=b*b-4*a*rr;
 if(!Number.isFinite(disc)||disc<=0) throw new Error('Invalid intercept discriminant');
 const t=2*rr/(Math.sqrt(disc)-b),stationary=Math.sqrt(rr)/C_KM_PER_SECOND;
 if(!Number.isFinite(t)||t<=0) throw new Error('Invalid interception time');
 return {lightSeconds:t,distanceKm:t*C_KM_PER_SECOND,staticRangeSeconds:stationary,differenceSeconds:t-stationary,model:'constant-velocity-interception'};
}
