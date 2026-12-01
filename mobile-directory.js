/* Company lookup and customer 360 share the service's live lead associations. */
const previousHome=renderHome,previousMobileRender=render;
let companyQuery='',companyId=null,companyPage=1,companyListPage=1;
let accountSearchQuery='',accountSearchSubmitted=false,linkedPage=1,linkedQuery='',linkedPerson=null;
const companySampleNames={'co-xinuo':'西诺迪斯','co-zhiqu':'致趣百川'};
const directoryRecord=id=>serverState?.directory.records.find(r=>r.id===id);
const directoryCompany=user=>serverState.reporting.companies.find(c=>c.id===user.companyId);
const directoryFields=rows=>rows.map(([label,value])=>`<div class="field"><span>${esc(label)}</span><strong>${esc(value??'—')}</strong></div>`).join('');
const leadAction=(user,label='查看关系')=>`<button class="link" data-lead-action="view" data-user="${esc(user.id)}">${label}</button>`;
const boundCompanyUsers=id=>serverState.directory.users.filter(user=>user.companyId===id&&directoryRecord(user.id)?.leadId);

function profileDirectory(){
  if(!serverState?.directory)return '<p class="note">正在加载绑定关系…</p>';
  const count=serverState.reporting.companies.filter(c=>boundCompanyUsers(c.id).length).length;
  return `<section class="card" id="relations-card"><div class="market-heading">${cardHeading('relations','↔','绑定关系',count)}<button class="link" id="binding-all" onclick="openCompanyBindings()">查看全部 ›</button></div><div class="card-body" id="body-relations" ${collapsedCards.has('relations')?'hidden':''}>${bindingModuleMarkup()}</div></section>`;
}
renderHome=function(){
  return previousHome().replace('<div class="content">','<div class="content">'+profileDirectory());
};

