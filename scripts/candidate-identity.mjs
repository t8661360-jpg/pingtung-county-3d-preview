// Static checkout identity, independent of the served page and its DOM.
export function candidateIdentity(html,entry){
 const one=(matches,name)=>{
  if(matches.length!==1)throw Error('Expected exactly one '+name);
  return matches[0];
 };
 const hud=one([...html.matchAll(/<small\b[^>]*\bid="build-version"[^>]*>([^<]+)<\/small>/g)],'build version label')[1].trim();
 const version=one([...hud.matchAll(/\bV(\d)\.(\d{2,})\b/g)],'candidate version');
 const token='v'+version[1]+version[2]+'-native';
 const script=one([...html.matchAll(/src="\.\/scenic-v30\/county-entry\.js\?v=([^"]+)"/g)],'entry script')[1];
 const boot=one([...entry.matchAll(/import\('\.\/county-playtest\.js\?v=([^']+)'\)/g)],'playtest import')[1];
 const header=one([...html.matchAll(/<header>\s*<small>(V\d\.\d{2,})\b/g)],'header version')[1];
 if(script!==token||boot!==token||header!==version[0])throw Error('Inconsistent candidate version metadata: '+JSON.stringify({hud,script,boot,header,token}));
 return {version:version[0],token,hud};
}
