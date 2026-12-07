// The game's world is retained when presentation changes, so movement, ferry and sub-scene state survive exit.
const stage=document.querySelector('#world');
const start=document.querySelector('#start-preview');
const exit=document.querySelector('#exit-preview');
const tools=document.querySelector('#play-tools');
const fallback=document.querySelector('#county-fallback');
const pageSections=[document.querySelector('body > header'),...stage.parentElement.querySelectorAll(':scope > :not(#world)')];
const small=matchMedia('(max-width:720px),(pointer:coarse) and (max-width:1024px)');
let optedOut=false,playing=false,visible=false;
function mode(on,restore=false){
 if(playing===on)return;
 playing=on;
 document.body.classList.toggle('preview-playing',on);
 for(const item of pageSections)item.inert=on;
 if(on){tools.open=false;stage.focus({preventScroll:true});}
 else if(restore){tools.open=false;start.focus({preventScroll:true});}
}
start.onclick=()=>{if(small.matches&&stage.dataset.previewStatus==='ready'){optedOut=false;mode(true);}};
exit.onclick=()=>{optedOut=true;mode(false,true);};
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&playing&&!document.querySelector('dialog[open]')&&!e.defaultPrevented){if(tools.open){tools.open=false;tools.querySelector('summary').focus();}else exit.click();}
});
small.addEventListener('change',()=>{if(!small.matches)mode(false);});
function update(){
 const ready=stage.dataset.previewStatus==='ready';
 start.disabled=!ready;
 if(stage.dataset.previewStatus==='unavailable'){mode(false);stage.hidden=true;fallback.hidden=false;return;}
 if(ready&&small.matches&&visible&&!optedOut&&!playing)mode(true);
}
stage.addEventListener('county-preview-status',update);
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
 visible=entry.intersectionRatio>=.68;update();
},{threshold:.68}).observe(stage);
update();
