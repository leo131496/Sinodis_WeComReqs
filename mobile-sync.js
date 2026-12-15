/* Connect the phone prototype to the local demo service. */
let serverState=null,mobilePending=false,connectionWarning=false;
const originalRender=render,originalMarket=marketFor,originalManual=manualFor,originalRows=fieldRows,originalGroup=group;
const qPerson=new URLSearchParams(location.search).get('person');if(persons.includes(qPerson))selected=qPerson;
let syncing;
function refreshState(){
  if(mobilePending)return;
  if(syncing)return syncing;
  syncing=(async()=>{
    try{
      const headers={'X-Demo-View':'mobile'};
      if(serverState)headers['X-Demo-Revision']=String(serverState.revision);
      const r=await fetch('/api/state',{cache:'no-store',headers});
      if(!r.ok)throw Error('连接失败');
      const data=await r.json();
      if(!serverState||data.revision>serverState.revision)adopt(data);
      connectionWarning=false;
    }catch{
      if(!connectionWarning){toast('暂时无法加载客户资料，请稍后重试。');connectionWarning=true;}
    }finally{syncing=null;}
  })();
  return syncing;
}
function adopt(data){serverState=data;phase=data.config.phase;events=data.events.slice().sort((a,b)=>a.time.localeCompare(b.time)||a.id.localeCompare(b.id));bindings=data.bindings;accounts.splice(0,accounts.length,...data.accounts.map(a=>a.id));for(const a of data.accounts)info[a.id]={...info[a.id],...a};if(route==='detail'&&!associatedEntries().some(entry=>entry.key===detailAccount))route='home';render();}
async function mobileAction(body){if(mobilePending)return null;mobilePending=true;try{const r=await fetch('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,actor:'企微销售'})});const data=await r.json();if(!r.ok)throw Error(data.error);adopt(data);return data}catch(e){toast(e.message);return null}finally{mobilePending=false}}
marketFor=p=>originalMarket(p).filter(a=>!serverState?.blocked.some(b=>b.person===p&&b.account===a));
manualFor=p=>originalManual(p).filter(a=>!serverState?.blocked.some(b=>b.person===p&&b.account===a));
audienceFor=list=>persons.map(p=>({person:p,hits:list.filter(a=>(phase==='short'?latest(a)===p:hasLogin(p,a))&&!serverState?.blocked.some(b=>b.person===p&&b.account===a))})).filter(r=>r.hits.length&&serverState?.people.find(p=>p.id===r.person)?.reachable!==false);
function hiddenField(label){if(!serverState)return false;const f=serverState.fieldDefinitions.find(f=>f.label===label);return f&&!serverState.config.fields.includes(f.key)}
fieldRows=rows=>originalRows(rows.filter(([label])=>!hiddenField(label)));
group=(title,rows)=>title==='SF Leads'&&serverState&&!serverState.config.cards.sf?'':rows.some(([label])=>!hiddenField(label))?originalGroup(title,rows):'';
eventTime=i=>events[i]?.time?new Date(events[i].time).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'';
render=function(){originalRender();if(!serverState)return;const cfg=serverState.config;if(!cfg.cards.market)document.getElementById('market-card')?.remove();const p=serverState.people.find(p=>p.id===selected);if(!p.reachable){document.getElementById('screen').innerHTML='<div class="detail-hero"><h1>'+esc(p.name)+'</h1></div><div class="empty">该好友当前不可触达，无法获取客户资料。</div>';document.getElementById('bottom').innerHTML='<span class="note">请核实企微好友关系后重试。</span>'}};
saveBinding=async function(){const reason=document.getElementById('binding-reason').value.trim();if(!bindingSelection||!reason){document.getElementById('binding-msg').textContent=!bindingSelection?'请先选择账号。':'请填写关联原因。';return}const button=document.getElementById('binding-save');button.disabled=true;const ok=await mobileAction({action:'bind',person:selected,account:bindingSelection,reason});if(ok){closeSheet();route='home';render();toast('关联已保存。');}else{document.getElementById('binding-msg').textContent=document.getElementById('toast').textContent;button.disabled=false}};
simulateLogin=async function(){const p=document.getElementById('login-person').value,a=document.getElementById('login-account').value;const ok=await mobileAction({action:'login',person:p,account:a,eventId:crypto.randomUUID()});if(ok&&document.getElementById('login-result'))document.getElementById('login-result').textContent=`已记录 ${p} 登录 ${a}。A 最后登录人：${latest('A')}，B 最后登录人：${latest('B')}。`};
setPhase=async function(v){if(!serverState)return;const ok=await mobileAction({action:'config',revision:serverState.revision,config:{...serverState.config,phase:v}});if(ok){collapsedCards.clear();route='home';render();if(document.getElementById('phase-short')){document.getElementById('phase-short').setAttribute('aria-pressed',v==='short');document.getElementById('phase-long').setAttribute('aria-pressed',v==='long');document.getElementById('phase-help').textContent=v==='long'?'历史登录账号持续可见，人工关联单独标识。':'市场线索只显示当前匹配账号，登录账号只显示CustomerID。';renderAudience()}}};
resetDemo=async function(){const ok=await mobileAction({action:'reset'});if(ok){collapsedCards.clear();selected='X';route='home';chosenAccounts=['A'];render();openDemo();toast('已恢复初始演示数据。')}};
// Wait until mobile-directory has installed the real profile view, even with warm cached data.
function startPhone(){
  refreshState();
  setInterval(()=>{if(!document.hidden&&!window.frameElement?.parentElement?.hidden)refreshState();},1500);
  window.addEventListener('focus',refreshState);
}
document.addEventListener('DOMContentLoaded',startPhone,{once:true});
