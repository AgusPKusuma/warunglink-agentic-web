import {validateManifest,validateNetwork,selectNetwork,resolvePeer,runNetwork,proposeReserve,confirmReserve,parseJsonSafe} from './runtime.mjs';
const $=s=>document.querySelector(s);
let net=null;
async function fetchJson(url,label){
  const res=await fetch(url);
  return parseJsonSafe(await res.text(),label);
}
async function boot(){
  try{
    const manifest=await fetchJson('agent-manifest.json','agent-manifest.json');
    const errs=validateManifest(manifest);
    const entry=selectNetwork(manifest,'warunglink');
    net=await fetchJson(entry.hocon,entry.hocon);
    errs.push(...validateNetwork(net));
    $('#status').textContent=errs.length?('Invalid: '+errs.join('; '))
      :`✓ Published network "${entry.name}" valid · front agent ${entry.front_man} · ${net.tools.length} agents · offline router, no key`;
  }catch(e){
    $('#status').textContent='Error: '+e.message;
  }
}
async function ask(q){
  const r=runNetwork(net,q,{privateContext:{loyalty_id:'demo-private'},allowedPrivateFields:[]});
  $('#out').innerHTML=r.answers.map(a=>`<p><strong>${a.agent}:</strong> ${a.text}</p>`).join('');
  $('#trace').innerHTML=r.trace.map(t=>`<li>${t.agent} — ${t.event}</li>`).join('')
    +`<li>invocations ${r.invocations}/${r.budget} · router: offline (BYOK key, if set, never leaves this origin except to your router)</li>`;
  if(r.answers.some(a=>a.needsConsent)){
    const peerUrl=new URL('peer/transit',location.href).href;
    const peer=resolvePeer(peerUrl);
    const btn=document.createElement('button');
    btn.textContent=`Approve contacting peer origin ${peer.origin} to load network "${peer.name}"?`;
    btn.onclick=async()=>{
      let pm,pe,pnet;
      try{
        pm=await fetchJson(peer.manifestUrl,'peer agent-manifest.json');
        pe=selectNetwork(pm,peer.name);
        pnet=await fetchJson(new URL(pe.hocon,peer.base),pe.hocon);
      }catch(e){
        $('#out').innerHTML+=`<p>Peer error: ${e.message}</p>`;
        btn.remove();
        return;
      }
      const perrs=validateNetwork(pnet);
      $('#out').innerHTML+=perrs.length?`<p>Peer invalid: ${perrs.join('; ')}</p>`
        :`<p><strong>transit_front (peer, run locally):</strong> ${pnet.tools[0].instructions}</p>
          <p>Private context sent to peer: none (deny-by-default). Your BYOK key was not sent.</p>`;
      btn.remove();
    };
    $('#out').append(btn);
  }
}
$('#ask').onsubmit=e=>{e.preventDefault();ask($('#q').value);};
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{$('#q').value=b.dataset.q;ask(b.dataset.q);});
$('#reserve').onclick=()=>{
  const p=proposeReserve(net,'Eggs (10)',1);
  $('#action').innerHTML=`<p>Proposal: <code>${p.action}</code> ${JSON.stringify(p.args)} on ${p.origin}.
  Confirm?</p><button id="yes">Confirm reserve</button> <button id="no">Cancel</button>`;
  $('#yes').onclick=()=>{$('#action').textContent=JSON.stringify(confirmReserve(p,{confirmed:true}));};
  $('#no').onclick=()=>{$('#action').textContent=confirmReserve(p,{confirmed:false}).status;};
};
boot();
