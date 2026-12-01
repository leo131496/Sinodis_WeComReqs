/* Company lookup and customer 360 share the service's live lead associations. */
const previousHome=renderHome,previousMobileRender=render;
let companyQuery='',companyId=null,companyStatus='all',companyPage=1;
let accountSearchQuery='',accountSearchSubmitted=false,linkedPage=1,linkedQuery='',linkedPerson=null;
const companySampleNames={'co-xinuo':'西诺迪斯','co-zhiqu':'致趣百川'};
const directoryRecord=id=>serverState?.directory.records.find(r=>r.id===id);
const directoryCompany=user=>serverState.reporting.companies.find(c=>c.id===user.companyId);
const directoryFields=rows=>rows.map(([label,value])=>`<div class="field"><span>${esc(label)}</span><strong>${esc(value??'—')}</strong></div>`).join('');
const leadAction=(user,unlink=false,label)=>`<button class="link ${unlink?'danger':''}" data-lead-action="${unlink?'unlink':'view'}" data-user="${esc(user.id)}">${label||(unlink?'解绑':'查看关系')}</button>`;

function directoryCard(id,icon,label,rows,empty){
  return `<section class="card" id="${id}-card">${cardHeading(id,icon,label,rows.length)}<div class="card-body" id="body-${id}" ${collapsedCards.has(id)?'hidden':''}>${rows.join('')||`<div class="empty">${empty}</div>`}</div></section>`;
}
function profileDirectory(){
  if(!serverState?.directory)return '<p class="note">正在加载对应关系与关联线索…</p>';
  const person=serverState.people.find(p=>p.id===selected);
  const users=serverState.directory.users.filter(u=>u.unionid===person.unionid);
  const relations=users.map(user=>{
    const record=directoryRecord(user.id),company=directoryCompany(user);
    return `<article class="directory-record" data-relation="${esc(record.id)}"><div class="directory-heading"><strong>${esc(company?.name||'待核对公司')}</strong><span class="tag ${record.leadId?'':'manual'}">${record.leadId?'已关联':'未关联'}</span></div>${directoryFields([['Customer ID',record.customerId],['关联线索',record.leadId]])}<div class="directory-actions">${leadAction(user,false,record.leadId?'查看关系':'重新关联')}${record.leadId?leadAction(user,true):''}</div></article>`;
  });
  return directoryCard('relations','↔','对应关系',relations,'暂无对应关系，可通过公司查询查找人员。');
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
  return `<article class="linked-entry" data-linked-account="${esc(a)}"><div class="directory-heading"><strong>${esc(entry.company)}</strong><span class="tag ${entry.manual?'manual':''}">${entry.manual?'人工关联':'已关联'}</span></div><div class="linked-codes">${directoryFields([['CustomerID',a],['Customer Code',entry.code||'待补充']])}</div><div class="directory-actions">${canViewAccount?`<button class="link" onclick="openDetail('${esc(a)}','leads')">查看资料</button>`:''}${entry.users.map(user=>leadAction(user,false,'查看对应关系')).join('')}${entry.manual?`<button class="link danger" onclick="askRevoke('${esc(a)}')">解除人工关联</button>`:''}</div></article>`;
}
function linkedEntriesMarkup(){
  const all=associatedEntries(),q=linkedQuery.trim().normalize('NFKC').toLowerCase();
  const entries=all.filter(entry=>[entry.company,entry.customerId,entry.code].some(value=>String(value).normalize('NFKC').toLowerCase().includes(q)));
  const pages=Math.max(1,Math.ceil(entries.length/5));linkedPage=Math.min(linkedPage,pages);
  const start=(linkedPage-1)*5,end=Math.min(start+5,entries.length);
  return `<p class="linked-count" role="status">${q?`找到 ${entries.length} 条 · 共 ${all.length} 条`:`共 ${all.length} 条`}${entries.length?` · 显示 ${start+1}–${end} 条`:''}</p><div class="linked-entries">${entries.slice(start,end).map(linkedEntryMarkup).join('')||`<p class="empty">${q?'没有匹配的关联线索，请更换关键词。':'暂无其他关联线索，可在上方输入编码查询并关联。'}</p>`}</div>${entries.length>5?`<div class="company-pagination"><button class="secondary" ${linkedPage===1?'disabled':''} onclick="changeLinkedPage(-1)">上一页</button><span>第 ${linkedPage} / ${pages} 页</span><button class="secondary" ${linkedPage===pages?'disabled':''} onclick="changeLinkedPage(1)">下一页</button></div>`:''}`;
}
function renderLinkedEntries(){document.getElementById('linked-list').innerHTML=linkedEntriesMarkup()}
function filterLinkedEntries(value){linkedQuery=value;linkedPage=1;renderLinkedEntries()}
function changeLinkedPage(delta){linkedPage+=delta;renderLinkedEntries();document.getElementById('linked-section').scrollIntoView({block:'start',behavior:'instant'})}
function accountSearchResults(){
  if(!accountSearchSubmitted)return '';
  const q=accountSearchQuery.trim().normalize('NFKC').toUpperCase();
  const matches=accounts.filter(a=>[a,info[a].code].some(v=>String(v).normalize('NFKC').toUpperCase()===q));
  if(!matches.length)return '<p class="empty" role="status">未找到匹配的账号，请核对完整的 Customer Code 或 CustomerID。</p>';
  return `<p class="company-count">查询结果 · ${matches.length} 个账号</p>${matches.map(a=>{const d=info[a],bound=hasManual(selected,a),blocked=serverState.blocked.some(r=>r.person===selected&&r.account===a);return `<article class="account-search-result"><strong>${esc(d.company)}</strong>${directoryFields([['CustomerID',a],['Customer Code',d.code],['SF线索状态',d.status]])}<button class="${bound||blocked?'secondary':'primary'} wide" id="match-${esc(a)}" ${bound||blocked?'disabled':''} onclick="pickAccount('${esc(a)}')">${blocked?'账号关系已停用':bound?'已人工关联':'关联此账号'}</button>${profileAccountIds().has(a)?'<p class="account-profile-note">该账号已在360档案展示，不重复列入下方列表。</p>':''}${bound?`<div class="directory-actions"><button class="link danger" onclick="askRevoke('${esc(a)}')">解除人工关联</button></div>`:''}</article>`;}).join('')}`;
}
function searchAccounts(){accountSearchQuery=document.getElementById('account-search').value.trim();accountSearchSubmitted=Boolean(accountSearchQuery);document.getElementById('search-results').innerHTML=accountSearchResults()}
function useAccountSample(value){document.getElementById('account-search').value=value;searchAccounts()}
function pickAccount(a){
  bindingSelection=a;
  openSheet('关联线索',`<p>为 ${esc(selected)} 好友关联以下账号资料。</p><div class="directory-details">${directoryFields([['公司名称',info[a].company],['CustomerID',a],['Customer Code',info[a].code]])}</div><label for="binding-reason">关联原因</label><textarea id="binding-reason" placeholder="例如：已与客户核实账号归属"></textarea><p class="demo-hint">人工关联只补充当前好友的账号资料，不生成登录记录，也不修改公司查询中的对应关系。</p><p id="binding-msg" class="inline-msg" role="alert"></p><button class="primary wide" id="binding-save" onclick="saveBinding()">确认关联</button><button class="secondary wide" onclick="closeSheet()">取消</button>`);
}
function linkedLeadsMarkup(){
  if(linkedPerson!==selected){linkedPerson=selected;linkedQuery='';linkedPage=1;}
  return `<header class="detail-hero"><h1>关联线索</h1><p>为 ${esc(selected)} 好友查询账号资料，查看和补充关联。</p></header><form class="company-search" id="account-form" onsubmit="event.preventDefault();searchAccounts()"><label for="account-search">Customer Code 或 CustomerID</label><div class="search-row"><input id="account-search" type="search" autocomplete="off" value="${esc(accountSearchQuery)}" placeholder="输入完整的客户编码或账号" oninput="accountSearchQuery=this.value;accountSearchSubmitted=false;document.getElementById('search-results').innerHTML=''"><button class="primary">查询</button></div><div class="account-samples"><span>试试样例</span>${['CODE_A','CODE_B','A','B'].map(value=>`<button type="button" data-account-sample="${value}" onclick="useAccountSample('${value}')">${value}</button>`).join('')}</div></form><div id="search-results" aria-live="polite">${accountSearchResults()}</div><section id="linked-section"><div class="linked-list-heading"><h2>其他已关联线索</h2><p>360档案中的对应关系和市场线索账号不在此重复显示。</p><label for="linked-search">筛选已关联线索</label><input id="linked-search" type="search" placeholder="公司名称、Customer Code 或 CustomerID" value="${esc(linkedQuery)}" oninput="filterLinkedEntries(this.value)"></div><div id="linked-list" aria-live="polite">${linkedEntriesMarkup()}</div></section>`;
}

