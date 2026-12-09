// Twelve genuine 3D object-manipulation activities: NO quizzes or multiple-choice answers.
// Layouts are imaginative educational miniatures, not certified venue floor plans.
export const INDOOR_GAMES={
 yanpu_hall:{type:'harvest',title:'🍊 果園採收',instruction:'在果樹旁點擊 5 顆熟果，把果實收進籃子。',count:5,palette:['#b6d988','#f5ad62','#638e73'],zone:'orchard',target:'basket'},
 jiuru:{type:'stack',title:'🧱 親子積木城',instruction:'拖曳 4 塊彩色積木，放到對應顏色的底座。',count:4,palette:['#f4ce83','#e9a2a0','#8cc9c1'],zone:'playroom',target:'blocks'},
 pingtung_hall:{type:'stars',title:'⭐ 幸福連結',instruction:'把 4 顆星星拖曳到相同顏色的家庭服務燈塔。',count:4,palette:['#a5cbba','#f3c983','#cbaacf'],zone:'community',target:'beacons'},
 disability:{type:'ramp',title:'♿ 無障礙路徑',instruction:'拖曳 3 塊斜坡板，拼成連續的友善通道。',count:3,palette:['#b2d8d4','#e0bfa7','#638e95'],zone:'accessibility',target:'ramp'},
 pingtung_elder:{type:'rings',title:'🎯 樂齡套圈圈',instruction:'點擊圈圈，讓它飛向色彩目標樁；成功套中 5 個就完成。',count:5,palette:['#f2d99f','#bbcfb1','#e6a9a7'],zone:'senior',target:'pegs'},
 neipu_hall:{type:'exercise',title:'🏃 4D 動感體健',instruction:'點擊前方上下浮動的 6 顆運動球，完成伸展節奏。',count:6,palette:['#aed5b5','#9fb6dd','#d6b7df'],zone:'fitness',target:'fitness'},
 donggang_hall:{type:'robot',title:'🤖 PLAY 機器人迷宮',instruction:'按方向鍵操控 3D 小機器人避開障礙，走到發光終點。',count:1,palette:['#85c9c7','#f7b989','#89b7dd'],zone:'robotics',target:'maze'},
 chaozhou_center:{type:'parcels',title:'📦 社區資源配送',instruction:'把 4 個資源箱送到對應的服務站。可以拖曳，也可以用號碼按鈕配送。',count:4,palette:['#bed5af','#92c9c3','#f1c487'],zone:'community',target:'centers'},
 zhutian:{type:'music',title:'🎵 客庄音階樂園',instruction:'按照亮起的音板順序點擊 5 次，演奏完整旋律。',count:5,palette:['#c9b49f','#9bcdb9','#e5be89'],zone:'music',target:'xylophone'},
 fangliao_service:{type:'cleanup',title:'🌊 海岸守護行動',instruction:'點擊 6 個漂浮的垃圾模型，清理海岸與海洋。',count:6,palette:['#90d0bf','#edcd8d','#92b7db'],zone:'coast',target:'recycling'},
 hengchun_hall:{type:'fort',title:'🏰 古城建造師',instruction:'拖曳 4 塊古城磚，填滿發光的城門修復位置。',count:4,palette:['#e8c798','#b4cbbb','#d6a89d'],zone:'heritage',target:'arches'},
 liu_explore:{type:'turtle',title:'🐢 海龜安全通道',instruction:'依序點亮 5 座浮標，讓小海龜安全游過海洋。',count:5,palette:['#91d7bf','#9fc9e5','#f2d9a0'],zone:'marine',target:'buoys'}
};
export const GAME_IDS=Object.freeze(Object.keys(INDOOR_GAMES));
export function getIndoorGame(id){return INDOOR_GAMES[id]||INDOOR_GAMES.pingtung_hall}
export function nextMiniGameState(config,state,action){
 // Pure state update for testability and to prevent accidental double scoring.
 const previous=state||{done:[],step:0,completed:false};
 if(previous.completed||!Number.isInteger(action?.index))return previous;
 let done=previous.done,step=previous.step;
 if(['harvest','rings','exercise','cleanup'].includes(config.type)){
  if(action.kind!=='tap'||done.includes(action.index)||action.index<0||action.index>=config.count)return previous;
  done=[...done,action.index];step=done.length;
 }else if(config.type==='music'||config.type==='turtle'){
  if(action.kind!=='tap'||action.index!==step%config.count)return previous;
  done=[...done,action.index];step++;
 }else if(['stack','stars','ramp','parcels','fort'].includes(config.type)){
  if(action.kind!=='drop'||action.index!==action.target||done.includes(action.index))return previous;
  done=[...done,action.index];step=done.length;
 }else if(config.type==='robot'){
  if(action.kind!=='goal')return previous;
  done=[0];step=1;
 }
 return {done,step,completed:step>=config.count};
}
