import {createRequire} from 'node:module';
const {chromium}=createRequire(new URL('../../.perf-tools/package.json',import.meta.url))('playwright');
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
for(const route of ['/','/cafe-menu','/about','/contact','/blog','/faq']){
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const page=await context.newPage();const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.addInitScript(()=>{window.shifts=[];window.listeners={};const add=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(type,...args){window.listeners[type]=(window.listeners[type]??0)+1;return add.call(this,type,...args)};new PerformanceObserver(l=>window.shifts.push(...l.getEntries().map(e=>({value:e.value,input:e.hadRecentInput})))).observe({type:'layout-shift',buffered:true})});
 const c=await context.newCDPSession(page);await c.send('Network.enable');await c.send('Network.setCacheDisabled',{cacheDisabled:true});await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93000});await c.send('Emulation.setCPUThrottlingRate',{rate:4});
 await page.goto('http://127.0.0.1:3000'+route,{waitUntil:'networkidle'});
 const blanks=[];let samples=0;
 for(let y=0;y<await page.evaluate(()=>document.body.scrollHeight);y+=300){
  await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(600);samples++;
  const blank=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>{const r=i.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return false;for(let p=i;p;p=p.parentElement){const s=getComputedStyle(p);if(+s.opacity===0||s.visibility==='hidden'||s.display==='none')return false;}return (!i.complete||!i.naturalWidth||i.src.startsWith('data:'))&&getComputedStyle(i).backgroundImage==='none';}).map(i=>i.currentSrc));
  if(blank.length)blanks.push({y,blank});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 // Network-idle may have fired before the last observer callback starts a request.
 // Keep the strict in-viewport blank samples above; separately wait for final decodes.
 await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0),{},{timeout:120000});
 await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
 const state=await page.evaluate(()=>({cls:window.shifts.filter(e=>!e.input).reduce((s,e)=>s+e.value,0),shifts:window.shifts,listeners:window.listeners,broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.currentSrc)}));
 assert.deepEqual(blanks,[],route+' blank images');assert.deepEqual(errors,[],route+' console');assert.deepEqual(state.broken,[],route+' broken images');assert.equal(state.cls,0,route+' layout shifts');
 results.push({route,samples,blanks,errors,...state});console.log(route,JSON.stringify({samples,cls:state.cls,blanks:blanks.length}));await context.close();
}
await browser.close();await fs.writeFile('docs/performance/current-cold-scroll.json',JSON.stringify(results,null,2));
