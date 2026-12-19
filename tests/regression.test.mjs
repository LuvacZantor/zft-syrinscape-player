import test from "node:test";
import assert from "node:assert/strict";
import { moduleId, readFlag, readDropFlags } from "../scripts/constants.mjs";
globalThis.foundry = {utils: {Collection: class extends Map {}, isEmpty: x => !Object.keys(x ?? {}).length}, data: {fields: Object.fromEntries(["ArrayField","ObjectField","StringField","TypedObjectField","NumberField"].map(k=>[k,class {}]))}};
globalThis.Hooks = { once(){} };
globalThis.ui = { notifications: {warn(){},error(){},success(){},info(){},update(){} }};
const requests=[];
globalThis.game = {ready:true,user:{isActiveGM:true}, playlists:[], settings:{get:()=>({}),set:async()=>{}}};
globalThis.syrinscapeControl = {playerActive:true,sound:{request:async path=>requests.push(path)}};
const api = await import("../scripts/api.mjs");
syrinscapeControl.utils = api;
const {default:Storage} = await import("../scripts/storage.mjs");
const {default:SoundManager} = await import("../scripts/sound-manager.mjs");
const {migrateLegacySettings,readLegacySetting} = await import("../scripts/settings.mjs");
test("reads old fork flags, original flags, current flags; explicit current empty overrides",()=>{
 const doc={flags:{"syrinscape-control":{soundId:"1"},"zantors-forked-syrinscape-control":{soundId:"2"}}};
 assert.equal(readFlag(doc,"soundId"),"2");
 doc.flags[moduleId]={soundId:""};assert.equal(readFlag(doc,"soundId"),"");
 assert.equal(readFlag({flags:{"syrinscape-control":{soundType:"mood"}}},"soundType"),"mood");
});
test("drag handles both predecessors and new ID",()=>{
 for(const id of [moduleId,"syrinscape-control","zantors-forked-syrinscape-control"]) assert.equal(readDropFlags({data:{flags:{[id]:{soundId:"4",soundType:"element"}}}}).soundId,"4");
});
test("single active GM sends requests; no duplicate player, inactive GM, or uninitialized request",async()=>{
 requests.length=0;
 game.user.isActiveGM=true;assert.equal(await api.playElement("e:123"),true);
 game.user.isActiveGM=false;assert.equal(await api.playElement("e:123"),false);
 assert.equal(await api.stopAll(),false);
 game.user.isActiveGM=true;assert.equal(await api.playMood("m:321"),true);
 syrinscapeControl.playerActive=false;assert.equal(await api.stopMood(321),false);
 syrinscapeControl.playerActive=true;assert.equal(await api.stopAll(),true);
 assert.deepEqual(requests,["elements/123/play/","moods/321/play/","stop-all/"]);
});
test("invalid IDs rejected and network failures not reported as success",async()=>{
 assert.equal(await api.playElement("../stop-all"),false);
 const original=syrinscapeControl.sound.request;
 syrinscapeControl.sound.request=async()=>{throw Error("HTTP 500")};
 assert.equal(await api.stopElement(123),false);
 syrinscapeControl.sound.request=original;
});
test("full/partial state separates colliding mood and element IDs and clears stale state",()=>{
 const s=new Storage();
 s.handleState("send_full",{mood_pk:1,elements:{"1":{},"2":{}}});
 assert.equal(s.isPlaying("m:1"),true);assert.equal(s.isPlaying("e:1"),true);
 s.handleState("send_partial",{elements:{"3":{}}});assert.equal(s.isPlaying("m:1"),true);assert.equal(s.isPlaying("e:3"),true);
 s.handleState("send_full",{mood_pk:2,elements:{"4":{}}});assert.equal(s.isPlaying("m:1"),false);assert.equal(s.isPlaying("e:1"),false);assert.equal(s.isPlaying("m:2"),true);
 s.handleState("stop_all");assert.equal(s.isPlaying("m:2"),false);assert.equal(s.isPlaying("e:4"),false);
});
test("sample ending does not clear repeating element playback",()=>{
 const s=new Storage();s._addPlaying("element",{elementId:1});s._addPlaying("sample",{elementId:1});s._removePlaying("sample",{elementId:1});assert.equal(s.isPlaying("e:1"),true);
 s._removePlaying("element",{elementId:1});assert.equal(s.isPlaying("e:1"),false);
});
test("request JSON and HTTP failure; bulk refresh returns parsed array",async()=>{
 globalThis.syrinscape={config:{token:"fake-test",sync:async()=>{}}};
 game.settings.get=()=>"https://example.invalid";
 const calls=[];globalThis.fetch=async(url)=>{calls.push(url);return new Response(JSON.stringify([{id:1}]),{status:200})};
 const mgr=new SoundManager();assert.deepEqual(await mgr.fetchJson("elements/"),[{id:1}]);assert.deepEqual(await mgr.bulkData(),[{id:1}]);
 globalThis.fetch=async()=>new Response("",{status:403});await assert.rejects(()=>mgr.request("moods/1/play/"),/HTTP 403/);
});
test("setting migration preserves zero, never overwrites existing values, never copies stale session",async()=>{
 const world=new Map([["zantors-forked-syrinscape-control.authToken",JSON.stringify("test")],["syrinscape-control.sessionId",JSON.stringify("stale")],["syrinscape-control.address",JSON.stringify("old")],[moduleId+".address",JSON.stringify("current")]]);
 const client=new Map([["zantors-forked-syrinscape-control.localVolume","0"]]);
 game.settings.storage=new Map([["world",{getItem:k=>world.get(k)??null}],["client",{getItem:k=>client.get(k)??null}]]);
 game.settings.set=async(id,key,val)=>(key==="localVolume"?client:world).set(id+"."+key,JSON.stringify(val));
 assert.equal(readLegacySetting("client","localVolume"),0);
 await migrateLegacySettings();assert.equal(client.get(moduleId+".localVolume"),"0");
 assert.equal(world.get(moduleId+".authToken"),JSON.stringify("test"));
 assert.equal(world.get(moduleId+".address"),JSON.stringify("current"));assert.equal(world.has(moduleId+".sessionId"),false);
});
