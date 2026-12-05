import * as THREE from 'three';
/* Pingtung Happiness Island V2.2: original procedural scenic landmarks. Artistic map, not real navigation. */
export function addScenery(world){
 const dynamic=[];
 const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.78,metalness:0});
 const M={stone:mat('#e5d2ad'),brick:mat('#bb7866'),roof:mat('#c65f50'),wood:mat('#96734e'),white:mat('#f6f2e5'),blue:mat('#72bbcc'),dark:mat('#526d78'),green:mat('#5d9d6e'),leaf:mat('#4d956d'),leaf2:mat('#85b87a'),grass:mat('#8fc79a'),foam:mat('#e3f9ee'),gold:mat('#e9c56b'),road:mat('#a3a8a5')};
 const box=(p,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o};
 const cyl=(p,rt,rb,h,m,x,y,z,n=10)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);o.position.set(x,y,z);p.add(o);return o};
 const sphere=(p,r,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),m);o.position.set(x,y,z);p.add(o);return o};
 const group=(x,z)=>{const g=new THREE.Group();g.position.set(x,.09,z);world.add(g);return g};
 const tree=(g,x,z,s=1)=>{cyl(g,.035*s,.055*s,.55*s,M.wood,x,.28*s,z);const top=sphere(g,.25*s,M.leaf,x,.62*s,z);sphere(g,.2*s,M.leaf2,x+.12*s,.7*s,z-.08*s);dynamic.push({type:'tree',o:top,x:top.rotation.z,phase:x*8+z*5})};
 const label=(g,t,x,z)=>{const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#fff9e7';ctx.beginPath();ctx.roundRect(5,5,502,118,20);ctx.fill();ctx.strokeStyle='#a8ae8d';ctx.lineWidth=8;ctx.stroke();ctx.fillStyle='#325a50';ctx.font='bold 43px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,256,66);const texture=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthWrite:false}));s.scale.set(1.5,.375,1);s.position.set(x,1.65,z);g.add(s)};
 const gate=group(1.85,7.75);for(const x of [-.44,.44]){box(gate,.36,1.12,.48,M.brick,x,.58,0);box(gate,.44,.13,.55,M.stone,x,1.16,0);box(gate,.48,.18,.62,M.roof,x,1.29,0)}box(gate,.62,.32,.48,M.brick,0,1.07,0);box(gate,1.35,.15,.7,M.roof,0,1.42,0);label(gate,'恆春古城門',0,-.65);
 const bridge=group(-4.1,1.85);const deck=box(bridge,3.1,.12,.35,M.white,0,.22,0);deck.rotation.y=-.15;for(const x of [-1.2,0,1.2]){box(bridge,.1,.46,.12,M.white,x,.38,0);box(bridge,.06,.42,.06,M.dark,x,.6,0)}for(const z of [-.17,.17])box(bridge,3.2,.04,.04,M.dark,0,.45,z);const arch=new THREE.Mesh(new THREE.TorusGeometry(.82,.055,8,36,Math.PI),M.white);arch.rotation.z=Math.PI;arch.position.set(0,.37,0);bridge.add(arch);label(bridge,'大鵬灣跨海大橋',0,-.6);
 const park=group(-3.7,-3.55);cyl(park,1.02,1.02,.055,M.grass,0,.03,0,32);for(let i=0;i<8;i++){const a=i*Math.PI/4;tree(park,Math.cos(a)*.82,Math.sin(a)*.82,.36)}box(park,.18,.55,.18,M.gold,-.23,.35,.04);const slide=box(park,.42,.05,.18,M.roof,-.03,.36,.1);slide.rotation.z=-.45;box(park,.36,.06,.15,M.blue,.38,.28,-.16);box(park,.06,.43,.06,M.dark,.25,.31,-.16);box(park,.06,.43,.06,M.dark,.52,.31,-.16);label(park,'共融公園',0,-.8);
 const station=group(2.85,.9);box(station,1.2,.12,.65,M.stone,0,.09,0);box(station,1,.62,.5,M.white,0,.46,0);box(station,1.35,.13,.8,M.roof,0,.83,0);box(station,.32,.4,.03,M.blue,0,.45,.265);label(station,'潮州鐵道站',0,-.5);
 const bus=group(-3.75,-1.7);box(bus,.9,.08,.4,M.stone,0,.04,0);for(const x of [-.4,.4])box(bus,.05,.8,.05,M.dark,x,.45,-.1);box(bus,1,.07,.52,M.blue,0,.85,-.1);box(bus,.6,.07,.22,M.wood,0,.2,.08);label(bus,'公車站',0,-.35);
 const bikes=group(-1.8,4.2);box(bikes,.9,.12,.38,M.stone,0,.06,0);for(let i=0;i<3;i++){const x=(i-1)*.3;for(const zz of [-.1,.12]){const wheel=new THREE.Mesh(new THREE.TorusGeometry(.085,.017,6,10),M.dark);wheel.rotation.y=Math.PI/2;wheel.position.set(x,.23,zz);bikes.add(wheel)}box(bikes,.04,.19,.03,M.blue,x,.34,0)}label(bikes,'單車租借站',0,-.4);
 const sports=group(3.2,-4.0);cyl(sports,.72,.72,.22,M.white,0,.13,0,12);cyl(sports,.62,.62,.12,M.blue,0,.31,0,12);for(let i=0;i<8;i++){const a=i*Math.PI/4;box(sports,.08,.33,.08,M.white,Math.sin(a)*.6,.48,Math.cos(a)*.6)}label(sports,'體育館',0,-.75);
 const waterfall=group(3.45,-6.1);for(let i=0;i<4;i++){const x=(i-1.5)*.26;cyl(waterfall,.08,.33,.8,M.stone,x,.42,-.1,6)}const water=box(waterfall,.21,.73,.045,M.blue,0,.44,.26);sphere(waterfall,.33,M.foam,0,.13,.34);dynamic.push({type:'water',o:water,phase:0});label(waterfall,'山景瀑布',0,-.65);
 const harbor=group(-2.6,2.2);box(harbor,1.5,.09,.45,M.wood,0,-.04,0);for(let i=0;i<4;i++)box(harbor,.09,.4,.09,M.wood,-.62+i*.42,-.22,.17);label(harbor,'海港碼頭',0,-.6);
 // Decorative low-cost paths, planted street trees, and waterfront details.
 for(let i=0;i<18;i++){const z=-6.9+i*.78;const x=2.95+Math.sin(i*.7)*.35;if(i%2===0)tree(world,x,z,.36)}
 for(let i=0;i<15;i++){const z=-6.4+i*.88;const x=-3.25+Math.sin(i*.45)*.28;if(i%3===0)tree(world,x,z,.35)}
 const cars=[];for(const [x,z,color] of [[.3,-4.2,'#e5aa72'],[-.2,-.7,'#8bb9d2'],[.1,4.5,'#f2d98b']]){const car=group(x,z);box(car,.24,.15,.42,mat(color),0,.14,0);box(car,.21,.1,.19,M.white,0,.26,-.03);for(const xx of [-.14,.14])for(const zz of [-.13,.13])cyl(car,.065,.065,.055,M.dark,xx,.075,zz,8);cars.push({o:car,z,phase:x*5})}
 return t=>{for(const d of dynamic){if(d.type==='tree')d.o.rotation.z=d.x+Math.sin(t*.00055+d.phase)*.045;else d.o.scale.y=1+Math.sin(t*.002)*.055}for(const c of cars)c.o.position.z=c.z+Math.sin(t*.00025+c.phase)*.34};
}
