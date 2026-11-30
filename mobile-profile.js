/* Mobile-only rendering budget. Does not modify characters, collisions or desktop scenery. */
window.createMobileProfile=function(T,scene,renderer,sun,forest,mobile,resize){
 if(!mobile)return {tick(){},setMode(){},label:()=> 'Masaüstü · yüksek kalite'};
 const profiles=[{name:'Akıcı',ratio:1.3,radius:9,plant:.25,flower:.40,crown:.26,small:.16,pollen:.28,shaft:.28},{name:'Dengeli+',ratio:1.4,radius:13,plant:.36,flower:.56,crown:.39,small:.26,pollen:.40,shaft:.40},{name:'Dengeli',ratio:1.55,radius:20,plant:.55,flower:.78,crown:.60,small:.48,pollen:.62,shaft:.60},{name:'Net',ratio:1.8,radius:25,plant:.72,flower:.92,crown:.78,small:.65,pollen:.78,shaft:.78}];
 let level=0,mode='auto',lastX=Infinity,lastZ=Infinity,shadowTime=-1,windowTime=0,frames=0,fps=0,slow=0,fast=0,p95=0,samples=[],lastChange=-Infinity,fxTime=-Infinity;
 const statics=[],effects=[],motes=[],localMeshes=[];
 const woodTiles=[],materialCache=new Map();
 // Divide the merged tree mesh spatially; share vertex attributes, use local index buffers and bounds.
 const wood=scene.getObjectByName('Bağlantılı gövdeler ve dallar');
 if(wood?.geometry.index){const g=wood.geometry,a=g.attributes.position,idx=g.index.array,buckets=new Map();for(let i=0;i<idx.length;i+=3){const A=idx[i],B=idx[i+1],C=idx[i+2],x=(a.getX(A)+a.getX(B)+a.getX(C))/3,z=(a.getZ(A)+a.getZ(B)+a.getZ(C))/3,k=Math.floor(x/10)+','+Math.floor(z/10);let b=buckets.get(k);if(!b){b={indices:[],bounds:new T.Box3()};buckets.set(k,b);}b.indices.push(A,B,C);for(const j of [A,B,C])b.bounds.expandByPoint(new T.Vector3(a.getX(j),a.getY(j),a.getZ(j)));}for(const [k,b] of buckets){const geo=new T.BufferGeometry();for(const [n,v] of Object.entries(g.attributes))geo.setAttribute(n,v);geo.setIndex(b.indices);geo.boundingBox=b.bounds;geo.boundingSphere=b.bounds.getBoundingSphere(new T.Sphere());const tile=new T.Mesh(geo,wood.material);tile.name='Ağaç bölgesi '+k;tile.receiveShadow=true;tile.castShadow=false;scene.add(tile);woodTiles.push({tile,center:geo.boundingSphere.center,r:geo.boundingSphere.radius});}wood.removeFromParent();}
 // Cheap diffuse lighting for small foliage; retain all textures, colors, transparency and alpha cutouts.
 function lighter(m){if(!m?.isMeshStandardMaterial)return m;if(materialCache.has(m))return materialCache.get(m);const n=new T.MeshLambertMaterial({color:m.color,map:m.map,alphaMap:m.alphaMap,alphaTest:m.alphaTest,side:m.side,vertexColors:m.vertexColors,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,depthTest:m.depthTest});n.forceSinglePass=true;materialCache.set(m,n);return n;}
 const coneLOD=new T.SphereGeometry(1,8,6);coneLOD.scale(.78,1,.78);const coneColor=[];for(let i=0;i<coneLOD.attributes.position.count;i++){const a=coneLOD.attributes.position,v=.74+.20*Math.sin(a.getY(i)*26)*Math.sin(Math.atan2(a.getX(i),a.getZ(i))*7);coneColor.push(v,v*.93,v*.82);}coneLOD.setAttribute('color',new T.Float32BufferAttribute(coneColor,3));
 function fernLOD(g){const a=g.index?.array;if(!a||a.length!==1080)return g;const n=g.clone(),idx=[];for(let f=0;f<6;f++){const off=f*180;for(let j=0;j<36;j++)idx.push(a[off+j]);for(let k=0;k<6;k+=2)for(let j=0;j<24;j++)idx.push(a[off+36+k*24+j]);}n.setIndex(idx);return n;}

 const lowCrown=scene.children.find(o=>o.isInstancedMesh&&o.name.startsWith('Uzak geniş yaprak sürgünleri'))?.geometry;
 const rockGeo=new T.SphereGeometry(1,12,8),ra=rockGeo.attributes.position;
 for(let i=0;i<ra.count;i++){const x=ra.getX(i),y=ra.getY(i),z=ra.getZ(i),k=1+.14*Math.sin(x*5+z*4)*Math.cos(y*6)+.07*Math.sin(z*9-y*8+x*3);ra.setXYZ(i,x*k,y*k,z*k);}rockGeo.computeVertexNormals();
 const centerGeo=new T.SphereGeometry(1,6,4),stripCache=new Map();
 function stripLOD(g){if(stripCache.has(g))return stripCache.get(g);const a=g.attributes.position,rows=a.count/3,vertices=[],idx=[];if(!Number.isInteger(rows)||rows<5)return g;for(let i=0;i<rows;i++){if(i%2&&i!==rows-1)continue;for(let j=0;j<3;j++)vertices.push(a.getX(i*3+j),a.getY(i*3+j),a.getZ(i*3+j));}for(let r=1;r<vertices.length/9;r++)for(let j=0;j<2;j++){let a=(r-1)*3+j,b=a+3;idx.push(a,b,a+1,a+1,b,b+1);}const l=new T.BufferGeometry();l.setAttribute('position',new T.Float32BufferAttribute(vertices,3));l.setIndex(idx);l.computeVertexNormals();stripCache.set(g,l);return l;}

 const hash=(x,z)=>{let n=Math.imul(Math.round(x*1000),73856093)^Math.imul(Math.round(z*1000),19349663);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296;};
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  const name=o.name||'';
  if(o.isInstancedMesh&&name!=='Havada süzülen yapraklar'){
   const kind=/Çiçek|taç yaprak/i.test(name)?'flower':/sürgünleri|iğne yaprak|çalıları/i.test(name)?'crown':/Ot kümeleri|Eğrelti|rozet bitkileri|yapraklı bitkiler|Bitki sürgün|Bitki tomurcuk/i.test(name)?'plant':/kuru yaprak|kozalak|ince dallar|palamut|Mantar|Sarmaşık/i.test(name)?'small':'solid';
   const data=o.instanceMatrix.array.slice(),colors=o.instanceColor?.array.slice()||null,positions=[];
   for(let i=0;i<o.count;i++){const x=data[i*16+12],z=data[i*16+14];positions.push([x,z,hash(x,z)]);}
   const original=o.geometry;let lod=original;
   if(name.startsWith('Yakın geniş yaprak sürgünleri')||name==='Patika kenarı çalıları')lod=lowCrown||original;
   else if(name==='Kayalar'||name==='Yosun')lod=rockGeo;
   else if(name==='Çiçek merkezleri'||name==='Bitki tomurcukları')lod=centerGeo;
   else if(name==='Üç boyutlu kozalaklar')lod=coneLOD;else if(name==='Eğrelti otları')lod=fernLOD(original);
   else if(/taç yaprak|Çiçek yaprakları|rozet bitkileri|yapraklı bitkiler/i.test(name))lod=stripLOD(original);
   const cast=o.castShadow,originalMaterial=o.material,originalReceive=o.receiveShadow;const lite=['flower','plant','crown','small'].includes(kind)?lighter(o.material):o.material;o.castShadow=false;
   statics.push({o,kind,data,colors,positions,original,lod,cast,originalMaterial,lite,originalReceive});
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);if(o.instanceColor)o.instanceColor.setUsage(T.DynamicDrawUsage);
  }else if(o.isPoints&&name.startsWith('Uçuşan polen'))motes.push(o);
  else if(o.isInstancedMesh&&name==='Havada süzülen yapraklar')effects.push({o,kind:'fall',n:o.count});
  else if(o.isGroup&&name.startsWith('Kelebek '))effects.push({o,kind:'butterfly',n:Number(name.split(' ')[1])});
  else if(o.isGroup&&Math.abs(o.position.y-4.8)<.001&&o.children.length===2&&o.children.every(c=>c.material?.blending===T.AdditiveBlending))effects.push({o,kind:'shaft',n:effects.length});
  else if(o.isMesh&&o.renderOrder===2&&o.material?.isShaderMaterial)effects.push({o,kind:'mist',n:effects.length});
  else if(o.isGroup&&o.parent?.name.startsWith('Orman yaşamı'))effects.push({o,kind:'animal',n:effects.length});
  else if(o.isMesh&&/Sarmaşık gövdesi|Küçük orman su birikintisi/.test(name)){o.geometry.computeBoundingSphere();const c=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);localMeshes.push({o,x:c.x,z:c.z});}
  if(o.isMesh||o.isPoints){for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m?.transparent&&m.side===T.DoubleSide)m.forceSinglePass=true;}
 });
 const texMax=renderer.capabilities.getMaxAnisotropy();
 scene.traverse(o=>{if(!o.isMesh)return;for(const m of (Array.isArray(o.material)?o.material:[o.material]))for(const key of ['map','normalMap','roughnessMap','alphaMap'])if(m?.[key])m[key].anisotropy=Math.min(m[key].anisotropy||1,texMax,8);});
 // Same 1024 map over a smaller region improves nearby shadow definition.
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});sun.shadow.camera.updateProjectionMatrix();sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
 function apply(){const p=profiles[level];renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,p.ratio));resize();lastX=lastZ=Infinity;fxTime=-Infinity;sun.shadow.needsUpdate=true;for(const o of motes)o.geometry.setDrawRange(0,Math.max(1,Math.round(o.geometry.attributes.position.count*p.pollen)));}
 function populate(x,z){const p=profiles[level];if(Math.hypot(x-lastX,z-lastZ)<1.8)return;lastX=x;lastZ=z;
  for(const {tile,center,r} of woodTiles){const d=Math.hypot(x-center.x,z-center.z);tile.visible=d<p.radius+8+r*.65;tile.castShadow=level>=2&&tile.visible&&d<9+r*.55;tile.material=level<2?lighter(wood.material):wood.material;tile.receiveShadow=level>=2;}
  for(const {o,x:xx,z:zz} of localMeshes)o.visible=Math.hypot(x-xx,z-zz)<p.radius+2;
  for(const s of statics){const {o,kind,data,colors,positions,original,lod,originalMaterial,lite,originalReceive}=s;let n=0;o.geometry=(level===3||level===2&&o.name==='Patika kenarı çalıları')?original:lod;o.material=level===3?originalMaterial:lite;o.receiveShadow=level===3?originalReceive:kind==='solid'&&originalReceive;o.castShadow=level===3&&s.cast&&kind==='crown'&&o.name.startsWith('Yakın');const max=kind==='crown'?p.radius+8:kind==='solid'?p.radius+7:kind==='small'?p.radius*.60:p.radius,limit=kind==='solid'?1:p[kind];const out=o.instanceMatrix.array,co=o.instanceColor?.array;
   for(let i=0;i<positions.length;i++){const [xx,zz,h]=positions[i];const d2=(xx-x)**2+(zz-z)**2,near=kind==='flower'&&d2<36?Math.max(limit,.75):limit;if(d2>max*max||h>=near)continue;out.set(data.subarray(i*16,i*16+16),n*16);if(co&&colors)co.set(colors.subarray(i*3,i*3+3),n*3);n++;}
   o.count=n;o.visible=n>0;o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,n*16);o.instanceMatrix.needsUpdate=true;if(co){o.instanceColor.clearUpdateRanges();o.instanceColor.addUpdateRange(0,n*3);o.instanceColor.needsUpdate=true;}
  }
 }
 function tick(t,rawDt,player){const p=profiles[level];populate(player.x,player.z);
  if(t-fxTime>=.12){fxTime=t;for(const e of effects){const o=e.o;if(e.kind==='fall'){o.count=Math.round(e.n*p.pollen);continue;}const d=Math.hypot(o.position.x-player.x,o.position.z-player.z),h=hash(e.n,7);o.visible=d<(e.kind==='shaft'?p.radius+4:p.radius-4)&&h<(e.kind==='shaft'?p.shaft:e.kind==='mist'?p.small:p.pollen);}}
  // Character-only shadows at the fast levels, with a small local shadow map.
  if(level<2||t-shadowTime>.05){sun.shadow.needsUpdate=true;shadowTime=t;}
  if(rawDt>0&&rawDt<.5&&!document.hidden){windowTime+=rawDt;frames++;samples.push(rawDt*1000);}if(windowTime>=2.5){fps=Math.round(frames/windowTime);samples.sort((a,b)=>a-b);p95=Math.round(samples[Math.max(0,Math.ceil(samples.length*.95)-1)]||0);windowTime=frames=0;samples=[];if(mode==='auto'){slow=fps<40||p95>36?slow+1:0;fast=fps>=55&&p95<=22?fast+1:0;if(slow>=2&&level>0){level--;slow=fast=0;lastChange=t;apply();}else if(fast>=5&&level<3&&t-lastChange>15){level++;slow=fast=0;lastChange=t;apply();}}}
 }
 function setMode(v){mode=v;level=v==='sharp'?3:0;slow=fast=0;windowTime=frames=0;samples=[];apply();}
 apply();return{tick,setMode,label:()=>profiles[level].name+(fps?' · '+fps+' FPS · %95 kare '+p95+' ms':'')};
};
