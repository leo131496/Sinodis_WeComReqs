'use strict';
let currentAdminRole='IT Admin';
const canManageBindings=()=>['销售主管','IT Admin'].includes(currentAdminRole);
function bindingCustomerName(record){
 if(!record.unionid)return '—';
 const person=data.people.find(p=>record.externalUserId?p.externalId===record.externalUserId:p.unionid===record.unionid);
 return person?.name||data.reporting.contacts.find(p=>p.unionid===record.unionid)?.name||'—';
}
const relationshipFields=['客户微信昵称','手机号码','SF Contact Name','公司编码（SF）','公司名称','渠道','客户类型','客户类别','Region','绑定类型','绑定销售姓名','绑定时间'];
function relationshipValues({user,record,company}){
 return [bindingCustomerName(record),user.phone,user.sfContactName||user.name,company?.code,company?.name,user.customerChannel,user.customerType,user.customerCategory,company?.region,
   record.unionid?loginBindingLabels[record.bindingStatus]:'未关联',record.salesUserName,record.unionid?time(record.boundAt):''];
}
function relationshipRow(row){
 const {record,user}=row,values=relationshipValues(row);
 const cells=values.map(v=>esc(v||'—'));
 cells[9]=tag(values[9],!record.unionid?'gray':record.bindingStatus==='manual'?'blue':'');
 if(record.unionid)cells[0]=`<button class="binding-detail-link" data-binding-detail="${esc(record.id)}" title="查看账号和绑定备注">${cells[0]}</button>`;
 const unbind=canManageBindings()&&record.bindingStatus==='manual'&&record.unionid;
 cells.push(unbind?`<button class="relation-action relation-unbind" aria-label="解绑 ${esc(values[0])} 的账号 ${esc(user.customerId)}" data-login-id="${esc(record.id)}">解绑</button>`:'');
 return cells;
}
function bindingDetail(id){
 const row=visibleLoginHistory({keyword:''}).find(r=>r.record.id===id);
 if(!row?.record.unionid)return;
 const {user,record,company}=row;
 const fields=[['客户微信昵称',bindingCustomerName(record)],['SF Contact Name',user.sfContactName||user.name],['公司名称',company?.name],['Customer ID',user.customerId],['绑定类型',loginBindingLabels[record.bindingStatus]],['绑定销售姓名',record.salesUserName],['绑定时间',time(record.boundAt)],['绑定备注',record.bindingRemark]];
 openDialog('绑定详情',`<dl class="relation-confirm">${fields.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v||'—')}</dd></div>`).join('')}</dl><div class="relation-dialog-actions"><button data-zq-button onclick="closeDialog()">关闭</button></div>`);
}
document.addEventListener('click',e=>{const detail=e.target.closest('[data-binding-detail]');if(detail)bindingDetail(detail.dataset.bindingDetail);});
function bindingAdminTools(){return `<div class="binding-admin-tools"><label>演示角色<select id="binding-admin-role" onchange="currentAdminRole=this.value;Object.assign(reportFilter(),readReportFilters());render()">${['IT Admin','销售主管','只读运营'].map(role=>`<option ${role===currentAdminRole?'selected':''}>${role}</option>`).join('')}</select></label><button class="primary" data-zq-button="primary" id="admin-bind-open" onclick="openAdminBinding()" ${canManageBindings()?'':'disabled'}>人工绑定</button></div>`;}
function accountOptions(companyId){const seen=new Set();return data.directory.users.filter(u=>u.companyId===companyId&&u.customerId&&!seen.has(u.customerId)&&seen.add(u.customerId));}
function adminExistingBinding(personId,customerId){const p=data.people.find(p=>p.id===personId);return data.directory.records.find(r=>r.unionid&&['manual','automatic'].includes(r.bindingStatus)&&(r.externalUserId===p?.externalId||(!r.externalUserId&&r.unionid===p?.unionid))&&data.directory.users.find(u=>u.id===r.id)?.customerId===customerId);}
function openAdminBinding(){
 if(!canManageBindings())return;
 openDialog('人工绑定',`<form id="admin-binding-form" onsubmit="event.preventDefault();submitAdminBinding()"><div class="form-row"><label for="admin-bind-sales">关联销售</label><select id="admin-bind-sales">${data.bindingSalesUsers.map(s=>`<option value="${esc(s.userId)}">${esc(s.userName)}（${esc(s.userId)}）</option>`).join('')}</select></div><div class="form-row"><label for="admin-bind-person">企微客户</label><select id="admin-bind-person" onchange="updateAdminBindingState()">${data.people.map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · ${esc(p.externalId)}</option>`).join('')}</select></div><div class="form-row"><label for="admin-bind-company-search">公司名称 / Customer Code</label><input type="search" id="admin-bind-company-search" placeholder="搜索公司名称或编码" oninput="filterAdminBindingCompanies()"></div><div class="form-row"><label for="admin-bind-company">选择公司</label><select id="admin-bind-company" onchange="updateAdminBindingAccounts()"></select></div><div class="form-row"><label for="admin-bind-account">选择EC账号（Customer ID）</label><select id="admin-bind-account" onchange="updateAdminBindingState()"></select></div><p id="admin-bind-state" role="status"></p><p id="admin-bind-error" class="error" role="alert"></p><div class="form-actions"><button type="button" data-zq-button onclick="closeDialog()">取消</button><button class="primary" data-zq-button="primary" id="admin-bind-submit">确认绑定</button></div></form>`);
 filterAdminBindingCompanies();
}
function filterAdminBindingCompanies(){
 const keyword=$('admin-bind-company-search').value.trim(),companies=data.reporting.companies.filter(c=>ReportModel.hasCompanyCode(c)&&textMatches([c.name,c.code],keyword));
 $('admin-bind-company').innerHTML=companies.map(c=>`<option value="${esc(c.id)}">${esc(c.name)} · ${esc(c.code)}</option>`).join('')||'<option value="">未找到公司</option>';
 updateAdminBindingAccounts();
}
function updateAdminBindingAccounts(){
 $('admin-bind-account').innerHTML=accountOptions($('admin-bind-company').value).map(u=>`<option value="${esc(u.id)}">${esc(u.customerId)} · ${esc(u.name||'账号资料')}</option>`).join('')||'<option value="">该公司暂无EC账号，请先创建账号</option>';
 updateAdminBindingState();
}
function updateAdminBindingState(){
 const user=data.directory.users.find(u=>u.id===$('admin-bind-account').value),existing=user&&adminExistingBinding($('admin-bind-person').value,user.customerId);
 $('admin-bind-state').textContent=existing?`已关联（${loginBindingLabels[existing.bindingStatus]}），无需重复绑定。`:user?'将建立所选企微客户与EC账号的人工关联。':'请先通过现有流程创建EC账号。';
 $('admin-bind-submit').disabled=!user||Boolean(existing)||!canManageBindings();$('admin-bind-error').textContent='';
}
async function submitAdminBinding(){
 const user=data.directory.users.find(u=>u.id===$('admin-bind-account').value),record=data.directory.records.find(r=>r.id===user?.id);
 if(!record||!canManageBindings())return;
 $('admin-bind-submit').disabled=true;
 try{data=await request('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'admin-bind',actor:currentAdminRole,id:user.id,person:$('admin-bind-person').value,salesUserId:$('admin-bind-sales').value,bindingVersion:record.bindingVersion})});closeDialog();render();toast('人工绑定成功。');}
 catch(error){$('admin-bind-error').textContent=error.message;$('admin-bind-submit').disabled=false;}
}
