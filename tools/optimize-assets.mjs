import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { NodeIO } from '@gltf-transform/core';
import { simplify, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
const io=new NodeIO();
await MeshoptSimplifier.ready;
await fs.mkdir('mobile-assets',{recursive:true});
const manifest={method:'attribute-preserving mesh simplification; uncompressed GLB; resized source textures',visualApproval:false,realDeviceTest:false,models:{}};
const names=doc=>doc.getRoot().listAnimations().map(a=>a.getName()).sort();
const bones=doc=>doc.getRoot().listSkins().map(s=>s.listJoints().map(n=>n.getName()));
const stats=doc=>{let triangles=0,vertices=0,morphTargets=0;for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){triangles+=(p.getIndices()?.getCount()||p.getAttribute('POSITION').getCount())/3;vertices+=p.getAttribute('POSITION').getCount();morphTargets+=p.listTargets().length;}return{triangles,vertices,morphTargets,animations:names(doc),joints:bones(doc)};};
for(const kind of ['erdem','ciko']){
 const source=await fs.readFile(kind+'.data.js','utf8');
 const start=source.indexOf('="')+2,end=source.lastIndexOf('"');
 assert(start>1&&end>start,'embedded GLB missing');
 const bytes=Buffer.from(source.slice(start,end),'base64');
 const original=await io.readBinary(bytes);
 const before=stats(original);
 const beforeTextures=await Promise.all(original.getRoot().listTextures().map(async t=>{const m=await sharp(t.getImage()).metadata();return{width:m.width,height:m.height,bytes:t.getImage().length};}));
 const variants={};
 for(const variant of ['balanced','performance']){
  const doc=await io.readBinary(bytes);
  const ratio=variant==='balanced'?(kind==='erdem'?.62:.48):(kind==='erdem'?.42:.30);
  const error=variant==='balanced'?.002:.006;
  await doc.transform(weld(),simplify({simplifier:MeshoptSimplifier,ratio,error,lockBorder:false}));
  const root=doc.getRoot();
  // Preserve material slots and normal-map data. Base color stays higher resolution.
  const base=new Set(root.listMaterials().map(m=>m.getBaseColorTexture()).filter(Boolean));
  const textures=[];
  for(const t of root.listTextures()){
   const size=base.has(t)?1024:512, mime=t.getMimeType();
   const p=sharp(t.getImage()).resize({width:size,height:size,fit:'inside',withoutEnlargement:true});
   const out=await (mime==='image/jpeg'?p.jpeg({quality:90,mozjpeg:true}):p.png({compressionLevel:9})).toBuffer();
   t.setImage(out);
   const info=await sharp(out).metadata();textures.push({width:info.width,height:info.height,bytes:out.length,mime});
  }
  const file='mobile-assets/'+kind+'-'+variant+'.glb';
  await io.write(file,doc);
  const checked=await io.read(file),after=stats(checked);
  assert.deepEqual(after.animations,before.animations,'animation names changed');
  assert.deepEqual(after.joints,before.joints,'skin joint hierarchy changed');
  assert.equal(after.morphTargets,before.morphTargets,'morph target count changed');
  const oldMeshes=original.getRoot().listMeshes(),newMeshes=checked.getRoot().listMeshes();
  for(let i=0;i<oldMeshes.length;i++){
   assert.deepEqual(newMeshes[i].getExtras().targetNames,oldMeshes[i].getExtras().targetNames,'morph target names changed');
  }
  for(const mesh of checked.getRoot().listMeshes())for(const p of mesh.listPrimitives()){
   const n=p.getAttribute('POSITION').getCount();
   for(const attr of ['NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0'])assert.equal(p.getAttribute(attr).getCount(),n,attr+' count mismatch');
   const indices=p.getIndices().getArray();for(const idx of indices)assert(idx<n,'index overflow');
   for(const target of p.listTargets())for(const attr of target.listAttributes())assert.equal(attr.getCount(),n,'morph count mismatch');
  }
  assert(after.triangles<before.triangles,'simplification did not reduce triangles');
  variants[variant]={...after,bytes:(await fs.stat(file)).size,textures,ratio,error};
 }
 manifest.models[kind]={original:{...before,bytes:bytes.length,textures:beforeTextures},variants};
}
await fs.writeFile('mobile-assets/report.json',JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify(manifest,null,2));
