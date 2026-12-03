import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {validateSnapshot,selectProfile,searchItems,TOOLS} from './core.mjs';
import {createSnapshotHandler} from './server.mjs';
import {createD1Store,MIGRATION} from './d1-store.mjs';
const sample=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url)));
const clone=()=>structuredClone(sample);
const origin='https://example.invalid';
test('fixture, URL fidelity, empty category, search and Dots',()=>{
  assert.ok(validateSnapshot(sample));
  assert.equal(selectProfile(sample,'unknown').id,sample.activeProfileId);
  assert.equal(searchItems(selectProfile(sample),'CHAT')[0].url,sample.profiles[0].categories[0].items[1].url);
  assert.equal(sample.profiles[0].categories[1].items.length,0);
  assert.equal(TOOLS.find(t=>t[0]==='Dots')[2],'https://chatgpt.com/dots');
  assert.equal(TOOLS.findIndex(t=>t[0]==='Dots'),TOOLS.findIndex(t=>t[0]==='Scheduled')+1);
});
test('actual desktop exporter contract',()=>{
  const hooks={};vm.runInNewContext(readFileSync(new URL('../../../swiftclick-organizer.user.js',import.meta.url),'utf8'),{__SC_ORGANIZER_TEST_HOOKS__:hooks,URL,console},{timeout:1500});
  const p={id:'profile-demo',name:'Demo',members:['project:g-p-demo','chat:abc'],categories:[{id:'uncategorized',label:'Inbox',icon:'▤'}]};
  const x=hooks.buildMobileSiteSnapshot({activeId:p.id,defaultId:p.id,profiles:[p]},[{key:'project:g-p-demo',type:'project',title:'Demo',href:'https://chatgpt.com/g/g-p-demo/project'}],[{key:'chat:abc',type:'chat',title:'Chat',href:'https://chatgpt.com/g/g-p-demo/c/abc'}],[{kind:'link',title:'HTTP legacy',icon:'🔖',href:'http://example.com/?a=1#b'}],sample.generatedAt);
  assert.ok(validateSnapshot(JSON.parse(JSON.stringify(x))));
});
test('malformed envelopes, duplicates, wrong IDs and unsafe URL rejection',()=>{
  for(const mutate of [
    x=>x.schemaVersion=2,x=>x.toolPrefs={},x=>x.generatedAt='2026-02-30T00:00:00.000Z',
    x=>x.activeProfileId='unknown',x=>x.profiles.push(x.profiles[0]),
    x=>x.profiles[0].categories.push(x.profiles[0].categories[0]),
    x=>x.profiles[0].categories[1].items.push(x.profiles[0].categories[0].items[0]),
    x=>x.profiles[0].categories[0].items[0].url='https://evil.example/g/g-p-fictional-demo/project',
    x=>x.profiles[0].categories[0].items[0].key='project:g-p-other',
    x=>x.quickLinks[1].url='javascript:alert(1)',x=>x.quickLinks[1].url='https://a:b@example.com/',
    x=>x.quickLinks[0].url='https://example.com/'
  ]){const x=clone();mutate(x);assert.equal(validateSnapshot(x),false);}
});
test('HTTP boundary denies unauthenticated, cross-origin, malformed and stale writes',async()=>{
  let data=null;let allowed=false;let fail=false;
  const store={read:async()=>data,replaceIfNewer:async x=>{if(fail)throw Error('storage');if(data&&(x.generatedAt<data.generatedAt||(x.generatedAt===data.generatedAt&&JSON.stringify(x)!==JSON.stringify(data))))return false;data=structuredClone(x);return true;}};
  const handler=createSnapshotHandler({origin,store,authorize:async()=>allowed});
  const req=(method,x,from=origin)=>new Request(origin+'/api/organizer/snapshot',{method,headers:{Origin:from,'Content-Type':'application/json'},...(method==='POST'?{body:JSON.stringify(x)}:{})});
  assert.equal((await handler(req('GET'))).status,403);
  assert.equal((await handler(req('POST',sample))).status,403);
  assert.equal(data,null);allowed=true;
  assert.deepEqual(await (await handler(req('GET'))).json(),{ok:true,snapshot:null});
  assert.equal((await handler(req('POST',sample,'https://wrong.invalid'))).status,403);
  assert.equal((await handler(req('POST',{...sample,schemaVersion:2}))).status,400);
  assert.equal((await handler(req('POST',sample))).status,200);
  assert.deepEqual((await (await handler(req('GET'))).json()).snapshot,sample);
  assert.equal((await handler(req('POST',sample))).status,200);
  assert.equal((await handler(req('POST',{...sample,generatedAt:'2025-01-01T00:00:00.000Z'}))).status,409);
  const conflict=clone();conflict.profiles[0].title='Conflict';
  assert.equal((await handler(req('POST',conflict))).status,409);
  const newer={...sample,generatedAt:'2026-01-02T00:00:00.000Z'};
  fail=true;assert.equal((await handler(req('POST',newer))).status,500);assert.deepEqual(data,sample);
  fail=false;assert.equal((await handler(req('POST',newer))).status,200);assert.deepEqual(data,newer);
});
test('D1 SQL uses atomic conditional update and confirmed results',async()=>{
  assert.match(MIGRATION,/PRIMARY KEY CHECK\(slot=1\)/);
  let args,sql;
  const db={prepare:s=>{sql=s;return {bind:(...a)=>{args=a;return {run:async()=>({success:true,meta:{changes:1}})}},first:async()=>({payload:JSON.stringify(sample)})}}};
  const store=createD1Store(db);assert.deepEqual(await store.read(),sample);
  assert.equal(await store.replaceIfNewer(sample),true);
  assert.match(sql,/ON CONFLICT\(slot\) DO UPDATE.*WHERE excluded.generated_at > organizer_snapshot.generated_at/);
  assert.deepEqual(args,[sample.generatedAt,JSON.stringify(sample)]);
});
test('presentation uses native anchors and no HTML sinks or personal Site URL',()=>{
  for(const name of ['app.mjs','sync.mjs','index.html','sync.html','theme.css']){
    const s=readFileSync(new URL('./'+name,import.meta.url),'utf8');
    assert.doesNotMatch(s,/innerHTML|outerHTML|insertAdjacentHTML|document\.write|ouroborus\.chatgpt\.site/);
  }
  assert.match(readFileSync(new URL('./app.mjs',import.meta.url),'utf8'),/setAttribute\('href',url\)/);
});
