/* Company lookup and customer 360 share the service's live lead associations. */
const previousMobileRender=render,previousAccountDetail=renderDetail;
let companyQuery='',companyId=null,viewedRelationId=null;
const companySampleNames={'co-xinuo':'西诺迪斯','co-zhiqu':'致趣百川'};
const directoryRecord=id=>serverState?.directory.records.find(r=>r.id===id);
const directoryCompany=user=>serverState.reporting.companies.find(c=>c.id===user.companyId);
const directoryFields=rows=>rows.map(([label,value])=>`<div class="field"><span>${esc(label)}</span><strong>${esc(value??'—')}</strong></div>`).join('');
const leadAction=(user,label='查看关系')=>`<button class="link" data-lead-action="view" data-user="${esc(user.id)}">${label}</button>`;
const bindingLabels={automatic:'自动关联',manual:'人工关联',pending:'待关联'};
const silhouette='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="23" r="13" fill="#d9d9d9"/><path d="M9 58v-7c0-12 10-17 23-17s23 5 23 17v7" fill="#d9d9d9"/></svg>';
function portraitMarkup(){
  const name=personLabel(selected),phone=selected==='X'?'15011223344':'—';
  return `<section class="portrait-card"><header class="portrait-identity"><div class="portrait-avatar">${silhouette}</div><div><h1>${esc(name)} <span>@微信</span></h1><p>${esc(name)}</p></div></header><div class="portrait-summary"><div class="portrait-section-heading"><h2>概要信息</h2><button class="link" onclick="openPortraitInfo()">查看更多</button></div><dl class="portrait-facts"><div><dt>手机号</dt><dd>${phone}</dd></div><div><dt>邮箱</dt><dd>—</dd></div><div><dt>最近添加活码名称</dt><dd>—</dd></div></dl><div class="portrait-labels"><div><span>致趣标签</span><div class="portrait-chips"><span>系统管理员</span><span>签约客户</span><span>B2B课程</span></div></div><div><span>企微标签</span><div class="portrait-chips"><span>重点客户</span></div></div><div><span>致趣分组</span><div class="portrait-chips"><span>峰会短信</span><span>AI清洗</span><span>出海问卷</span></div></div></div><div class="portrait-members"><span>添加成员</span><span class="member-avatar">销</span><span class="member-avatar member-secondary">客</span></div></div></section>`;
}
function openPortraitInfo(){
  const person=serverState?.people.find(p=>p.id===selected);
  openSheet('概要信息',`<div class="directory-details">${directoryFields([['用户名称',personLabel(selected)],['手机号码',selected==='X'?'15011223344':'—'],['邮箱','—'],['UnionID',person?.unionid||'—'],['企微用户ID',person?.externalId||'—']])}</div><button class="primary wide" onclick="closeSheet()">关闭</button>`);
}
function associatedEntries(){
  if(!serverState)return [];
  const person=serverState.people.find(p=>p.id===selected),entries=new Map();
  if(!person)return [];
  const entryFor=(id,company,code)=>{if(!entries.has(id))entries.set(id,{customerId:id,company:company||'',code:code||'',users:[],automatic:false,manual:false,logCount:0});return entries.get(id);};
  for(const user of serverState.directory.users.filter(u=>u.unionid===person.unionid)){
    const record=directoryRecord(user.id);if(!record||record.bindingStatus==='pending')continue;
    const company=directoryCompany(user),entry=entryFor(user.customerId||user.id,company?.name,company?.code);
    entry.users.push(user);entry[record.bindingStatus]=true;
  }
  // Each source contributes to the same account; none is excluded because it appears elsewhere.
  for(const id of marketFor(selected)){
    const a=serverState.accounts.find(a=>a.id===id);if(!a)continue;
    const entry=entryFor(id,a.company,a.code);entry.automatic=true;entry.logCount=events.filter(e=>e.person===selected&&e.account===id).length;
  }
  for(const binding of serverState.bindings.filter(b=>b.person===selected&&!serverState.blocked.some(r=>r.person===selected&&r.account===b.account))){
    const a=serverState.accounts.find(a=>a.id===binding.account);if(!a)continue;
    entryFor(a.id,a.company,a.code).manual=true;
  }
  return [...entries.values()];
}
function linkedEntryMarkup(entry){
  const a=entry.customerId;
  return `<article class="linked-entry" data-linked-account="${esc(a)}"><div class="directory-heading"><strong>EC账号 ${esc(a)}</strong><div class="association-tags">${entry.automatic?'<span class="tag">自动关联</span>':''}${entry.manual?'<span class="tag manual">人工关联</span>':''}</div></div><div class="linked-codes">${directoryFields([['CustomerID',a],['Customer Code',entry.code||'—']])}</div><div class="directory-actions"><button class="link" data-account-detail="${esc(a)}">查看资料</button>${entry.users.map(user=>leadAction(user,'查看绑定关系')).join('')}</div></article>`;
}
function linkedEntriesMarkup(){
  const entries=associatedEntries();
  return `<div class="linked-entries">${entries.map(linkedEntryMarkup).join('')||'<p class="empty">暂无关联账号</p>'}</div>`;
}
function linkedLeadsMarkup(){
  return `<section class="associated-card" id="linked-section"><header class="associated-heading"><h2>关联账号 <span>${associatedEntries().length}</span></h2><button class="link" id="associate-open" onclick="openCompanyBindings()">查询关联</button></header><div id="linked-list" aria-live="polite">${linkedEntriesMarkup()}</div></section>`;
}
renderHome=function(){return portraitMarkup()+linkedLeadsMarkup();};
renderDetail=function(){
  if(info[detailAccount])return previousAccountDetail();
  const entry=associatedEntries().find(e=>e.customerId===detailAccount);
  if(!entry)return '<p class="empty">该账号当前未关联</p>';
  return group('账号概要',[['公司',esc(entry.company||'—')],['CustomerID',esc(entry.customerId)],['Customer Code',esc(entry.code||'—')]]);
};
function pickAccount(a){
  bindingSelection=a;
  openSheet('关联账号',`<div class="directory-details">${directoryFields([['用户名称',personLabel(selected)],['EC账号',a],['公司名称',info[a].company],['CustomerID',a],['Customer Code',info[a].code]])}</div><label for="binding-reason">关联原因</label><textarea id="binding-reason" placeholder="例如：已与客户核实账号归属"></textarea><p id="binding-msg" class="inline-msg" role="alert"></p><button class="primary wide" id="binding-save" onclick="saveBinding()">确认关联</button><button class="secondary wide" onclick="closeSheet()">取消</button>`);
}
function queriedAccounts(){
  const q=companyQuery.trim().normalize('NFKC').toUpperCase();
  return q?accounts.filter(a=>[a,info[a].code].some(v=>String(v).normalize('NFKC').toUpperCase()===q)):[];
}
function queryAccountMarkup(a){
  const d=info[a],bound=hasManual(selected,a),blocked=serverState.blocked.some(r=>r.person===selected&&r.account===a);
  return `<article class="account-search-result"><strong>EC账号 ${esc(a)}</strong>${directoryFields([['公司名称',d.company],['CustomerID',a],['Customer Code',d.code]])}<button class="${bound||blocked?'secondary':'primary'} wide" id="match-${esc(a)}" ${bound||blocked?'disabled':''} onclick="pickAccount('${esc(a)}')">${blocked?'账号关系已停用':bound?'人工关联':'关联此账号'}</button></article>`;
}

