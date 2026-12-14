import {createHash} from 'node:crypto';
// Full dataset strings captured from both viewport sizes. See audit/v596-pingtung-station-20261215.md.
const fingerprints={
 stationGroundAudit:['1967ed3c220e12ac85cae63d07fc459381ff81a64f5c887f1632a86c7de515d9','88b7582c348cad424f64ede11f36c825b62413c11536f336478a73e26a7bb579'],
 sourceRoadGapLedger:['110b5830bb5d2fcac8abec242b476916a092741e1f8d1e738babe365cba4ae19','f527b267c10978dec51fd9454700d12fca986b79d0b8fb155c211a833c6ed609']
};
const digest=value=>createHash('sha256').update(value).digest('hex');
export function stationDelta(reference,optimized){
 if(reference.variant!=='baseline'||reference.sha!=='a1b2b44158c069fff97374758eafb2b92dc7757b'||optimized.variant!=='optimized')return false;
 const a=reference.geography,b=optimized.geography;
 if(!a||!b)return false;
 const unchanged=['venueLayouts','harborSourceBuildings','mappedPonds','lighthousePlacement','national3Ground'];
 return unchanged.every(k=>typeof a[k]==='string'&&a[k]===b[k])&&
  Object.entries(fingerprints).every(([k,[before,after]])=>typeof a[k]==='string'&&typeof b[k]==='string'&&digest(a[k])===before&&digest(b[k])===after);
}
