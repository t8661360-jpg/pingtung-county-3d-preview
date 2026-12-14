// Use the exact vendored browser renderer in geometry-only Node regressions.
export function resolve(specifier,context,nextResolve){
 if(specifier==='three')return {url:new URL('../scenic-v30/vendor/three/build/three.module.min.js',import.meta.url).href,shortCircuit:true};
 return nextResolve(specifier,context);
}
