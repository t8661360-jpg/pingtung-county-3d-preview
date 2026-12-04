import {AVATAR_OPTIONS,normalizeAvatar} from './avatar-wardrobe.js';

// Reuse only game appearance, without reading the original game's saves or
// copying the chosen nickname into the nested scene. The scene never saves.
export function readShoreAvatar(storage){
 let saved;
 try { saved=JSON.parse(storage()?.getItem('pingtung-county-avatar-v48')??'null'); }
 catch { saved=null; }
 const look={};
 if(saved&&typeof saved==='object')for(const field of Object.keys(AVATAR_OPTIONS)){
  if(AVATAR_OPTIONS[field].includes(saved[field]))look[field]=saved[field];
 }
 return normalizeAvatar(look);
}
