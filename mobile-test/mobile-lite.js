/* Mobile scene budget: preserve original physics and character GLBs; use lightweight scenery. */
window.createLiteForest=function(T,scene,renderer,sun,forest,player,bird,resize){
 const originals=scene.children.slice(),wood=scene.getObjectByName('Bağlantılı gövdeler ve dallar'),ground=originals[0]===undefined?null:originals.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&!o.name),path=originals.find(o=>o.isMesh&&!o.name&&o.geometry.type==='BufferGeometry');
 if(!ground||!path||!wood)throw Error('Mobil orman kaynakları bulunamadı');
 const saved=new Map();for(const o of originals)if(o.isInstancedMesh)saved.set(o.name,o);
 const root=new T.Group(),extras=new T.Group(),life=new T.Group(),extraLife=new T.Group();root.name='Mobil hafif orman';root.add(extras,life);life.add(extraLife);
 const d=new T.Object3D(),c=new T.Color(),mat4=new T.Matrix4(),pos=new T.Vector3(),quat=new T.Quaternion(),scale=new T.Vector3();
 let seed=98761;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const hash=(x,z)=>{let n=Math.imul(Math.round(x*1000),73856093)^Math.imul(Math.round(z*1000),19349663);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296;};
 const lambert=(m,extra={})=>new T.MeshLambertMaterial({map:m.map,color:m.color,alphaMap:m.alphaMap,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,side:m.side,alphaTest:m.alphaTest,...extra});
 ground.material=lambert(ground.material);path.material=lambert(path.material,{side:T.FrontSide});ground.receiveShadow=path.receiveShadow=false;
 const gg=new T.PlaneGeometry(138,138,70,70);gg.rotateX(-Math.PI/2);const ga=gg.attributes.position;for(let i=0;i<ga.count;i++)ga.setY(i,forest.terrain(ga.getX(i),ga.getZ(i)));gg.computeVertexNormals();ground.geometry=gg;
 // Remove the full desktop environment from the mobile render tree. Keep lights, player, bird and terrain.
 const shafts=originals.filter(o=>o.isGroup&&Math.abs(o.position.y-4.8)<.001&&o.children.length===2&&o.children.every(k=>k.material?.blending===T.AdditiveBlending));
 const polens=originals.filter(o=>o.isPoints&&o.name.startsWith('Uçuşan polen'));
 for(const o of originals)if(o!==ground&&o!==path&&o!==player&&o!==bird&&!o.isLight&&o!==sun.target)scene.remove(o);
 scene.add(root);renderer.shadowMap.enabled=false;sun.castShadow=false;
 function inst(name,geo,mat,items,parent=root){if(!items.length)return null;const m=new T.InstancedMesh(geo,mat,items.length);m.name=name;for(let i=0;i<items.length;i++){const a=items[i];if(a.matrix)m.setMatrixAt(i,a.matrix);else{d.position.set(...a.p);d.rotation.set(0,a.a||0,0);d.scale.set(...a.s);d.updateMatrix();m.setMatrixAt(i,d.matrix);}if(a.c!==undefined)m.setColorAt(i,c.set(a.c));}m.computeBoundingSphere();parent.add(m);return m;}
 function from(o,prob,convert){const list=[];if(!o)return list;for(let i=0;i<o.count;i++){o.getMatrixAt(i,mat4);mat4.decompose(pos,quat,scale);const x=pos.x,z=pos.z,q=hash(x,z);if(q>=prob)continue;const v=convert(pos,scale,q,mat4,o,i);if(v)list.push(v);}return list;}
 function crossGeo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0,0,0,-.5,0,0,.5,0,1,.5,0,1,-.5],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);g.computeVertexNormals();return g;}
 function texture(draw,n=256){const cv=document.createElement('canvas');cv.width=cv.height=n;draw(cv.getContext('2d'),n);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;}
 function imageTex(key){const tex=new T.Texture(),im=new Image();im.onload=()=>{tex.image=im;tex.needsUpdate=true;};im.src=window.ForestArt[key];tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;return tex;}
 const bark=lambert(wood.material,{vertexColors:false}),trunkGeo=new T.CylinderGeometry(.40,1,1,8,1),trunks=[],branches=[],trunkColors=[0xb9a98c,0xc5b29a,0xa99a82,0xb7a287];
 for(const tr of forest.trunks){const x=tr.x,z=tr.z,y=forest.terrain(x,z),h=Math.max(2,(tr.h-y)/.92),r=tr.r/1.22;if(Math.abs(z)>47||Math.abs(x)>34)continue;const q=hash(x,z),col=trunkColors[Math.floor(q*4)];trunks.push({p:[x,y+h*.49,z],s:[r,h,r],a:q*6.28,c:col});if(Math.abs(x-forest.pathCenter(z))<13&&Math.abs(z)<33){for(let k=0;k<2;k++){const a=q*6.28+k*2.7,length=h*.23,start=new T.Vector3(x,y+h*(.56+k*.16),z),end=start.clone().add(new T.Vector3(Math.cos(a)*length,length*.50,Math.sin(a)*length)),delta=end.clone().sub(start);d.position.copy(start).add(end).multiplyScalar(.5);d.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());d.scale.set(r*.24,delta.length(),r*.24);d.updateMatrix();branches.push({matrix:d.matrix.clone(),c:col});}}}
 inst('Mobil gövdeler',trunkGeo,bark,trunks);inst('Mobil dallar',trunkGeo,bark,branches);
 const card=crossGeo(),foliageMat=key=>new T.MeshLambertMaterial({map:imageTex(key),alphaTest:.42,side:T.DoubleSide,color:0xd2e0bb});
 const leafMat=foliageMat('leaf'),needleMat=foliageMat('needle');
 for(const [needle,mat] of [[false,leafMat],[true,needleMat]]){const main=[],more=[];for(const [name,o] of saved){if(needle?!name.startsWith('Temiz iğne yaprak sürgünleri'):!name.includes('geniş yaprak sürgünleri'))continue;const list=from(o,.23,(p,s,q)=>({p:[p.x,p.y-s.y*.65,p.z],s:[s.x*1.9,s.y*1.65,s.z*1.9],a:q*6.28,c:0xffffff,q}));for(const v of list)(v.q<.10?main:more).push(v);}inst(needle?'Mobil iğne yapraklar':'Mobil taçlar',card,mat,main);inst('Ek taçlar',card,mat,more,extras);}
 const plantTexture=texture((ctx,n)=>{const stems=9;for(let i=0;i<stems;i++){const a=(i-(stems-1)/2)/(stems-1),x=n*(.5+a*.83),y=n*(.12+.36*Math.abs(a));ctx.strokeStyle='#4a6935';ctx.lineWidth=n*.012;ctx.beginPath();ctx.moveTo(n*.5,n*.99);ctx.quadraticCurveTo(n*.5+a*n*.12,n*.57,x,y);ctx.stroke();for(let j=0;j<4;j++){const u=.26+j*.17,px=n*.5+(x-n*.5)*u,py=n*.99+(y-n*.99)*u,side=j%2?1:-1;ctx.save();ctx.translate(px,py);ctx.rotate(side*.68+a*.8);ctx.fillStyle=['#709d49','#416f39','#90ad5a','#587b43'][j];ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(side*n*.14,-n*.03,side*n*.16,-n*.16);ctx.quadraticCurveTo(side*n*.02,-n*.15,0,0);ctx.fill();ctx.restore();}}});
 const plantMat=new T.MeshLambertMaterial({map:plantTexture,alphaTest:.45,side:T.DoubleSide,color:0xe1ebca});
 const plants=[],morePlants=[];for(const name of ['Ot kümeleri','Eğrelti otları','Patika kenarı çalıları','Geniş yapraklı bitkiler']){const o=saved.get(name),big=name.includes('çalıları');for(const v of from(o,big?.70:.12,(p,s,q)=>({p:[p.x,forest.terrain(p.x,p.z)+.006,p.z],s:[Math.max(.28,s.x*(big?1.7:1.2)),Math.max(.18,s.y*(big?1.45:1.4)),Math.max(.28,s.z*(big?1.7:1.2))],a:q*6.28,q}))) (v.q<(big?.42:.055)?plants:morePlants).push(v);}inst('Mobil bitki kümeleri',card,plantMat,plants);inst('Ek bitkiler',card,plantMat,morePlants,extras);
 const flowerColors=['#fff3df','#f7c538','#ab79dc','#e5759f','#75a4ec','#f7a24c'];
 function flowerTex(col){return texture((ctx,n)=>{ctx.strokeStyle='#557c40';ctx.lineWidth=n*.025;ctx.beginPath();ctx.moveTo(n*.50,n);ctx.quadraticCurveTo(n*.43,n*.59,n*.53,n*.28);ctx.stroke();for(const side of [-1,1]){ctx.fillStyle=side<0?'#638c43':'#87a95b';ctx.beginPath();ctx.moveTo(n*.5,n*.74);ctx.quadraticCurveTo(n*(.5+side*.28),n*.58,n*(.5+side*.33),n*.57);ctx.quadraticCurveTo(n*(.5+side*.19),n*.79,n*.5,n*.74);ctx.fill();}const x=n*.53,y=n*.26;for(let j=0;j<8;j++){const a=j*Math.PI/4;ctx.save();ctx.translate(x,y);ctx.rotate(a);const gr=ctx.createLinearGradient(0,0,0,-n*.20);gr.addColorStop(0,'#d7ad72');gr.addColorStop(.38,col);gr.addColorStop(1,col);ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(0,-n*.122,n*.061,n*.122,0,0,6.283);ctx.fill();ctx.restore();}ctx.fillStyle='#a87724';ctx.beginPath();ctx.arc(x,y,n*.068,0,6.283);ctx.fill();ctx.fillStyle='#f1cb58';ctx.beginPath();ctx.arc(x-n*.013,y-n*.012,n*.043,0,6.283);ctx.fill();});}
 const flowers=from(saved.get('Çiçek merkezleri'),.34,(p,s,q)=>{const y=forest.terrain(p.x,p.z),h=Math.max(.22,p.y-y+s.x*2.2);return{p:[p.x,y+.008,p.z],s:[h*.92,h*1.16,h*.92],a:q*91,q};});
 for(let i=0;i<6;i++){const mat=new T.MeshLambertMaterial({map:flowerTex(flowerColors[i]),alphaTest:.43,side:T.DoubleSide});const items=flowers.filter(v=>Math.floor(v.q*997)%6===i);inst('Mobil çiçek '+i,card,mat,items.filter(v=>v.q<.17));inst('Ek çiçek '+i,card,mat,items.filter(v=>v.q>=.17),extras);}
 const rocks=saved.get('Kayalar'),rg=new T.SphereGeometry(1,10,6),ra=rg.attributes.position;for(let i=0;i<ra.count;i++){const x=ra.getX(i),y=ra.getY(i),z=ra.getZ(i),k=1+.14*Math.sin(x*5+z*4)*Math.cos(y*6);ra.setXYZ(i,x*k,y*k,z*k);}rg.computeVertexNormals();
 if(rocks)inst('Mobil kayalar',rg,lambert(rocks.material),from(rocks,1,(p,s,q,m,o,i)=>{const color=new T.Color(0xffffff);if(o.instanceColor)o.getColorAt(i,color);return{matrix:m.clone(),c:color};}));
 for(const name of ['Düşmüş kütükler','Kütükler','Mantar sapları','Mantar şapkaları','Kıvrımlı kuru yapraklar']){const o=saved.get(name);if(!o)continue;const geo=name==='Mantar şapkaları'?new T.SphereGeometry(1,8,4):name==='Mantar sapları'?new T.CylinderGeometry(.7,1,1,6):o.geometry;inst('Mobil '+name,geo,lambert(o.material),from(o,name.includes('Mantar')?.08:name.includes('kuru')?.04:.6,(p,s,q,m,o,i)=>{const color=new T.Color(0xffffff);if(o.instanceColor)o.getColorAt(i,color);return{matrix:m.clone(),c:color};}));}
 // Single soft contact shadow for each character; no shadow-map passes.
 const shadowTex=texture((ctx,n)=>{const g=ctx.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'rgba(19,25,15,.48)');g.addColorStop(.5,'rgba(19,25,15,.23)');g.addColorStop(1,'rgba(19,25,15,0)');ctx.fillStyle=g;ctx.fillRect(0,0,n,n);},64);
 const shadowGeo=new T.PlaneGeometry(1,1);shadowGeo.rotateX(-Math.PI/2);const shadows=[player,bird].map(o=>{const m=new T.Mesh(shadowGeo,new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));scene.add(m);return {o,m};});
 for(let i=0;i<shafts.length;i+=5){const o=shafts[i];if(o.children.length>1)o.remove(o.children[1]);life.add(o);}
 for(const p of polens){const a=p.geometry.attributes.position,original=a.array.slice(),n=Math.min(34,a.count);p.geometry.setDrawRange(0,n);p.frustumCulled=false;life.add(p);p.userData.mobileOriginal=original;p.userData.mobileCount=n;}
 // Local decoration streaming: fixed buffers, nearest-first prefetch and a small write budget.
 // Large trees and collision rocks remain present, so gameplay never depends on visual streaming.
 const stream=[],cameraXZ={value:new T.Vector2()},qualityBlend={value:0},streamTime={value:0};
 function installFade(m,extra,near,far,streamed=false){
  const mat=m.material.clone(),nearU={value:near},farU={value:far},extraU={value:extra?1:0};
  mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{forestFocus:cameraXZ,forestQuality:qualityBlend,forestNear:nearU,forestFar:farU,forestExtra:extraU,forestClock:streamTime});
   shader.vertexShader='uniform vec2 forestFocus; uniform float forestQuality,forestNear,forestFar,forestExtra,forestClock;\n'+(streamed?'attribute float forestBirth;\n':'')+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
     float fd=distance(instanceMatrix[3].xz,forestFocus);
     float fv=(1.0-smoothstep(forestNear,forestFar,fd))*mix(1.0,forestQuality,forestExtra);
     transformed*=fv${streamed?'*smoothstep(0.0,0.48,forestClock-forestBirth)':''};
   #endif`);
  };
  mat.customProgramCacheKey=()=> streamed?'forest-stream-v2-birth':'forest-stream-v2';m.material=mat;
 }
 // The buffers are reserved once; no new meshes or textures are allocated during walking.
 for(const m of [...root.children,...extras.children]){
  if(!m.isInstancedMesh)continue;
  const extra=m.parent===extras,flower=/çiçek/i.test(m.name),plant=/bitki/i.test(m.name),small=/Mantar|kuru yaprak/i.test(m.name),crown=/taçlar|iğne yapraklar/i.test(m.name);
  if(crown&&extra){installFade(m,true,25,38);continue;}
  if(!flower&&!plant&&!small)continue;
  const near=small?6.5:9,far=small?11.5:15,enter=far+4,exit=enter+3;
  m.geometry=m.geometry.clone();const birth=new T.InstancedBufferAttribute(new Float32Array(m.count).fill(-10),1);birth.setUsage(T.DynamicDrawUsage);m.geometry.setAttribute('forestBirth',birth);installFade(m,extra,near,far,true);
  const data=m.instanceMatrix.array.slice(),colors=m.instanceColor?.array.slice()||null,total=m.count;
  const cells=new Map(),items=[],slots=new Int32Array(total).fill(-1),active=[];
  for(let i=0;i<total;i++){const x=data[i*16+12],z=data[i*16+14],key=Math.floor(x/4)+','+Math.floor(z/4);items.push({x,z});if(!cells.has(key))cells.set(key,[]);cells.get(key).push(i);}
  m.count=0;m.visible=false;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);if(m.instanceColor)m.instanceColor.setUsage(T.DynamicDrawUsage);
  stream.push({m,data,colors,items,cells,slots,active,extra,enter,exit,far,birth});
 }
 function write(b,slot,id){const {m,data,colors}=b,arr=m.instanceMatrix.array;arr.set(data.subarray(id*16,id*16+16),slot*16);m.instanceMatrix.addUpdateRange(slot*16,16);m.instanceMatrix.needsUpdate=true;if(colors&&m.instanceColor){m.instanceColor.array.set(colors.subarray(id*3,id*3+3),slot*3);m.instanceColor.addUpdateRange(slot*3,3);m.instanceColor.needsUpdate=true;}}
 function add(b,id,when=streamTime.value){if(b.slots[id]!==-1)return false;const slot=b.active.length;b.active.push(id);b.slots[id]=slot;write(b,slot,id);b.birth.setX(slot,when);b.birth.addUpdateRange(slot,1);b.birth.needsUpdate=true;b.m.count=b.active.length;b.m.visible=true;return true;}
 function remove(b,id){const slot=b.slots[id];if(slot<0)return false;const last=b.active.pop();b.slots[id]=-1;if(last!==id){b.active[slot]=last;b.slots[last]=slot;write(b,slot,last);b.birth.setX(slot,b.birth.getX(b.active.length));b.birth.addUpdateRange(slot,1);b.birth.needsUpdate=true;}b.m.count=b.active.length;b.m.visible=b.active.length>0;return true;}
 let addQueue=[],dropQueue=[],lastScan=-Infinity,scanX=Infinity,scanZ=Infinity,blend=0,streamOps=0,maxOps=0;
 function scan(x,z,allowExtras){addQueue=[];dropQueue=[];for(const b of stream){const enable=!b.extra||allowExtras,rr=b.enter,limit=b.exit*b.exit;
  for(const id of b.active){const p=b.items[id],dd=(p.x-x)**2+(p.z-z)**2;if(dd>limit||(!enable&&blend<.001))dropQueue.push({b,id,dd});}
  if(!enable)continue;
  for(let iz=Math.floor((z-rr)/4);iz<=Math.floor((z+rr)/4);iz++)for(let ix=Math.floor((x-rr)/4);ix<=Math.floor((x+rr)/4);ix++)for(const id of b.cells.get(ix+','+iz)||[]){if(b.slots[id]>=0)continue;const p=b.items[id],dd=(p.x-x)**2+(p.z-z)**2;if(dd<=rr*rr)addQueue.push({b,id,dd});}
 }
 addQueue.sort((a,b)=>b.dd-a.dd);dropQueue.sort((a,b)=>a.dd-b.dd);scanX=x;scanZ=z;}
 function work(x,z,budget){let n=0;while(n<budget&&(addQueue.length||dropQueue.length)){const q=addQueue.length?addQueue.pop():dropQueue.pop();const p=q.b.items[q.id],dd=(p.x-x)**2+(p.z-z)**2;if(q.b.slots[q.id]<0){if(dd<=q.b.enter*q.b.enter&&(!q.b.extra||full))add(q.b,q.id);}else if(dd>q.b.exit*q.b.exit||(q.b.extra&&!full&&blend<.001))remove(q.b,q.id);n++;}streamOps=n;maxOps=Math.max(maxOps,n);}
 // Warm the initial area before animation starts; all later additions are throttled.
 function warm(){const x=player.position.x,z=player.position.z;scan(x,z,false);while(addQueue.length){const q=addQueue.pop();add(q.b,q.id,-10);}cameraXZ.value.set(x,z);}
 warm();
 let mode='auto',full=false,test=false,lifeOn=true,lastFx=-Infinity,windowTime=0,frames=0,samples=[],fps=0,p95=0,fast=0,slow=0,lastChange=-Infinity,triangles=0,draws=0;
 let appliedRatio=0;function apply(){root.visible=!test;extras.visible=true;life.visible=lifeOn&&!test;lastScan=-Infinity;const ratio=Math.min(window.devicePixelRatio||1,mode==='sharp'?1.65:1.3);if(ratio!==appliedRatio){appliedRatio=ratio;renderer.setPixelRatio(ratio);resize();}}
 function setMode(v){mode=v;test=v==='test';full=v==='sharp';windowTime=frames=0;samples=[];fps=p95=0;fast=slow=0;apply();}
 function setLife(v){lifeOn=v;life.visible=v&&!test;}
 function tick(t,rawDt){streamTime.value=t;const x=player.position.x,z=player.position.z;cameraXZ.value.set(x,z);const dt=Math.min(.10,Math.max(0,rawDt||0));blend+=(Number(full)-blend)*Math.min(1,dt*3.2);if(blend<.001&&!full)blend=0;qualityBlend.value=blend;for(const m of extras.children){if(!stream.some(b=>b.m===m))m.visible=full||blend>.001;}if(!test){if(t-lastScan>.30&&(Math.hypot(x-scanX,z-scanZ)>.65||t-lastScan>1.1)){scan(x,z,full);lastScan=t;}work(x,z,rawDt>0.025?4:10);}for(let i=0;i<shadows.length;i++){const {o,m}=shadows[i];const y=forest.terrain(o.position.x,o.position.z);m.position.set(o.position.x,y+.024,o.position.z);const altitude=Math.max(0,o.position.y-y),s=i===0?.92+altitude*.34:.64+altitude*.15;m.scale.set(s,1,s*.8);m.material.opacity=i===0?.90/(1+altitude*.7):.60/(1+altitude*.35);}
 if(life.visible&&t-lastFx>.065){lastFx=t;for(const o of life.children){if(!o.isPoints){o.visible=Math.abs(o.position.z-player.position.z)<14;continue;}const a=o.geometry.attributes.position,b=o.userData.mobileOriginal,n=o.userData.mobileCount;for(let i=0;i<n;i++){const k=i*3;a.setXYZ(i,b[k]+Math.sin(t*.42+i)*.19,b[k+1]+Math.sin(t*.35+i*.8)*.15,b[k+2]+Math.cos(t*.35+i)*.18);}a.needsUpdate=true;}}
 if(rawDt>0&&rawDt<1&&!document.hidden){windowTime+=rawDt;frames++;samples.push(rawDt*1000);}if(windowTime>=2.5){fps=Math.round(frames/windowTime);samples.sort((a,b)=>a-b);p95=Math.round(samples[Math.max(0,Math.ceil(samples.length*.95)-1)]||0);triangles=renderer.info.render.triangles;draws=renderer.info.render.calls;windowTime=frames=0;samples=[];if(mode==='auto'){fast=fps>=55&&p95<=22?fast+1:0;slow=fps<43||p95>35?slow+1:0;if(full&&slow>=1){full=false;lastChange=t;slow=fast=0;apply();}else if(!full&&fast>=5&&t-lastChange>20){full=true;lastChange=t;slow=fast=0;apply();}}}}
 apply();return {tick,setMode,setLife,streamStats:()=>({active:stream.reduce((n,b)=>n+b.active.length,0),total:stream.reduce((n,b)=>n+b.items.length,0),pending:addQueue.length+dropQueue.length,lastOps:streamOps,maxOps,blend}),label:()=> (test?'Karakter testi':full?'Net':'Akıcı')+(fps?' · '+fps+' FPS · %95 '+p95+' ms · '+Math.round(triangles/1000)+' bin üçgen · '+draws+' çizim':'')};
};