function profileAccountIds(){
  const ids=new Set(marketFor(selected));
  const person=serverState?.people.find(p=>p.id===selected);
  for(const user of serverState?.directory.users.filter(u=>u.unionid===person?.unionid)||[]){
    const record=directoryRecord(user.id);if(record?.leadId&&record.customerId)ids.add(record.customerId);
  }
  return ids;
}
function associatedEntries(){
  if(!serverState)return [];
  const person=serverState.people.find(p=>p.id===selected),entries=new Map();
  for(const user of serverState.directory.users.filter(u=>u.unionid===person.unionid)){
    const record=directoryRecord(user.id);if(!record?.leadId)continue;
    const company=directoryCompany(user),key=record.customerId||record.leadId;
    if(!entries.has(key))entries.set(key,{customerId:record.customerId,company:company?.name||'待核对公司',code:company?.code||'',users:[],manual:false});
    entries.get(key).users.push(user);
  }
  for(const binding of serverState.bindings.filter(b=>b.person===selected&&!serverState.blocked.some(r=>r.person===selected&&r.account===b.account))){
    const a=serverState.accounts.find(a=>a.id===binding.account);if(!a)continue;
    const entry=entries.get(a.id)||{customerId:a.id,company:a.company,code:a.code,users:[],manual:false};
    entry.manual=true;entries.set(a.id,entry);
  }
  const displayed=profileAccountIds();
  return [...entries.values()].filter(entry=>!displayed.has(entry.customerId));
}
function linkedEntryMarkup(entry){
  const a=entry.customerId,canViewAccount=info[a]&&(hasLogin(selected,a)||hasManual(selected,a));
  return `<article class="linked-entry" data-linked-account="${esc(a)}"><div class="directory-heading"><strong>${esc(entry.company)}</strong><span class="tag ${entry.manual?'manual':''}">人工关联</span></div><div class="linked-codes">${directoryFields([['CustomerID',a],['Customer Code',entry.code||'待补充']])}</div><div class="directory-actions">${canViewAccount?`<button class="link" onclick="openDetail('${esc(a)}','leads')">查看资料</button>`:''}${entry.users.map(user=>leadAction(user,'查看绑定关系')).join('')}</div></article>`;
}
function linkedEntriesMarkup(){
  const all=associatedEntries(),q=linkedQuery.trim().normalize('NFKC').toLowerCase();
  const entries=all.filter(entry=>[entry.company,entry.customerId,entry.code].some(value=>String(value).normalize('NFKC').toLowerCase().includes(q)));
  const pages=Math.max(1,Math.ceil(entries.length/5));linkedPage=Math.min(linkedPage,pages);
  const start=(linkedPage-1)*5,end=Math.min(start+5,entries.length);
  return `<p class="linked-count" role="status">${q?`找到 ${entries.length} 条 · 共 ${all.length} 条`:`共 ${all.length} 条`}${entries.length?` · 显示 ${start+1}–${end} 条`:''}</p><div class="linked-entries">${entries.slice(start,end).map(linkedEntryMarkup).join('')||`<p class="empty">${q?'没有匹配的关联账号，请更换关键词。':'暂无其他关联账号，可在上方输入编码查询并关联。'}</p>`}</div>${entries.length>5?`<div class="company-pagination"><button class="secondary" ${linkedPage===1?'disabled':''} onclick="changeLinkedPage(-1)">上一页</button><span>第 ${linkedPage} / ${pages} 页</span><button class="secondary" ${linkedPage===pages?'disabled':''} onclick="changeLinkedPage(1)">下一页</button></div>`:''}`;
}
function renderLinkedEntries(){document.getElementById('linked-list').innerHTML=linkedEntriesMarkup()}
function filterLinkedEntries(value){linkedQuery=value;linkedPage=1;renderLinkedEntries()}
function changeLinkedPage(delta){linkedPage+=delta;renderLinkedEntries();document.getElementById('linked-section').scrollIntoView({block:'start',behavior:'instant'})}
function accountSearchResults(){
  if(!accountSearchSubmitted)return '';
  const q=accountSearchQuery.trim().normalize('NFKC').toUpperCase();
  const matches=accounts.filter(a=>[a,info[a].code].some(v=>String(v).normalize('NFKC').toUpperCase()===q));
  if(!matches.length)return '<p class="empty" role="status">未找到匹配的账号，请核对完整的 Customer Code 或 CustomerID。</p>';
  return `<p class="company-count">查询结果 · ${matches.length} 个账号</p>${matches.map(a=>{const d=info[a],bound=hasManual(selected,a),blocked=serverState.blocked.some(r=>r.person===selected&&r.account===a);return `<article class="account-search-result"><strong>${esc(d.company)}</strong>${directoryFields([['CustomerID',a],['Customer Code',d.code],['SF线索状态',d.status]])}<button class="${bound||blocked?'secondary':'primary'} wide" id="match-${esc(a)}" ${bound||blocked?'disabled':''} onclick="pickAccount('${esc(a)}')">${blocked?'账号关系已停用':bound?'人工关联':'关联此账号'}</button>${profileAccountIds().has(a)?'<p class="account-profile-note">该账号已在360档案展示，不重复列入下方列表。</p>':''}</article>`;}).join('')}`;
}
function searchAccounts(){accountSearchQuery=document.getElementById('account-search').value.trim();accountSearchSubmitted=Boolean(accountSearchQuery);document.getElementById('search-results').innerHTML=accountSearchResults()}
function useAccountSample(value){document.getElementById('account-search').value=value;searchAccounts()}
function pickAccount(a){
  bindingSelection=a;
  openSheet('关联账号',`<p>为 ${esc(selected)} 好友关联以下账号资料。</p><div class="directory-details">${directoryFields([['公司名称',info[a].company],['CustomerID',a],['Customer Code',info[a].code]])}</div><label for="binding-reason">关联原因</label><textarea id="binding-reason" placeholder="例如：已与客户核实账号归属"></textarea><p class="demo-hint">人工关联只补充当前好友的账号资料，不生成登录记录，也不修改公司人员的绑定关系。</p><p id="binding-msg" class="inline-msg" role="alert"></p><button class="primary wide" id="binding-save" onclick="saveBinding()">确认关联</button><button class="secondary wide" onclick="closeSheet()">取消</button>`);
}
function linkedLeadsMarkup(){
  if(linkedPerson!==selected){linkedPerson=selected;linkedQuery='';linkedPage=1;}
  return `<header class="detail-hero"><h1>关联账号</h1><p>为 ${esc(selected)} 好友查询账号资料，查看和补充关联。</p></header><form class="company-search" id="account-form" onsubmit="event.preventDefault();searchAccounts()"><label for="account-search">Customer Code 或 CustomerID</label><div class="search-row"><input id="account-search" type="search" autocomplete="off" value="${esc(accountSearchQuery)}" placeholder="输入完整的客户编码或账号" oninput="accountSearchQuery=this.value;accountSearchSubmitted=false;document.getElementById('search-results').innerHTML=''"><button class="primary">查询</button></div><div class="account-samples"><span>试试样例</span>${['CODE_A','CODE_B','A','B'].map(value=>`<button type="button" data-account-sample="${value}" onclick="useAccountSample('${value}')">${value}</button>`).join('')}</div></form><div id="search-results" aria-live="polite">${accountSearchResults()}</div><section id="linked-section"><div class="linked-list-heading"><h2>其他已关联账号</h2><p>360档案中的绑定关系和市场线索账号不在此重复显示。</p><label for="linked-search">筛选已关联账号</label><input id="linked-search" type="search" placeholder="公司名称、Customer Code 或 CustomerID" value="${esc(linkedQuery)}" oninput="filterLinkedEntries(this.value)"></div><div id="linked-list" aria-live="polite">${linkedEntriesMarkup()}</div></section>`;
}

