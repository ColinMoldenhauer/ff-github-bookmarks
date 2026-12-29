const fs=require("fs"),assert=require("assert");
let n=0,nodes={},store={token:"t"},fail=false;
const ev={addListener(){}};
global.browser={
 bookmarks:{get:async id=>{if(!nodes[id])throw 1;return[nodes[id]]},
  create:async o=>{const id="b"+(++n);return nodes[id]={id,...o}},
  getChildren:async p=>Object.values(nodes).filter(x=>x.parentId===p),
  removeTree:async id=>{for(const c of Object.values(nodes).filter(x=>x.parentId===id))delete nodes[c.id];delete nodes[id]}},
 storage:{onChanged:ev,local:{get:async()=>({...store}),set:async o=>Object.assign(store,o),remove:async k=>delete store[k]}},
 alarms:{get:async()=>null,create:async()=>{},onAlarm:ev},runtime:{onStartup:ev,onInstalled:ev,onMessage:ev},
 browserAction:{setBadgeText(){},onClicked:ev}};
let repos=[{name:"b",html_url:"u1"},{name:"a",html_url:"u2",private:true},{name:"f",html_url:"u3",fork:true}];
global.fetch=async()=>({ok:!fail,status:401,json:async()=>repos});
eval(fs.readFileSync(__dirname+"/../src/background.js","utf8")+`;(async()=>{
 assert.equal((await sync()).message,"Synced 3 repos.");assert.equal(Object.keys(nodes).length,7);
 assert.equal((await sync()).message,"Up to date (3 repos).");
 repos.push({name:"c",html_url:"u4"});assert.equal((await sync()).message,"Synced 4 repos.");assert.equal(Object.keys(nodes).length,8);
 fail=false;store.exclude="C\\n  f* ";assert.equal((await sync()).message,"Synced 2 repos.");
 assert(!Object.values(nodes).some(x=>x.url==="u3"||x.url==="u4"));
 assert(!makeExcluder("a.b")("axb"));store.exclude="";await sync();
 fail=true;assert.match((await sync()).message,/rejected the token/);assert.equal(Object.keys(nodes).length,8);
 console.log("all tests passed")})()`);
