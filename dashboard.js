'use strict';
const reportFilters=new Map();
const statusLabels=ReportModel.taskStatusLabels;
const sentTag=sent=>tag(sent?'已发送':'未发送',sent?'':'gray');
const taskStatusTag=status=>tag(statusLabels[status]||'待同步',({sent:'',partial:'orange',pending:'gray',failed:'red',unknown:'gray'})[status]);
const textMatches=(values,keyword)=>values.join(' ').normalize('NFKC').toLowerCase().includes(keyword.normalize('NFKC').toLowerCase());
function reportRoute(){
  try{const parts=location.hash.slice(1).split('/').map(decodeURIComponent);return {taskId:parts[0]==='tasks'?parts[1]:null,companyId:parts[2]==='companies'?parts[3]:null};}catch{return {};}
}
function reportHref(taskId,companyId){return '#tasks'+(taskId?'/'+encodeURIComponent(taskId):'')+(companyId?'/companies/'+encodeURIComponent(companyId):'');}
function goReportList(){location.hash='tasks';if(data)render();}
function reportFilter(){const key=location.hash||'#tasks';if(!reportFilters.has(key))reportFilters.set(key,{keyword:'',status:'',customerCode:'',salesUserId:'',salesUserName:'',owner:'',customerStatus:'',companyStatus:'',channel:'',role:'',salesOffice:'',customerTypes:[],customerCategories:[],customerStatuses:[],environment:'',messageType:'',from:'',to:'',page:1,pageSize:10,...(key==='#relations'?{scope:'legacy'}:{})});return reportFilters.get(key);}
function companyFilterForm(){
  const f=reportFilter(),companies=ReportModel.taskCompanies(reportContext().task);
  const fields=[['owner','归属人','report-owner'],['customerStatus','客户状态','report-customer-status'],['companyStatus','公司状态','report-company-status'],['channel','客户渠道','report-channel']];
  const selects=fields.map(([key,label,id])=>{
    const options=key==='customerStatus'?ReportModel.customerStatusValues:[...new Set(companies.flatMap(c=>key==='owner'?c.taskOwners:[c[key]]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
    return `<label>${label}${key==='owner'?'（企微群发任务中的所属成员）':''}<select id="${id}"><option value="">全部${label}</option>${options.map(value=>`<option value="${esc(value)}" ${f[key]===value?'selected':''}>${esc(value)}</option>`).join('')}</select></label>`;
  }).join('');
  return `<form class="report-filters company-filters" onsubmit="event.preventDefault();applyReportFilters()"><label>公司名称<input id="report-keyword" type="search" placeholder="搜索公司名称" value="${esc(f.keyword)}"></label><label>Customer Code<input id="report-company-code" type="search" placeholder="输入 Customer Code" value="${esc(f.customerCode)}"></label><label>是否发送<select id="report-status"><option value="">全部状态</option><option value="sent" ${f.status==='sent'?'selected':''}>已发送</option><option value="unsent" ${f.status==='unsent'?'selected':''}>未发送</option></select></label>${selects}<div class="report-filter-actions"><button class="primary" data-zq-button="primary">查询</button><button type="button" data-zq-button onclick="clearReportFilters()">重置筛选</button></div><p id="report-error" role="alert"></p></form>`;
}
function filterForm(kind){
  if(kind==='companies')return companyFilterForm();
  const f=reportFilter(),statuses=kind==='tasks'?statusLabels:{sent:'已发送',unsent:'未发送成功',failed:'发送失败',pending:'待执行',unknown:'回执待同步'};
  return `<form class="report-filters" onsubmit="event.preventDefault();applyReportFilters()"><label>${kind==='tasks'?'群发任务 / 内容':'姓名 / 手机号码 / 邮箱 / ID'}<input id="report-keyword" type="search" placeholder="${kind==='tasks'?'搜索任务名称或群发内容':'搜索用户信息'}" value="${esc(f.keyword)}"></label><label>${kind==='tasks'?'发送状态':'是否发送'}<select id="report-status"><option value="">全部状态</option>${Object.entries(statuses).map(([key,label])=>`<option value="${key}" ${f.status===key?'selected':''}>${label}</option>`).join('')}</select></label>${kind==='tasks'?`<label>任务分类<select id="report-environment"><option value="">全部任务</option>${['正式_促销','测试-促销','-'].map(v=>`<option value="${v}" ${f.environment===v?'selected':''}>${v}</option>`).join('')}</select></label><label>群发类型<select id="report-message-type"><option value="">全部类型</option>${['趋势报告','促销活动','客户关怀','产品资讯','未分类'].map(t=>`<option ${f.messageType===t?'selected':''}>${t}</option>`).join('')}</select></label><label>发送时间<div class="report-date-range"><input id="report-from" type="date" aria-label="开始日期" value="${f.from}"><span>至</span><input id="report-to" type="date" aria-label="结束日期" value="${f.to}"></div></label>`:''}<div class="report-filter-actions"><button class="primary" data-zq-button="primary">查询</button><button type="button" data-zq-button onclick="clearReportFilters()">重置筛选</button></div><p id="report-error" role="alert"></p></form>`;
}
function readReportFilters(){
  const picked=id=>Array.from(document.querySelectorAll('#'+id+' input:checked'),option=>option.value);
  return {customerTypes:picked('report-customer-type'),customerCategories:picked('report-customer-category'),customerStatuses:picked('report-customer-statuses'),keyword:$('report-keyword')?.value.trim()||'',status:$('report-status')?.value||'',customerCode:$('report-company-code')?.value.trim()||'',salesUserId:$('report-sales-user-id')?.value.trim()||'',salesUserName:$('report-sales-user-name')?.value.trim()||'',owner:$('report-owner')?.value||'',customerStatus:$('report-customer-status')?.value||'',companyStatus:$('report-company-status')?.value||'',channel:$('report-channel')?.value||'',role:$('report-role')?.value||'',salesOffice:$('report-sales-office')?.value||'',environment:$('report-environment')?.value||'',messageType:$('report-message-type')?.value||'',from:$('report-from')?.value||'',to:$('report-to')?.value||''};
}
function invalidReportDates(f){return Boolean(f.from&&f.to&&f.from>f.to);}
function applyReportFilters(){
  const f=readReportFilters();
  if(invalidReportDates(f)){$('report-error').textContent='开始日期不能晚于结束日期。';return false;}
  Object.assign(reportFilter(),f,{page:1});render();return true;
}
function clearReportFilters(){Object.assign(reportFilter(),{keyword:'',status:'',customerCode:'',salesUserId:'',salesUserName:'',owner:'',customerStatus:'',companyStatus:'',channel:'',role:'',salesOffice:'',customerTypes:[],customerCategories:[],customerStatuses:[],environment:'',messageType:'',from:'',to:'',page:1,...(location.hash==='#relations'?{scope:'legacy'}:{})});render();}
function visibleTasks(f=reportFilter()){return data.reporting.tasks.filter(t=>{const date=t.ledger.sendTime?new Date(new Date(t.ledger.sendTime).getTime()+8*3600000).toISOString().slice(0,10):'';return textMatches([t.name,t.message,t.id],f.keyword)&&(!f.status||t.ledger.status===f.status)&&(!f.environment||ReportModel.taskCategory(t.name)===f.environment)&&(!f.messageType||(t.messageType||'未分类')===f.messageType)&&(!f.from||(date&&date>=f.from))&&(!f.to||(date&&date<=f.to));}).sort((a,b)=>b.time.localeCompare(a.time));}
function visibleRecords(records,kind,f=reportFilter()){
  return records.filter(r=>(kind!=='companies'||ReportModel.hasCompanyCode(r)&&textMatches([r.code],f.customerCode)&&['owner','customerStatus','companyStatus','channel'].every(key=>!f[key]||(key==='owner'?r.taskOwners?.includes(f[key]):r[key]===f[key])))&&(!f.status||(f.status==='sent'?r.sent:f.status==='unsent'?!r.sent:r.delivery===f.status))&&textMatches(kind==='companies'?[r.name]:[r.name,r.phone,r.email,r.uid,...r.customerIds],f.keyword));
}
function pagedRows(rows){const f=reportFilter();f.page=Math.max(1,Math.min(f.page,Math.max(1,Math.ceil(rows.length/f.pageSize))));return rows.slice((f.page-1)*f.pageSize,f.page*f.pageSize);}
function pagination(total){
  const f=reportFilter(),pages=Math.max(1,Math.ceil(total/f.pageSize));
  const numbers=[...new Set([1,...Array.from({length:5},(_,i)=>f.page+i-2).filter(p=>p>0&&p<=pages),pages])].sort((a,b)=>a-b);
  return `<footer class="report-pagination"><span class="page-total">共 ${total} 条${total?'，第 '+((f.page-1)*f.pageSize+1)+'–'+Math.min(total,f.page*f.pageSize)+' 条':''}</span><label>每页<select id="report-page-size" aria-label="每页条数" onchange="setReportPageSize(this.value)">${[5,10,20,50].map(size=>`<option value="${size}" ${size===f.pageSize?'selected':''}>${size} 条</option>`).join('')}</select></label><nav aria-label="列表分页"><button type="button" aria-label="上一页" onclick="setReportPage(${f.page-1})" ${f.page===1?'disabled':''}>上一页</button>${numbers.map((p,i)=>`${i&&p>numbers[i-1]+1?'<span class="page-gap">…</span>':''}<button type="button" aria-label="第 ${p} 页" ${p===f.page?'aria-current="page"':''} onclick="setReportPage(${p})">${p}</button>`).join('')}<button type="button" aria-label="下一页" onclick="setReportPage(${f.page+1})" ${f.page===pages?'disabled':''}>下一页</button></nav></footer>`;
}
function setReportPage(page){reportFilter().page=page;render();document.querySelector('.report-pagination [aria-current=page]')?.focus({preventScroll:true});}
function setReportPageSize(value){if(![5,10,20,50].includes(Number(value)))return;Object.assign(reportFilter(),{page:1,pageSize:Number(value)});render();$('report-page-size').focus({preventScroll:true});}
function hasReportFilters(f){return [f.customerTypes,f.customerCategories,f.customerStatuses].some(values=>values?.length)||['keyword','status','customerCode','salesUserId','salesUserName','owner','customerStatus','companyStatus','channel','role','salesOffice','environment','messageType','from','to'].some(key=>Boolean(f[key]));}
function exportScopeText(f,count){return `${hasReportFilters(f)?'当前筛选结果':'全部数据'} · ${count} 条`;}
function panelHeading(title,count,tools=''){
  const f=reportFilter();
  return `<header class="report-table-heading"><h2>${title}<span>${count}</span></h2><div class="report-export">${tools}<span class="report-export-scope" id="export-scope" aria-live="polite">${exportScopeText(f,count)}</span><button data-zq-button id="export-report" onclick="exportReport()" title="按当前填写的筛选条件导出所有分页的数据，无需先点击查询" ${count?'':'disabled'}>${hasReportFilters(f)?'导出筛选结果':'导出全部'}</button></div></header>`;
}
function breadcrumb(task,company){return `<nav class="report-breadcrumb" aria-label="页面路径"><a href="#tasks">群发任务列表</a>${task?`<span>/</span>${company?`<a href="${reportHref(task.id)}">${esc(task.name)}</a>`:`<strong aria-current="page">${esc(task.name)}</strong>`}`:''}${company?`<span>/</span><strong aria-current="page">${esc(company.name)} · 用户明细</strong>`:''}</nav>`;}
const percent=value=>value===null||value===undefined?'—':(value*100).toFixed(1)+'%';
const companyCountFields=['圈选公司数量','已发送公司数量'];
const friendCountFields=['圈选企微好友数量','已发送企微好友数量'];
function taskCounts(task){
 const {expected,actual}=ReportModel.coverage(task.ledger),m=ReportModel.taskMetrics(task);
 return {m,values:[expected,actual,m.selectedFriends,m.sentFriends]};
}
function taskContext(task){
 const {m,values}=taskCounts(task);
 const labels=[...companyCountFields,...friendCountFields];
 const notes=['按有效 Customer Code 去重','至少 1 位目标用户发送成功','圈选时已添加的企微好友，按人去重','圈选好友中至少有 1 条成功回执的人数'];
 const cards=labels.map((label,i)=>[label,values[i]+(i<2?' 家':' 人'),notes[i]]);
 return `<section class="panel task-context"><div class="task-context-heading"><div><h2>${esc(task.name)}</h2><p>${'任务分类 '+ReportModel.taskCategory(task.name)} · ${esc(task.messageType||'未分类')} · ${time(task.ledger.sendTime)}</p></div>${taskStatusTag(task.ledger.status)}</div><div class="task-kpi-grid">${cards.map(([label,value,note])=>`<div><span>${label}</span><strong>${value}</strong><small>${note}</small></div>`).join('')}</div><details class="metric-definition"><summary>统计口径及数据来源</summary><p>公司来自市场线索，按有效 Customer Code 去重。企微好友按圈选时的企业和外部联系人 ID 去重，同一好友由多位成员发送也只计一次。仅成功回执计入已发送数量，待执行、发送失败和回执待同步均不计入。</p><p>本次任务发送成功率为${percent(m.successRate)}（成功 ${m.successful} 人，目标 ${m.recipients} 人）。${task.clickTracking&&m.successful?'成功发送的用户中有 '+m.clicked+' 人点击了 SCRM 短链接，占比为 '+percent(m.ctr)+'。':'暂无可计算的 SCRM 短链接点击数据。'}</p></details><div class="task-content"><span>群发内容</span><p class="message-bubble">${esc(task.message)}</p>${task.attachment?`<div class="message-attachment"><strong>${esc(task.attachment.title)}</strong><p>${esc(task.attachment.description||'')}</p></div>`:''}</div><div class="conversion-pending"><strong>30天后链路转化</strong><span>购买订单数：待接入</span><span>NSV：待接入</span><small>发送或点击后30天的归因口径、数据来源待确认，未接入数据不按0计算。</small></div></section>`;
}
function taskListPage(){
 const tasks=visibleTasks(),total=new Set(data.reporting.companies.filter(ReportModel.hasCompanyCode).map(c=>String(c.code).trim())).size;
 const headers=['任务分类','群发任务名称','群发内容','群发类型','发送状态','发送时间',...companyCountFields,...friendCountFields,'发送成功率','SCRM短链接点击','操作'];
 const rows=pagedRows(tasks).map(t=>{
   const {m,values}=taskCounts(t);
   return [ReportModel.taskCategory(t.name)==='-'?'-':tag(ReportModel.taskCategory(t.name),ReportModel.taskCategory(t.name)==='测试-促销'?'orange':''),
     `<strong>${esc(t.name)}</strong><small>${esc(t.id)}</small>`,
     `<p class="report-message-excerpt" title="${esc(t.message)}">${esc(t.message)}</p>${t.attachment?tag('含链接卡片','blue'):''}`,
     esc(t.messageType||'未分类'),taskStatusTag(t.ledger.status),time(t.ledger.sendTime),...values.map((v,i)=>v+(i<2?' 家':' 人')),percent(m.successRate),percent(m.ctr),`<a class="detail-link" href="${reportHref(t.id)}">详情</a>`];
 });
 return `<div class="report-source"><span class="report-demo-mark">演示数据</span><span>公司来源：市场线索－公司</span></div>
 <div class="report-metrics task-totals"><div><span>公司总数</span><strong>${total}<small> 家</small></strong><p>仅统计有 Customer Code 的公司</p></div><div><span>群发任务总数</span><strong>${data.reporting.tasks.length}<small> 个</small></strong><p>包含所有任务分类</p></div></div>
 <section class="panel report-data" id="task-list">${panelHeading('群发任务列表',tasks.length)}${filterForm('tasks')}
 <div class="report-table-note task-category-help"><strong>任务分类</strong>　按群发任务名称中的中英文括号识别。括号内须完整匹配「正式_促销」或「测试-促销」，无括号或内容不匹配时显示「-」。</div>\n <div class="report-table-note">公司按 Customer Code 去重，企微好友按外部联系人 ID 去重。已发送数量仅统计有成功回执的公司和好友。</div>
 ${table(headers,rows,'没有符合条件的群发任务。')}${pagination(tasks.length)}</section>`;
}
const bindingModeLabels={mixed:'自动＋人工',automatic:'仅自动关联',manual:'仅人工关联',unbound:'未绑定'};
function visibleBindingCompanies(overview=ReportModel.bindingOverview(data),f=reportFilter()){
  return overview.companies.filter(c=>textMatches([c.name,c.code],f.keyword)&&(!f.status||(f.status==='bound'?c.users>0:f.status==='automatic'?c.automatic>0:f.status==='manual'?c.manual>0:c.mode===f.status)));
}
function bindingDashboardPage(){
  const summary=ReportModel.bindingOverview(data),rows=visibleBindingCompanies(summary),f=reportFilter();
  const dimensions=[['bound','全部绑定（自动＋人工）'],['automatic','自动关联'],['manual','人工关联']];
  const options={bound:'已绑定（自动＋人工）',automatic:'有自动关联',manual:'有人工关联',mixed:'同时有自动和人工关联',unbound:'未绑定'};
  const rate=count=>summary.total?(count/summary.total*100).toFixed(1)+'%':'—';
  return `<div class="report-source binding-source"><span class="report-demo-mark">演示数据</span><span>绑定数据来源：EC 登录映射、企微人工绑定</span><span>公司基数：市场线索－公司</span><span>统计公司总数 <strong id="binding-total">${summary.total}</strong> 家 · 未绑定 ${summary.unbound} 家</span></div><section class="report-metrics binding-metrics" aria-label="公司绑定概览">${dimensions.map(([key,label])=>`<div data-binding-metric="${key}"><span>${label}</span><div class="binding-metric-value"><strong>${summary[key]}<small>家</small></strong><b>${rate(summary[key])}<small>公司绑定率</small></b></div><progress max="${summary.total||1}" value="${summary[key]}" aria-label="${label}公司绑定率"></progress><p>${summary[key]} 家绑定公司 / ${summary.total} 家有 Customer Code 的公司</p></div>`).join('')}</section><div class="binding-count-rule"><strong>同一公司只计 1 家</strong><p>同一公司内优先按 UnionID 去重。没有 UnionID 时，按本企业的外部联系人 ID 去重。同公司多人绑定、或同时存在自动和人工关联，总绑定公司数均只计 1 家。</p><p>同时存在两种关联的公司 <strong>${summary.mixed}</strong> 家，分别计入自动、人工统计。<strong>全部绑定 = 自动关联 + 人工关联 − 两类均有</strong>，两个分类的数量和绑定率不能直接相加。</p></div><section class="panel report-data" id="binding-company-list">${panelHeading('公司绑定清单',rows.length)}<form class="report-filters" onsubmit="event.preventDefault();applyReportFilters()"><label>公司名称 / Customer Code<input id="report-keyword" type="search" placeholder="搜索公司名称或 Customer Code" value="${esc(f.keyword)}"></label><label>关联情况<select id="report-status"><option value="">全部公司</option>${Object.entries(options).map(([value,label])=>`<option value="${value}" ${f.status===value?'selected':''}>${label}</option>`).join('')}</select></label><div class="report-filter-actions"><button class="primary" data-zq-button="primary">查询</button><button type="button" data-zq-button onclick="clearReportFilters()">重置筛选</button></div><p id="report-error" role="alert"></p></form><div class="report-table-note">概览统计全部有效编码公司，筛选仅影响清单。绑定数据读取「尊享购绑定关系」对象的当前有效记录，已解绑或无有效关联不计入绑定。自动、人工分类存在重叠，仅作来源分析，不作为独立考核指标。</div>${table(['公司名称','Customer Code','绑定用户数（去重）','自动关联用户数','人工关联用户数','关联情况','操作'],pagedRows(rows).map(c=>[esc(c.name),esc(c.code),String(c.users),String(c.automatic),String(c.manual),tag(bindingModeLabels[c.mode],c.mode==='unbound'?'gray':c.mode==='mixed'?'blue':''),`<button class="relation-action" data-binding-code="${esc(c.code)}">查看记录</button>`]),'没有符合条件的公司。')}${pagination(rows.length)}</section>`;
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-binding-code]');if(!button)return;
  const status=['automatic','manual'].includes(reportFilter().status)?reportFilter().status:'';
  reportFilters.set('#login-history',{keyword:button.dataset.bindingCode,status,page:1,pageSize:10});
  location.hash='login-history';
});
function companyListPage(task){
 const records=visibleRecords(ReportModel.taskCompanies(task,reportFilter().owner),'companies');
 return `${breadcrumb(task)}${taskContext(task)}<section class="panel report-data" id="company-ledger">${panelHeading('公司发送明细',records.length)}${filterForm('companies')}<div class="report-table-note">任一目标用户发送成功，公司即为「已发送」。若显示「未发送」，请在「用户明细」中查看待执行、发送失败或回执待同步的记录。</div>${table(['公司名称','Customer Code','客户状态','公司状态','归属人（任务成员）','客户渠道','是否发送',...friendCountFields,'发送成功率','SCRM短链接点击','操作'],pagedRows(records).map(c=>[esc(c.name),esc(c.code),esc(c.customerStatus),esc(c.companyStatus),esc(c.taskOwners.join('、')),esc(c.channel),sentTag(c.sent),c.selectedFriends+' 人',c.sentFriends+' 人',percent(c.successRate),percent(task.clickTracking&&c.coveredUsers?c.clickedUsers/c.coveredUsers:null),`<a class="detail-link" href="${reportHref(task.id,c.id)}">用户明细</a>`]),'没有符合条件的公司发送明细。')}${pagination(records.length)}</section>`;
}
function userListPage(task,company){
 const users=visibleRecords(company.users,'users');
 return `${breadcrumb(task,company)}<section class="panel user-context"><div><span class="context-label">当前群发任务</span><h2>${esc(task.name)}</h2></div><div><span class="context-label">公司名称</span><h3>${esc(company.name)}</h3><p>Customer Code：${esc(company.code)}</p></div><div><span class="context-label">${friendCountFields[0]}</span><strong>${company.selectedFriends}<small>人</small></strong></div><div><span class="context-label">${friendCountFields[1]}</span><strong>${company.sentFriends}<small>人</small></strong></div></section><section class="panel report-data" id="user-details">${panelHeading('用户明细',users.length)}${filterForm('users')}${table(['姓名','角色','手机号码','邮箱','Customer ID','发送成员','是否发送','SCRM短链接点击'],pagedRows(users).map(u=>[esc(u.name),esc(u.role||'待补充'),esc(u.phone),esc(u.email),esc(u.customerIds.join('、')),esc(u.senders.join('、')),`${sentTag(u.sent)}${!u.sent?`<small class="delivery-failure">${esc(ReportModel.deliveryLabels[u.delivery]||'未发送成功')}</small>`:''}`,u.clicked===null?'—':u.clicked?'已点击':'未点击']),'没有符合条件的用户。')}${pagination(users.length)}</section>`;
}
function reportContext(){const route=reportRoute(),task=data.reporting.tasks.find(t=>t.id===route.taskId);const company=task&&ReportModel.taskCompanies(task).find(c=>c.id===route.companyId);return {...route,task,company};}
function visibleLinkedLeads(){return ReportModel.linkedLeads(data.reporting).filter(lead=>textMatches([lead.name,lead.phone,lead.company,lead.customerId,lead.customerCode],reportFilter().keyword));}
function linkedLeadsPage(){
  const leads=visibleLinkedLeads();
  return `<div class="report-source"><span class="report-demo-mark">演示数据</span><span>查看线索对应的用户与公司信息</span></div><section class="panel report-data" id="linked-leads">${panelHeading('关联线索列表',leads.length)}<form class="report-filters" onsubmit="event.preventDefault();applyReportFilters()"><label>姓名 / 手机号码 / 公司 / 客户编码<input id="report-keyword" type="search" placeholder="搜索姓名、手机号码、公司或客户编码" value="${esc(reportFilter().keyword)}"></label><div class="report-filter-actions"><button class="primary" data-zq-button="primary">查询</button><button type="button" data-zq-button onclick="clearReportFilters()">重置筛选</button></div><p id="report-error" role="alert"></p></form>${table(['姓名','手机号码','公司名称','Customer ID','Customer Code'],pagedRows(leads).map(lead=>[lead.name,lead.phone,lead.company,lead.customerId,lead.customerCode].map(value=>esc(value||'—'))),'暂无符合条件的关联线索。')}${pagination(leads.length)}</section>`;
}
const relationScopes={legacy:'原版公司样例',broadcast:'群发联动样例',all:'全部记录'};
// These are the two companies from the original company-association demo.
const originalRelation=user=>['co-xinuo','co-zhiqu'].includes(user.companyId);
const relationClock=new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function relationTime(value){if(!value)return '—';const p=Object.fromEntries(relationClock.formatToParts(new Date(value)).map(p=>[p.type,p.value]));return `${p.month}-${p.day} ${p.hour}:${p.minute}`;}
function scopedRelations(){
  const scope=reportFilter().scope;
  return data.directory.users.map(user=>({user,record:data.directory.records.find(r=>r.id===user.id),company:data.reporting.companies.find(c=>c.id===user.companyId)})).filter(({user,record})=>record&&(scope==='all'||originalRelation(user)===(scope==='legacy'))).sort((a,b)=>Number(originalRelation(b.user))-Number(originalRelation(a.user)));
}
function visibleRelations(){
  const f=reportFilter();
  return scopedRelations().filter(({user,record,company})=>(!f.status||(f.status==='bound')===Boolean(record.leadId))&&textMatches([user.id,user.oneId,record.customerId,user.unionid,user.name,record.leadId,company?.name],f.keyword));
}
function relationResults(){
  const rows=visibleRelations();
  return table(['OneID','customerid','unionid','用户名称','关联线索','状态','最近修改','操作'],pagedRows(rows).map(({user,record})=>[
    esc(user.oneId||'—'),record.customerId?esc(record.customerId):'—'+(record.modifiedAt?'<small>已清空</small>':''),esc(user.unionid||'—'),esc(user.name),esc(record.leadId||'—'),tag(record.leadId?'已关联':'未关联',record.leadId?'':'gray'),relationTime(record.modifiedAt),`<button class="relation-action ${record.leadId?'relation-unbind':'relation-bind'}" data-relation-id="${esc(record.id)}" data-relation-action="${record.leadId?'unbind':'bind'}" aria-label="${record.leadId?'解绑':'绑定'} · ${esc(user.name)}">${record.leadId?'解绑':'绑定'}</button>`
  ]),'未找到对应关系，可修改搜索词或状态筛选。')+pagination(rows.length);
}
function setRelationFilter(){
  Object.assign(reportFilter(),{keyword:$('relation-input').value.trim(),status:$('relation-filter').value,page:1});
  $('relation-results').innerHTML=relationResults();
}
function setRelationScope(scope){if(!(scope in relationScopes))return;Object.assign(reportFilter(),{scope,page:1});render();$('relation-scope').focus({preventScroll:true});}
function relationsPage(){
  const rows=scopedRelations(),count=rows.filter(({record})=>record.leadId).length,f=reportFilter();
  return `<nav class="report-breadcrumb" aria-label="页面路径"><span>市场线索</span><span>/</span><span>外部数据源</span><span>/</span><strong aria-current="page">对应关系</strong></nav><section class="panel report-data" id="relation-list"><header class="relation-toolbar"><div class="relation-title"><h2>对应关系列表</h2><p id="relation-count">${rows.length} 条记录 · ${count} 条已关联</p></div><form class="relation-tools" onsubmit="event.preventDefault();setRelationFilter()"><select id="relation-scope" aria-label="数据范围" onchange="setRelationScope(this.value)">${Object.entries(relationScopes).map(([value,label])=>`<option value="${value}" ${f.scope===value?'selected':''}>${label}</option>`).join('')}</select><input id="relation-input" type="search" aria-label="搜索对应关系" placeholder="查姓名、ID 或公司" autocomplete="off" value="${esc(f.keyword)}" oninput="setRelationFilter()"><select id="relation-filter" aria-label="关联状态" onchange="setRelationFilter()"><option value="">全部状态</option><option value="bound" ${f.status==='bound'?'selected':''}>已关联</option><option value="open" ${f.status==='open'?'selected':''}>未关联</option></select><button type="button" data-zq-button onclick="clearReportFilters()">重置筛选</button><button type="button" id="export-report" onclick="exportReport()">导出列表</button></form></header><div id="relation-results">${relationResults()}</div></section>`;
}
function confirmRelationAction(id,unlink){
  const user=data.directory.users.find(u=>u.id===id),record=data.directory.records.find(r=>r.id===id);
  if(!user||!record||Boolean(record.leadId)!==unlink)return;
  const label=unlink?'解绑':'绑定',buttonId=unlink?'relation-unbind-confirm':'relation-bind-confirm';
  const fields=[['用户名称',user.name],['公司名称',data.reporting.companies.find(c=>c.id===user.companyId)?.name||'—'],['对应关系记录',record.id],['Customer ID',unlink?record.customerId:user.customerId||'未提供']];
  if(unlink)fields.push(['关联线索',record.leadId]);
  openDialog(label+'对应关系',`<p>${unlink?'清空当前记录的 customerid 并解除线索关联。人员资料、登录记录和已保存的群发结果保留。':'按该人员的 Customer ID 唯一匹配线索，匹配成功后写入对应关系。缺少编码、没有匹配或匹配多条时会提示原因。'}</p><dl class="relation-confirm">${fields.map(([name,value])=>`<div><dt>${name}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl><p id="relation-error" role="alert"></p><div class="relation-dialog-actions"><button data-zq-button onclick="closeDialog()">取消</button><button class="primary" data-zq-button="primary" id="${buttonId}">确认${label}</button></div>`);
  $(buttonId).onclick=async function(){
    this.disabled=true;this.textContent='正在'+label+'…';$('relation-error').textContent='';
    try{data=await request('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:unlink?'unlink-lead':'link-lead',id,version:record.version})});closeDialog();render();toast(unlink?'解绑成功，customerid 已清空，手机端与关联线索已同步。':'绑定成功，手机端与关联线索已同步。');}
    catch(error){$('relation-error').textContent=error.message;}
    finally{this.disabled=false;this.textContent='确认'+label;}
  };
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-relation-id]');if(button)confirmRelationAction(button.dataset.relationId,button.dataset.relationAction==='unbind');});
const loginBindingLabels={automatic:'自动关联',manual:'人工关联'};
function visibleLoginHistory(f=reportFilter()){
  const records=new Map(data.directory.records.map(r=>[r.id,r]));
  const companies=new Map(data.reporting.companies.map(company=>[company.id,{company,sales:relationshipSales(company)}]));
  return data.directory.users.map(user=>({user,record:records.get(user.id),...companies.get(user.companyId)}))
    .filter(row=>{
      const {user,record,sales}=row;
      return record&&String(user.customerId??'').trim()&&(!f.status||bindingState(record)===f.status)
        &&(!f.customerTypes?.length||f.customerTypes.includes(user.customerType))
        &&(!f.customerCategories?.length||f.customerCategories.includes(user.customerCategory))
        &&(!f.customerStatuses?.length||f.customerStatuses.includes(user.customerStatus||row.company?.customerStatus))
        &&(!f.channel||user.customerChannel===f.channel)&&(!f.role||user.role===f.role)
        &&(!f.salesOffice||sales?.salesOffice===f.salesOffice)
        &&textMatches([record.salesUserId],f.salesUserId||'')&&textMatches([record.salesUserName],f.salesUserName||'')
        &&(!f.keyword||textMatches([...relationshipValues(row),row.company?.code,record.lastCustomer?.externalId||record.externalUserId],f.keyword));
    }).sort((a,b)=>Number(originalRelation(b.user))-Number(originalRelation(a.user)));
}
function bindingChoices(id,label,values,selected=[]){
 const options=[...new Set(values.filter(Boolean))];
 const tags=selected.map(v=>`<span class="binding-token">${esc(v)}</span>`).join('');
 return `<div class="binding-choice">
  <span id="${id}-label">${label}</span>
  <details id="${id}" name="binding-choice">
   <summary aria-labelledby="${id}-label ${id}-values"><span class="binding-picked" id="${id}-values" data-placeholder="全部${label}">${tags||'全部'+label}</span></summary>
   <div class="binding-options" role="group" aria-label="${label}（可多选）">
    <button type="button" class="binding-clear">清空选择</button>
    ${options.map(v=>`<label><input type="checkbox" value="${esc(v)}" ${selected.includes(v)?'checked':''}>${esc(v)}</label>`).join('')}
   </div>
  </details>
 </div>`;
}
function refreshChoices(menu){
 const list=menu.querySelector('.binding-picked');
 const selected=[...menu.querySelectorAll('input:checked')];
 list.innerHTML=selected.map(o=>`<span class="binding-token">${esc(o.value)}</span>`).join('')||esc(list.dataset.placeholder);
}
document.addEventListener('change',e=>{
 const menu=e.target.closest('.binding-choice details');
 if(menu)refreshChoices(menu);
});
document.addEventListener('click',e=>{
 if(e.target.closest('.binding-clear')){
   const menu=e.target.closest('details');
   menu.querySelectorAll('input:checked').forEach(o=>o.checked=false);
   refreshChoices(menu);updateReportExport();
 }
 for(const menu of document.querySelectorAll('.binding-choice details[open]'))if(!menu.contains(e.target))menu.open=false;
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 const menu=e.target.closest('.binding-choice details[open]');
 if(menu){menu.open=false;menu.querySelector('summary').focus();}
});
document.addEventListener('focusin',e=>{
 for(const menu of document.querySelectorAll('.binding-choice details[open]'))if(!menu.contains(e.target))menu.open=false;
});
function loginHistoryPage(){
 const all=visibleLoginHistory({}),rows=visibleLoginHistory(),f=reportFilter();
 const choice=(id,label,empty,selected,values)=>{
   const options=[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
   return `<label>${label}<select id="${id}"><option value="">${empty}</option>${options.map(v=>`<option value="${esc(v)}" ${selected===v?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
 };
 return `<nav class="report-breadcrumb"><span>客户管理</span><span>/</span><strong>尊享购绑定关系</strong></nav>
 <section class="panel report-data" id="login-history-list">
 ${panelHeading('尊享购绑定关系',rows.length)}
 <form class="report-filters binding-history-filters" onsubmit="event.preventDefault();applyReportFilters()">
   <label>客户 / 账号 / 公司<input id="report-keyword" type="search" placeholder="昵称、公司、账号、UnionID 或外部联系人ID" value="${esc(f.keyword)}"></label>
   <label>企微销售用户ID<input id="report-sales-user-id" type="search" placeholder="输入销售用户ID" value="${esc(f.salesUserId||'')}"></label>
   <label>绑定企微销售姓名<input id="report-sales-user-name" type="search" placeholder="输入绑定企微销售姓名" value="${esc(f.salesUserName||'')}"></label>
   <label>绑定类型<select id="report-status"><option value="">全部类型</option>${Object.entries(loginBindingLabels).map(([v,l])=>`<option value="${v}" ${f.status===v?'selected':''}>${l}</option>`).join('')}</select></label>
   ${choice('report-role','角色','全部角色',f.role,all.map(row=>row.user.role))}
   ${choice('report-sales-office','销售 Office','全部销售 Office',f.salesOffice,all.map(row=>row.sales?.salesOffice))}
   ${bindingChoices('report-customer-type','客户类型',all.map(r=>r.user.customerType).sort(),f.customerTypes)}
   ${choice('report-channel','客户渠道','全部渠道',f.channel,all.map(row=>row.user.customerChannel))}
   ${bindingChoices('report-customer-statuses','客户状态',ReportModel.customerStatusValues,f.customerStatuses)}
   ${bindingChoices('report-customer-category','客户类别',all.map(r=>r.user.customerCategory).sort(),f.customerCategories)}
   <div class="report-filter-actions"><button class="primary" data-zq-button="primary">查询</button><button type="button" data-zq-button onclick="clearReportFilters()">重置筛选</button></div>
   <p id="report-error" role="alert"></p>
 </form>
 <div class="report-table-note">点击客户昵称核对数据来源。办理人工绑定时，请核对客户和添加人。</div>
 ${table([...relationshipFields,'操作'],pagedRows(rows).map(relationshipRow),'未找到符合条件的绑定关系。')}${pagination(rows.length)}</section>`;
}
function confirmLoginBinding(id){
  const user=data.directory.users.find(u=>u.id===id),record=data.directory.records.find(r=>r.id===id);
  if(!canManageBindings()||!user||record?.bindingStatus!=='manual'||!ReportModel.isBound(record))return;
  openDialog('解绑确认',`<p>仅解除所选人工绑定，并保留操作记录。EC 登录映射不受影响。${record.alsoMapped?'该客户已登录过此账号，解绑后仍会显示自动关联。':'解绑后可在原行点击「绑定」重新选择企微客户。'}</p><dl class="relation-confirm">${[['客户微信昵称',bindingCustomerName(record)],['SF Contact Name',user.sfContactName||user.name],['公司名称',data.reporting.companies.find(c=>c.id===user.companyId)?.name],['Customer ID',user.customerId||'—'],['企微销售用户ID',record.salesUserId],['绑定企微销售姓名',record.salesUserName],['绑定类型',loginBindingLabels[record.bindingStatus]],['绑定备注',record.bindingRemark]].map(([name,value])=>`<div><dt>${name}</dt><dd>${esc(value||'—')}</dd></div>`).join('')}</dl><p id="login-binding-error" role="alert"></p><div class="relation-dialog-actions"><button data-zq-button onclick="closeDialog()">取消</button><button class="primary" data-zq-button="primary" id="login-binding-confirm">确认解绑</button></div>`);
  $('login-binding-confirm').onclick=async function(){
    this.disabled=true;this.textContent='正在解绑…';$('login-binding-error').textContent='';
    const body={action:'unbind-manual',id,bindingVersion:record.bindingVersion,actor:currentAdminRole};
    try{data=await request('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});closeDialog();render();toast('解绑成功，手机端状态已同步。');}
    catch(error){$('login-binding-error').textContent=error.message;}
    finally{this.disabled=false;this.textContent='确认解绑';}
  };
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-login-id]');if(button)confirmLoginBinding(button.dataset.loginId);});
function dashboardPage(){
  const analysis=location.hash==='#analysis',frame=$('analysis-frame');
  document.querySelector('.workspace main').hidden=analysis;
  frame.hidden=!analysis;
  if(analysis){
    if(!frame.hasAttribute('src'))frame.src=frame.dataset.src;
    else frame.contentWindow.dispatchEvent(new Event('focus'));
  }
  if(/^#(?:relations|leads)(?:\/|$)/.test(location.hash))history.replaceState(null,'','#tasks');
  if(location.hash.startsWith('#login-history/customers/'))history.replaceState(null,'','#login-history');
  const historyActive=location.hash==='#login-history',fieldsActive=location.hash==='#field-settings',bindingActive=['#binding-dashboard','#binding-dashboard-legacy'].includes(location.hash);
  for(const button of document.querySelectorAll('#nav button')){const selected=button.dataset.view===(analysis?'analysis':fieldsActive?'field-settings':historyActive?'login-history':bindingActive?'binding-dashboard':'reports');button.classList.toggle('active',selected);if(selected)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');}
  if(analysis){$('crumb').textContent='企微分析看板';return '';}
  if(bindingActive){$('page-title').textContent='绑定情况看板（已废弃）';$('crumb').textContent='绑定情况看板';$('page-desc').hidden=false;$('page-desc').textContent='按 Customer Code 查看已绑定公司数量和绑定率，分别统计全部、自动及人工关联。';return bindingDashboardPage();}
  if(fieldsActive){$('page-title').textContent='字段设置';$('crumb').textContent='字段设置 / 账号资料';$('page-desc').hidden=false;$('page-desc').textContent='自动同步市场线索字段，设置各字段是否在企微侧边栏显示。';return fieldSettingsPage();}
  if(historyActive){$('page-title').textContent='尊享购绑定关系';$('crumb').textContent='客户管理 / 尊享购绑定关系';$('page-desc').hidden=false;$('page-desc').textContent='自动关联来自 EC 登录记录，仅供查询。销售主管和 IT Admin 可维护企微人工绑定。';return loginHistoryPage();}
  const {taskId,companyId,task,company}=reportContext();
  const title=companyId?'用户明细':taskId?'群发任务详情':'群发数据看板';$('page-title').textContent=title;$('crumb').textContent=title;
  $('page-desc').hidden=Boolean(taskId&&!companyId);$('page-desc').textContent=companyId?'查看当前任务下每位用户的资料与发送结果。':taskId?'':'按群发任务查看内容、发送结果与公司覆盖情况。';
  if((taskId&&!task)||(companyId&&!company))return `${breadcrumb()}<div class="panel empty">未找到对应记录。<a href="#tasks">返回任务列表</a></div>`;
  return company?userListPage(task,company):task?companyListPage(task):taskListPage();
}
function csvDownload(rows,filename){const content='\uFEFF'+rows.map(row=>row.map(value=>{let text=String(value??'');if(/^[=+@\-\t\r]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';}).join(',')).join('\r\n');const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function reportExportData(f=reportFilter()){
  const {task,company}=reportContext();let rows,name;
  if(['#binding-dashboard','#binding-dashboard-legacy'].includes(location.hash)){rows=[['公司名称','Customer Code','绑定用户数（去重）','自动关联用户数','人工关联用户数','关联情况'],...visibleBindingCompanies(undefined,f).map(c=>[c.name,c.code,c.users,c.automatic,c.manual,bindingModeLabels[c.mode]])];name='公司绑定清单';}
  else if(location.hash==='#login-history'){rows=[relationshipFields,...visibleLoginHistory(f).map(relationshipValues)];name='尊享购绑定关系';}
  else if(location.hash==='#relations'){rows=[['OneID','customerid','unionid','用户名称','关联线索','状态','最近修改'],...visibleRelations().map(({user,record})=>[user.oneId,record.customerId,user.unionid,user.name,record.leadId,record.leadId?'已关联':'未关联',time(record.modifiedAt)])];name='对应关系';}
  else if(location.hash==='#leads'){rows=[['姓名','手机号码','公司名称','Customer ID','Customer Code'],...visibleLinkedLeads().map(lead=>[lead.name,lead.phone,lead.company,lead.customerId,lead.customerCode])];name='关联线索';}
  else if(company){rows=[['公司名称','Customer Code','客户状态','公司状态','归属人','客户渠道','姓名','角色','手机号码','邮箱','Customer ID','发送成员','是否发送','执行状态','SCRM短链接点击'],...visibleRecords(company.users,'users',f).map(u=>[company.name,company.code,company.customerStatus,company.companyStatus,company.taskOwners.join(';'),company.channel,u.name,u.role,u.phone,u.email,u.customerIds.join(';'),u.senders.join(';'),u.sent?'已发送':'未发送',ReportModel.deliveryLabels[u.delivery],u.clicked===null?'不适用':u.clicked?'已点击':'未点击'])];name=task.id+'-'+company.id+'-用户明细';}
  else if(task){rows=[['公司名称','Customer Code','客户状态','公司状态','归属人','客户渠道','是否发送',...friendCountFields,'发送成功率','SCRM短链接点击'],...visibleRecords(ReportModel.taskCompanies(task,f.owner),'companies',f).map(c=>[c.name,c.code,c.customerStatus,c.companyStatus,c.taskOwners.join(';'),c.channel,c.sent?'已发送':'未发送',c.selectedFriends,c.sentFriends,percent(c.successRate),percent(task.clickTracking&&c.coveredUsers?c.clickedUsers/c.coveredUsers:null)])];name=task.id+'-公司发送明细';}
  else{rows=[['任务分类','群发任务名称','群发内容','群发类型','发送状态','发送时间',...companyCountFields,...friendCountFields,'发送成功率','SCRM短链接点击','30天订单数','30天NSV'],...visibleTasks(f).map(t=>{const {m,values}=taskCounts(t);return [ReportModel.taskCategory(t.name),t.name,t.message,t.messageType||'未分类',statusLabels[t.ledger.status],time(t.ledger.sendTime),...values,percent(m.successRate),percent(m.ctr),'待接入','待接入'];})];name='群发任务列表';}
  return {rows,name};
}
function updateReportExport(){
  const button=$('export-report');if(!button||!data)return;
  const f=readReportFilters(),invalid=invalidReportDates(f),count=invalid?0:reportExportData(f).rows.length-1;
  $('export-scope').textContent=invalid?'请检查日期范围':exportScopeText(f,count);
  button.textContent=hasReportFilters(f)?'导出筛选结果':'导出全部';button.disabled=invalid||count===0;
  if($('report-error'))$('report-error').textContent=invalid?'开始日期不能晚于结束日期。':'';
}
function exportReport(){
  // Include draft filter inputs, even when the user has not clicked Query yet.
  if(!applyReportFilters())return;
  const {rows,name}=reportExportData();
  if(rows.length<=1){toast('没有符合条件的可导出数据。');return;}
  csvDownload(rows,name+'.csv');
  toast(`已导出 ${rows.length-1} 条记录。`);
}
for(const event of ['input','change'])document.addEventListener(event,e=>{if(e.target.closest('.report-filters'))updateReportExport();});

window.addEventListener('hashchange',()=>{if(data){render();window.scrollTo(0,0);$('page-title').focus({preventScroll:true});}});
