/* Company lookup and customer 360 share the service's live lead associations. */
const previousMobileRender=render,previousAccountDetail=renderDetail;
let companyQuery='',companyId=null;
let profileExpanded=false,tagsExpanded=false,tagEditRevision=null;
const companySampleNames={'co-xinuo':'西诺迪斯','co-zhiqu':'致趣百川'};
const directoryRecord=id=>serverState?.directory.records.find(r=>r.id===id);
const directoryCompany=user=>serverState.reporting.companies.find(c=>c.id===user.companyId);
const directoryFields=rows=>rows.map(([label,value])=>`<div class="field"><span>${esc(label)}</span><strong>${esc(value??'—')}</strong></div>`).join('');
const bindingLabels={automatic:'自动关联',manual:'人工关联',pending:'待关联'};
const silhouette='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="23" r="13" fill="#d9d9d9"/><path d="M9 58v-7c0-12 10-17 23-17s23 5 23 17v7" fill="#d9d9d9"/></svg>';
function portraitMarkup(){
  const name=personLabel(selected),phone=selected==='X'?'15011223344':'—',customer=serverState?.people.find(p=>p.id===selected),tags=customer?.tags||[];
  return `<section class="portrait-card"><header class="portrait-identity"><div class="portrait-avatar">${silhouette}</div><h1>${esc(name)}</h1></header><div class="portrait-contact"><dl class="portrait-facts"><div><dt>手机号</dt><dd>${phone}</dd></div><div><dt>邮箱</dt><dd>${esc(customer?.email||'—')}</dd></div>${profileExpanded?`<div><dt>企微客户ID</dt><dd>${esc(customer?.externalId||'—')}</dd></div><div><dt>unionid</dt><dd>${esc(customer?.unionid||'—')}</dd></div>`:''}</dl><button data-zq-button="text" class="link portrait-more" id="profile-more" aria-expanded="${profileExpanded}" onclick="profileExpanded=!profileExpanded;render()">${profileExpanded?'收起资料':'查看更多'}</button></div><section class="portrait-tags"><div class="portrait-tags-heading"><h2>致趣标签</h2><button data-zq-button="text" class="link" id="profile-tags-edit" onclick="editProfileTags()">编辑</button>${tags.length>2?`<button data-zq-button="text" class="link" id="profile-tags-expand" aria-expanded="${tagsExpanded}" onclick="tagsExpanded=!tagsExpanded;render()">${tagsExpanded?'收起':'展开'}</button>`:''}</div><div class="portrait-tag-list">${(tagsExpanded?tags:tags.slice(0,2)).map(tag=>`<span>${esc(tag)}</span>`).join('')||'<span class="no-tags">暂无标签</span>'}</div></section></section>`;
}
function editProfileTags(){
  const customer=serverState?.people.find(p=>p.id===selected);if(!customer)return;
  tagEditRevision=serverState.revision;
  openSheet('编辑致趣标签',`<form onsubmit="event.preventDefault();saveProfileTags()"><label for="profile-tags-input">客户标签</label><textarea id="profile-tags-input" placeholder="每行一个标签">${esc(customer.tags.join('\n'))}</textarea><p>每行一个标签，最多12个，每个最多12个字。</p><p id="profile-tags-error" role="alert"></p><button class="primary wide" id="profile-tags-save" data-zq-button="primary">保存标签</button></form>`);
}
async function saveProfileTags(){
  const button=document.getElementById('profile-tags-save');button.disabled=true;
  const tags=document.getElementById('profile-tags-input').value.split(/\n|,|，/).map(tag=>tag.trim()).filter(Boolean);
  if(await mobileAction({action:'profile-tags',person:selected,revision:tagEditRevision,tags})){closeSheet();toast('标签已保存。');}
  else{document.getElementById('profile-tags-error').textContent=document.getElementById('toast').textContent;button.disabled=false;}
}
function associatedEntries(){
  if(!serverState)return [];
  const customer=serverState.people.find(p=>p.id===selected);
  return marketFor(selected).map(id=>{
    const account=serverState.accounts.find(a=>a.id===id);
    const manual=serverState.relations.some(r=>r.person===selected&&r.account===id&&r.manual)||serverState.directory.records.some(r=>r.customerId===id&&r.unionid===customer?.unionid&&r.bindingStatus==='manual');
    return {customerId:id,company:account?.company||'',unionid:customer?.unionid||'',bindingStatus:manual?'manual':'automatic'};
  });
}
function currentAccountUnionid(id){return associatedEntries().find(entry=>entry.customerId===id)?.unionid||'—';}
function linkedEntryMarkup(entry){
  const a=entry.customerId;
  return `<article class="linked-entry" data-linked-account="${esc(a)}"><div class="directory-heading"><strong>EC登录账号 ${esc(a)}</strong><span class="tag ${entry.bindingStatus}">${bindingLabels[entry.bindingStatus]}</span></div><div class="linked-codes">${directoryFields([['CustomerID',a],['公司名称',entry.company||'—']])}</div><div class="directory-actions"><button data-zq-button="text" class="link" data-account-detail="${esc(a)}">查看资料</button></div></article>`;
}
function linkedEntriesMarkup(){
  const entries=associatedEntries();
  return `<div class="linked-entries">${entries.map(linkedEntryMarkup).join('')||'<p class="empty">暂无登录过的 EC 账号</p>'}</div>`;
}
function linkedLeadsMarkup(){
  return `<section class="associated-card" id="linked-section"><header class="associated-heading"><h2>绑定账号 <span>${associatedEntries().length}</span></h2><button data-zq-button="text" class="link" id="associate-open" onclick="openCompanyBindings()">绑定关系</button></header><div id="linked-list" aria-live="polite">${linkedEntriesMarkup()}</div></section>`;
}
renderHome=function(){return portraitMarkup()+linkedLeadsMarkup();};
renderDetail=function(){
  if(!associatedEntries().some(entry=>entry.customerId===detailAccount))return '<p class="empty">暂无该账号的登录记录</p>';
  return previousAccountDetail();
};
function bindingModuleMarkup(){
  if(companyId)return '<div id="company-results" aria-live="polite"></div>';
  return `<form id="company-form" class="company-search binding-search" onsubmit="event.preventDefault();searchDirectory()"><label for="company-input">公司名称</label><div class="search-row"><input id="company-input" type="search" autocomplete="off" placeholder="输入公司名称" value="${esc(companyQuery)}" oninput="updateCompanyQuery(this.value)"><button id="company-submit" class="primary" data-zq-button="primary" ${companyQuery.trim()?'':'disabled'}>查询</button></div></form><div id="company-results" aria-live="polite"></div>`;
}
function companyPageMarkup(){return bindingModuleMarkup()}
function openCompanyBindings(){companyId=null;go('company')}
function openCompanyPeople(id){companyId=id;go('company')}
function updateCompanyQuery(value){
  companyQuery=value;companyId=null;
  document.getElementById('company-submit').disabled=!value.trim();
  if(value.trim())document.getElementById('company-results').innerHTML='';else renderCompanyResults();
}
function directoryMatches(){
  const keyword=companyQuery.trim().normalize('NFKC').toLowerCase();
  return (serverState?.reporting.companies||[]).filter(c=>[c.name,companySampleNames[c.id]||''].some(name=>String(name).normalize('NFKC').toLowerCase().includes(keyword)))
    .sort((a,b)=>Number(Boolean(companySampleNames[b.id]))-Number(Boolean(companySampleNames[a.id])));
}
function renderCompanyResults(){
  const el=document.getElementById('company-results');if(!el)return;
  if(!serverState){el.innerHTML='<p class="empty">资料尚未加载，请稍后重试。</p>';return;}
  const company=serverState.reporting.companies.find(c=>c.id===companyId);
  if(!company){
    const matches=directoryMatches(),visible=matches;
    el.innerHTML=`<div class="binding-list-title"><h2>关联列表</h2><span>${matches.length} 家公司</span></div>`+
      (visible.map(c=>`<button class="company-choice" data-company="${esc(c.id)}"><span><strong>${esc(companySampleNames[c.id]||c.name)}</strong>${companySampleNames[c.id]?`<small>${esc(c.name)}</small>`:''}<small>${serverState.directory.users.filter(u=>u.companyId===c.id).length} 位人员</small></span><span>查看人员 ›</span></button>`).join('')||`<p class="empty">${companyQuery.trim()?'未找到匹配公司，请核对公司名称。':'暂无公司信息。'}</p>`)+
      '';
    return;
  }
  const users=serverState.directory.users.filter(user=>user.companyId===company.id);
  el.innerHTML=users.map(user=>{
    const record=directoryRecord(user.id),pending=!String(record.unionid||'').trim();
    return `<article class="company-person" data-company-user="${esc(user.id)}"><div class="directory-heading"><strong>${esc(user.name)}</strong>${pending?`<button class="tag pending" data-bind-login="${esc(user.id)}" aria-label="待关联 · ${esc(user.name)}">待关联</button>`:`<span class="tag ${record.bindingStatus}">${bindingLabels[record.bindingStatus]}</span>`}</div>${directoryFields([['手机号码',user.phone],['Customer ID',user.customerId||'—'],['Customer Code',company.code||'—'],['unionid',record.unionid||'—']])}</article>`;
  }).join('')||'<p class="empty">该公司暂无用户信息。</p>';
}
function searchDirectory(){
  companyId=null;const matches=directoryMatches();
  if(companyQuery.trim()&&matches.length===1)companyId=matches[0].id;
  go('company');
}
render=function(){
  const screen=document.getElementById('screen'),scrollTop=screen.scrollTop;
  previousMobileRender();
  if(!serverState||!serverState.people.find(p=>p.id===selected)?.reachable)return;
  if(route==='leads')document.getElementById('screen').innerHTML=linkedLeadsMarkup();
  if(route==='company'){
    document.getElementById('nav-title').textContent='绑定关系';
    if(companyId)document.getElementById('nav-left').innerHTML='<button aria-label="返回关联列表" onclick="openCompanyBindings()">‹</button>';
    document.getElementById('screen').innerHTML=companyPageMarkup();
    renderCompanyResults();
  }
  window.mountDemoButtons?.(screen);
  screen.scrollTop=scrollTop;
};
async function bindDirectoryUser(id){
  const record=directoryRecord(id);if(!record||String(record.unionid||'').trim()||mobilePending)return;
  const buttons=[...document.querySelectorAll('[data-bind-login]')];buttons.forEach(button=>button.disabled=true);
  const sales=serverState.currentSales,customer=serverState.people.find(p=>p.id===selected);
  const result=await mobileAction({action:'bind-login',id,person:selected,bindingVersion:record.bindingVersion,binding:{bindingStatus:'manual',unionid:customer.unionid,salesUserId:sales.userId,salesUserName:sales.userName}});
  if(result)toast('人工关联已保存，后台登录历史记录已同步。');
  else buttons.forEach(button=>button.disabled=false);
}
document.addEventListener('click',event=>{
  const detail=event.target.closest('[data-account-detail]');if(detail)openDetail(detail.dataset.accountDetail,route==='home'?'home':'leads');
  const pending=event.target.closest('[data-bind-login]');if(pending)bindDirectoryUser(pending.dataset.bindLogin);
  const company=event.target.closest('[data-company]');if(company)openCompanyPeople(company.dataset.company);
});
