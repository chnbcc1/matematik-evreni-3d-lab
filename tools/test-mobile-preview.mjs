import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 for(const models of ['balanced','performance']){
 const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8090/asset-lab.html?models='+models+'&forest=light');
 await page.waitForFunction(()=>!document.getElementById('start').disabled,{timeout:90000});
 await page.locator('#start').click();
 await page.waitForFunction(()=>window.__labPerf?.fps>0,{timeout:90000});
 const stats=await page.evaluate(()=>window.__labPerf);
 console.log(models,JSON.stringify(stats));
 assert.equal(stats.variant,models);assert(stats.triangles>20000);assert.deepEqual(errors,[]);
 await page.screenshot({path:'mobile-assets/'+models+'-smoke.png'});
 await page.close();
 }
}finally{await browser.close();}
