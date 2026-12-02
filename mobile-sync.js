/* Connect the phone prototype to the local demo service. */
let serverState=null,mobilePending=false,connectionWarning=false;
const originalRender=render,originalMarket=marketFor,originalManual=manualFor,originalRows=fieldRows,originalGroup=group;
const qPerson=new URLSearchParams(location.search).get('person');if(persons.includes(qPerson))selected=qPerson;
async function refreshState(){if(mobilePending)return;try{const r=await fetch('/api/state',{cache:'no-store'});if(!r.ok)throw Error('连接失败');const data=await r.json();if(!serverState||data.revision!==serverState.revision)adopt(data);connectionWarning=false}catch{if(!connectionWarning){toast('暂时无法加载客户资料，请稍后重试。');connectionWarning=true}}}
function adopt(data){serverState=data;phase=data.config.phase;events=data.events.slice().sort((a,b)=>a.time.localeCompare(b.time)||a.id.localeCompare(b.id));bindings=data.bindings;accounts.splice(0,accounts.length,...data.accounts.map(a=>a.id));for(const a of data.accounts)info[a.id]={...info[a.id],...a};if(route==='detail'&&!associatedEntries().some(entry=>entry.customerId===detailAccount))route='home';render();}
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
let displaySettingsRevision=null,displaySettingsConfig=null;
const originalOpenDemo=openDemo;
openDemo=function(){originalOpenDemo();const button=document.createElement('button');button.id='display-settings-open';button.className='secondary wide';button.textContent='画像展示设置';button.onclick=openDisplaySettings;document.getElementById('demo-done').before(button)};
function openDisplaySettings(){
  if(!serverState){toast('资料尚未加载，请稍后重试。');return;}
  displaySettingsRevision=serverState.revision;displaySettingsConfig=serverState.config;
  const cfg=displaySettingsConfig;
  // Retain legacy field keys in saved settings without offering removed profile fields.
  const visibleFields=serverState.fieldDefinitions.filter(f=>!['customerid','code','status','channel','sales'].includes(f.key));
  openSheet('画像展示设置',`<form onsubmit="event.preventDefault();saveDisplaySettings()"><p>保存后更新当前客户画像和账号详情。</p><div class="demo-section"><h3>账号详情字段</h3><div class="settings-fields">${visibleFields.map(f=>`<label class="settings-check"><input type="checkbox" name="mobile-field" value="${f.key}" ${cfg.fields.includes(f.key)?'checked':''} ${f.required?'disabled':''}><span>${esc(f.label)}${f.required?'（必选）':''}</span></label>`).join('')}</div></div><button class="primary wide" id="save-mobile-config">保存展示设置</button><button type="button" class="secondary wide" onclick="openDemo()">返回演示设置</button></form>`);
}
async function saveDisplaySettings(){
  const config={...displaySettingsConfig,cards:{...displaySettingsConfig.cards},fields:[...displaySettingsConfig.fields.filter(key=>['customerid','code','status','channel','sales'].includes(key)),...[...document.querySelectorAll('input[name=mobile-field]:checked')].map(input=>input.value)]};
  if(await mobileAction({action:'config',revision:displaySettingsRevision,config})){closeSheet();route='home';render();toast('画像展示设置已保存。');}
}
refreshState().then(()=>{if(new URLSearchParams(location.search).get('settings')==='1'&&serverState)openDisplaySettings()});setInterval(()=>{if(!document.hidden)refreshState()},1500);window.addEventListener('focus',refreshState);
