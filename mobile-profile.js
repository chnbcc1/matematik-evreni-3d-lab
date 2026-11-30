/* Mobile-only rendering budget. Does not modify characters, collisions or desktop scenery. */
window.createMobileProfile=function(T,scene,renderer,sun,forest,mobile,resize){
 if(!mobile)return {tick(){},setMode(){},label:()=> 'Masaüstü · yüksek kalite'};
 const profiles=[{name:'Akıcı',ratio:1.3,radius:20,plant:.48,flower:.72,crown:.52,small:.42,pollen:.55,shaft:.55},{name:'Dengeli',ratio:1.55,radius:25,plant:.66,flower:.85,crown:.70,small:.65,pollen:.73,shaft:.75},{name:'Net',ratio:1.8,radius:29,plant:.78,flower:.95,crown:.82,small:.80,pollen:.85,shaft:.88}];
 let level=1,mode='auto',lastX=Infinity,lastZ=Infinity,shadowTime=-1,windowTime=0,frames=0,fps=0,slow=0,fast=0;
 const statics=[],effects=[],motes=[];
 const lowCrown=scene.children.find(o=>o.isInstancedMesh&&o.name.startsWith('Uzak geniş yaprak sürgünleri'))?.geometry;
 const rockGeo=new T.SphereGeometry(1,12,8),ra=rockGeo.attributes.position;
 for(let i=0;i<ra.count;i++){const x=ra.getX(i),y=ra.getY(i),z=ra.getZ(i),k=1+.14*Math.sin(x*5+z*4)*Math.cos(y*6)+.07*Math.sin(z*9-y*8+x*3);ra.setXYZ(i,x*k,y*k,z*k);}rockGeo.computeVertexNormals();
 const centerGeo=new T.SphereGeometry(1,6,4),stripCache=new Map();
 function stripLOD(g){if(stripCache.has(g))return stripCache.get(g);const a=g.attributes.position,rows=a.count/3,vertices=[],idx=[];if(!Number.isInteger(rows)||rows<5)return g;for(let i=0;i<rows;i++){if(i%2&&i!==rows-1)continue;for(let j=0;j<3;j++)vertices.push(a.getX(i*3+j),a.getY(i*3+j),a.getZ(i*3+j));}for(let r=1;r<vertices.length/9;r++)for(let j=0;j<2;j++){let a=(r-1)*3+j,b=a+3;idx.push(a,b,a+1,a+1,b,b+1);}const l=new T.BufferGeometry();l.setAttribute('position',new T.Float32BufferAttribute(vertices,3));l.setIndex(idx);l.computeVertexNormals();stripCache.set(g,l);return l;}

 const hash=(x,z)=>{let n=Math.imul(Math.round(x*1000),73856093)^Math.imul(Math.round(z*1000),19349663);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296;};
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
   else if(/taç yaprak|Çiçek yaprakları|rozet bitkileri|yapraklı bitkiler/i.test(name))lod=stripLOD(original);
   const cast=o.castShadow;if(kind==='small'||name==='Yosun')o.castShadow=false;
   statics.push({o,kind,data,colors,positions,original,lod,cast});
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);if(o.instanceColor)o.instanceColor.setUsage(T.DynamicDrawUsage);
  }else if(o.isPoints&&name.startsWith('Uçuşan polen'))motes.push(o);
  else if(o.isInstancedMesh&&name==='Havada süzülen yapraklar')effects.push({o,kind:'fall',n:o.count});
  else if(o.isGroup&&name.startsWith('Kelebek '))effects.push({o,kind:'butterfly',n:Number(name.split(' ')[1])});
  else if(o.isGroup&&Math.abs(o.position.y-4.8)<.001&&o.children.length===2&&o.children.every(c=>c.material?.blending===T.AdditiveBlending))effects.push({o,kind:'shaft',n:effects.length});
  else if(o.isMesh&&o.renderOrder===2&&o.material?.isShaderMaterial)effects.push({o,kind:'mist',n:effects.length});
  if(o.isMesh||o.isPoints){for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m?.transparent&&m.side===T.DoubleSide)m.forceSinglePass=true;}
 });
 const texMax=renderer.capabilities.getMaxAnisotropy();
 scene.traverse(o=>{if(!o.isMesh)return;for(const m of (Array.isArray(o.material)?o.material:[o.material]))for(const key of ['map','normalMap','roughnessMap','alphaMap'])if(m?.[key])m[key].anisotropy=Math.min(m[key].anisotropy||1,texMax,8);});
 // Same 1024 map over a smaller region improves nearby shadow definition.
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9});sun.shadow.camera.updateProjectionMatrix();sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;
 function apply(){const p=profiles[level];renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,p.ratio));resize();lastX=lastZ=Infinity;for(const o of motes)o.geometry.setDrawRange(0,Math.max(1,Math.round(o.geometry.attributes.position.count*p.pollen)));}
 function populate(x,z){const p=profiles[level];if(Math.hypot(x-lastX,z-lastZ)<1.8)return;lastX=x;lastZ=z;
  for(const s of statics){const {o,kind,data,colors,positions,original,lod}=s;let n=0;o.geometry=(level===2||level===1&&o.name==='Patika kenarı çalıları')?original:lod;const max=kind==='crown'?p.radius+9:kind==='solid'?p.radius+7:kind==='small'?p.radius*.65:p.radius,limit=kind==='solid'?1:p[kind];const out=o.instanceMatrix.array,co=o.instanceColor?.array;
   for(let i=0;i<positions.length;i++){const [xx,zz,h]=positions[i];if((xx-x)**2+(zz-z)**2>max*max||h>=limit)continue;out.set(data.subarray(i*16,i*16+16),n*16);if(co&&colors)co.set(colors.subarray(i*3,i*3+3),n*3);n++;}
   o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true;if(co)o.instanceColor.needsUpdate=true;
  }
 }
 function tick(t,rawDt,player){const p=profiles[level];populate(player.x,player.z);
  for(const e of effects){const o=e.o;if(e.kind==='fall'){o.count=Math.round(e.n*p.pollen);continue;}const d=Math.hypot(o.position.x-player.x,o.position.z-player.z),h=hash(e.n,7);o.visible=d<(e.kind==='shaft'?p.radius+4:p.radius-4)&&h<(e.kind==='shaft'?p.shaft:e.kind==='mist'?p.small:p.pollen);}
  if(t-shadowTime>.065){sun.shadow.needsUpdate=true;shadowTime=t;}
  if(rawDt>0&&!document.hidden){windowTime+=Math.min(rawDt,.5);frames++;}if(windowTime>=2.5){fps=Math.round(frames/windowTime);windowTime=frames=0;if(mode==='auto'){slow=fps<26?slow+1:0;fast=fps>46?fast+1:0;if(slow>=2&&level>0){level--;slow=fast=0;apply();}else if(fast>=3&&level<2){level++;slow=fast=0;apply();}}}
 }
 function setMode(v){mode=v;level=v==='smooth'?0:v==='sharp'?2:1;slow=fast=0;apply();}
 apply();return{tick,setMode,label:()=>profiles[level].name+(fps?' · '+fps+' FPS':'')};
};
