'use strict';
let currentAdminRole='IT Admin';
const canManageBindings=()=>['销售主管','IT Admin'].includes(currentAdminRole);
function bindingState(r){return ReportModel.isBound(r)?r.bindingStatus:r.unboundAt?'unbound':'pending';}
function bindingCustomerName(r){
 const identity=r.lastCustomer||r;
 if(!ReportModel.bindingIdentity(identity))return '—';
 return data.people.find(p=>ReportModel.sameCustomer(identity,p))?.name||identity.name||r.customerName||data.reporting.contacts.find(p=>ReportModel.sameCustomer(identity,p))?.name||'—';
}
// The list and the export use the same field order. Each data field owns one column.
const relationshipFields=['OneID','客户微信昵称','手机号码','Customer ID','UnionID','公司名称','绑定状态','绑定类型','归属销售','绑定销售姓名','企微销售用户ID','绑定时间','解绑时间','LeadsID','SF Contact Name','用户名称','公司编码（SF）','Customer Code','企微外部联系人ID','渠道','Region','客户类型','客户类别','企微销售用户名称','最近修改','绑定备注'];
function bindingFields({user,record:r,company}){
 const id=r.lastCustomer||r,active=ReportModel.isBound(r);
 const fmt=v=>v?time(v):'';
 return {
   OneID:user.oneId,'客户微信昵称':bindingCustomerName(r),'手机号码':user.phone,'Customer ID':user.customerId,
   UnionID:id.unionid,'公司名称':company?.name,'绑定状态':active?'已绑定':r.unboundAt?'已解绑':'未关联',
   '绑定类型':active?loginBindingLabels[r.bindingStatus]:'',
   '归属销售':company?.owner||data.bindingSalesUsers.find(m=>data.salesCompanyCustomers.some(s=>s.active&&s.companyId===user.companyId&&s.salesUserId===m.userId))?.userName,
   '绑定销售姓名':r.salesUserName,'企微销售用户ID':r.salesUserId,'绑定时间':fmt(r.boundAt),'解绑时间':fmt(r.unboundAt),
   LeadsID:r.leadId,'SF Contact Name':user.sfContactName||user.name,'用户名称':user.name,
   '公司编码（SF）':company?.code,'Customer Code':company?.code,'企微外部联系人ID':id.externalUserId||id.externalId,
   '渠道':user.customerChannel,Region:company?.region,'客户类型':user.customerType,'客户类别':user.customerCategory,
   '企微销售用户名称':r.salesUserName,'最近修改':fmt(r.bindingUpdatedAt||r.modifiedAt),
   '绑定备注':r.bindingRemark||(!active&&r.lastBinding?.remark)||''
 };
}
function relationshipValues(row){
 const fields=bindingFields(row);
 return relationshipFields.map(key=>fields[key]??'');
}
function relationshipRow(row){
 const {record:r,user}=row,values=bindingFields(row);
 const display=key=>{
   const value=values[key];
   if(key==='客户微信昵称'&&value!=='—')return `<button class="binding-detail-link" data-binding-detail="${esc(r.id)}" title="查看绑定详情">${esc(value)}</button>`;
   if(key==='绑定状态')return tag(value,!ReportModel.isBound(r)?'gray':r.bindingStatus==='manual'?'blue':'');
   if(key==='绑定备注')return `<span class="binding-note-cell" title="${esc(value)}">${esc(value||'—')}</span>`;
   return esc(value||'—');
 };
 const cells=relationshipFields.map(display);
 let action='';
 if(canManageBindings()&&r.bindingStatus==='manual'&&ReportModel.isBound(r))action=`<button class="relation-action relation-unbind" aria-label="解绑 ${esc(values['客户微信昵称'])} 的账号 ${esc(user.customerId)}" data-login-id="${esc(r.id)}">解绑</button>`;
 if(canManageBindings()&&!ReportModel.isBound(r)&&user.customerId)action=`<button class="relation-action relation-bind" aria-label="绑定账号 ${esc(user.customerId)}" data-rebind-id="${esc(r.id)}">绑定</button>`;
 return [...cells,action];
}
function bindingDetail(id){
 const row=visibleLoginHistory({keyword:''}).find(r=>r.record.id===id);if(!row)return;
 const values=bindingFields(row);
 const fields=['OneID','客户微信昵称','Customer ID','公司名称','绑定状态','绑定类型','归属销售','绑定销售姓名','企微销售用户ID','绑定时间','解绑时间','绑定备注','UnionID','企微外部联系人ID','LeadsID','手机号码','SF Contact Name','用户名称','公司编码（SF）','Customer Code','渠道','Region','客户类型','客户类别','最近修改'];
 openDialog('绑定详情',`<dl class="relation-confirm binding-detail-list">${fields.map(i=>`<div><dt>${i}</dt><dd>${esc(values[i]||'—')}</dd></div>`).join('')}</dl><div class="relation-dialog-actions"><button data-zq-button onclick="closeDialog()">关闭</button></div>`);
}
document.addEventListener('click',e=>{
 const detail=e.target.closest('[data-binding-detail]');if(detail)bindingDetail(detail.dataset.bindingDetail);
 const row=e.target.closest('[data-rebind-id]');if(row)openMemberPicker(row.dataset.rebindId);
});
function bindingAdminTools(){return `<div class="binding-admin-tools"><label>演示角色<select id="binding-admin-role" onchange="currentAdminRole=this.value;Object.assign(reportFilter(),readReportFilters());render()">${['IT Admin','销售主管','只读运营'].map(role=>`<option ${role===currentAdminRole?'selected':''}>${role}</option>`).join('')}</select></label><button class="primary" data-zq-button="primary" id="admin-bind-open" onclick="openAdminBinding()" ${canManageBindings()?'':'disabled'}>人工绑定</button></div>`;}
function accountOptions(companyId){const seen=new Set();return data.directory.users.filter(u=>u.companyId===companyId&&u.customerId&&!seen.has(u.customerId)&&seen.add(u.customerId));}
function adminExistingBinding(personId,customerId){const p=data.people.find(p=>p.id===personId);return data.directory.records.find(r=>ReportModel.isBound(r)&&ReportModel.sameCustomer(p,r)&&data.directory.users.find(u=>u.id===r.id)?.customerId===customerId);}
function openAdminBinding(){
 if(!canManageBindings())return;
 openDialog('人工绑定',`<form id="admin-binding-form" onsubmit="event.preventDefault();submitAdminBinding()"><div class="form-row"><label for="admin-bind-sales">关联销售</label><select id="admin-bind-sales">${data.bindingSalesUsers.map(s=>`<option value="${esc(s.userId)}">${esc(s.userName)}（${esc(s.userId)}）</option>`).join('')}</select></div><div class="form-row"><label for="admin-bind-person">企微客户</label><select id="admin-bind-person" onchange="updateAdminBindingState()">${data.people.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}（${p.unionid?'微信':'企微'}） ${esc(p.externalId)}</option>`).join('')}</select></div><div class="form-row"><label for="admin-bind-company-search">公司名称 / Customer Code</label><input type="search" id="admin-bind-company-search" placeholder="搜索公司名称或编码" oninput="filterAdminBindingCompanies()"></div><div class="form-row"><label for="admin-bind-company">选择公司</label><select id="admin-bind-company" onchange="updateAdminBindingAccounts()"></select></div><div class="form-row"><label for="admin-bind-account">选择EC账号（Customer ID）</label><select id="admin-bind-account" onchange="updateAdminBindingState()"></select></div><p id="admin-bind-state" role="status"></p><p id="admin-bind-error" class="error" role="alert"></p><div class="form-actions"><button type="button" data-zq-button onclick="closeDialog()">取消</button><button class="primary" data-zq-button="primary" id="admin-bind-submit">确认绑定</button></div></form>`);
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
 $('admin-bind-state').textContent=existing?ReportModel.duplicateMessage:user?'将建立所选企微客户与EC账号的人工关联。':'请先通过现有流程创建EC账号。';
 $('admin-bind-submit').disabled=!user||Boolean(existing)||!canManageBindings();$('admin-bind-error').textContent='';
}
async function submitAdminBinding(){
 const user=data.directory.users.find(u=>u.id===$('admin-bind-account').value),record=data.directory.records.find(r=>r.id===user?.id);
 if(!record||!canManageBindings())return;
 $('admin-bind-submit').disabled=true;
 try{data=await request('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'admin-bind',actor:currentAdminRole,id:user.id,person:$('admin-bind-person').value,salesUserId:$('admin-bind-sales').value,bindingVersion:record.bindingVersion})});closeDialog();render();toast('人工绑定成功。');}
 catch(error){$('admin-bind-error').textContent=error.message;$('admin-bind-submit').disabled=false;}
}

function openMemberPicker(id){
 if(!canManageBindings())return;
 const row=visibleLoginHistory({keyword:''}).find(r=>r.record.id===id);
 if(!row||ReportModel.isBound(row.record))return;
 const {record,user,company}=row,target=record.memberTarget;
 const customerName=target?.name||bindingCustomerName(record);
 const departments=[...new Set(data.bindingSalesUsers.map(m=>m.department))];
 openDialog('选择绑定成员',`<form id="member-form">
   <div class="member-target"><strong>${esc(company?.name||'—')}</strong><div>EC 账号　${esc(user.customerId)}　　SF 联系人　${esc(user.name)}</div>
   ${target?`<div>企微客户　<strong>${esc(customerName)}</strong>　　${target.unionid?'UnionID':'外部联系人 ID'}　${esc(target.unionid||target.externalId)}</div>`:`<label>企微客户　<select id="member-customer" required><option value="">请选择企微客户</option>${data.people.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}（${c.unionid?'微信':'企微'}） ${esc(c.unionid||c.externalId)}</option>`).join('')}</select></label>`}</div>
   <div class="member-search"><select aria-label="筛选所属部门" id="member-dept"><option value="">全部部门</option>${departments.map(d=>`<option>${esc(d)}</option>`).join('')}</select><input aria-label="搜索企微成员" type="search" id="member-search" placeholder="搜索企微成员姓名或成员 ID"></div>
   <div class="member-table"><table><thead><tr><th>选择</th><th>企微成员</th><th>成员ID</th><th>部门</th><th>状态</th></tr></thead><tbody id="member-list"></tbody></table></div>
   <p id="member-error" role="alert"></p>
   <div class="member-footer"><span id="member-selection">请选择一位成员</span><button type="button" data-zq-button onclick="closeDialog()">取消</button><button id="member-confirm" type="submit" data-zq-button="primary" class="primary" disabled>确认</button></div>
 </form>`);
 const dialog=$('dialog'),form=$('member-form'),confirm=$('member-confirm');
 dialog.classList.add('member-picker');dialog.addEventListener('close',()=>dialog.classList.remove('member-picker'),{once:true});
 let selected='',busy=false;
 const refresh=()=>{
   const member=data.bindingSalesUsers.find(m=>m.userId===selected);
   const customer=$('member-customer')?.value;
   const exists=target?data.directory.records.some(r=>ReportModel.isBound(r)&&ReportModel.sameCustomer(r,target)&&data.directory.users.find(u=>u.id===r.id)?.customerId===user.customerId):customer&&adminExistingBinding(customer,user.customerId);
   $('member-selection').textContent=member?'已选　'+member.userName+'（'+member.userId+'）':'请选择一位成员';
   const missingCustomer=!target&&!customer;
   $('member-error').textContent=exists?ReportModel.duplicateMessage:missingCustomer?'这条记录缺少可核对的客户身份，请先选择企微客户。':'';
   confirm.disabled=Boolean(busy||!member?.active||missingCustomer||exists);
 };
 const filter=()=>{
   const list=data.bindingSalesUsers.filter(m=>(!$('member-dept').value||m.department===$('member-dept').value)&&textMatches([m.userName,m.userId],$('member-search').value.trim()));
   if(!list.some(m=>m.userId===selected))selected='';
   $('member-list').innerHTML=list.map(m=>`<tr><td><input type="radio" name="member" value="${esc(m.userId)}" aria-label="${esc(m.userName)}" ${m.userId===selected?'checked':''} ${m.active?'':'disabled'}></td><td>${esc(m.userName)}</td><td>${esc(m.userId)}</td><td>${esc(m.department)}</td><td>${m.active?'已激活':'未激活'}</td></tr>`).join('')||'<tr><td colspan="5">未找到匹配成员，请调整筛选条件。</td></tr>';
   refresh();
 };
 $('member-dept').onchange=filter;$('member-search').oninput=filter;
 $('member-customer')?.addEventListener('change',refresh);
 $('member-list').onclick=e=>{const button=e.target.closest('tr')?.querySelector('input');if(button&&!button.disabled){button.checked=true;selected=button.value;refresh();}};
 $('member-list').onchange=e=>{selected=e.target.value;refresh();};
 form.onsubmit=async e=>{
   e.preventDefault();if(busy||confirm.disabled||!canManageBindings())return;
   busy=true;confirm.disabled=true;
   try{
     const body={action:target?(record.unboundAt?'rebind-login':'bind-row'):'admin-bind',actor:currentAdminRole,id,person:$('member-customer')?.value,salesUserId:selected,bindingVersion:record.bindingVersion};
     data=await request('/api/actions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
     closeDialog();render();toast('绑定成功，已更新销售用户 ID 和名称。');
   }catch(error){if(dialog.open&&$('member-error')){$('member-error').textContent=error.message;busy=false;confirm.disabled=false;}}
 };
 filter();$('member-search').focus();
}
