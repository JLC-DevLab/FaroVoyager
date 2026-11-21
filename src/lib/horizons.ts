/** JPL Horizons observer -31 Voyager 1, geocentre 500@399, QUANTITIES=20.
 * Apparent downlink range; NOT actual uplink light-time interception.
 */
export const SPEED_OF_LIGHT_KM_S=299_792.458;
export const AU_KM=149_597_870.7;
export type VoyagerTelemetry={
 spacecraft:'Voyager 1';targetId:'-31';observationUtc:string;distanceKm:number;geometricLightSecondsApprox:number;
 rangeRateKmS:number;source:'NASA/JPL Horizons';model:'apparent-downlink-range';
};
export function parseRangeRow(result:string):{distanceAu:number;rangeRateKmS:number}{
 const block=result.match(/\$\$SOE\s*([\s\S]*?)\s*\$\$EOE/);
 if(!block)throw new Error('Horizons returned no ephemeris table');
 const row=block[1].split(/\r?\n/).map(s=>s.trim()).find(Boolean);
 if(!row)throw new Error('Horizons table was empty');
 const numbers=row.split(',').map(s=>s.trim()).filter(Boolean);
 if(numbers.length<3)throw new Error('Unexpected Horizons CSV layout');
 const distanceAu=Number(numbers[numbers.length-2].replace(/[dD]/g,'E'));
 const rangeRateKmS=Number(numbers[numbers.length-1].replace(/[dD]/g,'E'));
 if(!Number.isFinite(distanceAu)||distanceAu<=0||distanceAu>10000||!Number.isFinite(rangeRateKmS))throw new Error('Invalid Horizons distance/rate');
 return {distanceAu,rangeRateKmS};
}
export async function getVoyagerTelemetry():Promise<VoyagerTelemetry>{
 const sample=new Date();sample.setUTCMinutes(0,0,0);
 const next=new Date(sample.getTime()+3600_000);
 const utcTimestamp=(s:string)=>s.slice(0,16).replace('T',' ');
 const params=new URLSearchParams({
  format:'json',COMMAND:"'-31'",OBJ_DATA:"'NO'",MAKE_EPHEM:"'YES'",EPHEM_TYPE:"'OBSERVER'",CENTER:"'500@399'",
  START_TIME:`'${utcTimestamp(sample.toISOString())}'`,STOP_TIME:`'${utcTimestamp(next.toISOString())}'`,
  STEP_SIZE:"'1 h'",QUANTITIES:"'20'",CSV_FORMAT:"'YES'",TIME_TYPE:"'UT'"
 });
 const response=await fetch(`https://ssd.jpl.nasa.gov/api/horizons.api?${params.toString()}`,{
  signal:AbortSignal.timeout(12000),next:{revalidate:1800},headers:{Accept:'application/json'}
 });
 if(!response.ok)throw new Error(`Horizons HTTP ${response.status}`);
 const body:unknown=await response.json();
 if(!body||typeof body!=='object'||!('result' in body)||typeof body.result!=='string')throw new Error('Unexpected Horizons response');
 const {distanceAu,rangeRateKmS}=parseRangeRow(body.result);
 const distanceKm=distanceAu*AU_KM;
 return {spacecraft:'Voyager 1',targetId:'-31',observationUtc:sample.toISOString(),distanceKm,
 geometricLightSecondsApprox:distanceKm/SPEED_OF_LIGHT_KM_S,rangeRateKmS,source:'NASA/JPL Horizons',model:'apparent-downlink-range'};
}