function bindingModuleMarkup(){
  return `<form id="company-form" class="company-search binding-search" onsubmit="event.preventDefault();searchDirectory()"><label for="company-input">公司名称</label><div class="search-row"><input id="company-input" type="search" autocomplete="off" placeholder="例如：西诺迪斯、致趣百川" value="${esc(companyQuery)}" oninput="updateCompanyQuery(this.value)"><button id="company-submit" class="primary" ${companyQuery.trim()?'':'disabled'}>查询</button></div></form><div id="company-results" aria-live="polite"></div>`;
}
function companyPageMarkup(){
  return `${profileTabs('company')}<header class="detail-hero"><h1>绑定关系</h1></header>${bindingModuleMarkup()}`;
}
function openCompanyBindings(){companyId=null;companyListPage=1;go('company')}
function updateCompanyQuery(value){
  companyQuery=value;companyId=null;companyListPage=1;companyPage=1;
  document.getElementById('company-submit').disabled=!value.trim();
  if(value.trim())document.getElementById('company-results').innerHTML='';else renderCompanyResults();
}
function directoryMatches(){
  const keyword=companyQuery.trim().normalize('NFKC').toLowerCase();
  return (serverState?.reporting.companies||[]).filter(c=>boundCompanyUsers(c.id).length&&[c.name,companySampleNames[c.id]||''].some(name=>name.normalize('NFKC').toLowerCase().includes(keyword)))
    .sort((a,b)=>Number(Boolean(companySampleNames[b.id]))-Number(Boolean(companySampleNames[a.id])));
}
function renderCompanyResults(){
  const el=document.getElementById('company-results');if(!el)return;
  if(!serverState){el.innerHTML='<p class="empty">资料尚未加载，请稍后重试。</p>';return;}
  const company=route==='company'&&serverState.reporting.companies.find(c=>c.id===companyId);
  if(route==='company')document.getElementById('nav-title').textContent=company?'绑定关系清单':'绑定关系';
  if(!company){
    const matches=directoryMatches(),size=route==='home'?2:5,pages=Math.max(1,Math.ceil(matches.length/size));
    companyListPage=route==='home'?1:Math.min(companyListPage,pages);
    const start=(companyListPage-1)*size;
    el.innerHTML=`<div class="binding-list-title"><h2>绑定关系列表</h2><span>${matches.length} 家公司</span></div>`+
      (matches.slice(start,start+size).map(c=>`<button class="company-choice" data-company="${esc(c.id)}"><span><strong>${esc(companySampleNames[c.id]||c.name)}</strong>${companySampleNames[c.id]?`<small>${esc(c.name)}</small>`:''}<small>已绑定 ${boundCompanyUsers(c.id).length} 位人员</small></span><span>查看清单 ›</span></button>`).join('')||`<p class="empty">${companyQuery.trim()?'未找到已绑定的公司，请更换公司名称。':'暂无已绑定公司。'}</p>`)+
      (route==='home'&&matches.length>2?`<p class="preview-note">显示前 2 家，共 ${matches.length} 家公司</p>`:route==='company'&&matches.length>5?`<div class="company-pagination" id="binding-company-pagination"><button class="secondary" ${companyListPage===1?'disabled':''} onclick="changeCompanyListPage(-1)">上一页</button><span>第 ${companyListPage} / ${pages} 页</span><button class="secondary" ${companyListPage===pages?'disabled':''} onclick="changeCompanyListPage(1)">下一页</button></div>`:'');
    return;
  }
  const users=boundCompanyUsers(company.id),pages=Math.max(1,Math.ceil(users.length/6));companyPage=Math.min(companyPage,pages);
  el.innerHTML=`<div class="company-result-title"><h2>绑定关系清单</h2><p>${esc(company.name)}</p><button class="link" onclick="companyId=null;renderCompanyResults()">返回公司列表</button></div><div class="company-toolbar"><span>已绑定 ${users.length} 位人员</span></div>${users.slice((companyPage-1)*6,companyPage*6).map(user=>{
    const record=directoryRecord(user.id);
    return `<article class="company-person" data-company-user="${esc(user.id)}"><div class="directory-heading"><strong>${esc(user.name)}</strong><span class="tag manual">人工关联</span></div>${directoryFields([['手机号码',user.phone],['Customer ID',record.customerId],['contactid',user.contactId],['公司名称',company.name]])}<div class="directory-actions">${leadAction(user)}</div></article>`;
  }).join('')||'<p class="empty">当前公司暂无已绑定人员。</p>'}${users.length>6?`<div class="company-pagination" id="binding-person-pagination"><button class="secondary" ${companyPage===1?'disabled':''} onclick="changeCompanyPersonPage(-1)">上一页</button><span>第 ${companyPage} / ${pages} 页</span><button class="secondary" ${companyPage===pages?'disabled':''} onclick="changeCompanyPersonPage(1)">下一页</button></div>`:''}`;
}
function changeCompanyListPage(delta){companyListPage+=delta;renderCompanyResults();document.getElementById('company-results').scrollIntoView({block:'start',behavior:'instant'})}
function changeCompanyPersonPage(delta){companyPage+=delta;renderCompanyResults();document.getElementById('company-results').scrollIntoView({block:'start',behavior:'instant'})}
function searchDirectory(){
  companyId=null;companyListPage=1;companyPage=1;
  const matches=directoryMatches();
  if(companyQuery.trim()&&matches.length===1){companyId=matches[0].id;if(route==='home'){go('company');return;}}
  renderCompanyResults();
}
render=function(){
  previousMobileRender();
  if(!serverState||!serverState.people.find(p=>p.id===selected)?.reachable)return;
  if(route==='leads'){document.getElementById('screen').innerHTML=linkedLeadsMarkup();return;}
  const entry=document.getElementById('bind-open');if(entry)entry.textContent=`关联账号（${associatedEntries().length}）`;
  if(route==='company'){
    document.getElementById('nav-title').textContent=companyId?'绑定关系清单':'绑定关系';
    document.getElementById('screen').innerHTML=companyPageMarkup();
    document.getElementById('bottom').innerHTML='<button class="secondary wide" onclick="go(\'home\')">返回档案</button>';
  }
  if(route==='home'||route==='company')renderCompanyResults();
};
function askLeadAction(id){
  const user=serverState.directory.users.find(u=>u.id===id),record=directoryRecord(id);
  if(!user||!record?.leadId){renderCompanyResults();toast('绑定关系已更新，请查看最新清单。');return;}
  openSheet('绑定关系详情',`<div class="directory-details">${directoryFields([['用户名称',user.name],['公司名称',directoryCompany(user)?.name],['绑定方式','人工关联'],['手机号码',user.phone],['OneID',user.oneId],['UnionID',user.unionid],['Customer ID',record.customerId],['线索编号',record.leadId],['最近修改',record.modifiedAt?new Date(record.modifiedAt).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'—']])}</div><button class="primary wide" id="confirm-lead-action" onclick="closeSheet()">关闭</button>`);
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-lead-action]');if(button)askLeadAction(button.dataset.user);
  const company=event.target.closest('[data-company]');
  if(company){companyId=company.dataset.company;companyPage=1;if(route==='home')go('company');else{document.getElementById('nav-title').textContent='绑定关系清单';renderCompanyResults();}}
});
