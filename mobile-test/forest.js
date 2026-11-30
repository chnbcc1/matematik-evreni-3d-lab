// Seeded procedural meshes with CC0 Poly Haven surface maps. Character code is separate.
function buildCinematicForest(THREE,scene){
 let seed=81723;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const range=(a,b)=>a+(b-a)*rnd();const pick=a=>a[Math.floor(rnd()*a.length)];
 const color=new THREE.Color(), dummy=new THREE.Object3D();
 const yAxis=new THREE.Vector3(0,1,0);const counts={}, trunks=[], solidRocks=[];
 function canvasTexture(draw,size=512){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
 function art(name,srgb=false,repeatX=1,repeatY=1){const tex=new THREE.Texture();const im=new Image();im.onload=()=>{tex.image=im;tex.needsUpdate=true};im.src=window.ForestArt[name];if(srgb)tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(repeatX,repeatY);tex.anisotropy=8;return tex;}
 const standard=(opts={})=>new THREE.MeshStandardMaterial({roughness:1,...opts});
 const surface=(key,rx,ry,extra={})=>standard({map:art(key,true,rx,ry),normalMap:art(key+'Normal',false,rx,ry),roughnessMap:art(key+'Rough',false,rx,ry),normalScale:new THREE.Vector2(.75,.75),...extra});
 // Keep the playable corridor completely flat; contour only the scenery outside it.
 const pathCenter=z=>2.1*Math.sin(z*.12)+.48*Math.sin(z*.28);
 function terrain(x,z){const d=Math.abs(x-pathCenter(z));const q=Math.min(1,Math.max(0,(d-2.8)/5.2));const smooth=q*q*(3-2*q);const end=Math.max(0,(Math.abs(z)-28)/9.5);const base=smooth*(.32+.34*Math.sin(x*.31+z*.17)+.24*Math.cos(z*.46-x*.16))+smooth*Math.min(1.9,d*.05)+Math.min(3.4,end*end*1.0);const bank=Math.max(0,1-Math.abs(d-4.2)/1.6)*(.22+.12*Math.sin(z*.33));const outer=Math.max(0,d-8.5)*.045;return base+bank+outer;}
 const gg=new THREE.PlaneGeometry(138,138,138,138);gg.rotateX(-Math.PI/2);const ga=gg.attributes.position;for(let i=0;i<ga.count;i++)ga.setY(i,terrain(ga.getX(i),ga.getZ(i)));gg.computeVertexNormals();const ground=new THREE.Mesh(gg,surface('ground',63,63,{color:0xc8d4b9}));ground.receiveShadow=true;scene.add(ground);
 // Path stays flat at y=0, with a gently irregular edge and a clear 3.6 m navigation corridor.
 const p=[],uv=[],ind=[];const sections=140;for(let i=0;i<=sections;i++){let z=-35+70*i/sections,center=pathCenter(z),w=1.55+.24*Math.sin(z*.43)+.14*Math.sin(z*.95);for(let j=0;j<=4;j++){p.push(center+w*(j/2-1),.011,z);uv.push(j/4,z/3);}if(i<sections)for(let j=0;j<4;j++){let a=i*5+j,b=a+5;ind.push(a,b,a+1,a+1,b,b+1)}}
 const pathGeo=new THREE.BufferGeometry();pathGeo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));pathGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));pathGeo.setIndex(ind);pathGeo.computeVertexNormals();const edgeTex=canvasTexture((ctx,n)=>{let g=ctx.createLinearGradient(0,0,n,0);for(const [x,v] of [[0,0],[.07,.25],[.16,.85],[.23,1],[.77,1],[.84,.85],[.93,.25],[1,0]])g.addColorStop(x,'rgb('+Math.round(v*255)+','+Math.round(v*255)+','+Math.round(v*255)+')');ctx.fillStyle=g;ctx.fillRect(0,0,n,n)},128);edgeTex.colorSpace=THREE.NoColorSpace;edgeTex.wrapS=THREE.ClampToEdgeWrapping;const pathMesh=new THREE.Mesh(pathGeo,surface('path',1.7,1,{color:0xd9c2a1,alphaMap:edgeTex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));pathMesh.receiveShadow=true;scene.add(pathMesh);
 // Instancing keeps the forest geometry batched for mobile.
 function batch(name,geo,mat,items){if(!items.length)return;const m=new THREE.InstancedMesh(geo,mat,items.length);for(let i=0;i<items.length;i++){const o=items[i];dummy.position.set(o.p[0],o.p[1]+(o.ground?terrain(o.p[0],o.p[2]):0),o.p[2]);dummy.scale.set(...o.s);if(o.q)dummy.quaternion.copy(o.q);else dummy.rotation.set(...(o.r||[0,0,0]));dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);if(o.c!==undefined)m.setColorAt(i,color.set(o.c));}m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.computeBoundingSphere();m.name=name;scene.add(m);counts[name]=items.length;return m;}
 const stems=[],crowns=[],pines=[],roots=[],rocks=[],grass=[],ferns=[],flowers=[],flowerStems=[],leaves=[],mushrooms=[],mushStems=[],shadows=[],leafClusters=[],moss=[],overhead=[],fallenLogs=[],stumps=[],edgeBushes=[];
 function segment(list,a,b,r0,r1,c){const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),mid=a.map((n,i)=>(n+b[i])/2);list.push({p:mid,s:[r0,v.length(),r1],q:new THREE.Quaternion().setFromUnitVectors(yAxis,v.normalize()),c});}
 // Each branch begins on its parent; continuous taper and bark UVs in real-world scale.
 const woodP=[],woodUV=[],woodI=[],woodC=[];
 function wood(points,radii,detail,tint){
  const sides=detail?14:7,base=woodP.length/3;let travel=0;
  const v=points.map(p=>new THREE.Vector3(...p));const col=new THREE.Color(tint);
  let prevSide=null;
  for(let k=0;k<v.length;k++){
   if(k)travel+=v[k].distanceTo(v[k-1]);
   const tangent=v[Math.min(k+1,v.length-1)].clone().sub(v[Math.max(0,k-1)]).normalize();
   let side=prevSide?prevSide.clone().addScaledVector(tangent,-prevSide.dot(tangent)):new THREE.Vector3(1,0,0).addScaledVector(tangent,-tangent.x);
   if(side.lengthSq()<.001)side=new THREE.Vector3(0,0,1).addScaledVector(tangent,-tangent.z);side.normalize();prevSide=side;
   const across=new THREE.Vector3().crossVectors(tangent,side).normalize();
   for(let a=0;a<=sides;a++){const ang=2*Math.PI*a/sides,rr=radii[k]*(1+.075*Math.sin(ang*5+k*.35)+.042*Math.cos(ang*3-k*.46));const p=v[k].clone().addScaledVector(side,Math.cos(ang)*rr).addScaledVector(across,Math.sin(ang)*rr);woodP.push(p.x,p.y,p.z);woodUV.push(a/sides*Math.max(1,radii[0]*4),travel*.73);const dark=.72+.28*Math.min(1,travel/.9);woodC.push(col.r*dark,col.g*dark,col.b*dark);}
   if(k)for(let a=0;a<sides;a++){const q=base+(k-1)*(sides+1)+a,w=q+sides+1;woodI.push(q,q+1,w,q+1,w+1,w)}
  }
 }
 function tree(x,z,h,conifer=false,distant=false){
  const r=h*range(conifer?.027:.043,conifer?.041:.074),gy=terrain(x,z),leanX=range(-.64,.64),leanZ=range(-.64,.64),phase=range(0,6.28),tone=pick([0xd4c8b2,0xb9b7a4,0xd7c6ad,0xb6b0a1]);
  const axis=t=>[x+leanX*t*t+.17*Math.sin(t*4+phase)*t,gy+h*t,z+leanZ*t*t+.15*Math.sin(t*5+phase)*t];
  const levels=[-.012,.025,.075,.17,.32,.48,.65,.82,.96,1];wood(levels.map(axis),levels.map(t=>r*(t<.04?1.48-t*7:Math.max(.045,Math.pow(1-t,.8)))),!distant,tone);
  trunks.push({x,z,r:r*1.22,h:gy+h*.92});
  if(!distant)for(let k=0;k<6;k++){let a=k*1.047+range(-.25,.25),len=r*range(2.2,4.0),xx=x+Math.cos(a)*len,zz=z+Math.sin(a)*len;wood([[x+Math.cos(a)*r*.45,gy+r*.95,z+Math.sin(a)*r*.45],[x+Math.cos(a)*len*.40,terrain(x+Math.cos(a)*len*.40,z+Math.sin(a)*len*.40)+r*.35,z+Math.sin(a)*len*.40],[xx,terrain(xx,zz)-r*.065,zz]],[r*.50,r*.29,r*.035],true,tone)}
  const n=conifer?(distant?7:13):(distant?5:9);
  for(let k=0;k<n;k++){
   const t=conifer?.28+.65*k/n:.47+.43*k/n,a=phase+k*2.39996+range(-.18,.18),length=h*(conifer?.24*(1-t)*1.65:range(.20,.31)*(1-.35*k/n));
   const origin=axis(t),mid=[origin[0]+Math.cos(a)*length*.48,origin[1]+length*(conifer?.06:.29),origin[2]+Math.sin(a)*length*.48],end=[origin[0]+Math.cos(a)*length,origin[1]+length*(conifer?.17:.61),origin[2]+Math.sin(a)*length];
   const br=r*(conifer?.15:.31)*(1-.55*k/n);wood([origin,mid,end],[br,br*.62,br*.09],!distant,tone);
   const tips=distant?2:4;
   for(let j=0;j<tips;j++){
    const u=.38+.58*j/(tips-1),p=mid.map((v,i)=>v+(end[i]-v)*u),aa=a+(j%2?1:-1)*range(.48,1.05),l=length*range(.24,.41),tip=[p[0]+Math.cos(aa)*l,p[1]+l*(conifer?.20:.57),p[2]+Math.sin(aa)*l];wood([p,tip],[br*.28,br*.025],false,tone);
    const size=conifer?Math.max(.28,l*1.05):Math.max(.48,l*1.15);const o={distant,p:tip,s:[size,size*(conifer?.75:.85),size],r:[0,aa,0],c:pick([0xe1edc7,0xb9d395,0xc8dba7,0xa8c28b,0xd8e4b0])};(conifer?pines:crowns).push(o);
   }
  }
  const tip=axis(.96),sz=h*(conifer?.115:.16);(conifer?pines:crowns).push({distant,p:tip,s:[sz,sz*.85,sz],r:[0,phase,0],c:0xd1e2b2});
  shadows.push({p:[x,gy+.017,z],s:[h*.40,h*.40,1],r:[-Math.PI/2,0,0]});
 }
 // Forest glades and irregular spacing: the path is only a visual guide.
 const clearings=[{x:0,z:0,r:3.5}];
 for(let i=0;i<760&&trunks.length<128;i++){
  let x=range(-17,17),z=range(-31,31);
  if(Math.abs(x-pathCenter(z))<3.65||clearings.some(c=>Math.hypot(x-c.x,z-c.z)<c.r)||trunks.some(t=>Math.hypot(x-t.x,z-t.z)<2.55))continue;
  tree(x,z,range(5.5,10.6),rnd()<.18,Math.abs(x)>13||Math.abs(z)>26);
 }
 for(let i=0;i<150;i++){let a=range(0,Math.PI*2),x=Math.cos(a)*range(18,42),z=Math.sin(a)*range(32,58);tree(x,z,range(7.5,15),rnd()<.46,true)}
 for(let side of [-1,1])for(let i=0;i<48;i++){let z=side*range(34,57),x=range(-25,25);tree(x,z,range(7,13),rnd()<.46,true)}
 function sidePos(){let x,z;for(let i=0;i<34;i++){x=range(-13.5,13.5);z=range(-29,29);const d=Math.abs(x-pathCenter(z));if(d>1.45&&d<5.25&&Math.hypot(x,z)>1.5)return [x,z]}return [4.8,8]}
 function sidePosOuter(){let x,z;for(let i=0;i<40;i++){x=range(-13.8,13.8);z=range(-29,29);const d=Math.abs(x-pathCenter(z));if(d>4.15&&d<8.15&&Math.hypot(x,z)>2.2&&!trunks.some(t=>Math.hypot(x-t.x,z-t.z)<1.95))return [x,z]}return [6.2,10]}
 for(let i=0;i<34;i++){let [x,z]=sidePosOuter(),young=rnd()<.72;tree(x,z,range(3.2,6.4),young,false)}
 for(let i=0;i<1580;i++){let [x,z]=sidePos(),h=range(.15,.48);grass.push({p:[x,.02,z],s:[h,h*range(.7,1.25),h],r:[0,range(0,6.28),0],c:pick([0x738a43,0x486b34,0x91a357,0x627d3d,0x9eaa63])})}
 for(let i=0;i<1080;i++){let z=range(-29,29),side=rnd()<.5?-1:1,x=pathCenter(z)+side*range(2.55,4.8),h=range(.23,.65);grass.push({p:[x,.01,z],s:[h,h*range(.65,1.1),h],r:[0,range(0,6.28),0],c:pick([0x708f48,0x4b713d,0x8fa45b])});if(i%3===0){let k=range(.48,1.0);ferns.push({p:[x,.02,z],s:[k,k,k],r:[0,range(0,6.28),0],c:pick([0x50773d,0x77934a,0x638244])})}}
 for(let i=0;i<520;i++){let [x,z]=sidePos(),h=range(.24,.64);ferns.push({p:[x,.02,z],s:[h,h,h],r:[0,range(0,6.28),0],c:pick([0x517c43,0x648e46,0x7b9c51])})}
 for(let i=0;i<260;i++){let [x,z]=sidePos(),r=range(.09,.62);if(r>.40)solidRocks.push({x,z,r:r*.85,h:r*.75});rocks.push({p:[x,r*.30,z],s:[r,r*range(.44,.8),r*range(.7,1.35)],r:[range(-.3,.3),range(0,6.28),range(-.3,.3)],c:pick([0x959b86,0x777f70,0xb0a995,0x6f7669])});if(r>.26)moss.push({p:[x,r*.65,z],s:[r*.84,r*.18,r*.68],r:[0,range(0,6.28),0],c:pick([0x5c773a,0x6d8846,0x455b30])})}
 for(let i=0;i<200;i++){let [x,z]=(i%3===0?sidePosOuter():sidePos()),n=range(3,7);for(let k=0;k<n;k++){let xx=x+range(-.28,.28),zz=z+range(-.28,.28),h=range(.12,.34);flowerStems.push({p:[xx,h*.5,zz],s:[.015,h,.015],c:0x63833b});flowers.push({p:[xx,h,zz],s:[.060,.040,.060],c:pick([0xffda76,0xfff1d8,0xff8fa3,0xaec7ff,0xc79cff,0xffb347])})}}for(let i=0;i<64;i++){let z=range(-28,28),side=rnd()<.5?-1:1,x=pathCenter(z)+side*range(1.9,3.2),n=range(3,6);for(let k=0;k<n;k++){let xx=x+range(-.22,.22),zz=z+range(-.22,.22),h=range(.16,.38);flowerStems.push({p:[xx,h*.5,zz],s:[.016,h,.016],c:0x6a8740});flowers.push({p:[xx,h,zz],s:[.072,.046,.072],c:pick([0xffd24d,0xfff4e0,0xd98cff,0xff88b6,0x87b4ff,0xffa54a])})}}
 for(let i=0;i<55;i++){let [x,z]=sidePos(),h=range(.10,.22);mushStems.push({p:[x,h*.5,z],s:[h*.13,h,h*.13],c:0xd1c09b});mushrooms.push({p:[x,h,z],s:[h*.54,h*.23,h*.54],c:pick([0xb57945,0xc99d6c,0xa65e42])})}
 for(let i=0;i<760;i++){let x=range(-15,15),z=range(-29,29),r=range(.035,.11);leaves.push({p:[x,.025,z],s:[r,r*.42,1],r:[-Math.PI/2,0,range(0,6.28)],c:pick([0xab7545,0x987545,0xc1a365,0x6e8246])})}
 // Broadleaf shoots are curved individual leaf meshes with connected twig geometry.
 function leafCloud(conifer,low=false){const p=[],u=[],idx=[],cols=[];function leaf(origin,dir,side,w,l,tint){const start=p.length/3;const c=new THREE.Color(tint);for(let k=0;k<(low?3:4);k++){const f=k/(low?2:3),wide=Math.max(.015,Math.sin(Math.PI*f))*w;const v=origin.clone().addScaledVector(dir,l*f);v.y+=l*.12*Math.sin(Math.PI*f);for(let i of [-1,0,1]){const q=v.clone().addScaledVector(side,wide*i);q.y-=Math.abs(i)*wide*.22;p.push(q.x,q.y,q.z);u.push((i+1)/2,f);cols.push(c.r,c.g,c.b)}}for(let k=0;k<(low?2:3);k++)for(let j=0;j<2;j++){let a=start+k*3+j;idx.push(a,a+3,a+1,a+1,a+3,a+4)}}
 function twig(dir,side){const a=p.length/3,up=new THREE.Vector3().crossVectors(dir,side).normalize();for(let k=0;k<2;k++){const center=dir.clone().multiplyScalar(k*.86),r=k?.003:.014;for(let j=0;j<4;j++){const ang=j*Math.PI/2,v=center.clone().addScaledVector(side,r*Math.cos(ang)).addScaledVector(up,r*Math.sin(ang));p.push(v.x,v.y,v.z);u.push(.5,.5);cols.push(.29,.21,.10)}}for(let j=0;j<4;j++){const k=(j+1)%4;idx.push(a+j,a+k,a+4+j,a+k,a+4+k,a+4+j)}}
 if(!conifer){for(let j=0;j<(low?3:4);j++){const a=j*2.39996,dir=new THREE.Vector3(Math.cos(a),range(.15,.55),Math.sin(a)).normalize(),side=new THREE.Vector3(-Math.sin(a),0,Math.cos(a));twig(dir,side);for(let k=1;k<=(low?2:4);k++){const orig=dir.clone().multiplyScalar(.12+k*(low?.22:.16));for(let sign of [-1,1]){const d=dir.clone().multiplyScalar(.48).addScaledVector(side,sign*.86).normalize();const sd=new THREE.Vector3(-d.z,range(-.18,.18),d.x).normalize();leaf(orig,d,sd,range(.050,.077),range(.18,.27),pick([0xc6e0a1,0xa8cb87,0xe3edbc,0x90b671]))}}}}
 else {for(let j=0;j<7;j++){const a=j*2.39996,q=new THREE.Quaternion().setFromEuler(new THREE.Euler(range(-.24,.24),a,range(.50,1.05),'YXZ')),start=p.length/3;for(const [x,y,z,uu,vv] of [[-.28,0,0,0,0],[.28,0,0,1,0],[-.28,.90,0,0,1],[.28,.90,0,1,1]]){const v=new THREE.Vector3(x,y,z).applyQuaternion(q);p.push(v.x,v.y,v.z);u.push(uu,vv);cols.push(1,1,1)}idx.push(start,start+1,start+2,start+2,start+1,start+3)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();return g;}
 const leafMat=standard({map:art('leafSurface',true),vertexColors:true,side:THREE.DoubleSide,roughness:.78,color:0xe9f3d5,emissive:0x324920,emissiveIntensity:.19});
 const needleMat=standard({map:art('needle',true),alphaTest:.52,side:THREE.DoubleSide,roughness:.86,color:0xd7e2c2,emissive:0x263719,emissiveIntensity:.13});
 const cylinder=new THREE.CylinderGeometry(.62,1,1,16,3);const bark=surface('bark',1,1,{color:0xd5c4ad,normalScale:new THREE.Vector2(1.1,1.1)});
 const woodGeo=new THREE.BufferGeometry();woodGeo.setAttribute('position',new THREE.Float32BufferAttribute(woodP,3));woodGeo.setAttribute('uv',new THREE.Float32BufferAttribute(woodUV,2));woodGeo.setAttribute('color',new THREE.Float32BufferAttribute(woodC,3));woodGeo.setIndex(woodI);woodGeo.computeVertexNormals();const trunkMesh=new THREE.Mesh(woodGeo,surface('bark',1,1,{vertexColors:true,color:0xe3d5bd,normalScale:new THREE.Vector2(1.25,1.25)}));trunkMesh.name='Bağlantılı gövdeler ve dallar';scene.add(trunkMesh);counts[trunkMesh.name]=trunks.length;const rootMesh=null;
 const lc=leafCloud(false),nc=leafCloud(true);
 function tiled(name,geo,mat,items){const tiles=new Map();for(const o of items){const k=Math.floor(o.p[0]/18)+','+Math.floor(o.p[2]/18);if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(o);}for(const [k,arr] of tiles){const m=batch(name+' '+k,geo,mat,arr);m.castShadow=!name.startsWith('Uzak');m.receiveShadow=true;delete counts[name+' '+k];}counts[name]=items.length;return null;}
 const c1=tiled('Yakın geniş yaprak sürgünleri',lc,leafMat,crowns.filter(o=>!o.distant)),c2=tiled('Uzak geniş yaprak sürgünleri',leafCloud(false,true),leafMat,crowns.filter(o=>o.distant));const c3=tiled('Temiz iğne yaprak sürgünleri',nc,needleMat,pines);
 function stoneGeo(){const g=new THREE.SphereGeometry(1,24,16);const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);const k=1+.14*Math.sin(x*5+z*4)*Math.cos(y*6)+.07*Math.sin(z*9-y*8+x*3);a.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g;}
 for(const group of [rocks,moss])for(const o of group)o.ground=true;
 const stone=batch('Kayalar',stoneGeo(),surface('rock',1,1,{color:0xa5aa9b,normalScale:new THREE.Vector2(1.1,1.1)}),rocks);const mossMat=surface('ground',1,1,{color:0x63804e});const mossMesh=batch('Yosun',stoneGeo(),mossMat,moss);
 for(const o of [trunkMesh,rootMesh,c1,c2,c3,stone,mossMesh])if(o){o.castShadow=true;o.receiveShadow=true;}
 // Mesh-based grass/ferns: no alpha billboards, visible from every camera angle.
 function foliageGeo(fern){const p=[],uv=[],idx=[];function ribbon(points,width,shape){const start=p.length/3;for(let k=0;k<points.length;k++){const v=points[k],prev=points[Math.max(0,k-1)],next=points[Math.min(points.length-1,k+1)],dx=next[0]-prev[0],dz=next[2]-prev[2],len=Math.hypot(dx,dz)||1,w=width*shape(k/(points.length-1));p.push(v[0]+dz/len*w,v[1],v[2]-dx/len*w,v[0]-dz/len*w,v[1]+w*.08,v[2]+dx/len*w);uv.push(0,k/(points.length-1),1,k/(points.length-1));if(k){const a=start+2*k;idx.push(a-2,a-1,a,a,a-1,a+1)}}}
 const n=fern?6:7;for(let j=0;j<n;j++){const t=j*2.399,dx=Math.sin(t),dz=Math.cos(t),sx=Math.cos(t),sz=-Math.sin(t),l=fern?range(.56,.95):range(.22,.64),h=fern?range(.32,.62):range(.46,.95);const stem=u=>[dx*l*u,h*Math.sin(u*1.95),dz*l*u];ribbon(Array.from({length:7},(_,k)=>stem(k/6)),fern?.012:.030,u=>fern?1-u*.8:Math.sin(Math.PI*(u*.94+.04)));
 if(fern)for(let k=1;k<=6;k++){const u=k/7,[x,y,z]=stem(u),w=.17*Math.sin(Math.PI*u)*(.8+.2*(1-u));for(let side of [-1,1]){const ex=x+sx*w*side+dx*.10,ez=z+sz*w*side+dz*.10;ribbon([[x,y,z],[(x+ex)/2,y+.035,(z+ez)/2],[ex,y+.01,ez]],.039*(1-u*.5),v=>Math.sin(Math.PI*v));}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
 for(const group of [grass,ferns,rocks,moss,flowerStems,flowers,mushStems,mushrooms,leaves])for(const o of group)o.ground=true;
 batch('Ot kümeleri',foliageGeo(false),standard({side:THREE.DoubleSide,color:0xaabf8e,emissive:0x203019,emissiveIntensity:.10}),grass);batch('Eğrelti otları',foliageGeo(true),standard({side:THREE.DoubleSide,color:0xb5c998,emissive:0x203019,emissiveIntensity:.12}),ferns);/* Flower geometry added in independent detail pass. */// Ground litter and fungi are created separately below, without changing earlier seeded scenery.
 const shadowTex=canvasTexture((ctx,n)=>{let g=ctx.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'rgba(29,39,21,.32)');g.addColorStop(.5,'rgba(29,39,21,.15)');g.addColorStop(1,'rgba(29,39,21,0)');ctx.fillStyle=g;ctx.fillRect(0,0,n,n)},128);batch('Yumuşak ağaç gölgeleri',new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),shadows);
 const bushes=[];for(let i=0;i<620;i++){const z=range(-29,29),x=pathCenter(z)+(rnd()<.5?-1:1)*range(2.55,5.60),h=range(.34,.98);bushes.push({p:[x,h*.44,z],ground:true,s:[h*1.38,h*.98,h*1.10],r:[0,range(0,6.28),0],c:pick([0xc9dab0,0xb3c69a,0xd6e3b9,0xbfd3a4,0xdce9c1])})}const bm=batch('Patika kenarı çalıları',lc,leafMat,bushes);bm.receiveShadow=true;
 const logGeo=new THREE.CylinderGeometry(.32,.42,1.4,10,2),stumpGeo=new THREE.CylinderGeometry(.45,.56,.58,11,1);const logCandidates=[];for(let i=0;i<54;i++){let z=range(-28,28),side=rnd()<.5?-1:1,x=pathCenter(z)+side*range(3.7,5.4),l=range(1.0,2.2),r=range(.18,.34);fallenLogs.push({p:[x,r*.88,z],ground:true,s:[r,l,r*1.06],r:[Math.PI/2+range(-.16,.16),range(0,6.28),range(-.18,.18)],c:0xc7b69c});logCandidates.push({x,z,r:l*.32,h:r*2.2})}for(let i=0;i<26;i++){let z=range(-28,28),side=rnd()<.5?-1:1,x=pathCenter(z)+side*range(3.3,5.2),h=range(.25,.6);stumps.push({p:[x,h*.5,z],ground:true,s:[h*.82,h,h*.82],r:[0,range(0,6.28),0],c:0xc9b89e})}for(const m of [batch('Düşmüş kütükler',logGeo,bark,fallenLogs),batch('Kütükler',stumpGeo,bark,stumps)])if(m){m.castShadow=true;m.receiveShadow=true;}
 // Dappled pools of golden light and subtle diagonal light shafts.
 const glowTex=canvasTexture((ctx,n)=>{let g=ctx.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'rgba(255,226,151,.16)');g.addColorStop(.45,'rgba(255,223,145,.07)');g.addColorStop(1,'rgba(255,223,145,0)');ctx.fillStyle=g;ctx.fillRect(0,0,n,n)},128);
 const pools=[];for(let i=0;i<64;i++){let x=range(-15,15),z=range(-28,28),r=range(.6,2.2);pools.push({p:[x,.020,z],s:[r,r*range(.55,.85),1],r:[-Math.PI/2,0,range(0,6.28)]})}
 batch('Güneş lekeleri',new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),pools);
 const shaftTex=canvasTexture((ctx,n)=>{const g=ctx.createLinearGradient(0,0,n,0);g.addColorStop(0,'rgba(255,232,170,0)');g.addColorStop(.35,'rgba(255,232,170,.16)');g.addColorStop(.5,'rgba(255,232,170,.23)');g.addColorStop(.65,'rgba(255,232,170,.16)');g.addColorStop(1,'rgba(255,232,170,0)');ctx.fillStyle=g;ctx.fillRect(0,0,n,n);ctx.globalCompositeOperation='destination-in';const v=ctx.createLinearGradient(0,0,0,n);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.2,'rgba(0,0,0,.65)');v.addColorStop(.65,'rgba(0,0,0,.50)');v.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=v;ctx.fillRect(0,0,n,n);ctx.globalCompositeOperation='source-over'},128);
 // Independent atmosphere random stream: never rearrange trees or decorations.
 let fxSeed=419827;const fx=()=>((fxSeed=Math.imul(fxSeed,1664525)+1013904223|0)>>>0)/4294967296;
 const fxRange=(a,b)=>a+(b-a)*fx();
 const shaftMat=new THREE.MeshBasicMaterial({map:shaftTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,opacity:.31});
 const shaftDir=new THREE.Vector3(-9,15,-5).normalize();
 const shafts=[];
 function addShaft(x,z,w1,w2,extra=false){
  const g=new THREE.Group();g.position.set(x,4.8,z);g.quaternion.setFromUnitVectors(yAxis,shaftDir);
  const mat=shaftMat.clone();mat.opacity=fxRange(.24,.38)*(extra?.88:1);
  const length=fxRange(8.5,11.4);
  for(const [a,w] of [[0,w1],[Math.PI/2,w2]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(w*1.13,length),mat);p.rotation.y=a;g.add(p)}
  scene.add(g);shafts.push({mat,base:mat.opacity,phase:fxRange(0,Math.PI*2),speed:fxRange(.18,.38)});
 }
 for(let i=0;i<16;i++){const x=range(-6,6),z=range(-25,25),w1=range(.65,1.4),w2=range(.65,1.4);addShaft(x,z,w1,w2);}
 for(let i=0;i<16;i++){const z=-24+(i+.5)*48/16+fxRange(-1.3,1.3);addShaft(pathCenter(z)+fxRange(-3.7,3.7),z,fxRange(.65,1.15),fxRange(.7,1.2),true);}
 counts['Güneş huzmeleri']=shafts.length;
 // Soft circular golden motes, three size groups, independent smooth trajectories.
 const moteTex=canvasTexture((ctx,n)=>{const g=ctx.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'rgba(255,251,221,1)');g.addColorStop(.23,'rgba(255,243,192,.92)');g.addColorStop(.52,'rgba(255,221,143,.30)');g.addColorStop(1,'rgba(255,215,132,0)');ctx.fillStyle=g;ctx.fillRect(0,0,n,n)},64);
 moteTex.wrapS=moteTex.wrapT=THREE.ClampToEdgeWrapping;
 const moteGroups=[[],[],[]];
 for(let i=0;i<380;i++){
  let x,y,z;if(i<160){x=range(-7,7);y=range(.4,5);z=range(-24,24);}else{z=fxRange(-26,26);x=pathCenter(z)+fxRange(-3.8,3.8);y=fxRange(.55,4.3);}
  const group=i%10<5?0:i%10<9?1:2;
  moteGroups[group].push({x,y,z,phase:fxRange(0,Math.PI*2),speed:fxRange(.22,.65),ax:fxRange(.08,.36),ay:fxRange(.07,.28),az:fxRange(.08,.30)});
 }
 const motes=moteGroups.map((items,i)=>{const g=new THREE.BufferGeometry(),pos=new Float32Array(items.length*3);items.forEach((o,j)=>pos.set([o.x,o.y,o.z],j*3));const attr=new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',attr);g.computeBoundingSphere();g.boundingSphere.radius+=1;const mesh=new THREE.Points(g,new THREE.PointsMaterial({map:moteTex,color:[0xffefc7,0xffdfa1,0xffedba][i],size:[.036,.055,.081][i],sizeAttenuation:true,transparent:true,opacity:[.66,.73,.55][i],depthWrite:false,blending:THREE.AdditiveBlending}));mesh.name='Uçuşan polen '+i;scene.add(mesh);return {items,attr};});
 counts['Uçuşan polenler']=380;
 function updateAtmosphere(t){for(const s of shafts)s.mat.opacity=s.base*(.92+.08*Math.sin(t*s.speed+s.phase));for(const {items,attr} of motes){for(let i=0;i<items.length;i++){const o=items[i],p=o.phase+t*o.speed;attr.setXYZ(i,o.x+Math.sin(p)*o.ax,o.y+Math.sin(p*.78+o.phase)*o.ay,o.z+Math.cos(p*.83)*o.az);}attr.needsUpdate=true;}}
 // Forest-floor microhabitats: independent random seed so previous scenery stays unchanged.
 let detailSeed=329981;const dr=()=>((detailSeed=Math.imul(detailSeed,1664525)+1013904223|0)>>>0)/4294967296;
 const rr=(a,b)=>a+(b-a)*dr(),dp=a=>a[Math.floor(dr()*a.length)];
 const dry=[],cones=[],twigs=[],acorns=[],acornCaps=[],fungiStems=[],fungiCaps=[],fungiGills=[];
 let extraSeed=1297703;const er=()=>((extraSeed=Math.imul(extraSeed,1664525)+1013904223|0)>>>0)/4294967296;
 const ex=(a,b)=>a+(b-a)*er(),ep=a=>a[Math.floor(er()*a.length)];
 function offsetSite(x,z,margin=.05,minimum=1.25){for(let i=0;i<100;i++){let xx=x+ex(-.68,.68),zz=z+ex(-.64,.64);if(Math.abs(xx-pathCenter(zz))>=minimum&&litterSite(xx,zz,margin))return [xx,zz];}for(let i=0;i<1000;i++){let zz=ex(-27.8,27.8),xx=pathCenter(zz)+(er()<.5?-1:1)*ex(Math.max(minimum,1.35),4.9);if(litterSite(xx,zz,margin))return [xx,zz];}throw Error('No decorative site');}
 function doubleGroup(groups,margin=.05,min=1.25){const n=groups[0].length;for(let i=0;i<n;i++){const o=groups[0][i], [x,z]=offsetSite(o.p[0],o.p[2],margin,min),k=ex(.78,1.24);for(const g of groups){const a=g[i];const b={...a,p:[x,a.p[1]*k,z],s:a.s.map(v=>v*k)};if(a.r)b.r=[...a.r];if(a.q)b.q=a.q.clone();g.push(b);}}}
 const leafColors=[0xb88a4b,0x967044,0xca9d53,0x9a5735,0xc1a777,0x75613b,0x8b8d49];
 function litterSite(x,z,margin=.10){return Math.abs(z)<29&&Math.abs(x-pathCenter(z))<5.5&&!trunks.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+margin)&&!rocks.some(o=>Math.hypot(x-o.p[0],z-o.p[2])<o.s[0]+margin);}
 function dryLeafGeo(){const p=[],c=[],idx=[];for(let i=0;i<=10;i++){let t=i/10,x=t*2-1,w=.49*Math.pow(Math.sin(Math.PI*t),.72)*(1+.10*Math.sin(t*28)),h=.09*Math.sin(t*4.3)+.12*t*t;for(let j=-1;j<=1;j++){p.push(x,j*w,h+Math.abs(j)*(.07+.05*Math.sin(t*12)));let v=j===0?.79:1-.16*t+.05*Math.sin(t*22+j);c.push(v,v,v*.94);}if(i)for(let j=0;j<2;j++){let a=(i-1)*3+j,b=a+3;idx.push(a,b,a+1,a+1,b,b+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;}
 // Existing scattered leaves gain a real leaf outline, plus irregular leaf piles.
 for(const o of leaves){if(Math.abs(o.p[0]-pathCenter(o.p[2]))>5.5||!litterSite(o.p[0],o.p[2]))continue;const a=o.s[0];dry.push({...o,p:[o.p[0],.032,o.p[2]],s:[a,a*rr(.7,1.15),a],c:dp(leafColors)});}
 for(let i=0;i<115;i++){const z=rr(-28,28),x=pathCenter(z)+(dr()<.5?-1:1)*rr(1.32,4.7),rad=rr(.16,.46);for(let k=0;k<Math.floor(rr(9,22));k++){let a=rr(0,6.283),r=rad*Math.sqrt(dr()),xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;if(!litterSite(xx,zz,.03))continue;const l=rr(.035,.095);dry.push({p:[xx,rr(.023,.038),zz],s:[l,l*rr(.75,1.1),l],r:[-Math.PI/2,0,rr(0,6.283)],c:dp(leafColors),ground:true});}}
 doubleGroup([dry],.025,1.10);
 const leafLitter=batch('Kıvrımlı kuru yapraklar',dryLeafGeo(),standard({side:THREE.DoubleSide,vertexColors:true,roughness:.94}),dry);leafLitter.receiveShadow=true;
 // A pine cone consists of a solid core and spiralling overlapping scales, in one instanced mesh.
 function pineconeGeo(){const p=[],col=[],idx=[];function ell(cx,cy,cz,sx,sy,sz,rot,shade){const start=p.length/3,N=6,M=4;for(let j=0;j<=M;j++){const b=Math.PI*j/M;for(let i=0;i<=N;i++){const a=i*2*Math.PI/N,xx=Math.sin(b)*Math.cos(a)*sx,yy=Math.cos(b)*sy,zz=Math.sin(b)*Math.sin(a)*sz;p.push(cx+xx*Math.cos(rot)+zz*Math.sin(rot),cy+yy,cz-xx*Math.sin(rot)+zz*Math.cos(rot));let v=shade*(.78+.22*Math.sin(b));col.push(v,v*.93,v*.82);if(i&&j){let q=start+j*(N+1)+i;idx.push(q-N-2,q-N-1,q-1,q-N-1,q,q-1);}}}}ell(0,0,0,.32,.9,.32,0,.62);for(let j=0;j<44;j++){let y=-.73+j/43*1.46,a=j*2.39996,r=.34*Math.pow(Math.max(.05,1-(y/.94)**2),.6);ell(Math.sin(a)*r,y,Math.cos(a)*r,.19,.115,.19,a,.86+.13*Math.sin(j*8));}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;}
 for(let i=0;i<118;i++){const z=rr(-28,28),x=pathCenter(z)+(dr()<.5?-1:1)*rr(1.6,4.9);if(!litterSite(x,z))continue;const k=rr(.048,.095);cones.push({p:[x,k*.58+.012,z],s:[k,k*rr(.9,1.25),k],r:[rr(1.1,1.7),rr(0,6.283),rr(-.2,.2)],ground:true,c:dp([0x97683d,0xb18050,0x795438])});}
 doubleGroup([cones],.07,1.5);
 const coneMesh=batch('Üç boyutlu kozalaklar',pineconeGeo(),standard({vertexColors:true,roughness:1}),cones);coneMesh.castShadow=true;coneMesh.receiveShadow=true;
 for(let i=0;i<145;i++){let z=rr(-28,28),x=pathCenter(z)+(dr()<.5?-1:1)*rr(1.55,4.7);if(!litterSite(x,z))continue;const r=rr(.009,.021),l=rr(.12,.45),a=rr(0,6.283),q=new THREE.Quaternion().setFromUnitVectors(yAxis,new THREE.Vector3(Math.cos(a),.025,Math.sin(a)).normalize());twigs.push({p:[x,r+.02,z],s:[r,l,r],q,ground:true,c:dp([0x8b7155,0x6f5943,0xb2a084])});}
 doubleGroup([twigs],.04,1.5);
 const twigMesh=batch('Kuru ince dallar',cylinder,bark,twigs);twigMesh.receiveShadow=true;twigMesh.castShadow=true;
 for(let i=0;i<76;i++){const z=rr(-28,28),x=pathCenter(z)+(dr()<.5?-1:1)*rr(1.5,4.6);if(!litterSite(x,z))continue;const k=rr(.022,.038);acorns.push({p:[x,k+.012,z],s:[k,k*1.35,k],ground:true,c:dp([0x98612e,0xb38143,0x8c6438])});acornCaps.push({p:[x,k*1.45+.012,z],s:[k*1.06,k*.48,k*1.06],ground:true,c:0x72593e});}
 doubleGroup([acorns,acornCaps],.04,1.5);
 const nutGeo=new THREE.SphereGeometry(1,10,8);for(const m of [batch('Meşe palamutları',nutGeo,standard(),acorns),batch('Palamut şapkaları',nutGeo,standard(),acornCaps)])if(m)m.receiveShadow=true;
 // Mushrooms clustered in shaded places alongside the path. Cap, underside and stem are separate.
 for(let i=0;i<78;i++){const z=rr(-27,27),x=pathCenter(z)+(dr()<.5?-1:1)*rr(1.85,4.8);const palette=dp([[0xa76b3d,0xd0a36e],[0xc9ad7d,0xe1caa1],[0x885747,0xb87b53],[0x9e4c32,0xc58049]]);for(let j=0;j<Math.floor(rr(2,6));j++){const xx=x+rr(-.22,.22),zz=z+rr(-.22,.22);if(!litterSite(xx,zz,.07))continue;const h=rr(.055,.19),r=h*rr(.32,.62),y=h*.76;fungiStems.push({p:[xx,y*.5+.008,zz],s:[r*.20,y,r*.20],ground:true,c:0xd5c5aa});fungiCaps.push({p:[xx,y+.008,zz],s:[r,h*rr(.20,.36),r],ground:true,c:dp(palette)});fungiGills.push({p:[xx,y+.006,zz],s:[r*.92,h*.035,r*.92],ground:true,c:0xc7bba2});}}
 doubleGroup([fungiStems,fungiCaps,fungiGills],.07,1.65);
 const capGeo=new THREE.LatheGeometry([[0,.02],[.55,.01],[.96,.04],[1,.18],[.91,.43],[.68,.75],[.32,.96],[0,1]].map(v=>new THREE.Vector2(...v)),18);const stemGeo=new THREE.LatheGeometry([[0,-.5],[.75,-.5],[1,-.36],[.68,.2],[.8,.5],[0,.5]].map(v=>new THREE.Vector2(...v)),9);for(const m of [batch('Mantar sapları',stemGeo,standard(),fungiStems),batch('Mantar şapkaları',capGeo,standard({roughness:.78}),fungiCaps),batch('Mantar alt yüzeyi',nutGeo,standard(),fungiGills)])if(m){m.castShadow=true;m.receiveShadow=true;}
 // Detailed wildflowers: shared curved petal geometry, distinct silhouettes and palettes.
 const fStems=[],fLeaves=[],petals=[[],[],[]],centers=[],plantLeaves=[[],[],[]],plantStems=[],buds=[];
 const colors=[[0xf2e9d1,0xfff4e0,0xe6dcc7],[0xffc541,0xf4df73,0xe7a12b],[0x9d78d4,0xbca0eb,0x717dc2],[0xd45d76,0xf2a8b0,0xc76594],[0x6a9ad8,0x9bbde8,0x7a8ccd],[0xffa44f,0xffc26c,0xe9842c]];
 function bladeGeo(type){const p=[],idx=[];const n=7;for(let i=0;i<=n;i++){let t=i/n;let w=Math.pow(Math.sin(Math.PI*t),type===1?.55:.85)*(type===1?.34:type===2?.13:.24);let y=t*(type===2?.57:.36)+Math.sin(t*2.5)*.24;let z=t*(type===2?.48:.85);for(let j=-1;j<=1;j++)p.push(w*j,y+Math.abs(j)*w*.21,z);if(i)for(let j=0;j<2;j++){let a=(i-1)*3+j,b=a+3;idx.push(a,b,a+1,a+1,b,b+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;}
 function petalGeo(type){const p=[],idx=[];for(let i=0;i<=6;i++){let t=i/6,w=(type===0?.28:type===1?.42:.33)*Math.pow(Math.sin(Math.PI*t),.65),h=type===1?.44*t*t:.12*Math.sin(t*2.6)+.05*t;for(let j=-1;j<=1;j++)p.push(j*w,h+Math.abs(j)*w*.22,t);if(i)for(let j=0;j<2;j++){let a=(i-1)*3+j,b=a+3;idx.push(a,b,a+1,a+1,b,b+1);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g;}
 function blossom(x,z,h,r,palette,type){const c=ep(palette),phi=ex(0,6.283),count=type===0?9:type===1?5:6;fStems.push({p:[x,h*.5,z],s:[.009+h*.010,h,.009+h*.010],ground:true,c:ep([0x5f7838,0x708843,0x82934d])});for(let j=0;j<2;j++){let k=h*ex(.44,.76);fLeaves.push({p:[x,h*(.23+j*.21),z],s:[k,k,k],r:[0,phi+j*2.7,0],ground:true,c:ep([0x678d44,0x829c56,0x517c3b])});}for(let j=0;j<count;j++){petals[type].push({p:[x,h,z],s:[r*1.18,r*1.18,r*1.18],r:[ex(-.14,.14),phi+j*6.283/count,0],ground:true,c});}centers.push({p:[x,h+r*.08,z],s:[r*.38,r*.20,r*.38],ground:true,c:type===1?0xeecb59:0xcc9333});}
 // 484 original sites + 484 added, keeping natural groups and avoiding trees and rocks.
 for(let i=0;i<flowers.length;i++){const o=flowers[i];let [x,z]=[o.p[0],o.p[2]];if(!litterSite(x,z,.07)||Math.abs(x-pathCenter(z))<1.42)[x,z]=offsetSite(x,z,.07,1.48);let accent=Math.abs(x-pathCenter(z))<3.2;let palette=colors[Math.floor(i/4)%colors.length],type=Math.floor(i/4)%3;blossom(x,z,accent?ex(.16,.42):ex(.12,.35),accent?ex(.050,.108):ex(.038,.082),palette,type);let [xx,zz]=offsetSite(x,z,.06,1.52);blossom(xx,zz,accent?ex(.13,.38):ex(.10,.32),accent?ex(.040,.092):ex(.032,.076),palette,type);if(accent&&i%2===0){let [xxx,zzz]=offsetSite(x,z,.08,1.54);blossom(xxx,zzz,ex(.14,.34),ex(.042,.088),palette,(type+1)%3);}}
 const botanicalMat=standard({side:THREE.DoubleSide,roughness:.84,emissive:0x172010,emissiveIntensity:.12});
 for(const m of [batch('Çiçek sapları',new THREE.CylinderGeometry(.65,1,1,5),standard(),fStems),batch('Çiçek yaprakları',bladeGeo(0),botanicalMat,fLeaves),batch('Çiçek merkezleri',new THREE.SphereGeometry(1,8,5),standard(),centers)])if(m)m.receiveShadow=true;
 for(let i=0;i<3;i++){const m=batch(['Papatya biçimli taç yapraklar','Çanak biçimli taç yapraklar','Yıldız biçimli taç yapraklar'][i],petalGeo(i),standard({side:THREE.DoubleSide,roughness:.78,emissive:0x221b13,emissiveIntensity:.10}),petals[i]);if(m)m.receiveShadow=true;}
 // Low broadleaf rosettes, narrow blades and purple-tinted woodland foliage, in 600 natural clusters.
 for(let i=0;i<900;i++){let z=ex(-28,28),x=pathCenter(z)+(er()<.5?-1:1)*ex(1.75,5.3);if(!litterSite(x,z,.12))[x,z]=offsetSite(x,z,.12,1.75);let type=i%3,phi=ex(0,6.283),size=type===2?ex(.22,.60):ex(.16,.54),n=type===2?8:6;let pal=type===0?[0x698843,0x8da352,0x58763b]:type===1?[0x466f44,0x5c9060,0x7fa45a]:[0x738a45,0x968e5c,0x6e875a,0x8b6572];for(let j=0;j<n;j++){let k=size*ex(.78,1.16);plantLeaves[type].push({p:[x,.018,z],s:[k,k,k],r:[0,phi+j*6.283/n,0],ground:true,c:ep(pal)});}if(i%5===0){let h=size*1.16;plantStems.push({p:[x,h*.5,z],s:[.009,h,.009],ground:true,c:0x70834a});buds.push({p:[x,h,z],s:[.022,.046,.022],ground:true,c:ep([0xb4a66d,0xa28cbd,0xc1b87d])});}}for(let i=0;i<260;i++){let [x,z]=sidePosOuter(),type=i%3,phi=ex(0,6.283),size=type===1?ex(.42,.88):ex(.28,.72),n=type===1?7:6;let pal=type===0?[0x648842,0x8ca65b,0x55733a]:type===1?[0x567d45,0x74a05f,0x8ebb72]:[0x7d8d4e,0x889f62,0xa77f8e];for(let j=0;j<n;j++){let k=size*ex(.86,1.20);plantLeaves[type].push({p:[x,.022,z],s:[k,k,k],r:[0,phi+j*6.283/n,0],ground:true,c:ep(pal)});}if(i%3===0){let h=size*1.05;plantStems.push({p:[x,h*.5,z],s:[.011,h,.011],ground:true,c:0x6d8247});buds.push({p:[x,h,z],s:[.025,.052,.025],ground:true,c:ep([0xb4a66d,0xa28cbd,0xc1b87d,0xe0c980])});}}
 for(let i=0;i<3;i++){const m=batch(['Orman rozet bitkileri','Geniş yapraklı bitkiler','İnce yapraklı bitkiler'][i],bladeGeo(i),botanicalMat,plantLeaves[i]);if(m)m.receiveShadow=true;}
 for(const m of [batch('Bitki sürgün sapları',new THREE.CylinderGeometry(.7,1,1,5),standard(),plantStems),batch('Bitki tomurcukları',new THREE.SphereGeometry(1,7,5),standard(),buds)])if(m)m.receiveShadow=true;
 // Living woodland: independent seed, never changes existing placement or collision.
 let liveSeed=815201;const live=()=>((liveSeed=Math.imul(liveSeed,1664525)+1013904223|0)>>>0)/4294967296;
 const lr=(a,b)=>a+(b-a)*live();
 // Root-anchored, small vertex sway on low foliage only. No skeleton or geometry mutation.
 const windTime={value:0};const windNames=new Set(['Ot kümeleri','Eğrelti otları','Orman rozet bitkileri','Geniş yapraklı bitkiler','İnce yapraklı bitkiler']);
 let swaying=0;scene.traverse(o=>{if(!o.isInstancedMesh||!windNames.has(o.name))return;
 const mat=o.material.clone();mat.onBeforeCompile=shader=>{shader.uniforms.woodlandWindTime=windTime;
 shader.vertexShader='uniform float woodlandWindTime;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 base = instanceMatrix[3].xyz;
 float bend = clamp(length(position.xz)*0.45+max(position.y,0.0),0.0,1.2);
 bend *= bend;
 float breeze = sin(woodlandWindTime*1.35+base.x*0.78+base.z*0.49);
 transformed.x += bend*(0.037*breeze+0.014*sin(woodlandWindTime*2.4+base.z));
 transformed.z += bend*0.023*sin(woodlandWindTime*1.15+base.x*0.5+base.z*0.8);
 #endif`);};mat.customProgramCacheKey=()=> 'woodland-wind-012k';o.material=mat;swaying+=o.count;
 });counts['Rüzgârla hareket eden bitki parçaları']=swaying;
 // Falling leaves use the same curved leaf geometry as the forest-floor litter.
 const leafSource=scene.getObjectByName('Kıvrımlı kuru yapraklar');const falling=[];
 const fallMesh=new THREE.InstancedMesh(leafSource.geometry,leafSource.material,64);fallMesh.name='Havada süzülen yapraklar';fallMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);fallMesh.frustumCulled=false;
 for(let i=0;i<64;i++){const z=lr(-28,28),x=pathCenter(z)+lr(-4.8,4.8);const o={x,z,h:lr(2.7,5.6),speed:lr(.26,.57),phase:live(),a:lr(0,6.283),size:lr(.045,.095)};falling.push(o);fallMesh.setColorAt(i,color.set([0xc19652,0xb77638,0xd9b35f,0xa35731,0x92934e][i%5]));}scene.add(fallMesh);counts[fallMesh.name]=falling.length;
 // Small butterflies, each pair of wings pivots about its body, with curved tapered silhouettes.
 function butterflyWing(upper){const outline=upper?[[0,0],[.035,.015],[.085,.065],[.111,.125],[.095,.158],[.055,.142],[.018,.075]]:[[0,0],[.035,-.012],[.078,-.045],[.086,-.095],[.055,-.123],[.019,-.091]];const p=[.039,upper?.07:-.053,.012],c=[1,1,1],idx=[];for(let i=0;i<outline.length;i++){const [x,z]=outline[i];p.push(x,z,0);let v=i===0?.66:.37;c.push(v,v,v);idx.push(0,i+1,(i+1)%outline.length+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;}
 const wingUpper=butterflyWing(true),wingLower=butterflyWing(false),bodyGeo=new THREE.SphereGeometry(1,8,5),bodyMat=standard({color:0x3d3124});
 const butterflyColors=[0xf6a63a,0xf3d75d,0x79aee7,0xe8a8c5,0xffe7bf,0xb9a1ed];const wingMats=butterflyColors.map(c=>standard({color:c,side:THREE.DoubleSide,vertexColors:true,roughness:.86,emissive:c,emissiveIntensity:.16}));const butterflies=[];
 for(let i=0;i<18;i++){const group=new THREE.Group();group.name='Kelebek '+(i+1);const body=new THREE.Mesh(bodyGeo,bodyMat);body.scale.set(.011,.069,.012);group.add(body);const wings=[];for(const side of [-1,1]){const pivot=new THREE.Group();pivot.scale.x=side;const mat=wingMats[i%wingMats.length];pivot.add(new THREE.Mesh(wingUpper,mat),new THREE.Mesh(wingLower,mat));group.add(pivot);wings.push(pivot);}scene.add(group);const z=-25+(i+.5)*50/18+lr(-1.2,1.2),side=i%2?1:-1;butterflies.push({group,wings,z,side,offset:lr(3.25,4.6),phase:lr(0,6.283),speed:lr(.43,.78),height:lr(.68,1.48),size:lr(.65,1.05),flap:lr(7,10)});}
 counts['Kelebekler']=butterflies.length;
 function updateLife(t){windTime.value=t;
 for(let i=0;i<Math.min(falling.length,fallMesh.count);i++){const o=falling[i],u=(o.phase+t*o.speed/o.h)%1,fade=Math.min(1,u*12,(1-u)*12);const x=o.x+.40*Math.sin(u*5+o.a),z=o.z+.32*Math.cos(u*7+o.a),y=terrain(x,z)+.04+o.h*(1-u);dummy.position.set(x,y,z);dummy.rotation.set(.8*Math.sin(u*11+o.a),o.a+u*6.283,.7*Math.cos(u*8+o.a));dummy.scale.setScalar(Math.max(.001,o.size*fade));dummy.updateMatrix();fallMesh.setMatrixAt(i,dummy.matrix);}fallMesh.instanceMatrix.needsUpdate=true;
 for(const o of butterflies){const p=t*o.speed+o.phase,z=o.z+1.05*Math.sin(p),x=pathCenter(z)+o.side*(o.offset+.36*Math.sin(p*.81+o.phase));const y=terrain(x,z)+o.height+.21*Math.sin(p*1.65)+.075*Math.sin(t*3.1+o.phase);o.group.position.set(x,y,z);o.group.scale.setScalar(o.size);const dx=o.side*.36*.81*o.speed*Math.cos(p*.81+o.phase),dz=1.05*o.speed*Math.cos(p);o.group.rotation.set(-Math.PI/2,0,Math.atan2(dx,dz));const flap=.22+1.0*Math.sin(t*o.flap*6.283+o.phase);o.wings[0].rotation.y=-flap;o.wings[1].rotation.y=flap;}}
 updateLife(0);
 // Decorative items deliberately do not enter the collision or mandatory-gate lists.
 const gates=[];const halfWidth=2.30;const restrict=(x,z)=>Math.max(pathCenter(z)-halfWidth,Math.min(pathCenter(z)+halfWidth,x));
 return {counts,trunks,solidRocks,gates,pathCenter,halfWidth,terrain,registerGate(z,depth,height){if(!Number.isFinite(z+depth+height)||depth<=0||height<=0)throw Error('Geçersiz engel');const g={z,depth,height};gates.push(g);return g;},resolve(x,z,nx,nz,y){
  const shapes=trunks.concat(solidRocks.filter(r=>y<r.h+.08));const pad=.29;
  const n=Math.max(1,Math.ceil(Math.hypot(nx-x,nz-z)/.075));const dx=(nx-x)/n,dz=(nz-z)/n;
  for(let i=0;i<n;i++){const oldZ=z;z=Math.max(-26,Math.min(26,z+dz));
   // The virtual crossing barrier spans the entire traversable corridor. Low movement cannot go around it.
   for(const g of gates){const lo=g.z-g.depth/2-pad,hi=g.z+g.depth/2+pad;if(y>=g.height+.08)continue;if(oldZ<=lo&&z>lo)z=lo;else if(oldZ>=hi&&z<hi)z=hi;else if(oldZ>lo&&oldZ<hi)z=oldZ<g.z?Math.min(z,oldZ):Math.max(z,oldZ);}
   x=restrict(x+dx,z);for(let pass=0;pass<3;pass++)for(const o of shapes){let a=x-o.x,b=z-o.z,d=Math.hypot(a,b),min=o.r+pad;if(d<min){if(d<1e-6){a=1;b=0;d=1;}x=o.x+a/d*min; // prevent collision projection from slipping around a full-width gate
    if(!gates.some(g=>y<g.height+.08&&((oldZ<=g.z-g.depth/2-pad&&o.z+b/d*min>g.z-g.depth/2-pad)||(oldZ>=g.z+g.depth/2+pad&&o.z+b/d*min<g.z+g.depth/2+pad))))z=o.z+b/d*min;
   }x=restrict(x,z);}
  }return [restrict(x,z),Math.max(-26,Math.min(26,z))];
 },cameraDistance(target,desired){const dx=desired.x-target.x,dz=desired.z-target.z,dy=desired.y-target.y;let t=1;for(const o of trunks){const rr=o.r+.30,a=dx*dx+dz*dz,b=2*((target.x-o.x)*dx+(target.z-o.z)*dz),c=(target.x-o.x)**2+(target.z-o.z)**2-rr*rr,disc=b*b-4*a*c;if(disc<0||a<.001)continue;let q=(-b-Math.sqrt(disc))/(2*a);if(q>0&&q<t&&target.y+dy*q<o.h)t=Math.max(.18,q-.07);}return t;},update(t){updateAtmosphere(t);updateLife(t)}};
}

window.buildCinematicForest=buildCinematicForest;
