import test from 'node:test'; import assert from 'node:assert';
import {readFileSync} from 'node:fs';
import {validateNetwork,validateManifest,selectNetwork,resolvePeer,runNetwork,proposeReserve,confirmReserve} from '../runtime.mjs';
const net=JSON.parse(readFileSync(new URL('../warunglink.network.json',import.meta.url)));
const man=JSON.parse(readFileSync(new URL('../agent-manifest.json',import.meta.url)));
const peer=JSON.parse(readFileSync(new URL('../peer/transit.network.json',import.meta.url)));
test('published manifest+networks valid',()=>{assert.deepEqual(validateManifest(man),[]);assert.deepEqual(validateNetwork(net),[]);assert.deepEqual(validateNetwork(peer),[]);});
test('exact network selection fails closed',()=>{assert.equal(selectNetwork(man,'warunglink').front_man,'shop_front');assert.throws(()=>selectNetwork(man,'nope'));});
test('peer URL resolution per spec 3.2',()=>{const p=resolvePeer('https://peer.example/agents/transit');assert.equal(p.name,'transit');assert.equal(p.manifestUrl,'https://peer.example/agents/agent-manifest.json');assert.throws(()=>resolvePeer('http://peer.example/transit'));});
test('front agent delegates stock+hours+peer, private context denied',()=>{
  const r=runNetwork(net,'Do you have eggs, are you open, and which bus gets me there?',{privateContext:{loyalty_id:'x'}});
  const agents=r.answers.map(a=>a.agent);
  assert.ok(agents.includes('stock_agent')&&agents.includes('hours_agent')&&agents.includes('peer:transit'));
  assert.deepEqual(r.answers.find(a=>a.needsConsent).sharedPrivateFields,[]);
  assert.match(r.answers[0].text,/Eggs/);});
test('invalid network + cycle rejected',()=>{
  assert.ok(validateNetwork({tools:[{name:'a',function:{description:'x'},tools:['b']},{name:'b',function:{description:'y'},tools:['a']}]}).some(e=>/cycle/.test(e)));
  assert.throws(()=>runNetwork({tools:[]},'hi'));});
test('budget stops visibly',()=>{const r=runNetwork(net,'eggs open bus wheelchair',{budget:2});assert.ok(r.trace.some(t=>/budget/.test(t.event)));});
test('reserve action needs user confirmation',()=>{
  const p=proposeReserve(net,'Eggs (10)',2);assert.equal(p.args.total_idr,48000);
  assert.match(confirmReserve(p,{confirmed:false}).status,/cancelled/);
  assert.ok(confirmReserve(p,{confirmed:true}).receipt);
  assert.throws(()=>proposeReserve(net,'Milk 1L',1));});
