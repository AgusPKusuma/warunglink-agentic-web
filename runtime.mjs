// WarungLink browser runtime — MVP Profile 0.3 aligned, zero dependencies.
// Deterministic offline router is the published default (no key, no cost).
// Optional BYOK: caller key goes only to the caller-chosen router, never to peers.
export const MAX_TOOLS=500;
// Parse JSON with a handled, labelled error instead of a raw SyntaxError.
export function parseJsonSafe(text,label='JSON'){
  try{ return JSON.parse(text); }
  catch(e){ throw new Error(`invalid ${label}: ${e.message}`); }
}
export function validateNetwork(net){
  const errors=[];
  if(!net||typeof net!=='object') return ['network is not an object'];
  if(!Array.isArray(net.tools)||!net.tools.length) errors.push('tools[] missing/empty');
  if(Array.isArray(net.tools)&&net.tools.length>MAX_TOOLS)
    errors.push(`too many agents: ${net.tools.length} (max ${MAX_TOOLS})`);
  const names=new Set();
  for(const t of net.tools||[]){
    if(!t.name) errors.push('agent without name');
    else if(names.has(t.name)) errors.push(`duplicate agent: ${t.name}`);
    else names.add(t.name);
    if(!t.function?.description) errors.push(`${t.name||'?'}: function.description missing`);
  }
  const front=net.metadata?.front_man||net.tools?.[0]?.name;
  if(front&&!names.has(front)) errors.push(`front agent not found: ${front}`);
  for(const t of net.tools||[]) for(const ref of t.tools||[]){
    if(typeof ref==='string'&&!ref.includes('://')&&!ref.startsWith('peer:')&&!names.has(ref))
      errors.push(`${t.name} references unknown agent: ${ref}`);
  }
  // cycle check on internal graph — iterative DFS, so a deep manifest
  // chain cannot overflow the call stack.
  const graph=new Map((net.tools||[]).map(t=>[t.name,(t.tools||[]).filter(r=>names.has(r))]));
  const state=new Map(); // 1 = on stack, 2 = done
  let cycle=false;
  for(const start of names){
    if(cycle||state.get(start)===2) continue;
    const stack=[[start,0]];
    while(stack.length&&!cycle){
      const [n,i]=stack[stack.length-1];
      if(i===0){
        if(state.get(n)===1){ cycle=true; break; }
        if(state.get(n)===2){ stack.pop(); continue; }
        state.set(n,1);
      }
      const next=graph.get(n)||[];
      if(i<next.length){ stack[stack.length-1][1]++; stack.push([next[i],0]); }
      else { state.set(n,2); stack.pop(); }
    }
  }
  if(cycle) errors.push('composition cycle detected');
  return errors;
}
export function validateManifest(m){
  const errors=[];
  if(!Array.isArray(m?.networks)||!m.networks.length) errors.push('manifest.networks missing/empty');
  for(const n of m?.networks||[]){
    if(!n.name) errors.push('network entry without name');
    if(!n.front_man) errors.push(`${n.name||'?'}: front_man missing`);
    if(!n.hocon) errors.push(`${n.name||'?'}: hocon (network definition) missing`);
  }
  return errors;
}
export function selectNetwork(manifest,name){
  const hit=(manifest.networks||[]).find(n=>n.name===name);
  if(!hit) throw new Error(`exact network not found: ${name} (fail closed, no substitution)`);
  return hit;
}
// Spec §3.2: peer URL final component = network name; manifest at site base.
export function resolvePeer(peerUrl){
  const u=new URL(peerUrl);
  if(u.protocol!=='https:'&&u.hostname!=='localhost'&&u.hostname!=='127.0.0.1')
    throw new Error('peer must be HTTPS (loopback HTTP only for local dev)');
  const parts=u.pathname.split('/').filter(Boolean);
  const name=parts.pop();
  if(!name) throw new Error('peer URL has no network name');
  const base=`${u.origin}/${parts.join('/')}${parts.length?'/':''}`;
  return {name,base,manifestUrl:base+'agent-manifest.json',origin:u.origin};
}
const ROUTES=[
  [/stock|available|have|price|buy|reserve|item|egg|rice|milk|coffee/i,'stock_agent'],
  [/open|close|hour|when/i,'hours_agent'],
  [/wheelchair|accessib|step|ramp|language|english|indonesian|bahasa/i,'access_agent'],
  [/bus|transit|route|get there|directions|transport/i,'peer:transit'],
];
export function runNetwork(net,query,{budget=6,privateContext={},allowedPrivateFields=[]}={}){
  const errors=validateNetwork(net);
  if(errors.length) throw new Error('invalid network: '+errors.join('; '));
  const front=net.metadata?.front_man||net.tools[0].name;
  const byName=new Map(net.tools.map(t=>[t.name,t]));
  const trace=[{agent:front,event:'front agent received request'}];
  const answers=[]; let used=1;
  const catalog=net.metadata?.catalog||[];
  for(const [re,target] of ROUTES){
    if(!re.test(query)) continue;
    if(used>=budget) { trace.push({agent:front,event:'budget exhausted — stopped visibly'}); break; }
    used++;
    if(target.startsWith('peer:')){
      // Private context is deny-by-default across origins (§2.1/§5).
      const shared=Object.fromEntries(Object.entries(privateContext).filter(([k])=>allowedPrivateFields.includes(k)));
      trace.push({agent:target,event:'peer delegation requires consent; private fields shared: '+(Object.keys(shared).join(',')||'none')});
      answers.push({agent:target,text:'Peer network "transit" can answer this after you approve contacting its origin (consent gate in UI).',needsConsent:true,sharedPrivateFields:Object.keys(shared)});
      continue;
    }
    const agent=byName.get(target);
    if(!agent||!(byName.get(front).tools||[]).includes(target)) continue;
    trace.push({agent:target,event:'delegated by '+front});
    if(target==='stock_agent'){
      const hits=catalog.filter(i=>query.toLowerCase().includes(i.name.toLowerCase().split(' ')[0]));
      const list=(hits.length?hits:catalog).map(i=>`${i.name}: ${i.stock>0?i.stock+' in stock':'out of stock'}, Rp${i.price_idr.toLocaleString('id-ID')}`).join('; ');
      answers.push({agent:target,text:list||'No catalog published yet.'});
    } else if(target==='hours_agent'){
      answers.push({agent:target,text:`Open ${net.metadata.hours}. Last orders 30 minutes before close.`});
    } else if(target==='access_agent'){
      answers.push({agent:target,text:net.metadata.accessibility});
    }
  }
  if(!answers.length) answers.push({agent:front,text:'I can check stock/prices, opening hours, accessibility & languages, or ask the transit peer network how to get here. Try: "Do you have eggs, are you open, and which bus gets me there?"'});
  return {front,trace,answers,invocations:used,budget};
}
// Site action: runtime owns confirmation; model/UI only proposes (§5).
export function proposeReserve(net,itemName,qty=1){
  const item=(net.metadata?.catalog||[]).find(i=>i.name.toLowerCase()===String(itemName).toLowerCase());
  if(!item) throw new Error(`unknown item: ${itemName}`);
  if(qty<1||qty>item.stock) throw new Error(`cannot reserve ${qty} × ${item.name} (stock ${item.stock})`);
  return {action:'reserve_item',origin:'same-origin',args:{item:item.name,qty,total_idr:item.price_idr*qty},
    requiresConfirmation:true,receipt:null};
}
export function confirmReserve(proposal,{confirmed}={}){
  if(!confirmed) return {...proposal,status:'cancelled by user — nothing executed'};
  return {...proposal,status:'confirmed (demo: recorded in this browser tab only)',
    receipt:'WL-'+Math.abs([...JSON.stringify(proposal.args)].reduce((a,c)=>a*31+c.charCodeAt(0),7)%1000000)};
}
