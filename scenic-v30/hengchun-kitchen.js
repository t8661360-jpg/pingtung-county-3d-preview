import * as T from 'three';

const steps=['選洋蔥','備料','端上桌'];
const deck=[2,0,1];
export function orderKitchenCard(sequence,index){
 if(sequence.length>=steps.length||!Number.isInteger(index)||index<0||index>=steps.length)return sequence;
 return [...sequence,index];
}
export function correctKitchenOrder(sequence){return sequence.length===3&&sequence.every((x,i)=>x===i);}

export function mountHengchunKitchen(onReturn){
 const d=document.createElement('dialog');d.className='bay-detail hengchun-kitchen';d.setAttribute('aria-labelledby','kitchen-title');
 d.innerHTML=`<div class="bay-title"><div><small>恆春社會福利綜合館 · 1F</small><h2 id="kitchen-title">好食間</h2></div><button type="button" data-close>回屏東縣地圖</button></div>
 <div class="kitchen-deck" aria-label="洋蔥料理互動"></div>
 <p>把三張圖卡按順序排好，做一道恆春洋蔥小料理。可用觸控，或 Tab 選按鈕後按 Enter。</p>
 <div class="kitchen-cards" role="group" aria-label="料理步驟"></div>
 <p data-order aria-live="polite"></p><button type="button" data-verify>確認順序</button> <button type="button" data-reset>重排</button>
 <details><summary>場館與洋蔥小知識</summary><p>官方資料列有 1 樓好食間、2 樓繪本室。恆春、車城與枋山是屏東的洋蔥產地。遊戲場景為原創縮景，不是館內平面圖、現行課程或料理安全指引。</p><p><a href="https://summer.pthg.gov.tw/" target="_blank" rel="noopener">屏東縣官方活動資料</a> · <a href="https://fae.moa.gov.tw/map/food_item.php?id=73&amp;type=AS02" target="_blank" rel="noopener">農業部洋蔥食農資料</a></p></details>`;
 const art=d.querySelector('.kitchen-deck'),cards=d.querySelector('.kitchen-cards'),feedback=d.querySelector('[data-order]');
 const verify=d.querySelector('[data-verify]'),reset=d.querySelector('[data-reset]');
 let renderer,input=[],observer,finished=false;
 const finish=()=>{if(finished)return;finished=true;observer?.disconnect();renderer?.dispose();renderer?.forceContextLoss();d.remove();onReturn();};
 d.addEventListener('close',finish,{once:true});
 d.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
 d.querySelector('[data-close]').onclick=()=>d.close();
 const redraw=()=>{
  const done=input.length===steps.length;
  feedback.textContent=input.length?'目前順序：'+input.map(i=>steps[i]).join(' → '):'還沒選卡，先選你覺得第一個要做的步驟。';
  for(const button of cards.children){
   const chosen=input.includes(Number(button.dataset.card));button.setAttribute('aria-pressed',String(chosen));
  }
  verify.disabled=!done;
 };
 for(const n of deck){const b=document.createElement('button');b.type='button';b.dataset.card=String(n);b.textContent=['🧅 選洋蔥','🥣 備料','🍽️ 端上桌'][n];
  b.onclick=()=>{if(input.includes(n)||input.length>=3)return;input=orderKitchenCard(input,n);redraw();};cards.append(b);}
 verify.onclick=()=>{feedback.textContent=correctKitchenOrder(input)?'順序正確！先選洋蔥，再備料，最後端上桌。':'順序還不對，按「重排」再試一次。';};
 reset.onclick=()=>{input=[];redraw();cards.firstElementChild.focus();};
 document.body.append(d);redraw();d.showModal();cards.firstElementChild.focus();
 // A static miniature reuses the Three.js vendor already loaded by the county.
 // It draws only on open and resize, leaving the game map paused behind the modal.
 try {
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.32));renderer.domElement.setAttribute('aria-hidden','true');art.append(renderer.domElement);
  const sc=new T.Scene();sc.background=new T.Color('#d5e6d2');sc.add(new T.HemisphereLight('#fff0cf','#71927e',2.15));
  const sun=new T.DirectionalLight('#fff5df',2.5);sun.position.set(-5,8,8);sc.add(sun);
  const camera=new T.PerspectiveCamera(36,2,.1,50);camera.position.set(6.6,5.9,9.3);camera.lookAt(0,1.1,0);
  const material=c=>new T.MeshStandardMaterial({color:c,roughness:.77});
  const box=(w,h,l,x,y,z,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,l),material(c));m.position.set(x,y,z);sc.add(m);return m;};
  box(7,.12,3.9,0,-.1,0,'#e3bc85');box(7,2.9,.11,0,1.35,-1.96,'#b1c59e');
  box(1.8,1.36,.04,-1.6,1.73,-1.89,'#639b96');box(.06,1.36,.06,-1.6,1.73,-1.85,'#eff2d6');box(1.8,.065,.06,-1.6,1.72,-1.85,'#eff2d6');
  box(3.75,1,1.1,.45,.48,-1.1,'#83a993');box(3.9,.13,1.25,.45,1.04,-1.1,'#f2dbab');box(3.33,.13,1.48,-.15,.91,.57,'#d9995e');
  for(const x of [-1.55,1.28])for(const z of [.02,1.14])box(.12,.84,.12,x,.41,z,'#995e41');
  for(const [x,z,c] of [[-.73,.48,'#be7436'],[-.4,.62,'#d8954c'],[-.57,.81,'#dfa65e']]){
   const onion=new T.Mesh(new T.SphereGeometry(.18,14,9),material(c));onion.scale.y=1.1;onion.position.set(x,1.17,z);sc.add(onion);
   box(.035,.18,.04,x,1.36,z,'#7e9c55');
  }
  const plate=new T.Mesh(new T.CylinderGeometry(.25,.19,.08,20),material('#fbefd3'));plate.position.set(.67,1.04,.62);sc.add(plate);
  const resize=()=>{if(!art.clientWidth||!art.clientHeight)return;camera.aspect=art.clientWidth/art.clientHeight;camera.updateProjectionMatrix();renderer.setSize(art.clientWidth,art.clientHeight,false);renderer.render(sc,camera);};
  observer=new ResizeObserver(resize);observer.observe(art);resize();
 }catch(e){renderer?.domElement?.remove();art.textContent='洋蔥料理台 · 圖卡模式';}
}
