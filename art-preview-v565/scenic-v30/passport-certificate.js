import {STAMPS,normalizeName,taipeiDate,rank,coverCrop} from './passport-model.js?v=v544';
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function fill(c,col){c.fillStyle=col;c.fill();}
function stroke(c,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function text(c,s,x,y,size=22,color='#f8f1de',align='left',max=1000,weight=600){c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=color;c.font=weight+' '+size+'px system-ui,"Noto Sans TC",sans-serif';while(c.measureText(s).width>max&&size>12){size--;c.font=weight+' '+size+'px system-ui,"Noto Sans TC",sans-serif';}c.fillText(s,x,y,max);}
function poly(c,p,col){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();fill(c,col);}
function circle(c,x,y,r,col,border,width=1){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(col)fill(c,col);if(border)stroke(c,border,width);}
function illustration(c,x,y,w,h){
 const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#386c87');g.addColorStop(.55,'#c1a9a0');g.addColorStop(1,'#f3d29a');c.fillStyle=g;c.fillRect(x,y,w,h);
 const sx=x+w*.79,sy=y+h*.42;circle(c,sx,sy,49,'#f7dc9b');
 const ridge=(p,col)=>poly(c,p.map(([a,b])=>[x+w*a,y+h*b]),col);
 ridge([[0,.73],[.12,.51],[.21,.58],[.36,.15],[.45,.34],[.58,.49],[.68,.42],[.82,.71],[1,.62],[1,1],[0,1]],'#344f63');
 ridge([[0,.78],[.15,.64],[.29,.71],[.45,.52],[.58,.68],[.77,.60],[1,.79],[1,1],[0,1]],'#426c68');
 c.fillStyle='#285966';c.fillRect(x,y+h*.79,w,h*.21);
 for(let j=0;j<5;j++){c.beginPath();for(let i=0;i<=60;i++){const xx=x+i*w/60,yy=y+h*.82+j*h*.033+Math.sin(i*.5+j)*2;i?c.lineTo(xx,yy):c.moveTo(xx,yy);}stroke(c,'#b0c8b788',1.5);}
 for(let i=0;i<14;i++){c.fillStyle='#f5d99a80';const ww=24+i*6;c.fillRect(sx-ww/2,y+h*.80+i*3,ww,1.3);}
}
// Distinct vector motifs render consistently even without color emoji fonts.
function icon(c,id,x,y,col){
 c.save();c.translate(x,y);c.lineWidth=3;c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;const line=(p)=>{c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();};
 if(id==='eluanbi'){line([[-12,16],[-8,-13],[8,-13],[12,16],[-12,16]]);line([[-13,-13],[0,-24],[13,-13],[-13,-13]]);line([[-21,-6],[-13,-9]]);line([[13,-9],[21,-6]]);}
 else if(id==='dajian-deck'){line([[-24,15],[-7,-18],[4,-1],[13,-10],[25,15],[-24,15]]);}
 else if(id==='county-park'){line([[-22,16],[-22,-7],[-9,-7],[-9,-17],[-2,-17],[-2,16],[20,16],[20,-5],[8,-5],[8,16]]);}
 else if(id==='vase-rock'){line([[-23,-15],[-12,-22],[13,-19],[23,-9],[16,0],[6,3],[5,14],[13,18],[-13,18],[-5,14],[-6,3],[-18,-2],[-23,-15]]);}
 else if(id==='nmmba'){line([[-23,0],[-15,-9],[6,-13],[17,-7],[23,-15],[21,-1],[14,4],[0,11],[-15,8],[-23,0]]);circle(c,-12,-2,1.8,col);}
 else if(id==='gateway-gaoping-cable'){line([[-25,12],[25,12]]);line([[-8,12],[-8,-24],[-2,-24],[-2,12]]);for(const a of [8,15,23])line([[-2,-21],[a,12]]);}
 else if(id.startsWith('gateway')){line([[-25,8],[25,8]]);line([[-20,17],[-20,-9],[-10,-9],[-10,17]]);line([[10,17],[10,-9],[20,-9],[20,17]]);line([[-25,-9],[25,-9]]);if(id.endsWith('shuangyuan'))line([[-25,24],[-12,21],[0,24],[12,21],[25,24]]);}
 else {line([[-25,-4],[0,-22],[25,-4],[-25,-4]]);line([[-18,-4],[-18,17],[18,17],[18,-4]]);line([[-5,17],[-5,3],[5,3],[5,17]]);if(id==='fuan'||id==='donglong')line([[-21,-12],[0,-28],[21,-12]]);}
 c.restore();
}
export function generateCertificateCanvas({record={},travelerName,photo=null,photoLabel='',capturedAt='',now=new Date(),available=[]}={}){
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1680;const c=canvas.getContext('2d');if(!c)throw Error('Canvas 2D unavailable');
 const W=1200,H=1680,date=taipeiDate(now),n=STAMPS.filter(s=>record[s.id]).length,pct=Math.round(n/12*100);
 const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#13263b');bg.addColorStop(.55,'#193b46');bg.addColorStop(1,'#101d30');c.fillStyle=bg;c.fillRect(0,0,W,H);
 c.fillStyle='#e8d9a009';for(let i=0;i<2200;i++)c.fillRect((i*733)%W,(i*1297)%H,2,2);
 rr(c,28,28,1144,1624,22);stroke(c,'#bd9c61',4);rr(c,42,42,1116,1596,16);stroke(c,'#d6b97d',1);
 const x=62,y=62,w=1076,h=350;c.save();rr(c,x,y,w,h,14);c.clip();
 if(photo){const crop=coverCrop(photo.naturalWidth||photo.width,photo.naturalHeight||photo.height,w,h);if(!crop)throw Error('照片尺寸無效');c.drawImage(photo,...crop,x,y,w,h);}else illustration(c,x,y,w,h);
 const sh=c.createLinearGradient(0,y,0,y+h);sh.addColorStop(0,'#08182716');sh.addColorStop(.5,'#08182708');sh.addColorStop(1,'#081827ed');c.fillStyle=sh;c.fillRect(x,y,w,h);
 text(c,photo?'遊戲場景快照｜'+photoLabel:'南國山海意象插畫',x+w-22,y+32,18,'#fff5df','right',620,700);
 text(c,'PINGTUNG · VIRTUAL EXPLORER',x+26,y+h-90,19,'#f6d79d');
 text(c,'屏東幸福島・旅遊紀念證書',x+26,y+h-41,42,'#fff8e9','left',1020,800);
 text(c,photo?'拍攝日期 '+(taipeiDate(capturedAt)||date):'三十三鄉鎮 · 山海探索',x+28,y+h-12,16,'#d9e6df');c.restore();rr(c,x,y,w,h,14);stroke(c,'#d3b77d',2);
 rr(c,62,432,1076,175,14);fill(c,'#172c3c');stroke(c,'#a68f64',1.5);
 text(c,'旅人署名',86,463,17,'#b8c9c8');text(c,normalizeName(travelerName),86,495,25,'#fff4db','left',590,800);text(c,'紀念日期 '+date,1112,463,17,'#c7d6d4','right');text(c,rank(n),86,537,31,'#f3d592','left',620,800);text(c,n+' / 12 枚 · '+pct+'%',1112,537,26,'#a6ddd1','right',370,800);
 rr(c,86,555,1028,13,6);fill(c,'#344e5a');if(n){rr(c,86,555,1028*n/12,13,6);fill(c,'#d9b46e');}
 text(c,n===12?'全數收集完成！':'每次探索，收藏一段山海故事。',86,593,17,'#c6d8d4');
 const gap=14,cw=(1076-gap*2)/3,rh=198;
 STAMPS.forEach((s,i)=>{const px=62+(i%3)*(cw+gap),py=630+Math.floor(i/3)*(rh+gap),cx=px+cw/2,cy=py+65,got=Boolean(record[s.id]),gold=got?'#e9c783':'#81979b';rr(c,px,py,cw,rh,12);fill(c,got?'#344539':'#1b3040');if(!got)c.setLineDash([6,5]);stroke(c,got?'#b99c62':'#58717b',1.6);c.setLineDash([]);circle(c,cx,cy,48,got?'#425044':'#213743',gold,2.3);circle(c,cx,cy,42,null,gold,1);icon(c,s.id,cx,cy-5,gold);text(c,s.motto,cx,cy+34,13,gold,'center',82,700);text(c,s.name,cx,py+137,21,got?'#fff0d3':'#c6d3d4','center',cw-18,700);text(c,got?taipeiDate(record[s.id].collectedAt)+' · 已集章':available.includes(s.id)?'尚未集章':'參考點 · 未開放打卡',cx,py+169,16,gold,'center',cw-20);});
 c.beginPath();c.moveTo(62,1490);c.lineTo(1138,1490);stroke(c,'#897c5f',1);
 text(c,'走進山海之間，收藏屏東的陽光與故事',70,1531,25,'#f3e3bd','left',850,800);text(c,'屏東幸福島 3D 互動地圖 · 數位遊戲紀念',70,1566,17,'#c1d4ce');text(c,'非政府核發、非實地到訪證明；照片為遊戲畫面。',70,1601,17,'#c1d4ce');
 circle(c,1068,1558,51,'#6f3534','#d47b66',3);circle(c,1068,1558,43,null,'#e5bd7d',1.4);text(c,'屏東幸福島',1068,1548,12,'#f8d3a0','center',86);text(c,'紀念印',1068,1568,20,'#f7d492','center',86,800);text(c,date,1068,1588,11,'#f8d3a0','center',86);
 return canvas;
}