function bindingModuleMarkup(){
  return `<form id="company-form" class="company-search binding-search" onsubmit="event.preventDefault();searchDirectory()"><label for="company-input">公司名称、Customer Code 或 CustomerID</label><div class="search-row"><input id="company-input" type="search" autocomplete="off" placeholder="输入公司名称或账号编码" value="${esc(companyQuery)}" oninput="updateCompanyQuery(this.value)"><button id="company-submit" class="primary" ${companyQuery.trim()?'':'disabled'}>查询</button></div></form><div id="company-results" aria-live="polite"></div>`;
}
function companyPageMarkup(){return bindingModuleMarkup()}
function openCompanyBindings(){companyId=null;go('company')}
function updateCompanyQuery(value){
  companyQuery=value;companyId=null;
  document.getElementById('company-submit').disabled=!value.trim();
  if(value.trim())document.getElementById('company-results').innerHTML='';else renderCompanyResults();
}
function directoryMatches(){
  const keyword=companyQuery.trim().normalize('NFKC').toLowerCase();
  return (serverState?.reporting.companies||[]).filter(c=>[c.name,companySampleNames[c.id]||'',c.code||'',...(c.customerIds||[])].some(name=>String(name).normalize('NFKC').toLowerCase().includes(keyword)))
    .sort((a,b)=>Number(Boolean(companySampleNames[b.id]))-Number(Boolean(companySampleNames[a.id])));
}
function renderCompanyResults(){
  const el=document.getElementById('company-results');if(!el)return;
  if(!serverState){el.innerHTML='<p class="empty">资料尚未加载，请稍后重试。</p>';return;}
  const accountMatches=queriedAccounts();
  if(accountMatches.length){el.innerHTML=accountMatches.map(queryAccountMarkup).join('');return;}
  const company=serverState.reporting.companies.find(c=>c.id===companyId);
  if(!company){
    const matches=directoryMatches(),visible=matches;
    el.innerHTML=`<div class="binding-list-title"><h2>查询结果</h2><span>${matches.length} 家公司</span></div>`+
      (visible.map(c=>`<button class="company-choice" data-company="${esc(c.id)}"><span><strong>${esc(companySampleNames[c.id]||c.name)}</strong>${companySampleNames[c.id]?`<small>${esc(c.name)}</small>`:''}<small>${serverState.directory.users.filter(u=>u.companyId===c.id).length} 位人员</small></span><span>查看人员 ›</span></button>`).join('')||`<p class="empty">${companyQuery.trim()?'未找到匹配的公司或账号，请核对名称或编码。':'暂无公司信息。'}</p>`)+
      '';
    return;
  }
  const users=serverState.directory.users.filter(user=>user.companyId===company.id);
  el.innerHTML=users.map(user=>{
    const record=directoryRecord(user.id),pending=record.bindingStatus==='pending';
    return `<article class="company-person" data-company-user="${esc(user.id)}"><div class="directory-heading"><strong>${esc(user.name)}</strong>${pending?`<button class="tag pending" data-bind-login="${esc(user.id)}" aria-label="待关联 · ${esc(user.name)}">待关联</button>`:`<span class="tag ${record.bindingStatus==='manual'?'manual':''}">${bindingLabels[record.bindingStatus]}</span>`}</div>${directoryFields([['手机号码',user.phone],['Customer ID',user.customerId||'—'],['Customer Code',company.code||'—']])}${pending?'':`<div class="directory-actions">${leadAction(user)}</div>`}</article>`;
  }).join('')||'<p class="empty">该公司暂无用户信息。</p>';
}
function searchDirectory(){
  companyId=null;const matches=directoryMatches();
  if(companyQuery.trim()&&matches.length===1)companyId=matches[0].id;
  renderCompanyResults();
}
render=function(){
  previousMobileRender();
  if(!serverState||!serverState.people.find(p=>p.id===selected)?.reachable)return;
  if(viewedRelationId&&directoryRecord(viewedRelationId)?.bindingStatus==='pending'){if(!document.getElementById('overlay').hidden&&document.getElementById('sheet-heading').textContent==='绑定关系详情')closeSheet();viewedRelationId=null;}
  if(route==='leads')document.getElementById('screen').innerHTML=linkedLeadsMarkup();
  if(route==='company'){
    document.getElementById('nav-title').textContent='查询关联';
    document.getElementById('screen').innerHTML=companyPageMarkup();
    renderCompanyResults();
  }
};
async function bindDirectoryUser(id){
  const record=directoryRecord(id);if(!record||record.bindingStatus!=='pending'||mobilePending)return;
  const buttons=[...document.querySelectorAll('[data-bind-login]')];buttons.forEach(button=>button.disabled=true);
  const sales=serverState.currentSales;
  const result=await mobileAction({action:'bind-login',id,bindingVersion:record.bindingVersion,binding:{bindingStatus:'manual',salesUserId:sales.userId,salesUserName:sales.userName}});
  if(result)toast('人工关联已保存，后台登录历史记录已同步。');
  else buttons.forEach(button=>button.disabled=false);
}
function askLeadAction(id){
  const user=serverState.directory.users.find(u=>u.id===id),record=directoryRecord(id);
  if(!user||!record||record.bindingStatus==='pending'){renderCompanyResults();toast('绑定状态已更新，请查看最新信息。');return;}
  viewedRelationId=id;
  openSheet('绑定关系详情',`<div class="directory-details">${directoryFields([['用户名称',user.name],['手机号码',user.phone],['Customer ID',user.customerId||'—'],['Customer Code',directoryCompany(user)?.code||'—'],['绑定状态',bindingLabels[record.bindingStatus]],['企微销售用户ID',record.salesUserId],['企微销售用户名称',record.salesUserName]])}</div><button class="primary wide" id="confirm-lead-action" onclick="closeSheet()">关闭</button>`);
}
document.addEventListener('click',event=>{
  const detail=event.target.closest('[data-account-detail]');if(detail)openDetail(detail.dataset.accountDetail,route==='home'?'home':'leads');
  const pending=event.target.closest('[data-bind-login]');if(pending)bindDirectoryUser(pending.dataset.bindLogin);
  const button=event.target.closest('[data-lead-action]');if(button)askLeadAction(button.dataset.user);
  const company=event.target.closest('[data-company]');if(company){companyId=company.dataset.company;renderCompanyResults();}
});
