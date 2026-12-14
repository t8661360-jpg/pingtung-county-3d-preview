import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {aggregateBrowserPartitions} from './browser-evidence-v596.mjs';

const [desktop,mobile,out]=process.argv.slice(2);
assert.ok(desktop&&mobile&&out,'usage: aggregate-browser-evidence-v596.mjs DESKTOP_DIR MOBILE_DIR OUT');
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const read=path=>JSON.parse(readFileSync(path,'utf8'));
const partitions=[desktop,mobile].map(dir=>{
 const root=resolve(dir);
 const manifest=read(join(root,'browser-manifest.json'));
 const results=read(join(root,'browser.json'));
 const screens=readdirSync(join(root,'screens')).filter(name=>name.endsWith('.png'));
 return {manifest,results,screens};
});
const combined=aggregateBrowserPartitions(partitions,sha),directory=resolve(out);
mkdirSync(directory,{recursive:true});
writeFileSync(join(directory,'browser.json'),JSON.stringify(combined.results,null,2)+'\n');
const {results,...manifest}=combined;
writeFileSync(join(directory,'browser-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify(manifest));