function companyPageMarkup(){
  return `${profileTabs('company')}<header class="detail-hero"><h1>公司查询</h1><p>查询公司人员，关联所选人员的市场线索。</p></header><form id="company-form" class="company-search" onsubmit="event.preventDefault();searchDirectory()"><label for="company-input">公司名称</label><div class="search-row"><input id="company-input" type="search" autocomplete="off" placeholder="例如：西诺迪斯、致趣百川" value="${esc(companyQuery)}" oninput="updateCompanyQuery(this.value)"><button id="company-submit" class="primary" ${companyQuery.trim()?'':'disabled'}>查询</button></div></form><div id="company-results" aria-live="polite"></div>`;
}
function updateCompanyQuery(value){
  companyQuery=value;companyId=null;
  document.getElementById('company-submit').disabled=!value.trim();
  if(value.trim())document.getElementById('company-results').innerHTML='';else renderCompanyResults();
}
function directoryMatches(){
  const keyword=companyQuery.trim().normalize('NFKC').toLowerCase();
  return (serverState?.reporting.companies||[]).filter(c=>keyword?[c.name,companySampleNames[c.id]||''].some(name=>name.normalize('NFKC').toLowerCase().includes(keyword)):Boolean(companySampleNames[c.id]));
}
function renderCompanyResults(){
  const el=document.getElementById('company-results');if(!el)return;
  if(!serverState){el.innerHTML='<p class="empty">资料尚未加载，请稍后重试。</p>';return;}
  const matches=directoryMatches();
  if(!matches.length){el.innerHTML='<div class="empty"><strong>未找到匹配公司</strong><p>请核对公司名称，或等待公司资料同步后重试。</p></div>';return;}
  const company=matches.find(c=>c.id===companyId);
  if(!company){el.innerHTML=`<p class="company-count">${companyQuery.trim()?`找到 ${matches.length} 家公司`:'示例公司 · 点击查看人员及关联状态'}</p>`+matches.map(c=>`<button class="company-choice" data-company="${esc(c.id)}"><span><strong>${esc(companySampleNames[c.id]||c.name)}</strong>${companySampleNames[c.id]?`<small>${esc(c.name)}</small>`:''}<small>${serverState.directory.users.filter(u=>u.companyId===c.id).length} 位人员</small></span><span>查看人员 ›</span></button>`).join('');return;}
  const users=serverState.directory.users.filter(u=>u.companyId===company.id);
  const filtered=users.filter(u=>companyStatus==='all'||Boolean(directoryRecord(u.id).leadId)===(companyStatus==='bound'));
  const pages=Math.max(1,Math.ceil(filtered.length/6));companyPage=Math.min(companyPage,pages);
  el.innerHTML=`<div class="company-result-title"><h2>${esc(company.name)}</h2><button class="link" onclick="companyId=null;renderCompanyResults()">返回公司列表</button></div>${users.length?`<div class="company-toolbar"><span>${filtered.length} 位人员</span><label>关联状态 <select id="company-filter" onchange="companyStatus=this.value;companyPage=1;renderCompanyResults()"><option value="all">全部</option><option value="bound">已关联</option><option value="open">未关联</option></select></label></div>${filtered.slice((companyPage-1)*6,companyPage*6).map(user=>{
    const record=directoryRecord(user.id);
    return `<article class="company-person" data-company-user="${esc(user.id)}"><div class="directory-heading"><strong>${esc(user.name)}</strong><span class="tag ${record.leadId?'':'manual'}">${record.leadId?'已关联':'未关联'}</span></div>${directoryFields([['手机号码',user.phone],['Customer ID',user.customerId],['contactid',user.contactId],['公司名称',company.name]])}<div class="directory-actions">${leadAction(user,false,record.leadId?'查看关系':'关联关系')}${record.leadId?leadAction(user,true):''}</div></article>`;
  }).join('')||'<p class="empty">当前筛选下暂无人员，请切换关联状态。</p>'}<div class="company-pagination"><button class="secondary" ${companyPage===1?'disabled':''} onclick="companyPage--;renderCompanyResults()">上一页</button><span>${companyPage} / ${pages}</span><button class="secondary" ${companyPage===pages?'disabled':''} onclick="companyPage++;renderCompanyResults()">下一页</button></div>`:'<div class="empty"><strong>该公司暂无用户</strong><p>请先在 SF 中创建用户，待资料同步后重新查询。</p><button class="secondary" onclick="showIntegrationFlow()">查看同步流程</button></div>'}`;
  if(document.getElementById('company-filter'))document.getElementById('company-filter').value=companyStatus;
}
function searchDirectory(){companyId=null;companyStatus='all';companyPage=1;const matches=directoryMatches();if(companyQuery.trim()&&matches.length===1)companyId=matches[0].id;renderCompanyResults();}
render=function(){
  previousMobileRender();
  if(!serverState||!serverState.people.find(p=>p.id===selected)?.reachable)return;
  if(route==='leads'){document.getElementById('screen').innerHTML=linkedLeadsMarkup();return;}
  if(route!=='company'){const entry=document.getElementById('bind-open');if(entry)entry.textContent=`关联线索（${associatedEntries().length}）`;return;}
  document.getElementById('nav-title').textContent='公司查询';
  document.getElementById('screen').innerHTML=companyPageMarkup();
  document.getElementById('bottom').innerHTML='<button class="secondary" onclick="go(\'home\')">返回档案</button><button class="primary" onclick="showIntegrationFlow()">查看数据流转图</button>';
  renderCompanyResults();
};
function showIntegrationFlow(){
  if(window.parent!==window&&typeof window.parent.openFlow==='function')window.parent.openFlow();
  else location.href='./flow.html';
}
function askLeadAction(id,unlink){
  const user=serverState.directory.users.find(u=>u.id===id),record=directoryRecord(id);if(!user||!record)return;
  const bound=Boolean(record.leadId),action=unlink?'unlink-lead':'link-lead';
  openSheet(unlink?'解绑对应关系':bound?'对应关系详情':'关联关系',`<p>${unlink?'清空这条对应关系的 Customer ID，并解除线索关联。历史登录记录和已保存的群发流水保留。':bound?'该人员已关联下方线索。':'请核对所选人员。确认后将按该人员的 Customer ID 匹配线索。'}</p><div class="directory-details">${directoryFields([['用户名称',user.name],['公司名称',directoryCompany(user)?.name],['手机号码',user.phone],['OneID',user.oneId],['UnionID',user.unionid],['Customer ID',unlink||bound?record.customerId:user.customerId],['关联线索',record.leadId],['最近修改',record.modifiedAt?new Date(record.modifiedAt).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'—']])}</div><div id="lead-action-error" class="inline-msg" role="alert"></div><button class="primary wide" id="confirm-lead-action">${unlink?'确认解绑':bound?'关闭':'确认关联'}</button><button class="secondary wide" onclick="closeSheet()">${bound&&!unlink?'返回':'取消'}</button>`);
  document.getElementById('confirm-lead-action').onclick=async function(){
    if(bound&&!unlink){closeSheet();return;}
    this.disabled=true;
    const result=await mobileAction({action,id,version:record.version});
    if(result){closeSheet();render();toast(unlink?'对应关系已解绑。':'关联成功，360档案与后台线索已同步。');}
    else{document.getElementById('lead-action-error').textContent=document.getElementById('toast').textContent;this.disabled=false;}
  };
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-lead-action]');
  if(button)askLeadAction(button.dataset.user,button.dataset.leadAction==='unlink');
  const company=event.target.closest('[data-company]');
  if(company){companyId=company.dataset.company;companyStatus='all';companyPage=1;renderCompanyResults();}
});
