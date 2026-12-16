/* Company lookup and customer 360 share the service's live lead associations. */
const previousMobileRender=render;
const sessionSalesId=new URLSearchParams(location.search).get('sales')==='wecom-sales-002'?'wecom-sales-002':'wecom-sales-001';
let companyQuery='',companyId=null,companySearched=false;
let directoryResultKey='',directoryResult=null;
let profileExpanded=false,tagsExpanded=false,tagEditRevision=null;
const companySampleNames={'co-xinuo':'西诺迪斯','co-zhiqu':'致趣百川'};
const directoryRecord=id=>serverState?.directory.records.find(r=>r.id===id);
const directoryCompany=user=>serverState.reporting.companies.find(c=>c.id===user.companyId);
const directoryFields=rows=>rows.map(([label,value])=>`<div class="field"><span>${esc(label)}</span><strong>${esc(value??'—')}</strong></div>`).join('');
const customerFields=user=>[
  ['客户类别',user.customerCategory],
  ['客户类型',user.customerType],
  ['客户渠道',user.customerChannel]
];
const associationLabel=status=>status==='automatic'?'已关联（自动关联）':'已关联（人工绑定）';
const bindingLabels={automatic:'自动关联',manual:'人工关联',pending:'待关联'};
const silhouette='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="23" r="13" fill="#d9d9d9"/><path d="M9 58v-7c0-12 10-17 23-17s23 5 23 17v7" fill="#d9d9d9"/></svg>';
function portraitMarkup(){
  const name=personLabel(selected),customer=serverState?.people.find(p=>p.id===selected),phone=customer?.phone||'—',tags=customer?.tags||[];
  const leadSummary=customer?.leadSummary||{};
  const fields=[['姓名',leadSummary.name],['手机号',leadSummary.phone],['公司',leadSummary.company],['SF Customer Code',leadSummary.customerCode],['客户状态',leadSummary.customerStatus],['客户渠道',leadSummary.channel],['销售人名称',leadSummary.salesName],['销售人ID',leadSummary.salesId],['邮箱',leadSummary.email]];
  return `<section class="portrait-card current-portrait"><header class="portrait-identity"><div class="portrait-avatar">${selected==='X'?'<img src="./customer-avatar.png" alt="学沫卡罗头像">':silhouette}</div><div><h1>${esc(name)} <span class="wechat-label">@${customer?.contactType==='wecom'?'企业微信':'微信'}</span></h1><p class="portrait-remark">${esc(name)}</p></div></header><div class="portrait-contact"><div class="portrait-summary-heading"><h2>概要信息</h2><button data-zq-button="text" class="link portrait-more" id="profile-more" aria-expanded="${profileExpanded}" onclick="profileExpanded=!profileExpanded;render()">${profileExpanded?'收起资料':'查看更多'}</button></div><dl class="portrait-facts"><div><dt>手机号</dt><dd>${phone}</dd></div>${fields.map(([label,value])=>`<div><dt>${esc(label)} <span class="lead-source-label">市场线索</span></dt><dd>${esc(value||'—')}</dd></div>`).join('')}${profileExpanded?`<div><dt>企微客户ID</dt><dd>${esc(customer?.externalId||'—')}</dd></div><div><dt>unionid</dt><dd>${esc(customer?.unionid||'—')}</dd></div>`:''}</dl></div><section class="portrait-tags"><div class="portrait-tags-heading"><h2>致趣标签</h2><button data-zq-button="text" class="link" id="profile-tags-edit" onclick="editProfileTags()">编辑</button>${tags.length>3?`<button data-zq-button="text" class="link" id="profile-tags-expand" aria-expanded="${tagsExpanded}" onclick="tagsExpanded=!tagsExpanded;render()">${tagsExpanded?'收起':'展开'}</button>`:''}</div><div class="portrait-tag-list ${tagsExpanded?'expanded':''}">${(tagsExpanded?tags:tags.slice(0,3)).map(tag=>`<span>${esc(tag)}</span>`).join('')||'<span class="no-tags">暂无标签</span>'}</div></section><div class="portrait-members"><span>添加成员</span>${selected==='X'?'<img class="portrait-member-avatars" src="./customer-members.png" alt="学沫卡罗的添加成员">':'<span class="portrait-member">'+esc(customer?.sender||'—')+'</span>'}</div></section>`;
}
function editProfileTags(){
  const customer=serverState?.people.find(p=>p.id===selected);if(!customer)return;
  tagEditRevision=serverState.revision;
  openSheet('编辑致趣标签',`<form onsubmit="event.preventDefault();saveProfileTags()"><label for="profile-tags-input">客户标签</label><textarea id="profile-tags-input" placeholder="每行一个标签">${esc(customer.tags.join('\n'))}</textarea><p>每行一个标签，最多12个，每个最多128个字。</p><p id="profile-tags-error" role="alert"></p><button class="primary wide" id="profile-tags-save" data-zq-button="primary">保存标签</button></form>`);
}
async function saveProfileTags(){
  const button=document.getElementById('profile-tags-save');button.disabled=true;
  const tags=document.getElementById('profile-tags-input').value.split(/\n|,|，/).map(tag=>tag.trim()).filter(Boolean);
  if(await mobileAction({action:'profile-tags',person:selected,revision:tagEditRevision,tags})){closeSheet();toast('标签已保存。');}
  else{document.getElementById('profile-tags-error').textContent=document.getElementById('toast').textContent;button.disabled=false;}
}
function associatedEntries(){
  if(!serverState)return [];
  const customer=serverState.people.find(p=>p.id===selected),seen=new Set();
  return serverState.directory.records.filter(r=>ReportModel.isBound(r)&&ReportModel.sameCustomer(r,customer))
    .sort((a,b)=>(b.bindingUpdatedAt||'').localeCompare(a.bindingUpdatedAt||''))
    .flatMap(record=>{
      const user=serverState.directory.users.find(u=>u.id===record.id);
      if(!user?.customerId||seen.has(user.customerId))return [];
      seen.add(user.customerId);const company=directoryCompany(user),account=serverState.accounts.find(a=>a.id===user.customerId);
      return [{key:'directory:'+user.id,profileKey:account?account.id:'directory:'+user.id,customerId:user.customerId,company:company?.name,companyCode:company?.code,bindingStatus:record.bindingStatus,boundAt:record.bindingUpdatedAt||''}];
    });
}
function linkedEntryMarkup(entry){
  const title=entry.personName?(entry.customerId?'EC账号 '+entry.customerId:entry.personName):'EC登录账号 '+entry.customerId;
  const fields=[['CustomerID',entry.customerId||'—'],['公司名称',entry.company||'—']];
  if(entry.personName&&entry.customerId)fields.unshift(['姓名',entry.personName]);
  return `<article class="linked-entry" data-linked-account="${esc(entry.key)}"><div class="directory-heading"><strong>${esc(title)}</strong><span class="tag ${entry.bindingStatus}">${bindingLabels[entry.bindingStatus]}</span></div><div class="linked-codes">${directoryFields(fields)}</div><div class="directory-actions"><button data-zq-button="text" class="link" data-account-detail="${esc(entry.key)}">查看资料</button></div></article>`;
}
function linkedLeadsMarkup(){
  const entries=associatedEntries();
  return `<section class="associated-card" id="linked-section"><header class="associated-heading"><h2>${esc(serverState?.config.bindingModuleName||'绑定账号')} <span>${entries.length}</span></h2><button data-zq-button="text" class="link" id="associate-open" onclick="openCompanyBindings()">绑定关系</button></header><div id="linked-list" aria-live="polite"><div class="linked-entries">${entries.map(linkedEntryMarkup).join('')||'<p class="empty">暂无绑定账号</p>'}</div></div></section>`;
}
renderHome=function(){return portraitMarkup()+linkedLeadsMarkup();};
renderDetail=function(){
  const entry=associatedEntries().find(item=>item.key===detailAccount);
  if(!entry)return '<p class="empty">暂无该账号的资料</p>';
  const profile=serverState.accountProfiles.find(p=>p.accountKey===(entry.profileKey||entry.key)&&(!p.person||p.person===selected));
  const enabled=new Set(serverState.config.fields),groups=new Map();
  for(const field of serverState.fieldDefinitions){
    if(!enabled.has(field.key))continue;
    if(!groups.has(field.group))groups.set(field.group,[]);
    groups.get(field.group).push(field);
  }
  const freshness=serverState.accountDataSync||{};
  const syncText=title=>{
    const sources=title==='公司与客户'?[freshness.scrm,freshness.sf]:title==='购买与订单'?[freshness.bigdata]:[freshness.scrm];
    return sources.filter(Boolean).map(s=>`<span class="freshness-line"><span class="freshness-mark" aria-hidden="true">!</span><span>${esc(s.source)} · 数据截至 ${esc(s.updatedAt)} · ${esc(s.cadence)}</span></span>`).join('');
  };
  return [...groups].map(([title,fields])=>`<section class="detail-group"><h2>${esc(title)}</h2><p class="profile-freshness">${syncText(title)}</p>${fields.map(f=>`<div class="field" data-profile-field="${esc(f.key)}"><span>${esc(f.label)}</span><strong>${esc(profile?.fields[f.key]??'—')}</strong></div>`).join('')}</section>`).join('')||'<p class="empty">暂无可展示的账号资料</p>';
};
function bindingModuleMarkup(){
  if(companyId)return '<div id="company-results" aria-live="polite"></div>';
  return `<form id="company-form" class="company-search binding-search" onsubmit="event.preventDefault();searchDirectory()"><label for="company-input">所属公司名称 / Customer Code</label><div class="search-row"><input id="company-input" type="search" autocomplete="off" placeholder="所属公司名称或编码" value="${esc(companyQuery)}" oninput="updateCompanyQuery(this.value)"><button id="company-submit" class="primary" data-zq-button="primary" ${companyQuery.trim()?'':'disabled'}>查询</button></div></form><div id="company-results" aria-live="polite"></div>`;
}
function openCompanyBindings(){companyQuery='';companySearched=false;openCompanyPeople(null)}
function openCompanyPeople(id){directoryResultKey='';companyId=id;go('company')}
function updateCompanyQuery(value){
  companyQuery=value;companySearched=false;directoryResultKey='';
  document.getElementById('company-submit').disabled=!value.trim();
  document.getElementById('company-results').replaceChildren();
}
function directoryQueryKey(){return JSON.stringify([selected,companyId,companyQuery,serverState?.revision]);}
async function loadDirectoryResults(key){
  directoryResultKey=key;directoryResult=null;
  try{
    const body={actor:'企微销售',person:selected,sessionSalesId,...(companyId?{action:'company-people',companyId}:{action:'search-companies',keyword:companyQuery})};
    const response=await fetch('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const result=await response.json();
    if(!response.ok)throw Error(result.error||'查询失败，请重试。');
    if(directoryResultKey===key&&directoryQueryKey()===key)directoryResult=result;
  }catch(error){if(directoryResultKey===key&&directoryQueryKey()===key)directoryResult={error:error.message};}
  if(route==='company'&&directoryResultKey===key&&directoryQueryKey()===key)renderCompanyResults();
}
function renderCompanyResults(){
  const el=document.getElementById('company-results');if(!el)return;
  if(!serverState){el.innerHTML='<p class="empty">资料尚未加载，请稍后重试。</p>';return;}
  if(!companyId&&!companySearched)return;
  const key=directoryQueryKey();
  if(directoryResultKey!==key)loadDirectoryResults(key);
  if(!directoryResult){el.innerHTML='<p class="empty" role="status">正在查询…</p>';return;}
  if(directoryResult.error){el.innerHTML=`<p class="empty" role="alert">${esc(directoryResult.error)}</p>`;return;}
  if(!companyId){
    el.innerHTML=directoryResult.companies.map(c=>`<button class="company-choice" data-company="${esc(c.id)}"><span><strong>${esc(companySampleNames[c.id]||c.name)}</strong>${companySampleNames[c.id]?`<small>${esc(c.name)}</small>`:''}<small>${c.personCount?c.personCount+' 个EC账号':'暂无EC账号'}</small></span><span>查看账号 ›</span></button>`).join('')||'<p class="empty">未找到匹配公司，请核对所属公司名称或 Customer Code。</p>';
    return;
  }
  const {company,users}=directoryResult;
  const customer=serverState.people.find(p=>p.id===selected);
  const canBind=Boolean(ReportModel.bindingIdentity(customer));
  const description=!canBind?'客户身份信息不完整，请先同步企微客户资料。':customer.unionid?'同一客户与同一 EC 账号只可关联一次。':'企业微信客户按本企业的外部联系人 ID 识别。同一客户与同一 EC 账号只可关联一次。';
  const summary=`<aside class="directory-help"><strong>当前客户　${esc(customer.name)}</strong><p>${description}</p></aside>`;
  const cards=users.flatMap(user=>{
    // A binding to a different customer is read-only. One action targets the current chat.
    const rows=user.bindings.length?user.bindings:[null];
    return rows.map((binding,index)=>{
      const fields=[['账号联系人',user.name],['手机号码',user.phone],...customerFields(user),['Customer ID',user.customerId],['Customer Code',company.code]];
      if(binding)fields.push(['企微客户',binding.name],['绑定类型',bindingLabels[binding.status]]);
      fields.push(['UnionID',binding?.unionid||'—']);
      if(binding?.externalId&&!binding.unionid)fields.push(['企微外部联系人 ID',binding.externalId]);
      let status='';
      if(binding?.current){
        status=`<button type="button" data-bound-info="${esc(user.id)}" class="customer-link-state ${binding.status}" aria-label="${associationLabel(binding.status)}，EC账号 ${esc(user.customerId)}">${associationLabel(binding.status)}</button>`;
      }else if(!user.currentBinding&&index===0){
        status=`<button type="button" class="customer-link-action" data-bind-login="${esc(user.id)}" aria-label="关联当前客户，EC账号 ${esc(user.customerId)}" ${canBind?'':'disabled'}>关联当前客户</button>`;
      }
      return `<article class="company-person" data-company-user="${esc(binding?.id||user.id)}" data-ec-account="${esc(user.customerId)}"><div class="directory-heading"><strong>EC账号 ${esc(user.customerId)}</strong>${status}</div>${directoryFields(fields)}</article>`;
    });
  }).join('');
  el.innerHTML=cards?summary+cards:'<div class="empty no-ec-account"><strong>该公司暂无EC账号</strong><p>请先通过现有流程创建EC账号，再进行关联。账号创建后，可通过企微手动发送账号信息给客户，无需等待客户主动登录。</p></div>';

}
function searchDirectory(){
  if(!companyQuery.trim())return;
  companySearched=true;directoryResultKey='';
  renderCompanyResults();
}
render=function(){
  const screen=document.getElementById('screen'),scrollTop=screen.scrollTop;
  previousMobileRender();
  if(!serverState||!serverState.people.find(p=>p.id===selected)?.reachable)return;
  if(route==='leads')document.getElementById('screen').innerHTML=linkedLeadsMarkup();
  if(route==='company'){
    document.getElementById('nav-title').textContent='绑定关系';
    if(companyId)document.getElementById('nav-left').innerHTML='<button aria-label="返回公司查询" onclick="openCompanyPeople(null)">‹</button>';
    document.getElementById('screen').innerHTML=bindingModuleMarkup();
    renderCompanyResults();
  }
  window.mountDemoButtons?.(screen);
  screen.scrollTop=scrollTop;
};
function bindingSummary(user,customer){
  // The contact comes from the selected EC account. The binding identity comes from the conversation.
  const fields=[
    ['EC 账号',user.customerId],
    ['账号联系人',user.name],
    ['公司名称',directoryCompany(user)?.name],
    ['当前企微客户',customer.name]
  ];
  if(!customer.unionid&&customer.externalId)fields.push(['企微外部联系人 ID',customer.externalId]);
  return `<dl class="binding-summary">${fields.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value||'—')}</dd></div>`).join('')}</dl>`;
}
function showExistingBinding(user,customer){
  openSheet('已关联',`<div class="duplicate-info"><strong role="alert">${ReportModel.duplicateMessage}</strong>
    ${bindingSummary(user,customer)}
    <p>更换销售也不能重复关联。</p>
    <button type="button" data-zq-button="primary" class="wide" onclick="closeSheet()">我知道了</button></div>`);
}
function confirmDirectoryBinding(id){
  const record=directoryRecord(id),user=directoryResult?.users.find(item=>item.id===id);
  if(!user||!record||mobilePending)return;
  const current=serverState.people.find(c=>c.id===selected);
  if(!ReportModel.bindingIdentity(current)){toast('客户身份信息不完整，请先同步企微客户资料。');return;}
  if(user.currentBinding)return showExistingBinding(user,current);
  openSheet('确认关联',`<form class="directory-confirm" data-id="${esc(id)}" data-version="${record.bindingVersion}" data-person="${esc(current.id)}" onsubmit="event.preventDefault();bindDirectoryUser(this)">
    <p>是否将以下 EC 账号与当前企微客户关联？</p>
    ${bindingSummary(user,current)}
    <label for="binding-remark">绑定备注 <span>（选填）</span></label>
    <textarea id="binding-remark" name="remark" rows="3" maxlength="200" placeholder="填写关联原因或客户说明，最多200字"></textarea>
    <div class="directory-confirm-actions"><button type="button" data-zq-button onclick="closeSheet()">取消</button><button type="submit" id="directory-bind-confirm" data-zq-button="primary">确认</button></div>
  </form>`);
}
async function bindDirectoryUser(form){
  if(mobilePending)return;
  const {id,version,person}=form.dataset;
  const sales=serverState.bindingSalesUsers.find(s=>s.userId===sessionSalesId),customer=serverState.people.find(item=>item.id===person);
  const sheet=document.getElementById('sheet');
  const buttons=sheet.querySelectorAll('button');
  let duplicate=false;
  sheet.setAttribute('aria-busy','true');
  buttons.forEach(button=>button.disabled=true);
  try{
    const result=await mobileAction({action:'bind-manual',id,person,sessionSalesId,bindingVersion:Number(version),remark:form.elements.remark.value.trim()});
    if(!result){
      duplicate=document.getElementById('toast').textContent===ReportModel.duplicateMessage;
      if(!duplicate)return;
    }
  }finally{
    sheet.removeAttribute('aria-busy');
    buttons.forEach(button=>button.disabled=false);
  }
  closeSheet();
  if(duplicate){
    document.getElementById('toast').hidden=true;
    const user=serverState.directory.users.find(u=>u.id===id);
    await refreshState();
    if(user)showExistingBinding(user,customer);
    else toast(ReportModel.duplicateMessage);
    return;
  }
  document.getElementById('screen').focus({preventScroll:true});
  toast('已保存人工绑定');
}
document.addEventListener('click',event=>{
  const detail=event.target.closest('[data-account-detail]');if(detail)openDetail(detail.dataset.accountDetail,route==='home'?'home':'leads');
  const bound=event.target.closest('[data-bound-info]');if(bound)confirmDirectoryBinding(bound.dataset.boundInfo);
  const pending=event.target.closest('[data-bind-login]');if(pending)confirmDirectoryBinding(pending.dataset.bindLogin);
  const company=event.target.closest('[data-company]');if(company)openCompanyPeople(company.dataset.company);
});
