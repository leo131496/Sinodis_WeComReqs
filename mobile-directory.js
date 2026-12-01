/* Company lookup and customer 360 share the service's live lead associations. */
const previousHome=renderHome,previousMobileRender=render;
let companyQuery='',companyId=null,companyStatus='all',companyPage=1;
const companySampleNames={'co-xinuo':'西诺迪斯','co-zhiqu':'致趣百川'};
const directoryRecord=id=>serverState?.directory.records.find(r=>r.id===id);
const directoryCompany=user=>serverState.reporting.companies.find(c=>c.id===user.companyId);
const directoryFields=rows=>rows.map(([label,value])=>`<div class="field"><span>${esc(label)}</span><strong>${esc(value??'—')}</strong></div>`).join('');
const leadAction=(user,unlink=false,label)=>`<button class="link ${unlink?'danger':''}" data-lead-action="${unlink?'unlink':'view'}" data-user="${esc(user.id)}">${label||(unlink?'解绑':'查看关系')}</button>`;

profileTabs=function(active){return `<nav class="profile-tabs" aria-label="档案页面">${[['home','360档案'],['company','公司查询'],['history','登录记录']].map(([key,label])=>`<button class="${active===key?'active':''}" aria-current="${active===key?'page':'false'}" onclick="go('${key}')">${label}</button>`).join('')}</nav>`;};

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
  const ids=new Set(users.map(u=>directoryRecord(u.id)?.leadId).filter(Boolean));
  const leads=ReportModel.linkedLeads(serverState.reporting).filter(l=>ids.has(l.id)&&l.unionid===person.unionid).map(lead=>`<article class="directory-record" data-linked-lead="${esc(lead.id)}"><div class="directory-heading"><strong>${esc(lead.name)}</strong><span class="tag">已关联</span></div>${directoryFields([['手机号码',lead.phone],['公司名称',lead.company],['Customer ID',lead.customerId],['Customer Code',lead.customerCode||'待补充']])}</article>`);
  return directoryCard('relations','↔','对应关系',relations,'暂无对应关系，可通过公司查询查找人员。')+directoryCard('linked-leads','▤','关联线索',leads,'暂无关联线索，可在公司查询中选择人员并关联。');
}
renderHome=function(){
  return previousHome().replace('<div class="content">','<div class="content">'+profileDirectory());
};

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
  if(route!=='company')return previousMobileRender();
  previousMobileRender();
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
