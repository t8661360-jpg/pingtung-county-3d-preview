import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {candidateIdentity} from '../scripts/candidate-identity.mjs';
const html='<header><small>V5.84 · preview</small></header><small id="build-version">V5.84 交通與地景候選</small><script src="./scenic-v30/county-entry.js?v=v584-native"></script>';
const entry="await import('./county-playtest.js?v=v584-native')";

test('candidate version matches all checkout entry points',()=>{
 const result=candidateIdentity(readFileSync(new URL('../index.html',import.meta.url),'utf8'),readFileSync(new URL('../scenic-v30/county-entry.js',import.meta.url),'utf8'));
 assert.ok(result.hud.startsWith(result.version+' '));assert.ok(result.token.endsWith('-native'));
});
test('candidate identity changes with checkout version, not a stale literal',()=>{
 assert.equal(candidateIdentity(html,entry).version,'V5.84');
 assert.equal(candidateIdentity(html.replaceAll('5.84','5.85').replaceAll('v584','v585'),entry.replaceAll('v584','v585')).token,'v585-native');
});
test('reject missing or stale build metadata',()=>{
 assert.throws(()=>candidateIdentity(html,entry.replace('v584','v583')));
 assert.throws(()=>candidateIdentity(html.replace('V5.84 ·','V5.83 ·'),entry));
 assert.throws(()=>candidateIdentity(html.replace('entry.js?v=v584','entry.js?v=v583'),entry));
 assert.throws(()=>candidateIdentity(html.replace('id="build-version"','id="wrong"'),entry));
 assert.throws(()=>candidateIdentity(html+html,entry));
});
